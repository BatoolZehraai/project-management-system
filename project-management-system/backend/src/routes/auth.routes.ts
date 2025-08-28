import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/auth';
import * as authController from '../controllers/auth.controller';
import { validateRequest } from '../middleware/validateRequest';

const router = Router();

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
router.post(
  '/login',
  [
    body('email', 'Please include a valid email').isEmail(),
    body('password', 'Password is required').exists(),
  ],
  validateRequest,
  authController.authUser
);

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post(
  '/register',
  [
    body('name', 'Name is required').not().isEmpty(),
    body('email', 'Please include a valid email').isEmail(),
    body(
      'password',
      'Please enter a password with 6 or more characters'
    ).isLength({ min: 6 }),
  ],
  validateRequest,
  authController.registerUser
);

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
router.get('/profile', protect, authController.getUserProfile);

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
router.put(
  '/profile',
  protect,
  [
    body('name', 'Name is required').not().isEmpty(),
    body('email', 'Please include a valid email').isEmail(),
  ],
  validateRequest,
  authController.updateUserProfile
);

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
router.post(
  '/forgot-password',
  [body('email', 'Please include a valid email').isEmail()],
  validateRequest,
  authController.forgotPassword
);

// @desc    Reset password
// @route   POST /api/auth/reset-password/:token
// @access  Public
router.post(
  '/reset-password/:token',
  [
    body('password', 'Password is required').exists(),
    body(
      'password',
      'Please enter a password with 6 or more characters'
    ).isLength({ min: 6 }),
  ],
  validateRequest,
  authController.resetPassword
);

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, authController.getCurrentUser);

export default router;
