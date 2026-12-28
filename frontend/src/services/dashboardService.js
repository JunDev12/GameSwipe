import api from './api';

export const dashboardService = {
  async getStats() {
    const { data } = await api.get('/dashboard/stats');
    return data.data;
  },
  async getRecentlyLiked(limit = 6) {
    const { data } = await api.get('/dashboard/recently-liked', { params: { limit } });
    return data.data;
  },
};
