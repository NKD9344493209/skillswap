import axios from 'axios';

// base connection to our backend
const API = axios.create({
  baseURL: 'https://skillswap-9oag.onrender.com/api'
});

// automatically attach the JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;