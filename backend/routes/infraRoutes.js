const express = require('express');
const router = express.Router();
const {
  registerInfra,
  getAllInfra,
  updateInfraStatus,
  deleteInfra,
  updateInfra
} = require('../controllers/infraController');
const { protect, authorize } = require('../middleware/auth');

const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

router.post('/', upload.any(), registerInfra); // Public submission for now, or add protect if needed
router.get('/', getAllInfra);
router.put('/:id/status', protect, authorize('admin'), updateInfraStatus);
router.put('/:id', protect, authorize('admin'), updateInfra);
router.delete('/:id', protect, authorize('admin'), deleteInfra);

module.exports = router;
