const express = require('express');
const router = express.Router();
const Resource = require('../models/Resource');
const ResourceRequest = require('../models/ResourceRequest');
const { protect, hqOnly } = require('../middleware/auth');

// Get all resources
router.get('/', protect, async (req, res) => {
  try {
    const resources = await Resource.find().populate('assignedTo', 'name');
    res.json(resources);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add resource (HQ)
router.post('/', protect, hqOnly, async (req, res) => {
  try {
    const resource = await Resource.create({ ...req.body, managedBy: req.user._id });
    req.io.emit('resource_updated', resource);
    res.status(201).json(resource);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update resource
router.put('/:id', protect, hqOnly, async (req, res) => {
  try {
    const resource = await Resource.findByIdAndUpdate(req.params.id, req.body, { new: true });
    req.io.emit('resource_updated', resource);
    res.json(resource);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Volunteer requests a resource
router.post('/request', protect, async (req, res) => {
  try {
    const { resourceName, category, quantity, unit, urgency, reason } = req.body;
    if (!resourceName || !quantity) return res.status(400).json({ message: 'resourceName and quantity are required' });

    const request = await ResourceRequest.create({
      requestedBy: req.user._id,
      resourceName, category, quantity, unit, urgency, reason
    });
    const populated = await request.populate('requestedBy', 'name email');
    req.io.to('hq').emit('resource_request', populated);
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all resource requests (HQ)
router.get('/requests', protect, hqOnly, async (req, res) => {
  try {
    const requests = await ResourceRequest.find()
      .populate('requestedBy', 'name email phone')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Approve resource request (HQ)
router.put('/requests/:id/approve', protect, hqOnly, async (req, res) => {
  try {
    const request = await ResourceRequest.findByIdAndUpdate(
      req.params.id,
      { status: 'approved', reviewedBy: req.user._id, reviewNote: req.body.note || '' },
      { new: true }
    ).populate('requestedBy', 'name email');

    req.io.to(request.requestedBy._id.toString()).emit('resource_request_update', request);
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Reject resource request (HQ)
router.put('/requests/:id/reject', protect, hqOnly, async (req, res) => {
  try {
    const request = await ResourceRequest.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected', reviewedBy: req.user._id, reviewNote: req.body.note || '' },
      { new: true }
    ).populate('requestedBy', 'name email');

    req.io.to(request.requestedBy._id.toString()).emit('resource_request_update', request);
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
