'use strict';

const auth = require('../controllers/auth');
const { requireAuth } = require('../middleware/auth');

module.exports = [
  { method: 'POST', path: '/api/auth/register', handler: auth.register },
  { method: 'POST', path: '/api/auth/login', handler: auth.login },
  { method: 'POST', path: '/api/auth/refresh', handler: auth.refresh },
  { method: 'POST', path: '/api/auth/logout', handler: auth.logout },
  { method: 'GET', path: '/api/auth/me', handler: auth.me, middleware: [requireAuth] },
];
