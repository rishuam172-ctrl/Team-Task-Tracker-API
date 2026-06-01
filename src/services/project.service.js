

import { Project } from '../models/index.js';
import { Errors } from '../utils/errors.js';
import { parsePagination } from '../utils/pagination.js';

async function listProjects(orgId, query) {
  const { page, limit, offset } = parsePagination(query);
  const where = { organization_id: orgId };
  if (query.isActive !== undefined) where.is_active = query.isActive !== 'false';

  const { count, rows } = await Project.findAndCountAll({ where, limit, offset, order: [['created_at', 'DESC']] });
  return { items: rows, total: count, page, limit };
}

async function getProject(projectId, orgId) {
  const project = await Project.findOne({ where: { id: projectId, organization_id: orgId } });
  if (!project) throw Errors.notFound('Project');
  return project;
}

async function createProject(data, orgId) {
  return Project.create({ organization_id: orgId, name: data.name, description: data.description });
}

async function updateProject(projectId, data, orgId) {
  const project = await getProject(projectId, orgId);
  if (data.name !== undefined) project.name = data.name;
  if (data.description !== undefined) project.description = data.description;
  if (data.isActive !== undefined) project.is_active = data.isActive;
  await project.save();
  return project;
}

async function deleteProject(projectId, orgId) {
  const project = await getProject(projectId, orgId);
  await project.destroy();
}

export { listProjects, getProject, createProject, updateProject, deleteProject };
