import api from '@/lib/axios';

export function fetchFavorites() {
  return api.get('/favorites').then((response) => response.data.favorites);
}

export function addFavorite(movieId) {
  return api.post(`/favorites/${movieId}`).then((response) => response.data);
}

export function removeFavorite(movieId) {
  return api.delete(`/favorites/${movieId}`).then((response) => response.data);
}
