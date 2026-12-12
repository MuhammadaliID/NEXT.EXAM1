'use strict';

const { readData } = require('../services/storage');
const { verifyAccessToken } = require('../utils/jwt');
const { publicUser } = require('../utils/sanitize');
const { ApiError } = require('../utils/errors');

function extractToken(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : null;
}

async function requireAuth(ctx) {
  const token = extractToken(ctx.req);
  if (!token) throw new ApiError(401, 'Требуется авторизация');

  const payload = verifyAccessToken(token);
  const users = await readData('users.json');
  const user = users.find((item) => item.id === payload.sub);

  if (!user) throw new ApiError(401, 'Пользователь не найден');
  if (user.blocked) throw new ApiError(403, 'Аккаунт заблокирован');

  ctx.user = publicUser(user);
}

async function requireAdmin(ctx) {
  if (!ctx.user) throw new ApiError(401, 'Требуется авторизация');
  if (ctx.user.role !== 'ADMIN') throw new ApiError(403, 'Доступ только для администратора');
}

module.exports = { requireAuth, requireAdmin };
