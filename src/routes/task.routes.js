

import express from 'express';
const router = express.Router();
import * as taskController from '../controllers/task.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize, authorizeMinRole } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import {
  createTaskValidator,
  updateTaskValidator,
  transitionTaskValidator,
  listTasksValidator,
} from '../validators/task.validator.js';

// authentication
router.use(authenticate);


router.get('/', listTasksValidator, validate, taskController.list);

router.get('/:id', taskController.getOne);

// — MANAGER and ADMIN can create tasks
router.post('/', authorizeMinRole('MANAGER'), createTaskValidator, validate, taskController.create);


router.patch('/:id', updateTaskValidator, validate, taskController.update);


router.patch('/:id/status', transitionTaskValidator, validate, taskController.transition);


router.delete('/:id', authorizeMinRole('MANAGER'), taskController.remove);

export default router;
