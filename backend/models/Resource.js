const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: {
    type: String,
    enum: ['medical', 'food', 'water', 'shelter', 'rescue_equipment', 'transport', 'other'],
    default: 'other'
  },
  quantity: { type: Number, required: true, default: 0 },
  unit: { type: String, default: 'units' },
  location: {
    lat: { type: Number },
    lng: { type: Number },
    address: { type: String }
  },
  status: {
    type: String,
    enum: ['available', 'low', 'critical', 'depleted'],
    default: 'available'
  },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  managedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Resource', resourceSchema);
