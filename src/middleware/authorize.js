import { Errors } from '../utils/errors.js';

const ROLE_HIERARCHY = { MEMBER: 0, MANAGER: 1, ADMIN: 2 };

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(Errors.unauthorized());
    if (!roles.includes(req.user.role)) {
      return next(Errors.forbidden(`Role '${req.user.role}' is not permitted. Required: ${roles.join(' | ')}`));
    }
    next();
  };
}

export function authorizeMinRole(minRole) {
  return (req, res, next) => {
    if (!req.user) return next(Errors.unauthorized());
    const userLevel = ROLE_HIERARCHY[req.user.role] ?? -1;
    const requiredLevel = ROLE_HIERARCHY[minRole] ?? 999;
    if (userLevel < requiredLevel) {
      return next(Errors.forbidden(`Minimum role required: ${minRole}`));
    }
    next();
  };
}

export function authorizeOrgScope(req, res, next) {
  if (!req.user) return next(Errors.unauthorized());
  if (req.targetOrgId && req.targetOrgId !== req.user.organization_id) {
    return next(Errors.forbidden('Resource belongs to a different organization'));
  }
  next();
}

export { ROLE_HIERARCHY };
