const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect, hqOnly } = require('../middleware/auth');

// Get all tasks with pagination
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'volunteer') query.assignedTo = req.user._id;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const [tasks, total] = await Promise.all([
      Task.find(query)
        .populate('assignedTo', 'name email status')
        .populate('createdBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Task.countDocuments(query)
    ]);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create task (HQ only)
router.post('/', protect, hqOnly, async (req, res) => {
  try {
    const { title, description, disasterType, priority, location } = req.body;
    if (!title || !location?.lat || !location?.lng)
      return res.status(400).json({ message: 'title and location (lat, lng) are required' });

    const task = await Task.create({ title, description, disasterType, priority, location, createdBy: req.user._id });
    const populated = await task.populate('createdBy', 'name');

    req.io.emit('task_created', populated);
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Assign task to volunteer (HQ only)
router.put('/:id/assign', protect, hqOnly, async (req, res) => {
  try {
    const { volunteerId } = req.body;
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { assignedTo: volunteerId, status: 'assigned' },
      { new: true }
    ).populate('assignedTo', 'name email');

    req.io.to(volunteerId).emit('task_assigned', task);
    req.io.emit('task_updated', task);
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update task status (volunteer)
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const update = { status };
    if (status === 'completed') update.completedAt = new Date();

    const task = await Task.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('assignedTo', 'name email');

    req.io.emit('task_updated', task);
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete task (HQ only)
router.delete('/:id', protect, hqOnly, async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    req.io.emit('task_deleted', { taskId: req.params.id });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
