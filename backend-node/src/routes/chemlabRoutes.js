const express = require('express');
const router = express.Router();
const chemlabController = require('../controllers/chemlabController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');
const maybeAuthenticate = require('../middleware/maybeAuthenticate');

// Protected endpoints for exam taking
router.get('/questions', authenticate, chemlabController.getQuestions);
router.post('/results', authenticate, chemlabController.submitResult);
router.get('/dashboard', authenticate, chemlabController.getDashboardData);
router.post('/log', maybeAuthenticate, chemlabController.logActivity);

module.exports = router;
