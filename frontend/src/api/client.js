const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const API_KEY = import.meta.env.VITE_API_KEY || '';
export const TOKEN_STORAGE_KEY = 'paw2_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
}

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const token = getStoredToken();

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (options.requiresApiKey && API_KEY) {
    headers['x-api-key'] = API_KEY;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.message || `Gagal memuat data (HTTP ${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return data;
}

export const api = {
  // Auth
  login: (payload) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => request('/auth/me'),

  // Produk (Ponsel) - CRUD lengkap (hapus khusus admin di backend)
  getPonsel: () => request('/ponsel'),
  getPonselById: (id) => request(`/ponsel/${id}`),
  createPonsel: (payload) =>
    request('/ponsel', {
      method: 'POST',
      body: JSON.stringify(payload),
      requiresApiKey: true,
    }),
  updatePonsel: (id, payload) =>
    request(`/ponsel/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
      requiresApiKey: true,
    }),
  deletePonsel: (id) =>
    request(`/ponsel/${id}`, {
      method: 'DELETE',
      requiresApiKey: true,
    }),
  buyPonsel: (id, jumlah) =>
    request(`/ponsel/${id}/beli`, {
      method: 'POST',
      body: JSON.stringify({ jumlah }),
    }),

  // Merek
  getMerek: () => request('/merekponsel'),
  createMerek: (payload) =>
    request('/merekponsel', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateMerek: (id, payload) =>
    request(`/merekponsel/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};
