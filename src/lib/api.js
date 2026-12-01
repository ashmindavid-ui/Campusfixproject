export const API_BASE = import.meta.env.VITE_API_URL || ''

export function hasApi() {
  return Boolean(API_BASE)
}

export function getToken() {
  try { return localStorage.getItem('campusfix.token') || '' } catch { return '' }
}
export function setToken(token) {
  try {
    if (token) localStorage.setItem('campusfix.token', token)
    else localStorage.removeItem('campusfix.token')
  } catch {}
}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  const t = token ?? getToken()
  if (t) headers.Authorization = `Bearer ${t}`
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || data.ok === false) {
    const err = new Error(data.error || `Request failed (${res.status})`)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

export const api = {
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  me: () => request('/auth/me'),
  bootstrap: (collegeId) => request(`/bootstrap${collegeId ? `?collegeId=${encodeURIComponent(collegeId)}` : ''}`),
  createSubmission: (payload) => request('/submissions', { method: 'POST', body: payload }),
  message: (id, payload) => request(`/submissions/${id}/messages`, { method: 'POST', body: payload }),
  action: (id, action, payload) => request(`/submissions/${id}/${action}`, { method: 'POST', body: payload || {} }),
  readNotification: (id) => request(`/notifications/${id}/read`, { method: 'POST' }),
  readAllNotifications: () => request('/notifications/read-all', { method: 'POST' }),
  deleteNotification: (id) => request(`/notifications/${id}`, { method: 'DELETE' }),
  saveProfile: (payload) => request('/me', { method: 'PATCH', body: payload }),
  changePassword: (payload) => request('/me/password', { method: 'POST', body: payload }),
}
