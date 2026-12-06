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
} = require('../controllers/documentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getDocuments);
router.post('/', createDocument);
router.get('/:id', getDocumentById);
router.put('/:id', updateDocumentTitle);
router.delete('/:id', deleteDocument);
router.post('/:id/collaborators', addCollaborator);
router.put('/:id/collaborators/:userId', updateCollaboratorRole);
router.delete('/:id/collaborators/:userId', removeCollaborator);

module.exports = router;
