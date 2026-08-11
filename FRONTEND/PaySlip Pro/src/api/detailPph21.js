import api from './axios';

export const getAllDetailPph21 = (params) =>
  api.get('/detail-pph21', { params }).then((res) => res.data);

export const getDetailPph21ById = (id) =>
  api.get(`/detail-pph21/${id}`).then((res) => res.data);

export const getDetailPph21 = (slipGajiId) =>
  api.get(`/detail-pph21/slip/${slipGajiId}`).then((res) => res.data);
