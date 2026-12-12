import api from '@/lib/axios';

export function fetchStatistics() {
  return api.get('/admin/statistics').then((response) => response.data.statistics);
}
