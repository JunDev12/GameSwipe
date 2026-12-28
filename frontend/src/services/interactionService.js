import api from './api';

export const interactionService = {
  async likeGame(gameId) {
    const { data } = await api.post('/interactions/like', { gameId });
    return data.data;
  },
  async skipGame(gameId) {
    const { data } = await api.post('/interactions/skip', { gameId });
    return data.data;
  },
  async getHistory({ page = 1, limit = 20, type } = {}) {
    const { data } = await api.get('/interactions/history', { params: { page, limit, type } });
    return data.data;
  },
};
