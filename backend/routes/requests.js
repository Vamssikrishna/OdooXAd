const express = require('express');
const MaintenanceRequest = require('../models/MaintenanceRequest');
const Equipment = require('../models/Equipment');
const auth = require('../middleware/auth');
const { cleanObjectIdFields } = require('../utils/cleanData');
const { requirePermission, canAssignToSelf, hasPermission } = require('../utils/permissions');
const router = express.Router();

// Get all requests
router.get('/', auth, async (req, res) => {
  try {
    const { stage, equipment, maintenanceTeam, requestType, assignedTo } = req.query;
    const query = {};

    if (stage) query.stage = stage;
    if (equipment) query.equipment = equipment;
    if (maintenanceTeam) query.maintenanceTeam = maintenanceTeam;
    if (requestType) query.requestType = requestType;
    if (assignedTo) query.assignedTo = assignedTo;

    const requests = await MaintenanceRequest.find(query)
      .populate('equipment', 'name serialNumber category location')
      .populate('maintenanceTeam', 'name')
      .populate('assignedTo', 'name email')
      .populate('requestedBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get requests by stage (for Kanban)
router.get('/kanban', auth, async (req, res) => {
  try {
    const requests = await MaintenanceRequest.find()
      .populate('equipment', 'name serialNumber category')
      .populate('maintenanceTeam', 'name')
      .populate('assignedTo', 'name email')
      .populate('requestedBy', 'name email')
      .sort({ createdAt: -1 });
    
    // Group by stage
    const grouped = {
      'New': [],
      'In Progress': [],
      'Repaired': [],
      'Scrap': []
    };
    
    requests.forEach(request => {
      if (grouped[request.stage]) {
        grouped[request.stage].push(request);
      }
    });
    
    res.json(grouped);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get requests for calendar (Preventive maintenance)
router.get('/calendar', auth, async (req, res) => {
  try {
    const { start, end } = req.query;
    const query = { requestType: 'Preventive' };
    
    if (start && end) {
      query.scheduledDate = {
        $gte: new Date(start),
        $lte: new Date(end)
      };
    }

    const requests = await MaintenanceRequest.find(query)
      .populate('equipment', 'name serialNumber')
      .populate('assignedTo', 'name')
      .populate('maintenanceTeam', 'name');
    
    // Format for FullCalendar
    const events = requests.map(request => ({
      id: request._id,
      title: `${request.subject} - ${request.equipment.name}`,
      start: request.scheduledDate,
      extendedProps: {
        requestId: request._id,
        equipment: request.equipment.name,
        stage: request.stage,
        assignedTo: request.assignedTo?.name
      }
    }));
    
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get request by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const request = await MaintenanceRequest.findById(req.params.id)
      .populate('equipment')
      .populate('maintenanceTeam')
      .populate('assignedTo')
      .populate('requestedBy');
    
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create request (with auto-fill logic)
router.post('/', auth, requirePermission('canCreateRequest'), async (req, res) => {
  try {
    const { equipment: equipmentId, requestType, ...requestData } = req.body;

    // Check if user can create preventive requests (Managers only, except admin)
    if (requestType === 'Preventive' && !hasPermission(req.user.role, 'canCreatePreventive')) {
      return res.status(403).json({ 
        message: 'Only managers and admins can create preventive maintenance requests' 
      });
    }

    // Auto-fill logic: Get equipment details
    const equipment = await Equipment.findById(equipmentId)
      .populate('maintenanceTeam')
      .populate('defaultTechnician');
    
    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    // Clean empty strings from ObjectId fields in requestData
    const cleanedRequestData = cleanObjectIdFields(requestData, [
      'assignedTo',
      'maintenanceTeam',
      'equipment'
    ]);
    
    // Check assignment permission
    let assignedTo = equipment.defaultTechnician?._id || cleanedRequestData.assignedTo || undefined;
    if (assignedTo) {
      if (!hasPermission(req.user.role, 'canAssignTechnician')) {
        assignedTo = undefined; // Employees cannot assign
      } else if (req.user.role === 'technician' && assignedTo.toString() !== req.user._id.toString()) {
        assignedTo = undefined; // Technicians can only assign to themselves
      }
    }
    
    // Auto-fill maintenance team and category from equipment
    const request = new MaintenanceRequest({
      ...cleanedRequestData,
      requestType,
      equipment: equipmentId,
      equipmentCategory: equipment.category,
      maintenanceTeam: equipment.maintenanceTeam._id,
      requestedBy: req.user._id,
      assignedTo
    });

    await request.save();
    await request.populate('equipment maintenanceTeam assignedTo requestedBy');
    
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update request
router.put('/:id', auth, async (req, res) => {
  try {
    const request = await MaintenanceRequest.findById(req.params.id);
    
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Check if user can update request status - Only managers and admins
    if (req.body.stage && !hasPermission(req.user.role, 'canUpdateRequestStatus')) {
      return res.status(403).json({ 
        message: 'Only managers and admins can update request status' 
      });
    }

    // Check scrap permission
    if (req.body.stage === 'Scrap' && request.stage !== 'Scrap') {
      if (!hasPermission(req.user.role, 'canScrapEquipment')) {
        return res.status(403).json({ 
          message: 'Only managers and admins can scrap equipment' 
        });
      }
      await Equipment.findByIdAndUpdate(request.equipment, {
        status: 'scrapped',
        notes: `Equipment marked as scrapped on ${new Date().toISOString()} due to maintenance request: ${request.subject}`
      });
    }

    // Check assignment permission
    if (req.body.assignedTo) {
      if (!hasPermission(req.user.role, 'canAssignTechnician')) {
        return res.status(403).json({ 
          message: 'You do not have permission to assign technicians' 
        });
      }
      // Technicians can only assign to themselves
      if (req.user.role === 'technician' && req.body.assignedTo !== req.user._id.toString()) {
        return res.status(403).json({ 
          message: 'You can only assign requests to yourself' 
        });
      }
    }

    // Clean empty strings from ObjectId fields
    const cleanedData = cleanObjectIdFields(req.body, [
      'assignedTo',
      'maintenanceTeam',
      'equipment',
      'requestedBy'
    ]);
    
    // Update request
    const updatedRequest = await MaintenanceRequest.findByIdAndUpdate(
      req.params.id,
      cleanedData,
      { new: true, runValidators: true }
    )
      .populate('equipment')
      .populate('maintenanceTeam')
      .populate('assignedTo')
      .populate('requestedBy');

    // If completed, set completed date
    if (req.body.stage === 'Repaired' && request.stage !== 'Repaired') {
      updatedRequest.completedDate = new Date();
      await updatedRequest.save();
    }

    res.json(updatedRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update stage (for drag and drop in Kanban)
router.patch('/:id/stage', auth, async (req, res) => {
  try {
    const { stage } = req.body;
    const request = await MaintenanceRequest.findById(req.params.id);
    
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Check if user can update status - Only managers and admins
    if (!hasPermission(req.user.role, 'canUpdateRequestStatus')) {
      return res.status(403).json({ 
        message: 'Only managers and admins can update request status' 
      });
    }

    // Check scrap permission
    if (stage === 'Scrap' && request.stage !== 'Scrap') {
      if (!hasPermission(req.user.role, 'canScrapEquipment')) {
        return res.status(403).json({ 
          message: 'Only managers and admins can scrap equipment' 
        });
      }
      await Equipment.findByIdAndUpdate(request.equipment, {
        status: 'scrapped',
        notes: `Equipment marked as scrapped on ${new Date().toISOString()} due to maintenance request: ${request.subject}`
      });
    }

    request.stage = stage;
    
    if (stage === 'Repaired' && request.completedDate === null) {
      request.completedDate = new Date();
    }

    await request.save();
    await request.populate('equipment maintenanceTeam assignedTo requestedBy');
    
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete request
router.delete('/:id', auth, async (req, res) => {
  try {
    const request = await MaintenanceRequest.findByIdAndDelete(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }
    res.json({ message: 'Request deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

