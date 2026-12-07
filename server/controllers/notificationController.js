const Notification = require('../models/Notification');

let ioInstance = null;

function setIo(io) {
  ioInstance = io;
}

async function createNotification(userId, type, message, documentId) {
  const notification = await Notification.create({
    user: userId,
    type,
    message,
    document: documentId,
  });

  if (ioInstance) {
    ioInstance.to(`user:${userId.toString()}`).emit('notification', notification);
  }

  return notification;
}

async function getNotifications(req, res, next) {
  try {
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30),
      Notification.countDocuments({ user: req.user._id, read: false }),
    ]);

    res.status(200).json({
      success: true,
      message: 'Notifications fetched',
      data: {
        notifications,
        unreadCount,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function markNotificationRead(req, res, next) {
  try {
    const existing = await Notification.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    if (existing.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (!existing.read) {
      existing.read = true;
      await existing.save();
    }

    const unreadCount = await Notification.countDocuments({
      user: req.user._id,
      read: false,
    });

    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      data: {
        notification: existing,
        unreadCount,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function markAllNotificationsRead(req, res, next) {
  try {
    await Notification.updateMany(
      { user: req.user._id, read: false },
      { $set: { read: true } }
    );

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
      data: {
        unreadCount: 0,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  setIo,
  createNotification,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
};
