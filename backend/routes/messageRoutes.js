const express = require('express');
const router = express.Router();
const { getChatHistory, sendMessage } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.get('/:itemId/:otherUserId', protect, getChatHistory);
router.post('/', protect, sendMessage);

module.exports = router;
