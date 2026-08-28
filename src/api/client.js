import axios from 'axios';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('linewatch_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Pulls the backend's plain-English error message out of a failed request,
// falling back to something reasonable if the server is unreachable entirely.
export function errorMessage(err) {
  return err?.response?.data?.message || 'Something went wrong reaching the server.';
}

export default client;
