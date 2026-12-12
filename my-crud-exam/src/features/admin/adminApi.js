import api from '@/lib/axios';

export function fetchAdminUsers(params = {}) {
  return api.get('/admin/users', { params }).then((response) => response.data.users);
}

export function fetchAdminUser(id) {
  return api.get(`/admin/users/${id}`).then((response) => response.data);
}

export function toggleUserBlock(id, blocked) {
  return api.patch(`/admin/users/${id}/block`, { blocked }).then((response) => response.data.user);
}

export function fetchAdminBookings(params = {}) {
  return api.get('/admin/bookings', { params }).then((response) => response.data.bookings);
}

export function updateBookingStatus(id, status) {
  return api
    .patch(`/admin/bookings/${id}/status`, { status })
    .then((response) => response.data.booking);
}
