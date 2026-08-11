import api from './axios';

export const getKaryawan = (keyword) =>
  api.get('/karyawan', { params: keyword ? { keyword } : {} }).then((res) => res.data);

export const getKaryawanByUserId = (userId) =>
  api.get(`/karyawan/user/${userId}`).then((res) => res.data);

export const createKaryawan = (data) =>
  api.post('/karyawan', data).then((res) => res.data);

export const updateKaryawan = (id, data) =>
  api.put(`/karyawan/${id}`, data).then((res) => res.data);

export const deleteKaryawan = (id) =>
  api.delete(`/karyawan/${id}`).then((res) => res.data);

export const uploadKaryawan = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/karyawan/upload-excel', formData).then((res) => res.data);
};

export const downloadTemplateKaryawan = () =>
  api.get('/karyawan/download-template', { responseType: 'blob' }).then((res) => res.data);

export const exportKaryawan = () =>
  api.get('/karyawan/export-excel', { responseType: 'blob' }).then((res) => res.data);
