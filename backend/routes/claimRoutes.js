const express = require('express');
const { 
    getClaims, 
    updateClaimStatus, 
    deleteClaim 
} = require('../controllers/claimController');

const router = express.Router();

router.get('/', getClaims);
router.put('/:id', updateClaimStatus);
router.delete('/:id', deleteClaim);

module.exports = router;
