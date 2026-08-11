import api from './axios';

export const getUsers = () =>
  api.get('/api/users').then((res) => res.data);

export const createUser = (data) =>
  api.post('/api/users', data).then((res) => res.data);

export const updateUser = (id, data) =>
  api.put(`/api/users/${id}`, data).then((res) => res.data);

export const deactivateUser = (id) =>
  api.delete(`/api/users/${id}`).then((res) => res.data);
