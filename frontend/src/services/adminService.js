import api from './api';

export const getUsers = async () => {
  const response = await api.get('/admin/users');
  return response.data;
};

export const getManagers = async () => {
  const response = await api.get('/admin/managers');
  return response.data;
};

export const createUser = async (data) => {
  const response = await api.post('/admin/users', data);
  return response.data;
};

export const assignManager = async (employeeId, managerId) => {
  const response = await api.put(`/admin/users/${employeeId}/assign-manager`, { managerId });
  return response.data;
};

export const deactivateUser = async (id) => {
  const response = await api.put(`/admin/users/${id}/deactivate`);
  return response.data;
};

export const getAuditLogs = async () => {
  const response = await api.get('/admin/audit-logs');
  return response.data;
};

export const getMyTeam = async () => {
  const response = await api.get('/admin/my-team');
  return response.data;
};

export const getTeamByManager = async (managerId) => {
  const response = await api.get(`/admin/team/${managerId}`);
  return response.data;
};
