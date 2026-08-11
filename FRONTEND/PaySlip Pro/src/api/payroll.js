import api from './axios';

export const generatePayroll = (data) =>
  api.post('/payroll/generate', data).then((res) => res.data);
