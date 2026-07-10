const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Small fetch wrapper: attaches the JWT token and throws readable errors.
async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}

export const api = {
  signup: (payload) => request('/api/auth/signup', { method: 'POST', body: payload }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
  me: (token) => request('/api/auth/me', { token }),
  updateContacts: (token, emergencyContacts) =>
    request('/api/auth/contacts', { method: 'PUT', body: { emergencyContacts }, token }),
  updateProfile: (token, { name, phone }) =>
    request('/api/auth/profile', { method: 'PUT', body: { name, phone }, token }),
  changePassword: (token, { currentPassword, newPassword }) =>
    request('/api/auth/password', { method: 'PUT', body: { currentPassword, newPassword }, token }),
  createGroup: (token, name) => request('/api/groups', { method: 'POST', body: { name }, token }),
  joinGroup: (token, joinCode) => request('/api/groups/join', { method: 'POST', body: { joinCode }, token }),
  myGroups: (token) => request('/api/groups/mine', { token }),
  groupDetail: (token, id) => request(`/api/groups/${id}`, { token }),

  sendSOS: (token, payload) => request('/api/sos', { method: 'POST', body: payload, token }),
  resolveSOS: (token, id) => request(`/api/sos/${id}/resolve`, { method: 'PUT', token }),
  sosHistory: (token) => request('/api/sos/history', { token }),
};
