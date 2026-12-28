const express = require('express');
const interactionController = require('../controllers/interactionController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/authMiddleware');
const { interactionSchema } = require('../utils/validators');

const router = express.Router();

router.use(requireAuth);

router.post('/like', validate(interactionSchema), interactionController.likeGame);
router.post('/skip', validate(interactionSchema), interactionController.skipGame);
router.get('/history', interactionController.getHistory);

module.exports = router;
