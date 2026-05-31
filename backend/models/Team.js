const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a team name'],
    unique: true,
    trim: true,
  },
  code: {
    type: String,
    required: [true, 'Please add a team code (e.g., MI, CSK)'],
    unique: true,
    uppercase: true,
    trim: true,
  },
  remainingPurse: {
    type: Number,
    required: true,
    default: 120.0, // Represents 120 Crores
  },
  playersPurchased: {
    type: Number,
    required: true,
    default: 0,
  },
  primaryColor: {
    type: String,
    default: '#1E3A8A', // Tailwind blue-900 default
  },
  secondaryColor: {
    type: String,
    default: '#F59E0B', // Tailwind amber-500 default
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Team', teamSchema);
