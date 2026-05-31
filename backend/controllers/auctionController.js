const Team = require('../models/Team');
const Player = require('../models/Player');
const Bid = require('../models/Bid');
const AuctionHistory = require('../models/AuctionHistory');

// Helper to determine the next bid increment based on the current bid
const getNextIncrement = (currentBid) => {
  if (currentBid < 1.00) return 0.05; // Up to 1 Cr: 5 Lakhs (0.05 Cr)
  if (currentBid < 2.00) return 0.10; // 1 Cr to 2 Cr: 10 Lakhs (0.10 Cr)
  if (currentBid < 5.00) return 0.20; // 2 Cr to 5 Cr: 20 Lakhs (0.20 Cr)
  return 0.50; // 5 Cr and above: 50 Lakhs (0.50 Cr)
};

// @desc    Place a bid on a player
// @route   POST /api/auction/bid
// @access  Public
exports.placeBid = async (req, res) => {
  try {
    const { playerId, teamId } = req.body;

    // 1. Verify player is available
    const player = await Player.findById(playerId);
    if (!player) {
      return res.status(404).json({ message: 'Player not found' });
    }
    if (player.soldStatus !== 'Available') {
      return res.status(400).json({ message: 'Player is not available for auction' });
    }

    // 2. Verify team exists
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // 3. Find or create the active bid session
    let bidSession = await Bid.findOne({ player: playerId });
    if (!bidSession) {
      bidSession = new Bid({ player: playerId, currentHighestBid: 0, highestBidder: null, bidHistory: [] });
    }

    // 4. Calculate next bid amount
    let nextBidAmount;
    if (bidSession.currentHighestBid === 0) {
      nextBidAmount = player.basePrice;
    } else {
      const increment = getNextIncrement(bidSession.currentHighestBid);
      nextBidAmount = Number((bidSession.currentHighestBid + increment).toFixed(2));
    }

    // 5. Check if the team has enough remaining purse
    if (team.remainingPurse < nextBidAmount) {
      return res.status(400).json({ 
        message: `Insufficient funds! ${team.name} has only ${team.remainingPurse} Cr, but next bid requires ${nextBidAmount} Cr.` 
      });
    }

    // 6. Record the bid
    bidSession.currentHighestBid = nextBidAmount;
    bidSession.highestBidder = teamId;
    bidSession.bidHistory.push({
      team: teamId,
      amount: nextBidAmount,
      timestamp: new Date()
    });

    await bidSession.save();

    // Re-populate and return updated bid session
    const updatedSession = await Bid.findById(bidSession._id)
      .populate('highestBidder')
      .populate('bidHistory.team');

    const incrementForNext = getNextIncrement(updatedSession.currentHighestBid);
    const finalNextBid = Number((updatedSession.currentHighestBid + incrementForNext).toFixed(2));

    res.json({
      bidSession: {
        _id: updatedSession._id,
        currentHighestBid: updatedSession.currentHighestBid,
        highestBidder: updatedSession.highestBidder,
        bidHistory: updatedSession.bidHistory,
        nextBid: finalNextBid
      }
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark a player as unsold
// @route   POST /api/auction/unsold
// @access  Public
exports.markUnsold = async (req, res) => {
  try {
    const { playerId } = req.body;

    const player = await Player.findById(playerId);
    if (!player) {
      return res.status(404).json({ message: 'Player not found' });
    }

    // Update status to Unsold
    player.soldStatus = 'Unsold';
    player.soldPrice = 0;
    player.boughtByTeam = null;
    await player.save();

    // Clean up active bid session
    await Bid.deleteOne({ player: playerId });

    res.json({ 
      success: true, 
      message: `${player.name} has been marked as UNSOLD.`,
      player 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Finalize a player sale (Hammer Down)
// @route   POST /api/auction/sold
// @access  Public
exports.finalizeSold = async (req, res) => {
  try {
    const { playerId } = req.body;

    // Find active bid session
    const bidSession = await Bid.findOne({ player: playerId });
    if (!bidSession || !bidSession.highestBidder || bidSession.currentHighestBid === 0) {
      return res.status(400).json({ message: 'Cannot finalize sale. No bids have been placed yet.' });
    }

    const player = await Player.findById(playerId);
    if (!player) {
      return res.status(404).json({ message: 'Player not found' });
    }

    const team = await Team.findById(bidSession.highestBidder);
    if (!team) {
      return res.status(404).json({ message: 'Winning team not found' });
    }

    const finalPrice = bidSession.currentHighestBid;

    // Verify team still has funds (failsafe)
    if (team.remainingPurse < finalPrice) {
      return res.status(400).json({ message: `Failsafe triggered: ${team.name} has insufficient purse to complete the transaction.` });
    }

    // 1. Update Player details
    player.soldStatus = 'Sold';
    player.soldPrice = finalPrice;
    player.boughtByTeam = team._id;
    await player.save();

    // 2. Deduct purse from Team, increment players count
    team.remainingPurse = Number((team.remainingPurse - finalPrice).toFixed(2));
    team.playersPurchased += 1;
    await team.save();

    // 3. Create AuctionHistory entry
    const history = await AuctionHistory.create({
      player: player._id,
      winningTeam: team._id,
      finalPrice: finalPrice
    });

    // 4. Delete the active bid session
    await Bid.deleteOne({ player: playerId });

    // Populate history before sending response
    const populatedHistory = await AuctionHistory.findById(history._id)
      .populate('player')
      .populate('winningTeam');

    res.json({
      success: true,
      message: `${player.name} sold to ${team.name} for ${finalPrice} Cr!`,
      history: populatedHistory
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get auction history
// @route   GET /api/auction/history
// @access  Public
exports.getAuctionHistory = async (req, res) => {
  try {
    const history = await AuctionHistory.find()
      .populate('player')
      .populate('winningTeam')
      .sort({ timestamp: -1 }); // Latest sold players first
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reset simulation (Reset teams, players, bids, and history)
// @route   POST /api/auction/reset
// @access  Public
exports.resetSimulation = async (req, res) => {
  try {
    // 1. Reset all teams
    await Team.updateMany({}, {
      remainingPurse: 120.0,
      playersPurchased: 0
    });

    // 2. Reset all players
    await Player.updateMany({}, {
      soldStatus: 'Available',
      soldPrice: 0,
      boughtByTeam: null
    });

    // 3. Clear active bids and histories
    await Bid.deleteMany({});
    await AuctionHistory.deleteMany({});

    res.json({ success: true, message: 'Simulation has been reset successfully.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
