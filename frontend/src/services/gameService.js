import api from './api';

export const gameService = {
  async searchGames({ search = '', page = 1, limit = 12, genre = '' } = {}) {
    const { data } = await api.get('/games', { params: { search, page, limit, genre } });
    return data.data;
  },
  async getRecommendations(limit = 20) {
    const { data } = await api.get('/games/recommendations', { params: { limit } });
    return data.data;
  },
  async refreshRecommendations() {
    const { data } = await api.post('/games/refresh');
    return data.data;
  },
  async getGameById(id) {
    const { data } = await api.get(`/games/${id}`);
    return data.data;
  },
};
