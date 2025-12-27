const express = require('express');
const MaintenanceTeam = require('../models/MaintenanceTeam');
const auth = require('../middleware/auth');
const { requirePermission } = require('../utils/permissions');
const router = express.Router();

// Get all teams
router.get('/', auth, async (req, res) => {
  try {
    const teams = await MaintenanceTeam.find({ isActive: true })
      .populate('members', 'name email role');
    res.json(teams);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get team by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const team = await MaintenanceTeam.findById(req.params.id)
      .populate('members', 'name email role');
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }
    res.json(team);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create team (Admin only)
router.post('/', auth, requirePermission('canCreateTeam'), async (req, res) => {
  try {
    const team = new MaintenanceTeam(req.body);
    await team.save();
    await team.populate('members', 'name email role');
    res.status(201).json(team);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update team (Admin only)
router.put('/:id', auth, requirePermission('canEditTeam'), async (req, res) => {
  try {
    const team = await MaintenanceTeam.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('members', 'name email role');
    
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }
    res.json(team);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add member to team
router.post('/:id/members', auth, async (req, res) => {
  try {
    const { memberId } = req.body;
    const team = await MaintenanceTeam.findById(req.params.id);
    
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }
    
    if (!team.members.includes(memberId)) {
      team.members.push(memberId);
      await team.save();
    }
    
    await team.populate('members', 'name email role');
    res.json(team);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Remove member from team
router.delete('/:id/members/:memberId', auth, async (req, res) => {
  try {
    const team = await MaintenanceTeam.findById(req.params.id);
    
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }
    
    team.members = team.members.filter(
      member => member.toString() !== req.params.memberId
    );
    await team.save();
    await team.populate('members', 'name email role');
    res.json(team);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete team (Admin only)
router.delete('/:id', auth, requirePermission('canDeleteTeam'), async (req, res) => {
  try {
    const team = await MaintenanceTeam.findByIdAndDelete(req.params.id);
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }
    res.json({ message: 'Team deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

