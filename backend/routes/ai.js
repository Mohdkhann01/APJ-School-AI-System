const express = require('express');
const { askChatbot, generateNotice } = require('../controllers/ai');

const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

router.post('/chat', protect, askChatbot);
router.post('/notice', protect, authorize('admin', 'teacher'), generateNotice);

module.exports = router;
