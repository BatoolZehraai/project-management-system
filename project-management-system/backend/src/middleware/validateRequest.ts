import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { ErrorWithStatus } from '../types/error';

export const validateRequest = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const error = new Error('Validation failed') as ErrorWithStatus;
    error.statusCode = 400;
    error.errors = errors.array();
    return next(error);
  }
  
  next();
};
