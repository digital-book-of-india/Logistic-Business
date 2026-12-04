const express = require('express');
const {
  submitContact,
  getContacts,
  deleteContact
} = require('../controllers/contactController');

const router = express.Router();

const { protect, optionalProtect } = require('../middleware/auth');

router.post('/', optionalProtect, submitContact);
router.get('/', getContacts);
router.delete('/:id', deleteContact);

module.exports = router;
