const express = require('express');
const gameController = require('../controllers/gameController');
const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');
const { refreshLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.get('/', optionalAuth, gameController.listGames);
// Register static paths BEFORE /:id so Express never matches "recommendations" as an id
router.get('/recommendations', requireAuth, gameController.getRecommendations);
router.post('/refresh', requireAuth, refreshLimiter, gameController.refreshRecommendations);
router.get('/:id', optionalAuth, gameController.getGameById);

module.exports = router;
