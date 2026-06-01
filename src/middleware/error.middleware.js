

import { AppError } from '../utilss/errors.js';
import { ValidationError, UniqueConstraintError, ForeignKeyConstraintError } from 'sequelize';


function errorHandler(err, req, res, next) {
  if (err instanceof AppError && err.isOperational) {
    return res.status(err.statusCode).json(err.toJSON());
  }

  // Sequelize validation errors
  if (err instanceof ValidationError) {
    const details = err.errors.map((e) => ({ field: e.path, message: e.message }));
    return res.status(400).json({
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'Validation failed',
      details,
    });
  }

  // Sequelize unique constraint
  if (err instanceof UniqueConstraintError) {
    const field = err.errors?.[0]?.path || 'field';
    return res.status(409).json({
      status: 409,
      code: 'CONFLICT',
      message: `A record with this ${field} already exists`,
    });
  }

  // Sequelize foreign key
  if (err instanceof ForeignKeyConstraintError) {
    return res.status(400).json({
      status: 400,
      code: 'INVALID_REFERENCE',
      message: 'Referenced resource does not exist',
    });
  }

  // JWT errors 
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ status: 401, code: 'UNAUTHORIZED', message: err.message });
  }

  // Unhandled errors 
  console.error('[Unhandled Error]', err);
  return res.status(500).json({
    status: 500,
    code: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred',
  });
}

export { errorHandler };
