import api from './axios';

export const getPeriodeGaji = () =>
  api.get('/periode-gaji').then((res) => res.data);

export const createPeriodeGaji = (data) =>
  api.post('/periode-gaji', data).then((res) => res.data);

export const updatePeriodeGaji = (id, data) =>
  api.put(`/periode-gaji/${id}`, data).then((res) => res.data);

export const deletePeriodeGaji = (id) =>
  api.delete(`/periode-gaji/${id}`).then((res) => res.data);
