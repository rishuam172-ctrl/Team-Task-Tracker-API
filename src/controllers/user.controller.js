

import * as userService from '../services/user.service.js';
import * as projectService from '../services/project.service.js';
import { success, created, noContent, paginated } from '../utils/response.js';


const userController = {
  async list(req, res, next) {
    try {
      const result = await userService.listUsers(req.user.organization_id, req.query);
      return paginated(res, result.items, result.total, result.page, result.limit);
    } catch (err) { next(err); }
  },

  async getOne(req, res, next) {
    try {
      const user = await userService.getUser(req.params.id, req.user.organization_id);
      return success(res, { user });
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const user = await userService.createUser(req.body, req.user.organization_id);
      return created(res, { user });
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const user = await userService.updateUser(req.params.id, req.body, req.user.organization_id, req.user);
      return success(res, { user });
    } catch (err) { next(err); }
  },

  async remove(req, res, next) {
    try {
      await userService.deleteUser(req.params.id, req.user.organization_id, req.user.id);
      return noContent(res);
    } catch (err) { next(err); }
  },
};

// Project Controller 

const projectController = {
  async list(req, res, next) {
    try {
      const result = await projectService.listProjects(req.user.organization_id, req.query);
      return paginated(res, result.items, result.total, result.page, result.limit);
    } catch (err) { next(err); }
  },

  async getOne(req, res, next) {
    try {
      const project = await projectService.getProject(req.params.id, req.user.organization_id);
      return success(res, { project });
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const project = await projectService.createProject(req.body, req.user.organization_id);
      return created(res, { project });
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const project = await projectService.updateProject(req.params.id, req.body, req.user.organization_id);
      return success(res, { project });
    } catch (err) { next(err); }
  },

  async remove(req, res, next) {
    try {
      await projectService.deleteProject(req.params.id, req.user.organization_id);
      return noContent(res);
    } catch (err) { next(err); }
  },
};

export { userController, projectController };
