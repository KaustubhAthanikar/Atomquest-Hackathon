import { create } from 'zustand';
import * as goalService from '../services/goalService';

export const useGoalStore = create((set, get) => ({
  goals: [],
  isLoading: false,
  error: null,

  fetchGoals: async () => {
    try {
      set({ isLoading: true, error: null });
      const goals = await goalService.getGoals();
      set({ goals, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  createGoal: async (data) => {
    try {
      set({ isLoading: true, error: null });
      const newGoal = await goalService.createGoal(data);
      set({ goals: [...get().goals, newGoal], isLoading: false });
      return newGoal;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  submitAllGoals: async () => {
    try {
      set({ isLoading: true, error: null });
      await goalService.submitGoals();
      await get().fetchGoals();
      set({ isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  deleteGoal: async (id) => {
    try {
      set({ isLoading: true, error: null });
      await goalService.deleteGoal(id);
      set({ goals: get().goals.filter(g => g._id !== id), isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  addCheckin: async (id, data) => {
    try {
      set({ isLoading: true, error: null });
      await goalService.addQuarterlyUpdate(id, data);
      await get().fetchGoals();
      set({ isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  }
}));
