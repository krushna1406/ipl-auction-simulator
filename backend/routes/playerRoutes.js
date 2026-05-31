const express = require('express');
const router = express.Router();
const { getPlayers, getCurrentPlayer, getUnsoldPlayers } = require('../controllers/playerController');

router.get('/', getPlayers);
router.get('/current', getCurrentPlayer);
router.get('/unsold', getUnsoldPlayers);

module.exports = router;
