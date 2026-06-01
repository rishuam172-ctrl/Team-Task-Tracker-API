

import { validationResult } from 'express-validator';


function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const details = errors.array().map((e) => ({ field: e.path, message: e.msg }));
    return res.status(400).json({
      status: 400,
      code: 'VALIDATION_ERROR',
      message: details[0]?.message || 'Validation failed',
      details,
    });
  }
  next();
}

export { validate };
