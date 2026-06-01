

import * as taskService from '../services/task.service.js';
import { success, created, noContent, paginated } from '../utils/response.js';

async function list(req, res, next) {
  try {
    const result = await taskService.listTasks(req.user.organization_id, req.query, req.user);
    return paginated(res, result.items, result.total, result.page, result.limit);
  } catch (err) { next(err); }
}

async function getOne(req, res, next) {
  try {
    const task = await taskService.getTask(req.params.id, req.user.organization_id);
    return success(res, { task });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const task = await taskService.createTask(
      {
        title: req.body.title,
        description: req.body.description,
        priority: req.body.priority,
        assigneeId: req.body.assigneeId,
        projectId: req.body.projectId,
        dueDate: req.body.dueDate,
      },
      req.user
    );
    return created(res, { task });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const task = await taskService.updateTask(req.params.id, req.body, req.user);
    return success(res, { task });
  } catch (err) { next(err); }
}

async function transition(req, res, next) {
  try {
    const task = await taskService.transitionStatus(req.params.id, req.body.status, req.user);
    return success(res, { task });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await taskService.deleteTask(req.params.id, req.user);
    return noContent(res);
  } catch (err) { next(err); }
}

export { list, getOne, create, update, transition, remove };
