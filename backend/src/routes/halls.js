'use strict';

const halls = require('../controllers/halls');
const { requireAuth, requireAdmin } = require('../middleware/auth');

module.exports = [
  { method: 'GET', path: '/api/halls', handler: halls.list },
  { method: 'POST', path: '/api/halls', handler: halls.create, middleware: [requireAuth, requireAdmin] },
  { method: 'PUT', path: '/api/halls/:id', handler: halls.update, middleware: [requireAuth, requireAdmin] },
  { method: 'DELETE', path: '/api/halls/:id', handler: halls.remove, middleware: [requireAuth, requireAdmin] },
];
