const express = require('express');
const { 
    submitReport, 
    getReports, 
    updateReportStatus, 
    deleteReport 
} = require('../controllers/dataReportController');

const router = express.Router();

router.post('/', submitReport);
router.get('/', getReports);
router.put('/:id', updateReportStatus);
router.delete('/:id', deleteReport);

module.exports = router;
