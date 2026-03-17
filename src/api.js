import axios from 'axios';

const BASE = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({ baseURL: BASE });

export const scanEmail = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/scan/email', form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const scanUrl = (url) => api.post('/scan/url', { url });

export const getDashboardStats = () => api.get('/dashboard/stats');

export const getHistory = (page = 0, size = 10) =>
  api.get(`/history?page=${page}&size=${size}`);

export const getScanById = (id) => api.get(`/history/${id}`);
