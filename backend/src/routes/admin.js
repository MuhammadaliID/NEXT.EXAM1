'use strict';

const admin = require('../controllers/admin');
const uploads = require('../controllers/uploads');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { config } = require('../config/env');

module.exports = [
  { method: 'GET', path: '/api/admin/statistics', handler: admin.statistics, middleware: [requireAuth, requireAdmin] },
  { method: 'GET', path: '/api/admin/users', handler: admin.users, middleware: [requireAuth, requireAdmin] },
  { method: 'GET', path: '/api/admin/users/:id', handler: admin.userById, middleware: [requireAuth, requireAdmin] },
  { method: 'PATCH', path: '/api/admin/users/:id/block', handler: admin.blockUser, middleware: [requireAuth, requireAdmin] },
  { method: 'GET', path: '/api/admin/bookings', handler: admin.allBookings, middleware: [requireAuth, requireAdmin] },
  { method: 'PATCH', path: '/api/admin/bookings/:id/status', handler: admin.updateBookingStatus, middleware: [requireAuth, requireAdmin] },

  { method: 'POST', path: '/api/uploads', handler: uploads.upload, middleware: [requireAuth, requireAdmin], maxBodySize: config.uploadBodyLimit },
];
