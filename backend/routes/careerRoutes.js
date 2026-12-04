const express = require('express');
const router = express.Router();
const {
  submitApplication,
  getApplications,
  updateApplicationStatus,
  deleteApplication
} = require('../controllers/careerController');
const upload = require('../middleware/upload');

// For protected routes, we might need auth middleware later, but for now we follow the general pattern
// If there's a protect middleware, we should use it for GET, PUT, DELETE

router.post('/', upload.single('resume'), submitApplication);
router.get('/', getApplications);
router.put('/:id', updateApplicationStatus);
router.delete('/:id', deleteApplication);

module.exports = router;
