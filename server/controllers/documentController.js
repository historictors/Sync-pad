const crypto = require('crypto');
const Document = require('../models/Document');
const Invite = require('../models/Invite');
const Notification = require('../models/Notification');
const User = require('../models/User');
const Version = require('../models/Version');
const { getRole } = require('../middleware/auth');
const { sendMail } = require('../config/mailer');
const { createNotification } = require('./notificationController');

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getClientBaseUrl() {
  return (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')[0]
    .trim()
    .replace(/\/+$/, '');
}

function formatShareLinks(doc) {
  const baseUrl = getClientBaseUrl();
  const viewer = doc.shareLinks?.viewer || {};
  const editor = doc.shareLinks?.editor || {};
  return {
    viewer: {
      enabled: Boolean(viewer.enabled),
      url: viewer.token ? `${baseUrl}/join/${viewer.token}` : null,
    },
    editor: {
      enabled: Boolean(editor.enabled),
      url: editor.token ? `${baseUrl}/join/${editor.token}` : null,
    },
  };
}

function buildSharedEmailHtml({ ownerName, title, role, docUrl }) {
  const roleLabel = role === 'editor' ? 'Editor' : 'Viewer';
  return `
    <div style="font-family: Arial, sans-serif; background: #FFFBEA; padding: 24px; color: #000000;">
      <div style="max-width: 480px; margin: 0 auto; background: #FFFFFF; border: 3px solid #000000; border-radius: 4px; padding: 24px; box-shadow: 6px 6px 0 #000000;">
        <div style="display: inline-block; background: #FFDE59; border: 3px solid #000000; padding: 6px 14px; font-weight: bold; margin-bottom: 16px;">
          SYNCPAD
        </div>
        <h2 style="margin: 0 0 12px; text-transform: uppercase;">Document Shared With You</h2>
        <p style="margin: 0 0 16px;"><strong>${ownerName}</strong> shared <strong>'${title}'</strong> with you as <strong>${roleLabel}</strong>.</p>
        <a href="${docUrl}" style="display: inline-block; background: #FFDE59; color: #000000; text-decoration: none; font-weight: bold; padding: 12px 20px; border: 3px solid #000000; border-radius: 4px;">
          OPEN DOCUMENT
        </a>
      </div>
    </div>
  `;
}

function buildInviteEmailHtml({ ownerName, title, role, registerUrl }) {
  const actionVerb = role === 'editor' ? 'edit' : 'view';
  return `
    <div style="font-family: Arial, sans-serif; background: #FFFBEA; padding: 24px; color: #000000;">
      <div style="max-width: 480px; margin: 0 auto; background: #FFFFFF; border: 3px solid #000000; border-radius: 4px; padding: 24px; box-shadow: 6px 6px 0 #000000;">
        <div style="display: inline-block; background: #FFDE59; border: 3px solid #000000; padding: 6px 14px; font-weight: bold; margin-bottom: 16px;">
          SYNCPAD
        </div>
        <h2 style="margin: 0 0 12px; text-transform: uppercase;">You're Invited!</h2>
        <p style="margin: 0 0 16px;"><strong>${ownerName}</strong> invited you to ${actionVerb} <strong>'${title}'</strong> on SyncPad.</p>
        <a href="${registerUrl}" style="display: inline-block; background: #FFDE59; color: #000000; text-decoration: none; font-weight: bold; padding: 12px 20px; border: 3px solid #000000; border-radius: 4px;">
          OPEN SYNCPAD
        </a>
      </div>
    </div>
  `;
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
      .populate('collaborators.user', 'name email')
      .populate('lastEditedBy', 'name');

    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    const role = getRole(doc, req.user._id);
    if (!role) {
      return res.status(403).json({ success: false, message: 'No access to this document' });
    }

    const data = {
      _id: doc._id,
      title: doc.title,
      owner: doc.owner,
      collaborators: doc.collaborators,
      role,
      lastEditedBy: doc.lastEditedBy?.name || null,
      updatedAt: doc.updatedAt,
    };

    if (role === 'owner') {
      data.invites = await Invite.find({ document: doc._id }).sort({ createdAt: -1 });
    }

    res.status(200).json({
      success: true,
      message: 'Document fetched',
      data,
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

    await Invite.deleteMany({ document: doc._id });
    await Notification.deleteMany({ document: doc._id });
    await Version.deleteMany({ document: doc._id });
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

    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Valid email is required' });
    }
    if (role !== 'editor' && role !== 'viewer') {
      return res.status(400).json({ success: false, message: 'Role must be editor or viewer' });
    }

    if (email === req.user.email.toLowerCase()) {
      return res.status(400).json({ success: false, message: 'You already own this document' });
    }

    const baseUrl = getClientBaseUrl();
    const targetUser = await User.findOne({ email, isVerified: true });

    if (targetUser) {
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

      const roleLabel = role === 'editor' ? 'Editor' : 'Viewer';
      await createNotification(
        targetUser._id,
        'shared',
        `${req.user.name} shared '${doc.title}' with you as ${roleLabel}`,
        doc._id
      );

      let warning = null;
      try {
        await sendMail({
          to: targetUser.email,
          subject: `${req.user.name} shared "${doc.title}" with you`,
          html: buildSharedEmailHtml({
            ownerName: req.user.name,
            title: doc.title,
            role,
            docUrl: `${baseUrl}/doc/${doc._id}`,
          }),
        });
      } catch (_mailErr) {
        warning = 'Collaborator added, but email could not be sent';
      }

      await doc.populate('collaborators.user', 'name email');
      const invites = await Invite.find({ document: doc._id }).sort({ createdAt: -1 });

      const data = {
        status: 'added',
        collaborators: doc.collaborators,
        invites,
      };
      if (warning) data.warning = warning;

      return res.status(201).json({
        success: true,
        message: `Shared with ${targetUser.name} as ${role}`,
        data,
      });
    }

    const existingInvite = await Invite.findOne({ document: doc._id, email });
    if (existingInvite) {
      return res.status(400).json({ success: false, message: 'Already shared with this user' });
    }

    await Invite.create({
      document: doc._id,
      email,
      role,
      invitedBy: req.user._id,
    });

    let warning = null;
    try {
      await sendMail({
        to: email,
        subject: `${req.user.name} invited you to "${doc.title}" on SyncPad`,
        html: buildInviteEmailHtml({
          ownerName: req.user.name,
          title: doc.title,
          role,
          registerUrl: `${baseUrl}/register?email=${encodeURIComponent(email)}`,
        }),
      });
    } catch (_mailErr) {
      warning = 'Invite saved, but invitation email could not be sent';
    }

    await doc.populate('collaborators.user', 'name email');
    const invites = await Invite.find({ document: doc._id }).sort({ createdAt: -1 });

    const data = {
      status: 'invited',
      collaborators: doc.collaborators,
      invites,
    };
    if (warning) data.warning = warning;

    res.status(201).json({
      success: true,
      message: `Invite sent to ${email} (no account yet)`,
      data,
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

    const roleLabel = role === 'editor' ? 'Editor' : 'Viewer';
    await createNotification(
      collab.user,
      'role-changed',
      `Your role on '${doc.title}' is now ${roleLabel}`,
      doc._id
    );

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

    await createNotification(
      req.params.userId,
      'removed',
      `${req.user.name} removed your access to '${doc.title}'`,
      doc._id
    );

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

async function cancelInvite(req, res, next) {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    if (getRole(doc, req.user._id) !== 'owner') {
      return res
        .status(403)
        .json({ success: false, message: 'Only owner can cancel invites' });
    }

    const invite = await Invite.findOneAndDelete({
      _id: req.params.inviteId,
      document: doc._id,
    });

    if (!invite) {
      return res.status(404).json({ success: false, message: 'Invite not found' });
    }

    const invites = await Invite.find({ document: doc._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Invite cancelled',
      data: invites,
    });
  } catch (err) {
    next(err);
  }
}

async function getShareLinks(req, res, next) {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    if (getRole(doc, req.user._id) !== 'owner') {
      return res
        .status(403)
        .json({ success: false, message: 'Only owner can manage share links' });
    }

    res.status(200).json({
      success: true,
      message: 'Share links fetched',
      data: formatShareLinks(doc),
    });
  } catch (err) {
    next(err);
  }
}

async function enableShareLink(req, res, next) {
  try {
    const { role } = req.params;
    if (role !== 'viewer' && role !== 'editor') {
      return res.status(400).json({ success: false, message: 'Role must be viewer or editor' });
    }

    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    if (getRole(doc, req.user._id) !== 'owner') {
      return res
        .status(403)
        .json({ success: false, message: 'Only owner can manage share links' });
    }

    const token = crypto.randomBytes(16).toString('hex');
    doc.shareLinks[role] = { token, enabled: true };
    await doc.save();

    res.status(200).json({
      success: true,
      message: `${role === 'editor' ? 'Editor' : 'Viewer'} link enabled`,
      data: formatShareLinks(doc),
    });
  } catch (err) {
    next(err);
  }
}

async function disableShareLink(req, res, next) {
  try {
    const { role } = req.params;
    if (role !== 'viewer' && role !== 'editor') {
      return res.status(400).json({ success: false, message: 'Role must be viewer or editor' });
    }

    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    if (getRole(doc, req.user._id) !== 'owner') {
      return res
        .status(403)
        .json({ success: false, message: 'Only owner can manage share links' });
    }

    if (!doc.shareLinks) {
      doc.shareLinks = {
        viewer: { token: null, enabled: false },
        editor: { token: null, enabled: false },
      };
    }
    doc.shareLinks[role] = {
      token: doc.shareLinks[role]?.token || null,
      enabled: false,
    };
    await doc.save();

    res.status(200).json({
      success: true,
      message: `${role === 'editor' ? 'Editor' : 'Viewer'} link turned off`,
      data: formatShareLinks(doc),
    });
  } catch (err) {
    next(err);
  }
}

async function joinByLink(req, res, next) {
  try {
    const { token } = req.params;
    if (!token) {
      return res.status(404).json({ success: false, message: 'Link is invalid or turned off' });
    }

    const doc = await Document.findOne({
      $or: [
        { 'shareLinks.viewer.token': token, 'shareLinks.viewer.enabled': true },
        { 'shareLinks.editor.token': token, 'shareLinks.editor.enabled': true },
      ],
    });

    if (!doc) {
      return res.status(404).json({ success: false, message: 'Link is invalid or turned off' });
    }

    const linkRole =
      doc.shareLinks?.editor?.token === token && doc.shareLinks?.editor?.enabled
        ? 'editor'
        : 'viewer';

    if (doc.owner.toString() === req.user._id.toString()) {
      return res.status(200).json({
        success: true,
        message: 'Opened document as owner',
        data: { documentId: doc._id, role: 'owner' },
      });
    }

    const existingCollab = doc.collaborators.find(
      (c) => c.user.toString() === req.user._id.toString()
    );

    if (existingCollab) {
      if (existingCollab.role === 'viewer' && linkRole === 'editor') {
        existingCollab.role = 'editor';
        await doc.save();
        await createNotification(
          doc.owner,
          'joined',
          `${req.user.name} joined '${doc.title}' as Editor`,
          doc._id
        );
      }
      return res.status(200).json({
        success: true,
        message: 'Joined document',
        data: { documentId: doc._id, role: existingCollab.role },
      });
    }

    doc.collaborators.push({ user: req.user._id, role: linkRole });
    await doc.save();

    const linkRoleLabel = linkRole === 'editor' ? 'Editor' : 'Viewer';
    await createNotification(
      doc.owner,
      'joined',
      `${req.user.name} joined '${doc.title}' as ${linkRoleLabel}`,
      doc._id
    );

    res.status(200).json({
      success: true,
      message: 'Joined document',
      data: { documentId: doc._id, role: linkRole },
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
  cancelInvite,
  getShareLinks,
  enableShareLink,
  disableShareLink,
  joinByLink,
};
