const express = require('express');
const router = express.Router();
const { getTeams, getTeamSquad } = require('../controllers/teamController');

router.get('/', getTeams);
router.get('/:id/squad', getTeamSquad);

module.exports = router;
