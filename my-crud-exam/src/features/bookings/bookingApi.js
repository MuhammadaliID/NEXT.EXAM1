import api from '@/lib/axios';

export function fetchMyBookings() {
  return api.get('/bookings/my').then((response) => response.data.bookings);
}

export function fetchBooking(id) {
  return api.get(`/bookings/${id}`).then((response) => response.data.booking);
}

export function createBooking(payload) {
  return api.post('/bookings', payload).then((response) => response.data.booking);
}

export function cancelBooking(id) {
  return api.patch(`/bookings/${id}/cancel`).then((response) => response.data.booking);
}
