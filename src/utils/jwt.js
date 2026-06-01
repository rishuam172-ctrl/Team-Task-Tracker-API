

import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import config from '../config/config.js';


function signAccessToken(payload) {
  return jwt.sign(payload, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessExpiresIn,
    issuer: 'task-tracker-api',
  });
}


function verifyAccessToken(token) {
  return jwt.verify(token, config.jwt.accessSecret, { issuer: 'task-tracker-api' });
}

function generateRefreshToken() {
  return crypto.randomBytes(64).toString('hex');
}


function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}


function parseDuration(str) {
  const units = { s: 1000, m: 60 * 1000, h: 3600 * 1000, d: 86400 * 1000 };
  const match = str.match(/^(\d+)([smhd])$/);
  if (!match) throw new Error(`Invalid duration string: ${str}`);
  return parseInt(match[1], 10) * units[match[2]];
}


function refreshTokenExpiry() {
  return new Date(Date.now() + parseDuration(config.jwt.refreshExpiresIn));
}

export { signAccessToken, verifyAccessToken, generateRefreshToken, hashToken, refreshTokenExpiry };
