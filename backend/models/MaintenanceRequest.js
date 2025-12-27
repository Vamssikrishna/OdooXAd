const mongoose = require('mongoose');

const maintenanceRequestSchema = new mongoose.Schema({
  subject: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  requestType: {
    type: String,
    enum: ['Corrective', 'Preventive'],
    required: true
  },
  equipment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Equipment',
    required: true
  },
  equipmentCategory: {
    type: String
  },
  maintenanceTeam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MaintenanceTeam',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  scheduledDate: {
    type: Date
  },
  duration: {
    type: Number, // Duration in hours
    default: 0
  },
  hoursSpent: {
    type: Number,
    default: 0
  },
  stage: {
    type: String,
    enum: ['New', 'In Progress', 'Repaired', 'Scrap'],
    default: 'New'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  completedDate: {
    type: Date
  },
  notes: {
    type: String,
    trim: true
  },
  isOverdue: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for efficient queries
maintenanceRequestSchema.index({ equipment: 1, stage: 1 });
maintenanceRequestSchema.index({ scheduledDate: 1 });
maintenanceRequestSchema.index({ maintenanceTeam: 1, stage: 1 });

// Middleware to check if overdue
maintenanceRequestSchema.pre('save', function(next) {
  if (this.scheduledDate && this.stage !== 'Repaired' && this.stage !== 'Scrap') {
    this.isOverdue = new Date() > this.scheduledDate;
  }
  next();
});

module.exports = mongoose.model('MaintenanceRequest', maintenanceRequestSchema);

