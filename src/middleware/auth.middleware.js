

const { verifyAccessToken } = require('../utilss/jwt');
const { Errors } = require('../utilss/errors');
const { User } = require('../models');
const { Errors } = require('../utilss/errors');


const ROLE_HIERARCHY = { MEMBER: 0, MANAGER: 1, ADMIN: 2 };

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(Errors.unauthorized('Missing or malformed Authorization header'));
    }

    const token = authHeader.slice(7);
    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') return next(Errors.unauthorized('Access token expired'));
      return next(Errors.unauthorized('Invalid access token'));
    }

    const user = await User.findOne({
      where: { id: payload.userId, is_active: true },
      attributes: ['id', 'organization_id', 'name', 'email', 'role', 'is_active'],
    });

    if (!user) return next(Errors.unauthorized('User not found or deactivated'));

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}


function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(Errors.unauthorized());
    if (!roles.includes(req.user.role)) {
      return next(Errors.forbidden(`Role '${req.user.role}' is not permitted. Required: ${roles.join(' | ')}`));
    }
    next();
  };
}


function authorizeMinRole(minRole) {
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

function authorizeOrgScope(req, res, next) {
  if (!req.user) return next(Errors.unauthorized());
  if (req.targetOrgId && req.targetOrgId !== req.user.organization_id) {
    return next(Errors.forbidden('Resource belongs to a different organization'));
  }
  next();
}



module.exports = { authenticate,authorize, authorizeMinRole, authorizeOrgScope, ROLE_HIERARCHY };




