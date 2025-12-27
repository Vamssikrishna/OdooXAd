const express = require('express');
const Equipment = require('../models/Equipment');
const MaintenanceRequest = require('../models/MaintenanceRequest');
const auth = require('../middleware/auth');
const { cleanObjectIdFields } = require('../utils/cleanData');
const { requirePermission } = require('../utils/permissions');
const router = express.Router();

// Get all equipment
router.get('/', auth, async (req, res) => {
  try {
    const { department, assignedTo, category, status } = req.query;
    const query = {};

    if (department) query.department = department;
    if (assignedTo) query.assignedTo = assignedTo;
    if (category) query.category = category;
    if (status) query.status = status;

    const equipment = await Equipment.find(query)
      .populate('department', 'name')
      .populate('assignedTo', 'name email')
      .populate('maintenanceTeam', 'name')
      .populate('defaultTechnician', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(equipment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get equipment by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id)
      .populate('department')
      .populate('assignedTo')
      .populate('maintenanceTeam')
      .populate('defaultTechnician');
    
    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }
    res.json(equipment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create equipment (Admin only)
router.post('/', auth, requirePermission('canCreateEquipment'), async (req, res) => {
  try {
    // Clean empty strings from ObjectId fields
    const cleanedData = cleanObjectIdFields(req.body, [
      'assignedTo',
      'defaultTechnician',
      'department',
      'maintenanceTeam'
    ]);
    
    const equipment = new Equipment(cleanedData);
    await equipment.save();
    await equipment.populate('department maintenanceTeam defaultTechnician');
    res.status(201).json(equipment);
  } catch (error) {
    // Handle duplicate serial number error
    if (error.code === 11000 && error.keyPattern?.serialNumber) {
      return res.status(400).json({ 
        message: `Serial number "${req.body.serialNumber}" already exists. Please use a unique serial number.` 
      });
    }
    res.status(500).json({ message: error.message });
  }
});

// Update equipment (Admin only)
router.put('/:id', auth, requirePermission('canEditEquipment'), async (req, res) => {
  try {
    // Clean empty strings from ObjectId fields
    const cleanedData = cleanObjectIdFields(req.body, [
      'assignedTo',
      'defaultTechnician',
      'department',
      'maintenanceTeam'
    ]);
    
    const equipment = await Equipment.findByIdAndUpdate(
      req.params.id,
      cleanedData,
      { new: true, runValidators: true }
    )
      .populate('department')
      .populate('assignedTo')
      .populate('maintenanceTeam')
      .populate('defaultTechnician');
    
    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }
    res.json(equipment);
  } catch (error) {
    // Handle duplicate serial number error
    if (error.code === 11000 && error.keyPattern?.serialNumber) {
      return res.status(400).json({ 
        message: `Serial number "${req.body.serialNumber}" already exists. Please use a unique serial number.` 
      });
    }
    res.status(500).json({ message: error.message });
  }
});

// Delete equipment (Admin only)
router.delete('/:id', auth, requirePermission('canDeleteEquipment'), async (req, res) => {
  try {
    const equipment = await Equipment.findByIdAndDelete(req.params.id);
    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }
    res.json({ message: 'Equipment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get maintenance requests for equipment (Smart Button functionality)
router.get('/:id/requests', auth, async (req, res) => {
  try {
    const requests = await MaintenanceRequest.find({ equipment: req.params.id })
      .populate('assignedTo', 'name email')
      .populate('maintenanceTeam', 'name')
      .populate('requestedBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get open requests count for equipment
router.get('/:id/requests/count', auth, async (req, res) => {
  try {
    const count = await MaintenanceRequest.countDocuments({
      equipment: req.params.id,
      stage: { $in: ['New', 'In Progress'] }
    });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

