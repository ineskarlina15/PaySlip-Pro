import api from './axios';

export const getLaporanPenggajian = (periodeId, params = {}) =>
  api.get(`/laporan/penggajian/periode/${periodeId}`, { params }).then((res) => res.data);

export const exportLaporanExcel = (periodeId) =>
  api.get(`/laporan/penggajian/periode/${periodeId}/export-excel`, { responseType: 'blob' });

export const exportLaporanPdf = (periodeId) =>
  api.get(`/laporan/penggajian/periode/${periodeId}/export-pdf`, { responseType: 'blob' });

export const getRekapPph21 = (periodeId, params = {}) =>
  api.get(`/laporan/pph21/periode/${periodeId}`, { params }).then((res) => res.data);

export const exportRekapPph21Excel = (periodeId) =>
  api.get(`/laporan/pph21/periode/${periodeId}/export-excel`, { responseType: 'blob' });

export const exportRekapPph21Pdf = (periodeId) =>
  api.get(`/laporan/pph21/periode/${periodeId}/export-pdf`, { responseType: 'blob' });

export const getBuktiPotong = (karyawanId, tahun) =>
  api.get(`/laporan/bukti-potong/${karyawanId}/tahun/${tahun}`).then((res) => res.data);

export const searchBuktiPotong = (params) =>
  api.get('/laporan/bukti-potong/search', { params }).then((res) => res.data);

export const downloadBuktiPotongPdf = (karyawanId, tahun) =>
  api.get(`/laporan/bukti-potong/${karyawanId}/tahun/${tahun}/download-pdf`, { responseType: 'blob' });
