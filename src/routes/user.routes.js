

import express from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorize, authorizeMinRole } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { userController, projectController } from '../controllers/user.controller.js';
import { createUserValidator, updateUserValidator, createProjectValidator, updateProjectValidator } from '../validators/user.validator.js';

// User Routes 
const userRouter = express.Router();
userRouter.use(authenticate);

// ADMIN only
userRouter.get('/', authorize('ADMIN'), userController.list);
userRouter.post('/', authorize('ADMIN'), createUserValidator, validate, userController.create);
userRouter.get('/:id', authorize('ADMIN'), userController.getOne);
userRouter.patch('/:id', authorize('ADMIN'), updateUserValidator, validate, userController.update);
userRouter.delete('/:id', authorize('ADMIN'), userController.remove);

// Project Routes 
const projectRouter = express.Router();
projectRouter.use(authenticate);

// All authenticated users can list/view projects
projectRouter.get('/', projectController.list);
projectRouter.get('/:id', projectController.getOne);

// MANAGER+ can create/update/delete projects
projectRouter.post('/', authorizeMinRole('MANAGER'), createProjectValidator, validate, projectController.create);
projectRouter.patch('/:id', authorizeMinRole('MANAGER'), updateProjectValidator, validate, projectController.update);
projectRouter.delete('/:id', authorize('ADMIN'), projectController.remove);

export { userRouter, projectRouter };
