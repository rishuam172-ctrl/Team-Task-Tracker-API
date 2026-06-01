
import { body, query, param } from 'express-validator';
import { Task } from '../models/index.js';

const createTaskValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 2, max: 255 }).withMessage('Title must be 2–255 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 5000 }).withMessage('Description must be at most 5000 characters'),

  body('priority')
    .optional()
    .isIn(Task.PRIORITIES).withMessage(`Priority must be one of: ${Task.PRIORITIES.join(', ')}`),

  body('assigneeId')
    .optional()
    .isUUID().withMessage('assigneeId must be a valid UUID'),

  body('projectId')
    .notEmpty().withMessage('projectId is required')
    .isUUID().withMessage('projectId must be a valid UUID'),

  body('dueDate')
    .optional()
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('due_date must be in YYYY-MM-DD format')
    .custom((value) => {
      if (new Date(value) <= new Date()) throw new Error('due_date must be a future date');
      return true;
    }),
];

const updateTaskValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 2, max: 255 }).withMessage('Title must be 2–255 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 5000 }).withMessage('Description must be at most 5000 characters'),

  body('priority')
    .optional()
    .isIn(Task.PRIORITIES).withMessage(`Priority must be one of: ${Task.PRIORITIES.join(', ')}`),

  body('assigneeId')
    .optional({ nullable: true })
    .isUUID().withMessage('assigneeId must be a valid UUID'),

  body('dueDate')
    .optional({ nullable: true })
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('due_date must be in YYYY-MM-DD format')
    .custom((value) => {
      if (value && new Date(value) <= new Date()) throw new Error('due_date must be a future date');
      return true;
    }),
];

const transitionTaskValidator = [
  body('status')
    .notEmpty().withMessage('status is required')
    .isIn(Task.STATUSES).withMessage(`Status must be one of: ${Task.STATUSES.join(', ')}`),
];

const listTasksValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be between 1–100'),
  query('status').optional().isIn(Task.STATUSES).withMessage(`Status must be one of: ${Task.STATUSES.join(', ')}`),
  query('priority').optional().isIn(Task.PRIORITIES).withMessage(`Priority must be one of: ${Task.PRIORITIES.join(', ')}`),
  query('assigneeId').optional().isUUID().withMessage('assigneeId must be a valid UUID'),
];

export { createTaskValidator, updateTaskValidator, transitionTaskValidator, listTasksValidator };
