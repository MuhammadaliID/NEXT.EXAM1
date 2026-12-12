import axios from 'axios';
import useAuthStore from '@/features/auth/authStore';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshPromise = null;

async function refreshTokens() {
  const { refreshToken } = useAuthStore.getState();
  if (!refreshToken) throw new Error('Нет refresh token');

  const response = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
  useAuthStore.getState().setAuth(response.data);
  return response.data;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const shouldRetry =
      status === 401 && original && !original._retry && useAuthStore.getState().accessToken;

    if (shouldRetry) {
      original._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = refreshTokens().finally(() => {
            refreshPromise = null;
          });
        }
        await refreshPromise;
        original.headers.Authorization = `Bearer ${useAuthStore.getState().accessToken}`;
        return api(original);
      } catch {
        useAuthStore.getState().logout();
      }
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error) {
  return error?.response?.data?.message || error?.message || 'Что-то пошло не так';
}

export function getErrorDetails(error) {
  return error?.response?.data?.details || null;
}

export function resolvePosterUrl(poster) {
  if (!poster) return '';
  if (/^https?:\/\//.test(poster)) return poster;
  const origin = API_URL.replace(/\/api\/?$/, '');
  return `${origin}${poster}`;
}

export default api;
