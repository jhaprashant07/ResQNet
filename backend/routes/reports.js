const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Report = require('../models/Report');
const { protect, hqOnly } = require('../middleware/auth');

const uploadsDir = path.join(__dirname, '../uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files allowed'));
  }
});

// Submit report with photos
router.post('/', protect, upload.array('photos', 5), async (req, res) => {
  try {
    const photoPaths = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];

    const reportData = {
      ...req.body,
      submittedBy: req.user._id,
      photos: photoPaths,
      aiAnalysis: {
        severity: analyzeSeverity(req.body.description),
        summary: generateSummary(req.body.description, req.body.disasterType),
        recommendations: getRecommendations(req.body.disasterType),
        analyzedAt: new Date()
      }
    };

    const report = await Report.create(reportData);
    const populated = await report.populate('submittedBy', 'name');

    req.io.emit('new_report', populated);
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all reports (HQ) with pagination
router.get('/', protect, hqOnly, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [reports, total] = await Promise.all([
      Report.find()
        .populate('submittedBy', 'name')
        .populate('task', 'title')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Report.countDocuments()
    ]);
    res.json({ reports, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Simple AI analysis functions (rule-based for offline/demo)
function analyzeSeverity(description = '') {
  const text = description.toLowerCase();
  if (text.includes('critical') || text.includes('death') || text.includes('collapse')) return 'critical';
  if (text.includes('severe') || text.includes('injured') || text.includes('trapped')) return 'high';
  if (text.includes('damage') || text.includes('flood') || text.includes('broken')) return 'medium';
  return 'low';
}

function generateSummary(description = '', type = 'other') {
  return `${type.toUpperCase()} incident reported. ${description.slice(0, 100)}. Immediate assessment required.`;
}

function getRecommendations(type = 'other') {
  const recs = {
    flood: ['Deploy boat rescue teams', 'Set up elevated relief camps', 'Distribute water purification tablets'],
    earthquake: ['Search for survivors in rubble', 'Check gas lines for leaks', 'Set up medical triage'],
    cyclone: ['Secure loose structures', 'Move people to shelters', 'Restore communication lines'],
    landslide: ['Block access roads', 'Check for secondary slides', 'Locate missing persons'],
    tsunami: ['Move inland immediately', 'Check for aftershocks', 'Set up coastal checkpoints'],
    drought: ['Distribute water supplies', 'Set up food distribution', 'Check livestock conditions'],
    other: ['Assess situation', 'Deploy nearest team', 'Report back to HQ']
  };
  return recs[type] || recs.other;
}

module.exports = router;
