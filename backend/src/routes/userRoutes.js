const express = require('express');
const userController = require('../controllers/userController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/authMiddleware');
const { updateProfileSchema } = require('../utils/validators');

const router = express.Router();

router.use(requireAuth);

router.get('/profile', userController.getProfile);
router.put('/profile', validate(updateProfileSchema), userController.updateProfile);
router.delete('/account', userController.deleteAccount);

module.exports = router;
