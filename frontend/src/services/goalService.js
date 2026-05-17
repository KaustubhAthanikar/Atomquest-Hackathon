import api from './api';

export const getGoals = async () => {
  const response = await api.get('/goals');
  return response.data;
};

export const createGoal = async (data) => {
  const response = await api.post('/goals', data);
  return response.data;
};

export const updateGoal = async (id, data) => {
  const response = await api.put(`/goals/${id}`, data);
  return response.data;
};

export const deleteGoal = async (id) => {
  const response = await api.delete(`/goals/${id}`);
  return response.data;
};

export const submitGoals = async () => {
  const response = await api.put('/goals/submit');
  return response.data;
};

export const approveGoal = async (id) => {
  const response = await api.put(`/goals/${id}/approve`);
  return response.data;
};

export const rejectGoal = async (id) => {
  const response = await api.put(`/goals/${id}/reject`);
  return response.data;
};

export const addQuarterlyUpdate = async (id, data) => {
  const response = await api.post(`/goals/${id}/checkin`, data);
  return response.data;
};

export const addManagerCheckinComment = async (id, data) => {
  const response = await api.put(`/goals/${id}/checkin/comment`, data);
  return response.data;
};
