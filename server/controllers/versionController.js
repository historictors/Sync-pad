const mongoose = require('mongoose');
const Document = require('../models/Document');
const Version = require('../models/Version');
const { getRole } = require('../middleware/auth');

async function loadEditableDocument(docId, userId, res) {
  if (!mongoose.Types.ObjectId.isValid(docId)) {
    res.status(404).json({ success: false, message: 'Document not found' });
    return null;
  }

  const doc = await Document.findById(docId);
  if (!doc) {
    res.status(404).json({ success: false, message: 'Document not found' });
    return null;
  }

  const role = getRole(doc, userId);
  if (role !== 'owner' && role !== 'editor') {
    res
      .status(403)
      .json({ success: false, message: 'Only owner or editor can access version history' });
    return null;
  }

  return doc;
}

async function getVersions(req, res, next) {
  try {
    const doc = await loadEditableDocument(req.params.id, req.user._id, res);
    if (!doc) return;

    const versions = await Version.find({ document: doc._id })
      .select('-content')
      .populate('savedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({
      success: true,
      message: 'Versions fetched',
      data: versions,
    });
  } catch (err) {
    next(err);
  }
}

async function createVersion(req, res, next) {
  try {
    const doc = await loadEditableDocument(req.params.id, req.user._id, res);
    if (!doc) return;

    const version = await Version.create({
      document: doc._id,
      content: doc.content || { ops: [] },
      savedBy: req.user._id,
    });
    await version.populate('savedBy', 'name');

    res.status(201).json({
      success: true,
      message: 'Version saved',
      data: {
        _id: version._id,
        document: version.document,
        savedBy: version.savedBy,
        createdAt: version.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function restoreVersion(req, res, next) {
  try {
    const doc = await loadEditableDocument(req.params.id, req.user._id, res);
    if (!doc) return;

    if (!mongoose.Types.ObjectId.isValid(req.params.versionId)) {
      return res.status(404).json({ success: false, message: 'Version not found' });
    }

    const targetVersion = await Version.findOne({
      _id: req.params.versionId,
      document: doc._id,
    });
    if (!targetVersion) {
      return res.status(404).json({ success: false, message: 'Version not found' });
    }

    const restoredContent = targetVersion.content || { ops: [] };

    await Version.create({
      document: doc._id,
      content: doc.content || { ops: [] },
      savedBy: req.user._id,
    });

    doc.content = restoredContent;
    doc.lastEditedBy = req.user._id;
    await doc.save();

    const io = req.app.get('io');
    if (io) {
      io.to(`doc:${doc._id.toString()}`).emit('document-restored', restoredContent);
    }

    res.status(200).json({
      success: true,
      message: 'Document restored to an earlier version',
      data: {
        content: restoredContent,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getVersions,
  createVersion,
  restoreVersion,
};
