import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_BASE });

function getSession() {
  try { return JSON.parse(localStorage.getItem('chemstock_session') || 'null'); } catch { return null; }
}
function setSession(session) {
  if (session) localStorage.setItem('chemstock_session', JSON.stringify(session));
  else localStorage.removeItem('chemstock_session');
}

api.interceptors.request.use((config) => {
  const s = getSession();
  if (s?.access) config.headers.Authorization = `Bearer ${s.access}`;
  return config;
});

let refreshing = null;
api.interceptors.response.use(r => r, async (error) => {
  const original = error.config;
  const status = error?.response?.status;
  if (status === 401 && !original._retry && !original.url?.includes('/auth/login')) {
    const s = getSession();
    if (s?.refresh) {
      original._retry = true;
      try {
        refreshing = refreshing || api.post('/auth/refresh', { refresh: s.refresh }).finally(()=>{ refreshing=null; });
        const { data } = await refreshing;
        const next = { ...s, access: data.access, refresh: data.refresh || s.refresh };
        setSession(next);
        original.headers.Authorization = `Bearer ${next.access}`;
        return api(original);
      } catch {
        setSession(null);
        window.location.href = '/login';
      }
    } else {
      setSession(null);
      window.location.href = '/login';
    }
  }
  return Promise.reject(error);
});

export { api, API_BASE, getSession, setSession };
