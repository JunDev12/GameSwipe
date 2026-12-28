import api from './api';

export const preferenceService = {
  async getPreferences() {
    const { data } = await api.get('/preferences');
    return data.data;
  },
  async savePreferences(payload) {
    const { data } = await api.post('/preferences', payload);
    return data.data;
  },
  async updatePreferences(payload) {
    const { data } = await api.put('/preferences', payload);
    return data.data;
  },
};
