import api from '@/lib/axios';

export function login(payload) {
  return api.post('/auth/login', payload).then((response) => response.data);
}

export function register(payload) {
  return api.post('/auth/register', payload).then((response) => response.data);
}

export function logoutRequest(refreshToken) {
  return api.post('/auth/logout', { refreshToken }).then((response) => response.data);
}

export function fetchMe() {
  return api.get('/auth/me').then((response) => response.data.user);
}
