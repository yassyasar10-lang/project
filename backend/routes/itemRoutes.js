const express = require('express');
const router = express.Router();
const {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
  toggleBookmark,
  getLeaderboard,
} = require('../controllers/itemController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/leaderboard', getLeaderboard);
router.get('/', getItems);
router.get('/:id', getItemById);
router.post('/', protect, upload.array('images', 5), createItem);
router.put('/:id', protect, updateItem);
router.delete('/:id', protect, deleteItem);
router.post('/:id/bookmark', protect, toggleBookmark);

module.exports = router;
