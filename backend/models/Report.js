const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
  disasterType: {
    type: String,
    enum: ['flood', 'earthquake', 'cyclone', 'landslide', 'drought', 'tsunami', 'other'],
    default: 'other'
  },
  location: {
    lat: { type: Number },
    lng: { type: Number },
    address: { type: String }
  },
  photos: [{ type: String }], // Cloudinary URLs
  description: { type: String },
  aiAnalysis: {
    severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
    summary: { type: String },
    recommendations: [{ type: String }],
    analyzedAt: { type: Date }
  },
  casualties: { type: Number, default: 0 },
  affectedArea: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
