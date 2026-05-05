const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

// All routes are protected
router.use(authenticate);

// Admin routes
router.post('/quiz', authenticate, requireAdmin, assignmentController.createQuiz);
router.put('/quiz/:id', authenticate, requireAdmin, assignmentController.updateQuiz);
router.delete('/quiz/:id', authenticate, requireAdmin, assignmentController.deleteQuiz);
router.post('/assign', authenticate, requireAdmin, assignmentController.assignQuiz);
router.get('/admin/quizzes', authenticate, requireAdmin, assignmentController.getAdminQuizzes);
router.get('/admin/progress', authenticate, requireAdmin, assignmentController.getAllStudentProgress);
router.get('/admin/users', authenticate, requireAdmin, assignmentController.getAllUsers);
router.put('/admin/user/:id', authenticate, requireAdmin, assignmentController.updateUser);
router.delete('/admin/user/:id', authenticate, requireAdmin, assignmentController.deleteUser);
router.get('/admin/export', authenticate, requireAdmin, assignmentController.exportProgress);

// Student routes
router.get('/my-assignments', assignmentController.getMyAssignments);
router.post('/submit', assignmentController.submitAssignment);
router.get('/result/:id', assignmentController.getAssignmentResult);

module.exports = router;
