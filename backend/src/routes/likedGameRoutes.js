const express = require('express');
const likedGameController = require('../controllers/likedGameController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);

router.get('/', likedGameController.getLikedGames);
router.delete('/:gameId', likedGameController.removeLikedGame);

module.exports = router;
