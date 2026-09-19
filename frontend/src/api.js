import axios from 'axios';

// Base connection to the backend.
// REACT_APP_API_URL is set in frontend/.env.production (and can be overridden
// locally in frontend/.env.local); the deployed API is the fallback.
export const API_URL = process.env.REACT_APP_API_URL || 'https://skillswap-9oag.onrender.com/api';
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');   // used by the WebSocket client

const API = axios.create({ baseURL: API_URL });

// automatically attach the JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// if the token is missing/expired the API answers 401 → clear the session and
// send the user back to the login page (except for the login call itself)
API.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    const url = err.config?.url || '';
    if (status === 401 && !url.includes('/auth/')) {
      localStorage.removeItem('token');
      localStorage.removeItem('userName');
      if (window.location.pathname !== '/login') {
        window.location.assign('/login?expired=1');
      }
    }
    return Promise.reject(err);
  }
);

// friendly message for any failed request
export function errorMessage(err, fallback = 'Something went wrong') {
  if (!err.response) return 'Cannot reach the server. Check your connection and try again.';
  return err.response.data?.message || fallback;
}

export default API;
