const express = require('express');
const router = express.Router();
const SOS = require('../models/SOS');
const User = require('../models/User');
const { protect, hqOnly } = require('../middleware/auth');

// Send SOS (volunteer)
router.post('/', protect, async (req, res) => {
  try {
    const { lat, lng, message } = req.body;
    const sos = await SOS.create({
      volunteer: req.user._id,
      location: { lat, lng },
      message: message || 'Volunteer needs immediate help!'
    });

    await User.findByIdAndUpdate(req.user._id, { status: 'in_danger' });

    const populated = await sos.populate('volunteer', 'name email phone');
    req.io.emit('sos_alert', populated);
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all active SOS (HQ)
router.get('/', protect, hqOnly, async (req, res) => {
  try {
    const alerts = await SOS.find({ status: 'active' })
      .populate('volunteer', 'name email phone location')
      .sort({ createdAt: -1 });
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Respond to SOS (HQ)
router.put('/:id/respond', protect, hqOnly, async (req, res) => {
  try {
    const sos = await SOS.findByIdAndUpdate(
      req.params.id,
      { status: 'responded', respondedBy: req.user._id },
      { new: true }
    ).populate('volunteer', 'name email');

    req.io.emit('sos_responded', sos);
    res.json(sos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Resolve SOS
router.put('/:id/resolve', protect, hqOnly, async (req, res) => {
  try {
    const sos = await SOS.findByIdAndUpdate(
      req.params.id,
      { status: 'resolved', resolvedAt: new Date() },
      { new: true }
    );
    await User.findByIdAndUpdate(sos.volunteer, { status: 'available' });
    req.io.emit('sos_resolved', { sosId: sos._id });
    res.json(sos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
