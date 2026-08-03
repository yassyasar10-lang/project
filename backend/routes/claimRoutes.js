const express = require('express');
const router = express.Router();
const {
  createClaim,
  getClaimsForItem,
  getUserClaims,
  updateClaimStatus,
} = require('../controllers/claimController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/', protect, upload.array('proofImages', 3), createClaim);
router.get('/user', protect, getUserClaims);
router.get('/item/:itemId', protect, getClaimsForItem);
router.put('/:id/status', protect, updateClaimStatus);

module.exports = router;
