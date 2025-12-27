const express = require('express');
const MaintenanceRequest = require('../models/MaintenanceRequest');
const MaintenanceTeam = require('../models/MaintenanceTeam');
const Equipment = require('../models/Equipment');
const auth = require('../middleware/auth');
const { requirePermission } = require('../utils/permissions');
const router = express.Router();

// Get requests per team (Manager/Admin only)
router.get('/requests-per-team', auth, requirePermission('canViewReports'), async (req, res) => {
  try {
    const requests = await MaintenanceRequest.find()
      .populate('maintenanceTeam', 'name');
    
    const teamStats = {};
    
    requests.forEach(request => {
      const teamName = request.maintenanceTeam?.name || 'Unassigned';
      if (!teamStats[teamName]) {
        teamStats[teamName] = {
          name: teamName,
          total: 0,
          new: 0,
          inProgress: 0,
          repaired: 0,
          scrap: 0
        };
      }
      teamStats[teamName].total++;
      teamStats[teamName][request.stage.toLowerCase().replace(' ', '')] = 
        (teamStats[teamName][request.stage.toLowerCase().replace(' ', '')] || 0) + 1;
    });
    
    res.json(Object.values(teamStats));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get requests per equipment category (Manager/Admin only)
router.get('/requests-per-category', auth, requirePermission('canViewReports'), async (req, res) => {
  try {
    const requests = await MaintenanceRequest.find()
      .populate('equipment', 'category');
    
    const categoryStats = {};
    
    requests.forEach(request => {
      const category = request.equipmentCategory || 'Other';
      if (!categoryStats[category]) {
        categoryStats[category] = {
          name: category,
          total: 0,
          corrective: 0,
          preventive: 0
        };
      }
      categoryStats[category].total++;
      if (request.requestType === 'Corrective') {
        categoryStats[category].corrective++;
      } else {
        categoryStats[category].preventive++;
      }
    });
    
    res.json(Object.values(categoryStats));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get dashboard statistics (All roles can view)
router.get('/dashboard', auth, async (req, res) => {
  try {
    const totalRequests = await MaintenanceRequest.countDocuments();
    const openRequests = await MaintenanceRequest.countDocuments({
      stage: { $in: ['New', 'In Progress'] }
    });
    const overdueRequests = await MaintenanceRequest.countDocuments({
      isOverdue: true,
      stage: { $in: ['New', 'In Progress'] }
    });
    const totalEquipment = await Equipment.countDocuments({ status: 'active' });
    const scrappedEquipment = await Equipment.countDocuments({ status: 'scrapped' });
    
    res.json({
      totalRequests,
      openRequests,
      overdueRequests,
      totalEquipment,
      scrappedEquipment
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

