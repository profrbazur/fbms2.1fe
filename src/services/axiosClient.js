import axios from 'axios';
import { getStoredToken, clearStoredToken } from '../utils/tokenStorage.js';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * A 401 from any authenticated endpoint means the stored token is
 * missing/invalid/expired. Clear it and notify AuthContext (which
 * listens for this event) so the app drops back to signed-out state
 * without axios needing to know about React Router.
 */
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearStoredToken();
      window.dispatchEvent(new Event('fbms:unauthorized'));
    }
    return Promise.reject(error);
  },
);

export default axiosClient;
