const Claim = require('../models/Claim');
const Item = require('../models/Item');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Submit a claim for an item
// @route   POST /api/claims
// @access  Private
const createClaim = async (req, res, next) => {
  try {
    const { itemId, proofDescription } = req.body;

    const item = await Item.findById(itemId).populate('reportedBy');

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    if (item.reportedBy._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot claim your own reported item' });
    }

    // Check if user already submitted a pending claim for this item
    const existingClaim = await Claim.findOne({ item: itemId, claimant: req.user._id, status: 'pending' });
    if (existingClaim) {
      return res.status(400).json({ success: false, message: 'You already have a pending claim for this item' });
    }

    let proofImages = [];
    if (req.files && req.files.length > 0) {
      proofImages = req.files.map((file) => `/uploads/${file.filename}`);
    } else if (req.body.proofImages) {
      proofImages = Array.isArray(req.body.proofImages) ? req.body.proofImages : [req.body.proofImages];
    }

    const claim = await Claim.create({
      item: itemId,
      claimant: req.user._id,
      proofDescription,
      proofImages,
    });

    await claim.populate('claimant', 'name email avatar phone');
    await claim.populate('item', 'title category images type status');

    // Create Notification for the Item Poster
    const notification = await Notification.create({
      user: item.reportedBy._id,
      sender: req.user._id,
      type: 'claim_received',
      title: '📁 New Item Ownership Claim Received',
      message: `${req.user.name} submitted a claim verification for "${item.title}".`,
      relatedItem: item._id,
      relatedClaim: claim._id,
    });

    // Real-time socket event
    const io = req.app.get('socketio');
    if (io) {
      io.to(`user_${item.reportedBy._id}`).emit('notification', notification);
    }

    res.status(201).json({
      success: true,
      claim,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get claims for a specific item (for item reporter or admin)
// @route   GET /api/claims/item/:itemId
// @access  Private
const getClaimsForItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.itemId);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    if (item.reportedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view claims for this item' });
    }

    const claims = await Claim.find({ item: req.params.itemId })
      .populate('claimant', 'name email avatar phone karmaPoints')
      .populate('item', 'title category type status')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: claims.length,
      claims,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's submitted claims
// @route   GET /api/claims/user
// @access  Private
const getUserClaims = async (req, res, next) => {
  try {
    const claims = await Claim.find({ claimant: req.user._id })
      .populate('item')
      .populate('reviewedBy', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: claims.length,
      claims,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update claim status (Approve or Reject)
// @route   PUT /api/claims/:id/status
// @access  Private
const updateClaimStatus = async (req, res, next) => {
  try {
    const { status, reviewerNotes } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be approved or rejected' });
    }

    const claim = await Claim.findById(req.params.id)
      .populate('item')
      .populate('claimant', 'name email avatar karmaPoints');

    if (!claim) {
      return res.status(404).json({ success: false, message: 'Claim not found' });
    }

    const item = claim.item;

    if (item.reportedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to review this claim' });
    }

    claim.status = status;
    claim.reviewerNotes = reviewerNotes || '';
    claim.reviewedBy = req.user._id;
    claim.reviewedAt = Date.now();
    await claim.save();

    if (status === 'approved') {
      // Mark item as claimed/returned
      item.status = 'returned';
      item.claimedBy = claim.claimant._id;
      await item.save();

      // Award Badges & Karma Points to Claimant & Finder
      await User.findByIdAndUpdate(claim.claimant._id, {
        $inc: { karmaPoints: 25 },
        $addToSet: {
          badges: {
            title: 'Reunited Samaritan',
            description: 'Successfully verified ownership and recovered an item',
            icon: '🎉',
          },
        },
      });

      await User.findByIdAndUpdate(item.reportedBy, {
        $inc: { karmaPoints: 50 },
        $addToSet: {
          badges: {
            title: 'Good Samaritan Hero',
            description: 'Helped return a lost item to its rightful owner',
            icon: '🏆',
          },
        },
      });
    }

    // Create Notification for claimant
    const notification = await Notification.create({
      user: claim.claimant._id,
      sender: req.user._id,
      type: status === 'approved' ? 'claim_approved' : 'claim_rejected',
      title: status === 'approved' ? '🎉 Claim Approved!' : '❌ Claim Update',
      message:
        status === 'approved'
          ? `Your claim for "${item.title}" was approved! Contact the poster to arrange pickup.`
          : `Your claim for "${item.title}" was rejected. Notes: ${reviewerNotes || 'Insufficient proof'}`,
      relatedItem: item._id,
      relatedClaim: claim._id,
    });

    const io = req.app.get('socketio');
    if (io) {
      io.to(`user_${claim.claimant._id}`).emit('notification', notification);
    }

    res.json({
      success: true,
      claim,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createClaim,
  getClaimsForItem,
  getUserClaims,
  updateClaimStatus,
};
