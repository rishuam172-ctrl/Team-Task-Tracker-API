

import { User } from '../models/index.js';
import { Errors } from '../utils/errors.js';
import { parsePagination } from '../utils/pagination.js';

async function listUsers(orgId, query) {
  const { page, limit, offset } = parsePagination(query);
  const where = { organization_id: orgId };
  if (query.role) where.role = query.role;
  if (query.isActive !== undefined) where.is_active = query.isActive === 'true';

  const { count, rows } = await User.findAndCountAll({ where, limit, offset, order: [['created_at', 'DESC']] });
  return { items: rows, total: count, page, limit };
}

async function getUser(userId, orgId) {
  const user = await User.findOne({ where: { id: userId, organization_id: orgId } });
  if (!user) throw Errors.notFound('User');
  return user;
}

async function createUser(data, orgId) {
  const { name, email, password, role } = data;

  const existing = await User.findOne({ where: { email, organization_id: orgId } });
  if (existing) throw Errors.conflict(`User with email '${email}' already exists in this organization`);

  return User.create({ organization_id: orgId, name, email, password_hash: password, role: role || 'MEMBER' });
}

async function updateUser(userId, data, orgId, requestingUser) {
  const user = await getUser(userId, orgId);

  // Prevent ADMIN from demoting themselves
  if (requestingUser.id === userId && data.role && data.role !== 'ADMIN') {
    throw Errors.badRequest('Admins cannot change their own role');
  }

  if (data.name !== undefined) user.name = data.name;
  if (data.role !== undefined) user.role = data.role;
  if (data.isActive !== undefined) user.is_active = data.isActive;

  await user.save();
  return user;
}

async function deleteUser(userId, orgId, requestingUserId) {
  if (userId === requestingUserId) throw Errors.badRequest('You cannot delete your own account');
  const user = await getUser(userId, orgId);
  await user.destroy();
}

export { listUsers, getUser, createUser, updateUser, deleteUser };
