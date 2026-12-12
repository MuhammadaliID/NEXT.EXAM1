'use strict';

const favorites = require('../controllers/favorites');
const { requireAuth } = require('../middleware/auth');

module.exports = [
  { method: 'GET', path: '/api/favorites', handler: favorites.list, middleware: [requireAuth] },
  { method: 'POST', path: '/api/favorites/:movieId', handler: favorites.add, middleware: [requireAuth] },
  { method: 'DELETE', path: '/api/favorites/:movieId', handler: favorites.remove, middleware: [requireAuth] },
];
