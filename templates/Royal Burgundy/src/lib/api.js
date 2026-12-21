export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function request(path, options = {}) {
  const res = await fetch(`/api/backend${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });
  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  const body = isJson ? await res.json() : null;
  if (!res.ok) {
    throw new ApiError(res.status, body?.error?.message || 'Something went wrong. Please try again.');
  }
  return body?.data !== undefined ? body.data : body;
}

export const api = {
  getPublicInvite: (slug) => request(`/public/invite/${encodeURIComponent(slug)}`, { method: 'GET' }),
  submitRsvp: (slug, data) =>
    request(`/public/invite/${encodeURIComponent(slug)}/rsvp`, { method: 'POST', body: JSON.stringify(data) }),
  submitWish: (slug, data) =>
    request(`/public/invite/${encodeURIComponent(slug)}/wish`, { method: 'POST', body: JSON.stringify(data) }),
  blessWish: (slug, wishId) =>
    request(`/public/invite/${encodeURIComponent(slug)}/wish/${encodeURIComponent(wishId)}/bless`, { method: 'POST' }),
  recordView: (slug) => request(`/public/invite/${encodeURIComponent(slug)}/view`, { method: 'POST' }),

  // Host Console
  hostLogin: (pin) => request('/host/login', { method: 'POST', body: JSON.stringify({ pin }) }),
  hostOverview: (pin) => request('/host/overview', { method: 'GET', headers: { 'x-host-pin': pin } }),
  hostCsvUrl: (pin) => `/api/backend/host/rsvps.csv?pin=${encodeURIComponent(pin)}`,
  hostToggleWish: (pin, wishId) =>
    request(`/host/wishes/${encodeURIComponent(wishId)}/toggle`, { method: 'PATCH', headers: { 'x-host-pin': pin } }),
  hostDeleteWish: (pin, wishId) =>
    request(`/host/wishes/${encodeURIComponent(wishId)}`, { method: 'DELETE', headers: { 'x-host-pin': pin } }),
  hostUpdateSettings: (pin, data) =>
    request('/host/settings', { method: 'PATCH', headers: { 'x-host-pin': pin }, body: JSON.stringify(data) })
};
