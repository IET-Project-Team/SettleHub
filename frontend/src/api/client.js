import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json', 'X-SettleHub': 'browser' },
  timeout: 15000,
});

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401 && error.config.url !== '/auth/login') {
      window.dispatchEvent(new Event('settlehub:expired'));
    }
    return Promise.reject(error);
  }
);

export default api;
