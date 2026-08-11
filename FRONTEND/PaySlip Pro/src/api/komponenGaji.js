import api from './axios';

export const getKomponenGaji = (keyword) =>
  api.get('/komponen-gaji', { params: keyword ? { keyword } : {} }).then((res) => res.data);

export const getKomponenGajiById = (id) =>
  api.get(`/komponen-gaji/${id}`).then((res) => res.data);

export const createKomponenGaji = (data) =>
  api.post('/komponen-gaji', data).then((res) => res.data);

export const updateKomponenGaji = (id, data) =>
  api.put(`/komponen-gaji/${id}`, data).then((res) => res.data);

export const deleteKomponenGaji = (id) =>
  api.delete(`/komponen-gaji/${id}`).then((res) => res.data);
