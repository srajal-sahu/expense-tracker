import api from './api';

export const statsService = {
  getSummaryStats: async () => {
    const response = await api.get('/stats/summary');
    return response.data;
  },

  getCategoryStats: async (params = {}) => {
    const response = await api.get('/stats/by-category', { params });
    return response.data;
  },

  getMonthlyStats: async (months = 6) => {
    const response = await api.get('/stats/monthly', { params: { months } });
    return response.data;
  },
};
