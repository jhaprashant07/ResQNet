const mongoose = require('mongoose');

const resourceRequestSchema = new mongoose.Schema({
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resourceName: { type: String, required: true },
  category: {
    type: String,
    enum: ['medical', 'food', 'water', 'shelter', 'rescue_equipment', 'transport', 'other'],
    default: 'other'
  },
  quantity: { type: Number, required: true, min: 1 },
  unit: { type: String, default: 'units' },
  urgency: { type: String, enum: ['critical', 'high', 'medium', 'low'], default: 'medium' },
  reason: { type: String },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewNote: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('ResourceRequest', resourceRequestSchema);
