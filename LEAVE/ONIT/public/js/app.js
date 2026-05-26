const api = {
  jsonFetch: async (url, opts = {}) => {
    const res = await fetch(url, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      ...opts,
    });

    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw body;
    }
    return body;
  },

  formFetch: async (url, opts = {}) => {
    const res = await fetch(url, {
      credentials: 'include',
      ...opts,
    });

    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw body;
    }
    return body;
  },

  getCurrentUser: async () => {
    return api.jsonFetch('/api/auth/me');
  },

  logout: async () => {
    await api.jsonFetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login.html';
  },
};

function requireLogin(redirectTo = '/login.html') {
  return api
    .getCurrentUser()
    .then((data) => data.user)
    .catch(() => {
      window.location.href = redirectTo;
      throw new Error('Redirecting');
    });
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toISOString().slice(0, 10);
}

function createOption(value, label) {
  const opt = document.createElement('option');
  opt.value = value;
  opt.textContent = label;
  return opt;
}
