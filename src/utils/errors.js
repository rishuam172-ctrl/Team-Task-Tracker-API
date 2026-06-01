

class AppError extends Error {
  constructor(statusCode, code, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  toJSON() {
    const obj = { status: this.statusCode, code: this.code, message: this.message };
    if (this.details) obj.details = this.details;
    return obj;
  }
}



const Errors = {
  badRequest: (message, details) => new AppError(400, 'BAD_REQUEST', message, details),
  validation: (message, details) => new AppError(400, 'VALIDATION_ERROR', message, details),
  unauthorized: (message = 'Unauthorized') => new AppError(401, 'UNAUTHORIZED', message),
  forbidden: (message = 'You do not have permission to perform this action') =>
    new AppError(403, 'FORBIDDEN', message),
  notFound: (resource = 'Resource') => new AppError(404, 'NOT_FOUND', `${resource} not found`),
  conflict: (message) => new AppError(409, 'CONFLICT', message),
  invalidTransition: (from, to) =>
    new AppError(422, 'INVALID_STATUS_TRANSITION', `Cannot transition task from ${from} to ${to}`),
  internal: (message = 'Internal server error') => new AppError(500, 'INTERNAL_ERROR', message),
};

export { AppError, Errors };
