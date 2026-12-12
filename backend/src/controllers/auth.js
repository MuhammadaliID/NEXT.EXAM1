'use strict';

const { z } = require('zod');
const { updateData, readData } = require('../services/storage');
const { validate } = require('../utils/validate');
const { hashPassword, comparePassword } = require('../utils/password');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const { publicUser } = require('../utils/sanitize');
const { newId } = require('../utils/id');
const { ApiError } = require('../utils/errors');
const { ok, created } = require('../utils/http');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Имя должно содержать минимум 2 символа').max(60),
  email: z.string().trim().email('Некорректный email').max(120),
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов').max(72),
});

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Укажите email').max(120),
  password: z.string().min(1, 'Укажите пароль').max(72),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Отсутствует refresh token'),
});

function buildTokens(user) {
  return {
    accessToken: signAccessToken(user),
    refreshToken: signRefreshToken(user),
  };
}

async function saveRefreshToken(userId, refreshToken) {
  await updateData('users.json', (users) => {
    const user = users.find((item) => item.id === userId);
    if (user) user.refreshToken = refreshToken;
  });
}

async function register(ctx) {
  const data = validate(registerSchema, ctx.body);
  const email = data.email.toLowerCase();
  const passwordHash = await hashPassword(data.password);

  const user = await updateData('users.json', (users) => {
    if (users.some((item) => item.email === email)) {
      throw new ApiError(409, 'Пользователь с таким email уже существует');
    }
    const record = {
      id: newId(),
      name: data.name.trim(),
      email,
      passwordHash,
      role: 'USER',
      blocked: false,
      phone: '',
      createdAt: new Date().toISOString(),
      refreshToken: null,
    };
    users.push(record);
    return record;
  });

  const tokens = buildTokens(user);
  await saveRefreshToken(user.id, tokens.refreshToken);

  return created({ ...tokens, user: publicUser(user) });
}

async function login(ctx) {
  const data = validate(loginSchema, ctx.body);
  const email = data.email.toLowerCase();

  const users = await readData('users.json');
  const user = users.find((item) => item.email === email);
  const valid = user ? await comparePassword(data.password, user.passwordHash) : false;

  if (!user || !valid) throw new ApiError(401, 'Неверный email или пароль');
  if (user.blocked) throw new ApiError(403, 'Аккаунт заблокирован');

  const tokens = buildTokens(user);
  await saveRefreshToken(user.id, tokens.refreshToken);

  return ok({ ...tokens, user: publicUser(user) });
}

async function refresh(ctx) {
  const data = validate(refreshSchema, ctx.body);
  const payload = verifyRefreshToken(data.refreshToken);

  const users = await readData('users.json');
  const user = users.find((item) => item.id === payload.sub);

  if (!user) throw new ApiError(401, 'Пользователь не найден');
  if (user.blocked) throw new ApiError(403, 'Аккаунт заблокирован');
  if (user.refreshToken !== data.refreshToken) throw new ApiError(401, 'Refresh token недействителен');

  const tokens = buildTokens(user);
  await saveRefreshToken(user.id, tokens.refreshToken);

  return ok({ ...tokens, user: publicUser(user) });
}

async function logout(ctx) {
  const data = ctx.body && typeof ctx.body.refreshToken === 'string' ? ctx.body : null;
  if (data) {
    try {
      const payload = verifyRefreshToken(data.refreshToken);
      await updateData('users.json', (users) => {
        const user = users.find((item) => item.id === payload.sub);
        if (user) user.refreshToken = null;
      });
    } catch {
      // Выход с уже недействительным токеном — не ошибка
    }
  }
  return ok({ success: true });
}

async function me(ctx) {
  return ok({ user: ctx.user });
}

module.exports = { register, login, refresh, logout, me };
