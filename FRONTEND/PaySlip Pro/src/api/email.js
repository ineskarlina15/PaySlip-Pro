import api from './axios';

export const sendEmailSlipGaji = (id) =>
  api.post(`/email/slip-gaji/${id}`).then((res) => res.data);
