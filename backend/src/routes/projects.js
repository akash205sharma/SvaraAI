const express = require('express');
const { body } = require('express-validator');
const projectController = require('../controllers/projectController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Validation middleware
const projectValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Project name must be between 2 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters')
];

// All routes require authentication
router.use(authenticateToken);

// Routes
router.post('/', projectValidation, projectController.createProject);
router.get('/', projectController.getProjects);
router.get('/stats', projectController.getProjectStats);
router.get('/:id', projectController.getProjectById);
router.put('/:id', projectValidation, projectController.updateProject);
router.delete('/:id', projectController.deleteProject);

module.exports = router;
