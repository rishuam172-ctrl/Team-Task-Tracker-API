

import * as authService from '../services/auth.service.js';
import { success, created } from '../utils/response.js';

const register = async (req, res, next) => {
  try {

    const { org, user, accessToken, refreshToken } = await authService.register(req.body);
    return created(res, {
      organization: { id: org.id, name: org.name, slug: org.slug },
      user,
      accessToken,
      refreshToken,
    });
  } catch (err) { 
    
    next(err); 
  
  }
}
  
const login = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await authService.login({
      ...req.body,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    });
    return success(res, { user, accessToken, refreshToken });
  } catch (err) { next(err); }
}

const refresh = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await authService.refreshTokens({
      token: req.body.refreshToken,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    });
    return success(res, { user, accessToken, refreshToken });
  } catch (err) { next(err); }
}

const logout = async (req, res, next) => {
  try {
    await authService.logout(req.body.refreshToken);
    return success(res, { message: 'Logged out successfully' });
  } catch (err) { next(err); }
}

const me = async (req, res, next) => {
  try {
    return success(res, { user: req.user });
  } catch (err) { next(err); }
}

export { register, login, refresh, logout, me };
