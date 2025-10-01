import express from 'express';
import { body } from 'express-validator';
import * as taskController from '../controllers/taskController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Validation middleware
const taskValidation = [
  body('title')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Task title must be between 2 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('status')
    .optional()
    .isIn(['todo', 'in-progress', 'done'])
    .withMessage('Status must be todo, in-progress, or done'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),
  body('deadline')
    .optional()
    .isISO8601()
    .withMessage('Deadline must be a valid date'),
  // body('projectId')
  //   .isMongoId()
  //   .withMessage('Valid project ID is required')
];

const statusUpdateValidation = [
  body('status')
    .isIn(['todo', 'in-progress', 'done'])
    .withMessage('Status must be todo, in-progress, or done')
];

// All routes require authentication
router.use(authenticateToken);

// Routes
router.post('/', taskValidation, taskController.createTask);
router.get('/', taskController.getTasks);
router.get('/stats', taskController.getTaskStats);
router.get('/project/:projectId', taskController.getTasksByProject);
router.get('/:id', taskController.getTaskById);
router.put('/:id', taskValidation, taskController.updateTask);
router.patch('/:id/status', statusUpdateValidation, taskController.updateTaskStatus);
router.delete('/:id', taskController.deleteTask);

export default router;
