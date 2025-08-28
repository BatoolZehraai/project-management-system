import { Request, Response, NextFunction } from 'express';
import { Clerk } from '@clerk/clerk-sdk-node';
import User from '../models/user.model';
import Project from '../models/project.model';
import { ErrorWithStatus } from '../types/error';

const clerk = new Clerk({ secretKey: process.env.CLERK_SECRET_KEY });

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: any; // Replace 'any' with your user type
      auth?: any;
    }
  }
}

// Middleware to verify JWT token from Clerk
export const protect = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      const err = new Error('Not authorized, no token') as ErrorWithStatus;
      err.statusCode = 401;
      throw err;
    }

    // Verify the JWT token using Clerk
    const decoded = await clerk.verifyToken(token);
    
    if (!decoded) {
      const err = new Error('Not authorized, token failed') as ErrorWithStatus;
      err.statusCode = 401;
      throw err;
    }

    // Find or create user in our database
    let user = await User.findOne({ clerkId: decoded.sub });

    if (!user) {
      // Create new user if not exists
      user = await User.create({
        clerkId: decoded.sub,
        email: decoded.email,
        firstName: decoded.given_name || '',
        lastName: decoded.family_name || '',
        profileImageUrl: decoded.picture,
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    const err = new Error('Not authorized, token failed') as ErrorWithStatus;
    err.statusCode = 401;
    next(err);
  }
};

// Middleware to check if user is admin
export const admin = (req: Request, res: Response, next: NextFunction) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    const err = new Error('Not authorized as an admin') as ErrorWithStatus;
    err.statusCode = 403;
    next(err);
  }
};

// Middleware to check if user is project owner or admin
export const projectAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const projectId = req.params.id || req.params.projectId;
    const project = await Project.findById(projectId);

    if (!project) {
      const err = new Error('Project not found') as ErrorWithStatus;
      err.statusCode = 404;
      throw err;
    }

    // Check if user is owner or admin
    if (
      project.owner.toString() === req.user._id.toString() ||
      req.user.role === 'admin'
    ) {
      next();
    } else {
      // Check if user is a member of the project
      const isMember = project.members.some(
        (memberId) => memberId.toString() === req.user._id.toString()
      );

      if (!isMember) {
        const err = new Error('Not authorized to access this project') as ErrorWithStatus;
        err.statusCode = 403;
        throw err;
      }
      next();
    }
  } catch (error) {
    next(error);
  }
};
