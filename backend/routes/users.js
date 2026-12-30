const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, hqOnly } = require('../middleware/auth');

// Get all volunteers (HQ only)
router.get('/volunteers', protect, hqOnly, async (req, res) => {
  try {
    const volunteers = await User.find({ role: 'volunteer' }).select('-password');
    res.json(volunteers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update volunteer location (volunteer sends GPS)
router.put('/location', protect, async (req, res) => {
  try {
    const { lat, lng } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { location: { lat, lng, updatedAt: new Date() } },
      { new: true }
    ).select('-password');

    req.io.emit('volunteer_location_update', {
      userId: user._id,
      name: user.name,
      location: user.location,
      status: user.status
    });

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update status
router.put('/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { status },
      { new: true }
    ).select('-password');

    req.io.emit('volunteer_status_update', { userId: user._id, status: user.status });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
