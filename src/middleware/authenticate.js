import { verifyAccessToken } from '../utils/jwt.js';
import { Errors } from '../utils/errors.js';
import { User } from '../models/index.js';

export async function authenticate(req, res, next) {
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
        raw: true,
    });

    if (!user) return next(Errors.unauthorized('User not found or deactivated'));

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}
