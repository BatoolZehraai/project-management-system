import { Router } from 'express';
import { body } from 'express-validator';
import { protect, projectAuth } from '../middleware/auth';
import * as taskController from '../controllers/task.controller';
import { validateRequest } from '../middleware/validateRequest';

const router = Router();

// Apply protect middleware to all routes (temporarily disabled for testing)
// router.use(protect);

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
router.post(
  '/',
  [
    body('title', 'Title is required').not().isEmpty(),
    body('projectId', 'Project ID is required').not().isEmpty(),
    body('status')
      .optional()
      .isIn(['todo', 'in_progress', 'in_review', 'done']),
    body('priority').optional().isIn(['low', 'medium', 'high']),
  ],
  validateRequest,
  taskController.createTask
);

// @desc    Get all tasks for a project
// @route   GET /api/tasks/project/:projectId
// @access  Private
router.get('/project/:projectId', taskController.getProjectTasks);

// @desc    Get user's assigned tasks
// @route   GET /api/tasks/assigned
// @access  Private
router.get('/assigned', taskController.getAssignedTasks);

// @desc    Get task by ID
// @route   GET /api/tasks/:id
// @access  Private
router.get('/:id', taskController.getTaskById);

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
router.put(
  '/:id',
  [
    body('status')
      .optional()
      .isIn(['todo', 'in_progress', 'in_review', 'done']),
    body('priority').optional().isIn(['low', 'medium', 'high']),
  ],
  validateRequest,
  taskController.updateTask
);

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
router.delete('/:id', taskController.deleteTask);

// @desc    Assign task to user
// @route   PUT /api/tasks/:id/assign
// @access  Private
router.put(
  '/:id/assign',
  [body('userId', 'User ID is required').not().isEmpty()],
  validateRequest,
  taskController.assignTask
);

// @desc    Update task status
// @route   PUT /api/tasks/:id/status
// @access  Private
router.put(
  '/:id/status',
  [
    body('status')
      .isIn(['todo', 'in_progress', 'in_review', 'done'])
      .withMessage('Invalid status value'),
  ],
  validateRequest,
  taskController.updateTaskStatus
);

// @desc    Add comment to task
// @route   POST /api/tasks/:id/comments
// @access  Private
router.post(
  '/:id/comments',
  [body('text', 'Comment text is required').not().isEmpty()],
  validateRequest,
  taskController.addComment
);

// @desc    Get task comments
// @route   GET /api/tasks/:id/comments
// @access  Private
router.get('/:id/comments', taskController.getTaskComments);

export default router;
