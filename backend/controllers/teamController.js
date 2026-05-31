const Team = require('../models/Team');
const Player = require('../models/Player');

// @desc    Get all teams
// @route   GET /api/teams
// @access  Public
exports.getTeams = async (req, res) => {
  try {
    const teams = await Team.find().sort({ name: 1 });
    res.json(teams);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get squad of a team
// @route   GET /api/teams/:id/squad
// @access  Public
exports.getTeamSquad = async (req, res) => {
  try {
    const teamId = req.params.id;
    
    // Check if team exists
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Find players sold to this team
    const squad = await Player.find({ boughtByTeam: teamId, soldStatus: 'Sold' });
    
    res.json({
      team,
      squad
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
