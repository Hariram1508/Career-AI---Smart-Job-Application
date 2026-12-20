const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE = rawApiUrl
  ? rawApiUrl.endsWith('/api')
    ? rawApiUrl
    : `${rawApiUrl}/api`
  : '/api';
const TOKEN_KEY = 'career_ai_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  getHealth: () => request('/health'),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  loginDemo: () => request('/auth/demo', { method: 'POST' }),
  getMe: () => request('/auth/me'),

  getStats: () => request('/applications/stats'),
  listApplications: ({ status, priority, search } = {}) => {
    const params = new URLSearchParams();
    if (status && status !== 'all') params.set('status', status);
    if (priority && priority !== 'all') params.set('priority', priority);
    if (search && search.trim()) params.set('search', search.trim());
    const qs = params.toString();
    return request(`/applications${qs ? `?${qs}` : ''}`);
  },
  createApplication: (payload) =>
    request('/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateApplication: (id, payload) =>
    request(`/applications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteApplication: (id) =>
    request(`/applications/${id}`, {
      method: 'DELETE',
    }),
  analyzeApplication: (id, payload = {}) =>
    request(`/applications/${id}/analyze`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  generateApplicationOutreach: (id, payload = {}) =>
    request(`/applications/${id}/outreach`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  generateApplicationPrep: (id, payload = {}) =>
    request(`/applications/${id}/interview-prep`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  evaluateApplicationAnswer: (id, payload) =>
    request(`/applications/${id}/evaluate-answer`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getProfile: () => request('/ai/profile'),
  updateProfile: (payload) =>
    request('/ai/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  parseResumeFile: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request('/ai/resume/parse', {
      method: 'POST',
      body: formData,
    });
  },
  extractJobUrl: (url) =>
    request('/ai/extract-url', {
      method: 'POST',
      body: JSON.stringify({ url }),
    }),
  analyzeStandalone: (payload) =>
    request('/ai/analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  generateStandaloneOutreach: (payload) =>
    request('/ai/outreach', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  generateStandalonePrep: (payload) =>
    request('/ai/interview-prep', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  evaluateStandaloneAnswer: (payload) =>
    request('/ai/evaluate-answer', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
