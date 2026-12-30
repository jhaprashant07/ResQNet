const mongoose = require('mongoose');

const sosSchema = new mongoose.Schema({
  volunteer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  message: { type: String, default: 'Volunteer needs immediate help!' },
  status: {
    type: String,
    enum: ['active', 'responded', 'resolved'],
    default: 'active'
  },
  respondedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  resolvedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('SOS', sosSchema);
