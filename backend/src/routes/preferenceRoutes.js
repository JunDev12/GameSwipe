const express = require('express');
const preferenceController = require('../controllers/preferenceController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/authMiddleware');
const { preferencesSchema } = require('../utils/validators');

const router = express.Router();

router.use(requireAuth);

router.get('/', preferenceController.getPreferences);
router.post('/', validate(preferencesSchema), preferenceController.createPreferences);
router.put('/', validate(preferencesSchema), preferenceController.updatePreferences);

module.exports = router;
