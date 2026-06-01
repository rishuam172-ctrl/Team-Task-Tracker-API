

import { Op } from 'sequelize';
import { Task, User, Project } from '../models/index.js';
import { Errors } from '../utils/errors.js';
import { parsePagination } from '../utils/pagination.js';
import * as cacheService from './cache.service.js';


async function listTasks(orgId, query, requestingUser) {
  const { page, limit, offset } = parsePagination(query);
  const { status, priority, assigneeId } = query;

  // MEMBER can only see their own tasks
  const effectiveAssigneeId =
    requestingUser.role === 'MEMBER' ? requestingUser.id : (assigneeId || null);

  // Build cache key: scoped to org + assignee filter
  const cacheKey = cacheService.PREFIX.TASK_LIST(orgId, effectiveAssigneeId || 'all');

  // Only cache simple (unfiltered) requests to avoid cache explosion
  const isCacheable = !status && !priority && page === 1 && limit === 20;
  if (isCacheable) {
    const cached = await cacheService.get(cacheKey);
    if (cached) return { ...cached, fromCache: true };
  }

 
  const where = {};
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (effectiveAssigneeId) where.assignee_id = effectiveAssigneeId;

  // Filter to tasks within org by joining through project
  const { count, rows } = await Task.findAndCountAll({
    where,
    include: [
      {
        model: Project,
        as: 'project',
        where: { organization_id: orgId },
        attributes: ['id', 'name'],
      },
      { model: User, as: 'assignee', attributes: ['id', 'name', 'email'], required: false },
      { model: User, as: 'creator', attributes: ['id', 'name'] },
    ],
    limit,
    offset,
    order: [['created_at', 'DESC']],
    distinct: true,
  });

  const result = { items: rows, total: count, page, limit };

  if (isCacheable) {
    await cacheService.set(cacheKey, result);
  }

  return result;
}


async function getTask(taskId, orgId) {
  const task = await Task.findOne({
    where: { id: taskId },
    include: [
      {
        model: Project,
        as: 'project',
        where: { organization_id: orgId },
        attributes: ['id', 'name', 'organization_id'],
      },
      { model: User, as: 'assignee', attributes: ['id', 'name', 'email'], required: false },
      { model: User, as: 'creator', attributes: ['id', 'name'] },
    ],
  });

  if (!task) throw Errors.notFound('Task');
  return task;
}


async function createTask(data, creatorUser) {
  const { title, description, priority, assigneeId, projectId, dueDate } = data;
  const orgId = creatorUser.organization_id;


  const project = await Project.findOne({ where: { id: projectId, organization_id: orgId, is_active: true } });
  if (!project) throw Errors.notFound('Project');


  if (assigneeId) {
    const assignee = await User.findOne({ where: { id: assigneeId, organization_id: orgId, is_active: true } });
    if (!assignee) throw Errors.notFound('Assignee');
  }

  const task = await Task.create({
    project_id: projectId,
    title,
    description,
    priority: priority || 'MEDIUM',
    assignee_id: assigneeId || null,
    created_by: creatorUser.id,
    due_date: dueDate || null,
  });


  await cacheService.invalidateTaskListsForOrg(orgId);

  return getTask(task.id, orgId);
}

async function updateTask(taskId, data, requestingUser) {
  console.log('Updating task:', taskId, 'with data:', data, 'by user:', requestingUser);
  const { organization_id:orgId ,role, id: userId } = requestingUser;
  console.log('Organization ID:', orgId, 'User Role:', role, 'User ID:', userId);
  const task = await getTask(taskId, orgId);


  if (role === 'MEMBER' && task.assignee_id !== userId) {
    throw Errors.forbidden('You can only update tasks assigned to you');
  }

  if (data.assigneeId !== undefined) {
    if (data.assigneeId) {
      const assignee = await User.findOne({ where: { id: data.assigneeId, organization_id: orgId } });
      if (!assignee) throw Errors.notFound('Assignee');
    }
    task.assignee_id = data.assigneeId;
  }

  if (data.title !== undefined) task.title = data.title;
  if (data.description !== undefined) task.description = data.description;
  if (data.priority !== undefined) task.priority = data.priority;
  if (data.dueDate !== undefined) task.due_date = data.dueDate;

  await task.save();


  await cacheService.invalidateTaskListsForOrg(orgId);

  return getTask(task.id, orgId);
}


async function transitionStatus(taskId, newStatus, requestingUser) {
  const { organization_id:orgId ,role, id: userId } = requestingUser;
  const task = await getTask(taskId, orgId);


  if (role === 'MEMBER' && task.assignee_id !== userId) {
    throw Errors.forbidden('Only the assignee or a MANAGER can change task status');
  }

  if (!task.canTransitionTo(newStatus)) {
    throw Errors.invalidTransition(task.status, newStatus);
  }

  task.status = newStatus;
  await task.save();


  await cacheService.invalidateAssigneeTaskList(orgId, task.assignee_id);
  await cacheService.invalidateTaskListsForOrg(orgId);

  return getTask(task.id, orgId);
}


async function deleteTask(taskId, requestingUser) {
  const task = await getTask(taskId, requestingUser.organization_id);
  const assigneeId = task.assignee_id;

  await task.destroy();

  await cacheService.invalidateAssigneeTaskList(requestingUser.organization_id, assigneeId);
  await cacheService.invalidateTaskListsForOrg(requestingUser.organization_id);
}

export { listTasks, getTask, createTask, updateTask, transitionStatus, deleteTask };
