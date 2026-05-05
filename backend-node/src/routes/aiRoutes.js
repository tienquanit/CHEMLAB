const express = require('express');
const {
    generateLessonPlan,
    generatePreschoolSlide,
    chatWithAI,
    generateQuiz,
    runAlchemist,
    getMoleculeInfo,
    getMoleculeStructure,
    generateFeedback
} = require('../controllers/aiController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');
const maybeAuthenticate = require('../middleware/maybeAuthenticate');

const router = express.Router();

// ChemLab AI Routes
router.post('/chat', chatWithAI);
router.post('/generate-quiz', maybeAuthenticate, generateQuiz);
router.post('/alchemist', runAlchemist);
router.post('/molecule', getMoleculeInfo);
router.post('/molecule-structure', getMoleculeStructure);
router.post('/generate-feedback', maybeAuthenticate, generateFeedback);

module.exports = router;

module.exports = router;
