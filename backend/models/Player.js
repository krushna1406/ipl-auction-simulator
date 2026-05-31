const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a player name'],
    trim: true,
  },
  role: {
    type: String,
    required: [true, 'Please add a player role'],
    enum: ['Batsman', 'Bowler', 'All-Rounder', 'Wicketkeeper'],
  },
  nationality: {
    type: String,
    required: [true, 'Please add player nationality'],
    enum: ['Indian', 'Overseas'],
  },
  basePrice: {
    type: Number,
    required: [true, 'Please add a base price in Crores'],
  },
  soldStatus: {
    type: String,
    required: true,
    enum: ['Available', 'Sold', 'Unsold'],
    default: 'Available',
  },
  soldPrice: {
    type: Number,
    default: 0,
  },
  boughtByTeam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    default: null,
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Player', playerSchema);
