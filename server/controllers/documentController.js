const Document = require('../models/Document');
const User = require('../models/User');
const { getRole } = require('../middleware/auth');

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function getDocuments(req, res, next) {
  try {
    const { type, search } = req.query;
    const filter = {};

    if (type === 'mine') {
      filter.owner = req.user._id;
    } else if (type === 'shared') {
      filter['collaborators.user'] = req.user._id;
    } else {
      filter.$or = [{ owner: req.user._id }, { 'collaborators.user': req.user._id }];
    }

    if (typeof search === 'string' && search.trim()) {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    const docs = await Document.find(filter)
      .select('-content')
      .populate('owner', 'name')
      .sort({ updatedAt: -1 });

    const data = docs.map((doc) => ({
      _id: doc._id,
      title: doc.title,
      updatedAt: doc.updatedAt,
      owner: {
        _id: doc.owner._id,
        name: doc.owner.name,
      },
      collaboratorCount: doc.collaborators.length,
      role: getRole(doc, req.user._id),
    }));

    res.status(200).json({
      success: true,
      message: 'Documents fetched',
      data,
    });
  } catch (err) {
    next(err);
  }
}

async function createDocument(req, res, next) {
  try {
    const rawTitle = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const title = rawTitle || 'Untitled Document';

    const doc = await Document.create({
      title,
      owner: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Document created',
      data: doc,
    });
  } catch (err) {
    next(err);
  }
}

async function getDocumentById(req, res, next) {
  try {
    const doc = await Document.findById(req.params.id)
      .select('-content')
      .populate('owner', 'name email')
      .populate('collaborators.user', 'name email');

    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    const role = getRole(doc, req.user._id);
    if (!role) {
      return res.status(403).json({ success: false, message: 'No access to this document' });
    }

    res.status(200).json({
      success: true,
      message: 'Document fetched',
      data: {
        _id: doc._id,
        title: doc.title,
        owner: doc.owner,
        collaborators: doc.collaborators,
        role,
        updatedAt: doc.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function updateDocumentTitle(req, res, next) {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    const role = getRole(doc, req.user._id);
    if (role !== 'owner' && role !== 'editor') {
      return res
        .status(403)
        .json({ success: false, message: 'Only owner or editor can rename this document' });
    }

    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    if (!title) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }
    if (title.length > 100) {
      return res
        .status(400)
        .json({ success: false, message: 'Title cannot exceed 100 characters' });
    }

    doc.title = title;
    await doc.save();

    res.status(200).json({
      success: true,
      message: 'Document updated',
      data: {
        _id: doc._id,
        title: doc.title,
        updatedAt: doc.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function deleteDocument(req, res, next) {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    if (getRole(doc, req.user._id) !== 'owner') {
      return res
        .status(403)
        .json({ success: false, message: 'Only owner can delete this document' });
    }

    await doc.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Document deleted',
      data: null,
    });
  } catch (err) {
    next(err);
  }
}

async function addCollaborator(req, res, next) {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    if (getRole(doc, req.user._id) !== 'owner') {
      return res
        .status(403)
        .json({ success: false, message: 'Only owner can share this document' });
    }

    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const { role } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }
    if (role !== 'editor' && role !== 'viewer') {
      return res.status(400).json({ success: false, message: 'Role must be editor or viewer' });
    }

    const targetUser = await User.findOne({ email });
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'No user found with this email' });
    }

    if (targetUser._id.toString() === doc.owner.toString()) {
      return res.status(400).json({ success: false, message: 'You already own this document' });
    }

    const alreadyShared = doc.collaborators.some(
      (c) => c.user.toString() === targetUser._id.toString()
    );
    if (alreadyShared) {
      return res.status(400).json({ success: false, message: 'Already shared with this user' });
    }

    doc.collaborators.push({ user: targetUser._id, role });
    await doc.save();
    await doc.populate('collaborators.user', 'name email');

    res.status(201).json({
      success: true,
      message: 'Collaborator added',
      data: doc.collaborators,
    });
  } catch (err) {
    next(err);
  }
}

async function updateCollaboratorRole(req, res, next) {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    if (getRole(doc, req.user._id) !== 'owner') {
      return res
        .status(403)
        .json({ success: false, message: 'Only owner can change collaborator roles' });
    }

    const { role } = req.body;
    if (role !== 'editor' && role !== 'viewer') {
      return res.status(400).json({ success: false, message: 'Role must be editor or viewer' });
    }

    const collab = doc.collaborators.find((c) => c.user.toString() === req.params.userId);
    if (!collab) {
      return res.status(404).json({ success: false, message: 'Collaborator not found' });
    }

    collab.role = role;
    await doc.save();
    await doc.populate('collaborators.user', 'name email');

    res.status(200).json({
      success: true,
      message: 'Collaborator role updated',
      data: doc.collaborators,
    });
  } catch (err) {
    next(err);
  }
}

async function removeCollaborator(req, res, next) {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    if (getRole(doc, req.user._id) !== 'owner') {
      return res
        .status(403)
        .json({ success: false, message: 'Only owner can remove collaborators' });
    }

    const exists = doc.collaborators.some((c) => c.user.toString() === req.params.userId);
    if (!exists) {
      return res.status(404).json({ success: false, message: 'Collaborator not found' });
    }

    doc.collaborators = doc.collaborators.filter(
      (c) => c.user.toString() !== req.params.userId
    );
    await doc.save();
    await doc.populate('collaborators.user', 'name email');

    res.status(200).json({
      success: true,
      message: 'Collaborator removed',
      data: doc.collaborators,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDocuments,
  createDocument,
  getDocumentById,
  updateDocumentTitle,
  deleteDocument,
  addCollaborator,
  updateCollaboratorRole,
  removeCollaborator,
};
