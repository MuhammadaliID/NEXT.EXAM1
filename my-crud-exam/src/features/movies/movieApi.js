import api from '@/lib/axios';

export function fetchMovies(params = {}) {
  return api.get('/movies', { params }).then((response) => response.data.movies);
}

export function fetchMovie(id) {
  return api.get(`/movies/${id}`).then((response) => response.data.movie);
}

export function createMovie(payload) {
  return api.post('/movies', payload).then((response) => response.data.movie);
}

export function updateMovie(id, payload) {
  return api.put(`/movies/${id}`, payload).then((response) => response.data.movie);
}

export function deleteMovie(id) {
  return api.delete(`/movies/${id}`).then((response) => response.data);
}

export function uploadPoster(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const data = String(reader.result);
      api
        .post('/uploads', { filename: file.name, data })
        .then((response) => resolve(response.data.url))
        .catch(reject);
    };
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
    reader.readAsDataURL(file);
  });
}
