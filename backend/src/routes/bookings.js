'use strict';

const bookings = require('../controllers/bookings');
const { requireAuth } = require('../middleware/auth');

module.exports = [
  { method: 'GET', path: '/api/bookings/my', handler: bookings.my, middleware: [requireAuth] },
  { method: 'GET', path: '/api/bookings/:id', handler: bookings.getById, middleware: [requireAuth] },
  { method: 'POST', path: '/api/bookings', handler: bookings.create, middleware: [requireAuth] },
  { method: 'PATCH', path: '/api/bookings/:id/cancel', handler: bookings.cancel, middleware: [requireAuth] },
];
