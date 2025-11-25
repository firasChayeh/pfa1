const mongoose = require('mongoose');

const agencySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Agency name is required'],
    trim: true,
    maxlength: [100, 'Agency name cannot be more than 100 characters']
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    validate: {
      validator: function(phone) {
        return /^\+216\d{8}$/.test(phone);
      },
      message: 'Please enter a valid Tunisian phone number (+216XXXXXXXX)'
    }
  },
  email: {
    type: String,
    lowercase: true,
    validate: {
      validator: function(email) {
        return !email || /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email);
      },
      message: 'Please enter a valid email'
    }
  },
  governorate: {
    type: String,
    required: [true, 'Governorate is required'],
    enum: ['Kef', 'Tunis', 'Sfax', 'Sousse', 'Gabes', 'Bizerte', 'Nabeul', 'Monastir', 'Kairouan', 'Béja', 'Jendouba', 'Zaghouan', 'Siliana', 'Kasserine', 'Sidi Bouzid', 'Tozeur', 'Gafsa', 'Kebili', 'Tataouine', 'Medenine', 'Ariana', 'Ben Arous', 'Manouba', 'Mahdia']
  },
  delegation: {
    type: String,
    required: [true, 'Delegation is required'],
    trim: true
  },
  latitude: {
    type: Number,
    required: [true, 'Latitude is required'],
    min: [-90, 'Latitude must be between -90 and 90'],
    max: [90, 'Latitude must be between -90 and 90']
  },
  longitude: {
    type: Number,
    required: [true, 'Longitude is required'],
    min: [-180, 'Longitude must be between -180 and 180'],
    max: [180, 'Longitude must be between -180 and 180']
  },
  services: [{
    type: String,
    enum: ['Internet', 'Mobile', 'Fixed Line', 'TV', 'Business Solutions', 'Technical Support']
  }],
  openingHours: {
    monday: { open: String, close: String },
    tuesday: { open: String, close: String },
    wednesday: { open: String, close: String },
    thursday: { open: String, close: String },
    friday: { open: String, close: String },
    saturday: { open: String, close: String },
    sunday: { open: String, close: String }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update updatedAt on save
agencySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for geospatial queries
agencySchema.index({ latitude: 1, longitude: 1 });

module.exports = mongoose.model('Agency', agencySchema);
