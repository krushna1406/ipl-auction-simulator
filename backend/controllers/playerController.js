const Player = require('../models/Player');
const Bid = require('../models/Bid');

// Helper to determine the next bid increment based on the current bid
const getNextIncrement = (currentBid) => {
  if (currentBid < 1.00) return 0.05; // Up to 1 Cr: 5 Lakhs (0.05 Cr)
  if (currentBid < 2.00) return 0.10; // 1 Cr to 2 Cr: 10 Lakhs (0.10 Cr)
  if (currentBid < 5.00) return 0.20; // 2 Cr to 5 Cr: 20 Lakhs (0.20 Cr)
  return 0.50; // 5 Cr and above: 50 Lakhs (0.50 Cr)
};

// @desc    Get all players
// @route   GET /api/players
// @access  Public
exports.getPlayers = async (req, res) => {
  try {
    const players = await Player.find().populate('boughtByTeam');
    res.json(players);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current available player for auction
// @route   GET /api/players/current
// @access  Public
exports.getCurrentPlayer = async (req, res) => {
  try {
    // Find the first player with status 'Available' (ordered by insertion order)
    const player = await Player.findOne({ soldStatus: 'Available' }).sort({ createdAt: 1 });
    
    if (!player) {
      return res.json({ message: 'No more players available for auction', player: null });
    }

    // Check if there is an active bid session for this player
    let bidSession = await Bid.findOne({ player: player._id })
      .populate('highestBidder')
      .populate('bidHistory.team');

    if (!bidSession) {
      // If no active session, create one
      bidSession = await Bid.create({
        player: player._id,
        currentHighestBid: 0,
        highestBidder: null,
        bidHistory: []
      });
    }

    // Calculate next required bid
    let nextBid;
    if (bidSession.currentHighestBid === 0) {
      nextBid = player.basePrice;
    } else {
      const increment = getNextIncrement(bidSession.currentHighestBid);
      nextBid = Number((bidSession.currentHighestBid + increment).toFixed(2));
    }

    res.json({
      player,
      bidSession: {
        _id: bidSession._id,
        currentHighestBid: bidSession.currentHighestBid,
        highestBidder: bidSession.highestBidder,
        bidHistory: bidSession.bidHistory,
        nextBid
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all unsold players
// @route   GET /api/players/unsold
// @access  Public
exports.getUnsoldPlayers = async (req, res) => {
  try {
    const unsoldPlayers = await Player.find({ soldStatus: 'Unsold' });
    res.json(unsoldPlayers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
