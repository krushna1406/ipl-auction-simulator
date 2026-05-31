const express = require('express');
const router = express.Router();
const { placeBid, markUnsold, finalizeSold, getAuctionHistory, resetSimulation } = require('../controllers/auctionController');

router.post('/bid', placeBid);
router.post('/unsold', markUnsold);
router.post('/sold', finalizeSold);
router.post('/reset', resetSimulation);
router.get('/history', getAuctionHistory);

module.exports = router;
