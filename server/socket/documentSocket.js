const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Document = require('../models/Document');
const User = require('../models/User');
const { getRole } = require('../middleware/auth');

async function emitPresence(io, room, excludeSocketId = null) {
  const sockets = await io.in(room).fetchSockets();
  const seen = new Map();

  for (const s of sockets) {
    if (excludeSocketId && s.id === excludeSocketId) continue;
    if (s.user && !seen.has(s.user.userId)) {
      seen.set(s.user.userId, { userId: s.user.userId, name: s.user.name });
    }
  }

  io.to(room).emit('presence', Array.from(seen.values()));
}

function registerDocumentSocket(io) {
  // Verify JWT from handshake auth
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error('Authentication error: token required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) {
        return next(new Error('Authentication error: user not found'));
      }

      socket.user = {
        userId: user._id.toString(),
        name: user.name,
      };
      next();
    } catch (_err) {
      next(new Error('Authentication error: invalid token'));
    }
  });

  io.on('connection', (socket) => {
    if (socket.user?.userId) {
      socket.join(`user:${socket.user.userId}`);
    }

    socket.on('join-document', async (docId, callback) => {
      try {
        if (!docId || !mongoose.Types.ObjectId.isValid(docId)) {
          if (typeof callback === 'function') {
            callback({ ok: false, message: 'No access' });
          }
          return;
        }

        const doc = await Document.findById(docId).populate('lastEditedBy', 'name');
        const role = getRole(doc, socket.user.userId);
        if (!doc || !role) {
          if (typeof callback === 'function') {
            callback({ ok: false, message: 'No access' });
          }
          return;
        }

        // Leave any previous document room
        if (socket.currentRoom) {
          const prevRoom = socket.currentRoom;
          await socket.leave(prevRoom);
          socket.currentRoom = null;
          socket.currentDocId = null;
          socket.role = null;
          await emitPresence(io, prevRoom);
        }

        const room = `doc:${docId}`;
        await socket.join(room);
        socket.currentDocId = docId;
        socket.currentRoom = room;
        socket.role = role;

        if (typeof callback === 'function') {
          callback({
            ok: true,
            title: doc.title,
            content: doc.content,
            role,
            lastEditedBy: doc.lastEditedBy?.name || null,
            updatedAt: doc.updatedAt,
          });
        }

        await emitPresence(io, room);
      } catch (_err) {
        if (typeof callback === 'function') {
          callback({ ok: false, message: 'No access' });
        }
      }
    });

    socket.on('send-changes', (delta) => {
      if (!socket.currentRoom) return;
      if (socket.role !== 'owner' && socket.role !== 'editor') return;
      socket.to(socket.currentRoom).emit('receive-changes', delta);
    });

    socket.on('typing', () => {
      if (!socket.currentRoom || !socket.user) return;
      if (socket.role !== 'owner' && socket.role !== 'editor') return;
      socket.to(socket.currentRoom).emit('user-typing', {
        userId: socket.user.userId,
        name: socket.user.name,
      });
    });

    socket.on('save-document', async (content) => {
      try {
        if (!socket.currentDocId) return;
        if (socket.role !== 'owner' && socket.role !== 'editor') return;
        await Document.findByIdAndUpdate(socket.currentDocId, {
          content,
          lastEditedBy: socket.user.userId,
        });
      } catch (_err) {
        // Ignore save errors on socket to avoid crashing process
      }
    });

    socket.on('title-change', async (title) => {
      try {
        if (!socket.currentDocId || !socket.currentRoom) return;
        if (socket.role !== 'owner' && socket.role !== 'editor') return;
        if (typeof title !== 'string') return;

        const trimmed = title.trim();
        if (!trimmed || trimmed.length > 100) return;

        await Document.findByIdAndUpdate(socket.currentDocId, { title: trimmed });
        socket.to(socket.currentRoom).emit('title-updated', trimmed);
      } catch (_err) {
        // Ignore save errors on socket
      }
    });

    socket.on('leave-document', async () => {
      if (!socket.currentRoom) return;
      const room = socket.currentRoom;
      await socket.leave(room);
      socket.currentRoom = null;
      socket.currentDocId = null;
      socket.role = null;
      await emitPresence(io, room);
    });

    socket.on('disconnect', async () => {
      if (!socket.currentRoom) return;
      const room = socket.currentRoom;
      socket.currentRoom = null;
      socket.currentDocId = null;
      socket.role = null;
      await emitPresence(io, room, socket.id);
    });
  });
}

module.exports = registerDocumentSocket;
