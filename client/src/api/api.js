// Base URL of the backend API
const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001';

// Shared fetch helper: throws on non-2xx, returns parsed JSON otherwise
async function apiFetch({ url, method = 'GET', body }) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body !== undefined) {
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(url, opts);
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      if (data.message) message = data.message;
      else if (data.error) message = data.error;
    } catch {
      // ignore non-JSON error responses
    }
    throw new Error(message);
  }
  if (res.status === 204) {
    return null;
  }
  return res.json();
}

// Test Cases API
export const testCaseApi = {
  list: () => apiFetch({ url: `${API_BASE}/api/test-cases` }),
  get: id => apiFetch({ url: `${API_BASE}/api/test-cases/${id}` }),
  create: data => apiFetch({ url: `${API_BASE}/api/test-cases`, method: 'POST', body: data }),
  update: (id, data) => apiFetch({ url: `${API_BASE}/api/test-cases/${id}`, method: 'PUT', body: data }),
  delete: id => apiFetch({ url: `${API_BASE}/api/test-cases/${id}`, method: 'DELETE' }),
};

// Bugs API
export const bugApi = {
  list: () => apiFetch({ url: `${API_BASE}/api/bugs` }),
  get: id => apiFetch({ url: `${API_BASE}/api/bugs/${id}` }),
  create: data => apiFetch({ url: `${API_BASE}/api/bugs`, method: 'POST', body: data }),
  update: (id, data) => apiFetch({ url: `${API_BASE}/api/bugs/${id}`, method: 'PUT', body: data }),
  delete: id => apiFetch({ url: `${API_BASE}/api/bugs/${id}`, method: 'DELETE' }),
};
