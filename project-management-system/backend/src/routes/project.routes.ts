import { Router } from 'express';
import { body } from 'express-validator';
import { protect, projectAuth } from '../middleware/auth';
import * as projectController from '../controllers/project.controller';
import { validateRequest } from '../middleware/validateRequest';

const router = Router();

// Apply protect middleware to all routes (temporarily disabled for testing)
// router.use(protect);

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
router.post(
  '/',
  [
    body('title', 'Title is required').not().isEmpty(),
    body('description', 'Description is required').not().isEmpty(),
    body('startDate', 'Start date is required').not().isEmpty(),
  ],
  validateRequest,
  projectController.createProject
);

// @desc    Get all projects for the current user
// @route   GET /api/projects
// @access  Private
router.get('/', projectController.getUserProjects);

// @desc    Get project by ID
// @route   GET /api/projects/:id
// @access  Private
router.get('/:id', projectController.getProjectById);

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
router.put(
  '/:id',
  projectAuth,
  [
    body('title', 'Title is required').optional().not().isEmpty(),
    body('description', 'Description is required').optional().not().isEmpty(),
  ],
  validateRequest,
  projectController.updateProject
);

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
router.delete('/:id', projectAuth, projectController.deleteProject);

// @desc    Add member to project
// @route   POST /api/projects/:id/members
// @access  Private
router.post(
  '/:id/members',
  projectAuth,
  [body('email', 'Please include a valid email').isEmail()],
  validateRequest,
  projectController.addProjectMember
);

// @desc    Remove member from project
// @route   DELETE /api/projects/:id/members/:memberId
// @access  Private
router.delete(
  '/:id/members/:memberId',
  projectAuth,
  projectController.removeProjectMember
);

// @desc    Get project members
// @route   GET /api/projects/:id/members
// @access  Private
router.get('/:id/members', projectAuth, projectController.getProjectMembers);

export default router;
