const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Not authorized, no token' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ success: false, message: 'Not authorized, user not found' });
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

function getRole(document, userId) {
  if (!document || !userId) return null;
  const uid = userId.toString();
  const ownerId = (document.owner?._id || document.owner).toString();
  if (ownerId === uid) return 'owner';

  const match = (document.collaborators || []).find(
    (c) => (c.user?._id || c.user).toString() === uid
  );
  return match ? match.role : null;
}

module.exports = { protect, getRole };
