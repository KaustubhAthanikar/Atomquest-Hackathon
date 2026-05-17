const API_URL = '/api';

export const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'Something went wrong');
  }

  return data;
};

// Auth API
export const login = (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) });
export const register = (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) });
export const getMe = () => request('/auth/me');

// Goals API
export const getGoals = () => request('/goals');
export const createGoal = (data) => request('/goals', { method: 'POST', body: JSON.stringify(data) });
export const updateGoal = (id, data) => request(`/goals/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteGoal = (id) => request(`/goals/${id}`, { method: 'DELETE' });
export const submitGoals = () => request('/goals/submit', { method: 'PUT' });
export const approveGoal = (id) => request(`/goals/${id}/approve`, { method: 'PUT' });
export const rejectGoal = (id) => request(`/goals/${id}/reject`, { method: 'PUT' });
export const addQuarterlyUpdate = (id, data) => request(`/goals/${id}/checkin`, { method: 'POST', body: JSON.stringify(data) });

// Analytics API
export const getAnalyticsOverview = () => request('/analytics/overview');
