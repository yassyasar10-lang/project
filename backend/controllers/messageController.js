const Message = require('../models/Message');
const Notification = require('../models/Notification');
const Item = require('../models/Item');

// @desc    Get chat history for an item
// @route   GET /api/messages/:itemId/:otherUserId
// @access  Private
const getChatHistory = async (req, res, next) => {
  try {
    const { itemId, otherUserId } = req.params;

    const messages = await Message.find({
      item: itemId,
      $or: [
        { sender: req.user._id, receiver: otherUserId },
        { sender: otherUserId, receiver: req.user._id },
      ],
    })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .sort({ createdAt: 1 });

    // Mark messages from other user as read
    await Message.updateMany(
      { item: itemId, sender: otherUserId, receiver: req.user._id, isRead: false },
      { isRead: true }
    );

    res.json({
      success: true,
      messages,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res, next) => {
  try {
    const { itemId, receiverId, content } = req.body;

    if (!itemId || !receiverId || !content) {
      return res.status(400).json({ success: false, message: 'Item, receiver, and content are required' });
    }

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    const message = await Message.create({
      item: itemId,
      sender: req.user._id,
      receiver: receiverId,
      content,
    });

    await message.populate('sender', 'name avatar');
    await message.populate('receiver', 'name avatar');

    const io = req.app.get('socketio');
    if (io) {
      io.to(`chat_${itemId}_${receiverId}`).emit('new_message', message);
      io.to(`user_${receiverId}`).emit('chat_notification', {
        senderName: req.user.name,
        itemTitle: item.title,
        message,
      });
    }

    // Create notification
    await Notification.create({
      user: receiverId,
      sender: req.user._id,
      type: 'chat_message',
      title: `💬 New message from ${req.user.name}`,
      message: content.length > 50 ? `${content.substring(0, 50)}...` : content,
      relatedItem: itemId,
    });

    res.status(201).json({
      success: true,
      message,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getChatHistory,
  sendMessage,
};
