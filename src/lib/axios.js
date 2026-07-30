import axios from 'axios';

// Helper to get cookie
const getCookie = (name) => {
  if (typeof document === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
  return null;
};

// Create axios instance
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor - add token to headers from sessionStorage
api.interceptors.request.use(
  (config) => {
    // Only use sessionStorage for token (tab-specific)
    let token = null;

    if (typeof window !== 'undefined') {
      token = sessionStorage.getItem('token');

      // If not in sessionStorage, check localStorage (for rememberMe)
      if (!token) {
        const localToken = localStorage.getItem('token');
        if (localToken) {
          // Sync to sessionStorage for this tab
          sessionStorage.setItem('token', localToken);
          token = localToken;
        }
      }
    }
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle token expiration
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If unauthorized and not a login/register request
    if (error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes('/login') &&
      !originalRequest.url.includes('/register')) {
      originalRequest._retry = true;

      // Clear invalid tokens from both storages
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      }

      // Redirect to login
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default api;