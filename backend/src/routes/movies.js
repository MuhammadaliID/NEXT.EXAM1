'use strict';

const movies = require('../controllers/movies');
const reviews = require('../controllers/reviews');
const { requireAuth, requireAdmin } = require('../middleware/auth');

module.exports = [
  { method: 'GET', path: '/api/movies', handler: movies.list },
  { method: 'GET', path: '/api/movies/:id', handler: movies.getById },
  { method: 'POST', path: '/api/movies', handler: movies.create, middleware: [requireAuth, requireAdmin] },
  { method: 'PUT', path: '/api/movies/:id', handler: movies.update, middleware: [requireAuth, requireAdmin] },
  { method: 'DELETE', path: '/api/movies/:id', handler: movies.remove, middleware: [requireAuth, requireAdmin] },

  { method: 'GET', path: '/api/movies/:id/reviews', handler: reviews.listByMovie },
  { method: 'POST', path: '/api/reviews', handler: reviews.create, middleware: [requireAuth] },
];
