const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { requirePermission } = require('../utils/permissions');
const router = express.Router();

// Get all users (Manager/Admin only)
router.get('/', auth, requirePermission('canViewUsers'), async (req, res) => {
  try {
    const users = await User.find().populate('department').select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('department').select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get technicians
router.get('/role/technician', auth, async (req, res) => {
  try {
    const technicians = await User.find({ 
      role: { $in: ['technician', 'manager'] } 
    }).select('-password');
    res.json(technicians);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

