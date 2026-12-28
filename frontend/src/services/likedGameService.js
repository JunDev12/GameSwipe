import api from './api';

export const likedGameService = {
  async getLikedGames({ search = '', genre = '', sort = 'recent', page = 1, limit = 12 } = {}) {
    const { data } = await api.get('/liked-games', {
      params: { search, genre, sort, page, limit },
    });
    return data.data;
  },
  async removeLikedGame(gameId) {
    const { data } = await api.delete(`/liked-games/${gameId}`);
    return data.data;
  },
};
