import api from './axios';

export const login = (username, password) =>
  api.post('/api/auth/login', { username, password }).then((res) => res.data);

export const register = (data) =>
  api.post('/api/auth/register', data).then((res) => res.data);

export const getProfile = () =>
  api.get('/api/auth/profile').then((res) => res.data);
