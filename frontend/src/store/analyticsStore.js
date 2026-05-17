import { create } from 'zustand';
import { getAnalyticsOverview } from '../services/analyticsService';

export const useAnalyticsStore = create((set) => ({
  analytics: null,
  isLoading: false,
  error: null,

  fetchAnalytics: async () => {
    try {
      set({ isLoading: true, error: null });
      const data = await getAnalyticsOverview();
      set({ analytics: data, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  }
}));
