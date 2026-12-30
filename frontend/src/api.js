import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Attach the access token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401: try to refresh the token once, then retry the request
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const refresh = localStorage.getItem('refresh');
    const isAuthCall = original.url.includes('/token/');

    if (error.response?.status === 401 && refresh && !original._retried && !isAuthCall) {
      original._retried = true;
      try {
        const { data } = await axios.post('/api/token/refresh/', { refresh }); 
        localStorage.setItem('access', data.access);
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export function errorText(err) {
  const d = err?.response?.data;
  if (!d) return 'Network error. Is the Django server running?';
  if (d.detail) return d.detail;
  if (d.error) return d.error;
  return Object.values(d).flat().join(' ');
}

export default api;