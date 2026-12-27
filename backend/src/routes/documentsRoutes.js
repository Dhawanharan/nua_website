const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  getDocuments,
  createDocument,
  updateDocument,
  deleteDocument,
} = require('../controllers/documentsController');

router.use(authMiddleware);

router.get('/', getDocuments);
router.post('/', createDocument);
router.put('/:id', updateDocument);
router.delete('/:id', deleteDocument);

module.exports = router;
