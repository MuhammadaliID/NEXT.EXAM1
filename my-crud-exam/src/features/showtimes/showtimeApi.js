import api from '@/lib/axios';

export function fetchShowtimes(params = {}) {
  return api.get('/showtimes', { params }).then((response) => response.data.showtimes);
}

export function fetchShowtime(id) {
  return api.get(`/showtimes/${id}`).then((response) => response.data);
}

export function createShowtime(payload) {
  return api.post('/showtimes', payload).then((response) => response.data.showtime);
}

export function updateShowtime(id, payload) {
  return api.put(`/showtimes/${id}`, payload).then((response) => response.data.showtime);
}

export function deleteShowtime(id) {
  return api.delete(`/showtimes/${id}`).then((response) => response.data);
}
