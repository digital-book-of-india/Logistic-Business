const express = require('express');
const {
  getQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  submitLead,
  getLeads
} = require('../controllers/funnelController');
const { cacheMiddleware, invalidateCache } = require('../middleware/cache.middleware');

const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

router
  .route('/questions')
  .get(cacheMiddleware(600), getQuestions)
  .post(protect, authorize('admin', 'employee'), invalidateCache('/api/funnel/questions*'), createQuestion);

router
  .route('/questions/:id')
  .put(protect, authorize('admin', 'employee'), invalidateCache('/api/funnel/questions*'), updateQuestion)
  .delete(protect, authorize('admin', 'employee'), invalidateCache('/api/funnel/questions*'), deleteQuestion);

router
  .route('/leads')
  .get(protect, authorize('admin', 'employee'), getLeads)
  .post(submitLead);

module.exports = router;
