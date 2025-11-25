const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Agency = require('../models/Agency');
const Reclamation = require('../models/Reclamation');

const router = express.Router();

router.get('/users', authenticate, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/agencies', authenticate, authorize('admin'), async (req, res) => {
  try {
    const agencies = await Agency.find();
    res.json(agencies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/reclamations', authenticate, authorize('admin'), async (req, res) => {
  try {
    const reclamations = await Reclamation.find().populate('user', 'name email');
    res.json(reclamations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/reclamations/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const reclamation = await Reclamation.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!reclamation) {
      return res.status(404).json({ message: 'Reclamation not found' });
    }
    res.json(reclamation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/users/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/agencies/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const agency = await Agency.findByIdAndDelete(req.params.id);
    if (!agency) {
      return res.status(404).json({ message: 'Agency not found' });
    }
    res.json({ message: 'Agency deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
