const Item = require('../models/Item');
const User = require('../models/User');
const { runAutoMatch, calculateDistance } = require('../utils/matchEngine');

// @desc    Create a new lost/found item report
// @route   POST /api/items
// @access  Private
const createItem = async (req, res, next) => {
  try {
    const { title, category, type, description, location, dateLostFound, contactInfo, tags } = req.body;

    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      imageUrls = req.files.map((file) => `/uploads/${file.filename}`);
    } else if (req.body.images) {
      imageUrls = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    } else {
      // Default placeholder based on category
      imageUrls = [
        'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80',
      ];
    }

    let parsedLocation = { address: 'Unspecified Location', lat: 40.7128, lng: -74.006, city: 'New York' };
    if (typeof location === 'string') {
      try { parsedLocation = JSON.parse(location); } catch (e) {}
    } else if (location) {
      parsedLocation = location;
    }

    let parsedTags = [];
    if (typeof tags === 'string') {
      parsedTags = tags.split(',').map((t) => t.trim()).filter(Boolean);
    } else if (Array.isArray(tags)) {
      parsedTags = tags;
    }

    const item = await Item.create({
      title,
      category,
      type,
      description,
      images: imageUrls,
      location: parsedLocation,
      dateLostFound: dateLostFound || Date.now(),
      contactInfo: typeof contactInfo === 'string' ? JSON.parse(contactInfo) : contactInfo || {},
      reportedBy: req.user._id,
      tags: parsedTags,
      qrCode: `LF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    });

    // Reward Karma Points
    await User.findByIdAndUpdate(req.user._id, { $inc: { karmaPoints: type === 'found' ? 15 : 5 } });

    // Populate reportedBy
    await item.populate('reportedBy', 'name email avatar phone');

    // Execute Smart Auto Matching in background
    const io = req.app.get('socketio');
    runAutoMatch(item, io);

    res.status(201).json({
      success: true,
      item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all items with search & filters
// @route   GET /api/items
// @access  Public
const getItems = async (req, res, next) => {
  try {
    const { type, category, status, search, lat, lng, radius, startDate, endDate, page = 1, limit = 20 } = req.query;

    let query = {};

    if (type) query.type = type;
    if (category) query.category = category;
    if (status) query.status = status;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
        { 'location.address': { $regex: search, $options: 'i' } },
      ];
    }

    if (startDate || endDate) {
      query.dateLostFound = {};
      if (startDate) query.dateLostFound.$gte = new Date(startDate);
      if (endDate) query.dateLostFound.$lte = new Date(endDate);
    }

    let items = await Item.find(query)
      .populate('reportedBy', 'name email avatar')
      .sort({ createdAt: -1 });

    // Filter by geographic radius if coordinates supplied
    if (lat && lng && radius) {
      const userLat = parseFloat(lat);
      const userLng = parseFloat(lng);
      const maxDistKm = parseFloat(radius);

      items = items.filter((item) => {
        if (!item.location || !item.location.lat) return true;
        const dist = calculateDistance(userLat, userLng, item.location.lat, item.location.lng);
        return dist <= maxDistKm;
      });
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const startIndex = (pageNum - 1) * limitNum;
    const total = items.length;
    const paginatedItems = items.slice(startIndex, startIndex + limitNum);

    res.json({
      success: true,
      count: paginatedItems.length,
      total,
      pages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      items: paginatedItems,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single item details
// @route   GET /api/items/:id
// @access  Public
const getItemById = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate('reportedBy', 'name email avatar phone karmaPoints badges')
      .populate({
        path: 'matchedItems.item',
        populate: { path: 'reportedBy', select: 'name email avatar' },
      });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    // Increment view count
    item.viewCount = (item.viewCount || 0) + 1;
    await item.save();

    res.json({
      success: true,
      item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update item
// @route   PUT /api/items/:id
// @access  Private
const updateItem = async (req, res, next) => {
  try {
    let item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    // Verify ownership or admin role
    if (item.reportedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this item' });
    }

    item = await Item.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('reportedBy', 'name email avatar');

    res.json({
      success: true,
      item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete item
// @route   DELETE /api/items/:id
// @access  Private
const deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    if (item.reportedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this item' });
    }

    await item.deleteOne();

    res.json({
      success: true,
      message: 'Item removed successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle bookmark/save item
// @route   POST /api/items/:id/bookmark
// @access  Private
const toggleBookmark = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const itemId = req.params.id;

    const index = user.savedItems.indexOf(itemId);
    let isSaved = false;

    if (index > -1) {
      user.savedItems.splice(index, 1);
    } else {
      user.savedItems.push(itemId);
      isSaved = true;
    }

    await user.save();

    res.json({
      success: true,
      isSaved,
      savedItems: user.savedItems,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Gamification Leaderboard
// @route   GET /api/items/leaderboard
// @access  Public
const getLeaderboard = async (req, res, next) => {
  try {
    const topSamaritans = await User.find()
      .select('name avatar karmaPoints badges createdAt')
      .sort({ karmaPoints: -1 })
      .limit(10);

    res.json({
      success: true,
      leaderboard: topSamaritans,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
  toggleBookmark,
  getLeaderboard,
};
