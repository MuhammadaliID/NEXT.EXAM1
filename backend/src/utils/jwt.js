'use strict';

const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');
const { config } = require('../config/env');
const { ApiError } = require('./errors');

function signAccessToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, type: 'access' }, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessTtl,
  });
}

function signRefreshToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, type: 'refresh', jti: randomUUID() },
    config.jwt.refreshSecret,
    { expiresIn: config.jwt.refreshTtl }
  );
}

function verifyAccessToken(token) {
  const payload = decode(token, config.jwt.accessSecret, 'access');
  return payload;
}

function verifyRefreshToken(token) {
  return decode(token, config.jwt.refreshSecret, 'refresh');
}

function decode(token, secret, type) {
  try {
    const payload = jwt.verify(token, secret);
    if (payload.type !== type) throw new Error('wrong token type');
    return payload;
  } catch {
    throw new ApiError(401, 'Недействительный или просроченный токен');
  }
}

module.exports = { signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken };
