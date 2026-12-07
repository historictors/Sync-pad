const express = require('express');
const {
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
} = require('../controllers/documentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getDocuments);
router.post('/', createDocument);
router.post('/join/:token', joinByLink);
router.get('/:id', getDocumentById);
router.put('/:id', updateDocumentTitle);
router.delete('/:id', deleteDocument);
router.post('/:id/collaborators', addCollaborator);
router.put('/:id/collaborators/:userId', updateCollaboratorRole);
router.delete('/:id/collaborators/:userId', removeCollaborator);
router.delete('/:id/invites/:inviteId', cancelInvite);
router.get('/:id/links', getShareLinks);
router.post('/:id/links/:role', enableShareLink);
router.delete('/:id/links/:role', disableShareLink);

module.exports = router;
