const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getHealth: () => request('/health'),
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
  getProfile: () => request('/ai/profile'),
  updateProfile: (payload) =>
    request('/ai/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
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
};
