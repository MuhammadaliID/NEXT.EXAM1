'use strict';

const showtimes = require('../controllers/showtimes');
const { requireAuth, requireAdmin } = require('../middleware/auth');

module.exports = [
  { method: 'GET', path: '/api/showtimes', handler: showtimes.list },
  { method: 'GET', path: '/api/showtimes/:id', handler: showtimes.getById },
  { method: 'POST', path: '/api/showtimes', handler: showtimes.create, middleware: [requireAuth, requireAdmin] },
  { method: 'PUT', path: '/api/showtimes/:id', handler: showtimes.update, middleware: [requireAuth, requireAdmin] },
  { method: 'DELETE', path: '/api/showtimes/:id', handler: showtimes.remove, middleware: [requireAuth, requireAdmin] },
];
