import api from '@/lib/axios';

export function fetchHalls() {
  return api.get('/halls').then((response) => response.data.halls);
}

export function createHall(payload) {
  return api.post('/halls', payload).then((response) => response.data.hall);
}

export function updateHall(id, payload) {
  return api.put(`/halls/${id}`, payload).then((response) => response.data.hall);
}

export function deleteHall(id) {
  return api.delete(`/halls/${id}`).then((response) => response.data);
}
