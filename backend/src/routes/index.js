const express = require('express');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const preferenceRoutes = require('./preferenceRoutes');
const gameRoutes = require('./gameRoutes');
const interactionRoutes = require('./interactionRoutes');
const likedGameRoutes = require('./likedGameRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const { sendSuccess } = require('../utils/apiResponse');

const router = express.Router();

router.get('/health', (_req, res) => {
  return sendSuccess(res, 200, 'GameSwipe API is healthy', {
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/preferences', preferenceRoutes);
router.use('/games', gameRoutes);
router.use('/interactions', interactionRoutes);
router.use('/liked-games', likedGameRoutes);
router.use('/dashboard', dashboardRoutes);

module.exports = router;
