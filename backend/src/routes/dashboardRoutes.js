const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);

router.get('/stats', dashboardController.getStats);
router.get('/recently-liked', dashboardController.getRecentlyLiked);

module.exports = router;
