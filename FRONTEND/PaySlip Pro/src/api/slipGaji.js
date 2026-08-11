import api from './axios';

export const getAllSlipGaji = () =>
  api.get('/slip-gaji/search').then((res) => res.data);

export const getSlipGaji = (params) =>
  api.get('/slip-gaji/search', { params }).then((res) => res.data);

export const getSlipGajiById = (id) =>
  api.get(`/slip-gaji/${id}`).then((res) => res.data);

export const getSlipGajiByKaryawan = (id) =>
  api.get(`/slip-gaji/karyawan/${id}`).then((res) => res.data);

export const downloadSlipGajiPdf = (id) =>
  api.get(`/slip-gaji/${id}/download-pdf`, { responseType: 'blob' }).then((res) => {
    if (res.data instanceof Blob) return res.data;
    return res.data;
  });

export const emailSlipGaji = (id) =>
  api.post(`/slip-gaji/email/${id}`).then((res) => res.data);

export const deleteSlipGaji = (id) =>
  api.delete(`/slip-gaji/${id}`).then((res) => res.data);
