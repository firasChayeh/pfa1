const express = require('express');
const { authenticate } = require('../middleware/auth');
const Reclamation = require('../models/Reclamation');
const multer = require('multer');
const path = require('path');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

// Get user's reclamations
router.get('/', authenticate, async (req, res) => {
  try {
    const reclamations = await Reclamation.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(reclamations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new reclamation
router.post('/', authenticate, async (req, res) => {
  console.log('Reclamation creation request body:', req.body);

  try {
    const {
      nom,
      prenom,
      telephone,
      email,
      type_reclamation,
      description,
      agency_id
    } = req.body;

    const mongoose = require('mongoose');

    // Validate required fields
    if (!description || !type_reclamation) {
      return res.status(400).json({ message: 'Description and category are required' });
    }

    // Validate agency_id to be a valid ObjectId or null
    let validAgencyId = null;
    if (agency_id && mongoose.Types.ObjectId.isValid(agency_id)) {
      validAgencyId = agency_id;
    }

    // Map frontend fields to backend model fields
    const reclamationData = {
      user: req.user.id,
      subject: `${prenom} ${nom}`, // Use full name as subject
      description,
      category: mapCategory(type_reclamation),
      priority: 'Medium',
      status: 'Pending',
      telephone,
      email,
      agency: validAgencyId,
      attachments: []
    };

    // Create and save reclamation
    const reclamation = new Reclamation(reclamationData);
    let savedReclamation;
    try {
      savedReclamation = await reclamation.save();
      await savedReclamation.populate('user', 'name email');
      console.log('Reclamation saved successfully:', savedReclamation);
    } catch (saveError) {
      console.error('Error saving reclamation:', saveError);
      return res.status(500).json({ message: 'Failed to save reclamation', error: saveError.message });
    }

    res.status(201).json(savedReclamation);

  } catch (error) {
    console.error('Error saving reclamation:', error);
    res.status(400).json({ message: error.message });
  }
});

// Helper function to map frontend category to backend enum
function mapCategory(inputCategory) {
  switch (inputCategory.toLowerCase()) {
    case 'internet':
    case 'problème internet':
      return 'Internet';

    case 'mobile':
    case 'problème mobile':
      return 'Mobile';

    case 'fixe':
    case 'problème ligne fixe':
      return 'Fixed Line';

    case 'tv':
      return 'TV';

    case 'facture':
    case 'problème facturation':
      return 'Billing';

    case 'technical support':
    case 'support technique':
      return 'Technical Support';

    case 'service':
    case 'qualité de service':
      return 'Other';

    case 'autre':
      return 'Other';

    default:
      return 'Other';
  }
}

// Get reclamation by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const reclamation = await Reclamation.findById(req.params.id).populate('user', 'name email');
    if (!reclamation) {
      return res.status(404).json({ message: 'Reclamation not found' });
    }
    // Check if user owns this reclamation or is admin
    if (reclamation.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(reclamation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update reclamation
router.put('/:id', authenticate, async (req, res) => {
  try {
    const reclamation = await Reclamation.findById(req.params.id);
    if (!reclamation) {
      return res.status(404).json({ message: 'Reclamation not found' });
    }
    // Check if user owns this reclamation
    if (reclamation.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedReclamation = await Reclamation.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedReclamation);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete reclamation
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const reclamation = await Reclamation.findById(req.params.id);
    if (!reclamation) {
      return res.status(404).json({ message: 'Reclamation not found' });
    }
    // Check if user owns this reclamation
    if (reclamation.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Reclamation.findByIdAndDelete(req.params.id);
    res.json({ message: 'Reclamation deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
