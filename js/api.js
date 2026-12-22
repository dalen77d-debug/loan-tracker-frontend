/* API client — talks only to the backend REST API and keeps legacy auth keys synchronized. */
const API_BASE = ''; // same origin (Express serves frontend + API)

const Api = {
  get token() {
    const token = ['lt_token', 'token', 'authToken', 'accessToken']
      .map(key => localStorage.getItem(key))
      .find(value => value && value !== 'undefined' && value !== 'null');
    if (token) this.token = token;
    return token || null;
  },
  set token(value) {
    ['lt_token', 'token', 'authToken', 'accessToken'].forEach(key => {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    });
  },
  get refreshToken() {
    return localStorage.getItem('lt_refresh') || localStorage.getItem('refreshToken');
  },
  set refreshToken(value) {
    ['lt_refresh', 'refreshToken'].forEach(key => {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    });
  },
  get user() {
    for (const key of ['lt_user', 'user']) {
      try {
        const user = JSON.parse(localStorage.getItem(key) || 'null');
        if (user && typeof user === 'object') {
          if (key !== 'lt_user') this.user = user;
          return user;
        }
      } catch (error) {
        console.warn(`Unable to read saved user from ${key}`, error);
      }
    }
    return null;
  },
  set user(value) {
    ['lt_user', 'user'].forEach(key => {
      if (value) localStorage.setItem(key, JSON.stringify(value));
      else localStorage.removeItem(key);
    });
  },
  refreshPromise: null,

  async request(path, options = {}, retriedAfterRefresh = false) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const token = this.token;
    if (token) headers.Authorization = `Bearer ${token}`;
    else delete headers.Authorization;
    let res;
    try {
      res = await fetch(API_BASE + path, { ...options, headers });
    } catch (e) {
      throw new Error(t('error_generic'));
    }
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && !path.includes('/api/auth/refresh-token')) {
      if (!retriedAfterRefresh && this.refreshToken) {
        const refreshed = await this.tryRefresh();
        if (refreshed) return this.request(path, options, true);
      }
      this.clearAuth();
      this.redirectToLogin();
    }
    if (!res.ok || data.success === false) {
      const err = new Error(data.message || t('error_generic'));
      err.code = data.code; err.status = res.status; err.data = data;
      throw err;
    }
    return data;
  },

  async tryRefresh() {
    if (!this.refreshPromise) {
      this.refreshPromise = (async () => {
        const res = await fetch(API_BASE + '/api/auth/refresh-token', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: this.refreshToken })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success || !data.data?.token || !data.data?.refreshToken) {
          return false;
        }
        this.token = data.data.token;
        this.refreshToken = data.data.refreshToken;
        return true;
      })().catch(error => {
        console.error('Unable to refresh authentication session:', error);
        return false;
      }).finally(() => {
        this.refreshPromise = null;
      });
    }
    return this.refreshPromise;
  },

  get(path) { return this.request(path); },
  post(path, body) { return this.request(path, { method: 'POST', body: JSON.stringify(body || {}) }); },
  put(path, body) { return this.request(path, { method: 'PUT', body: JSON.stringify(body || {}) }); },
  del(path) { return this.request(path, { method: 'DELETE' }); },

  clearAuth() {
    this.token = null;
    this.refreshToken = null;
    this.user = null;
  },
  redirectToLogin() {
    const currentPage = window.location.pathname.split('/').pop();
    if (currentPage !== 'login.html') window.location.replace('./login.html');
  },
  isLoggedIn() { return !!this.token; }
};

/* ---------- Formatting helpers ---------- */
const fmtMoney = (amount, symbol = '$', code = '') => {
  const n = parseFloat(amount || 0);
  const formatted = n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${symbol} ${formatted}${code ? ' ' + code : ''}`;
};
const fmtDate = (d) => {
  if (!d) return '-';
  const date = new Date(d);
  if (isNaN(date)) return '-';
  return date.toLocaleDateString(I18n.lang === 'km' ? 'km-KH' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};
const fmtDateTime = (d) => {
  if (!d) return '-';
  const date = new Date(d);
  return isNaN(date) ? '-' : date.toLocaleString(I18n.lang === 'km' ? 'km-KH' : 'en-GB');
};
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const statusBadge = (status) => `<span class="badge-status st-${esc(status)}">${esc(I18n.statusLabel(status))}</span>`;
const initials = (name) => String(name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();