import api from '@/lib/axios';

export function fetchReviews(movieId) {
  return api.get(`/movies/${movieId}/reviews`).then((response) => response.data.reviews);
}

export function createReview(payload) {
  return api.post('/reviews', payload).then((response) => response.data.review);
}
