/* API client — talks only to the backend REST API and keeps legacy auth keys synchronized. */
const API_BASE = ''; // same origin (Express serves frontend + API)
const AUTH_TOKEN_KEYS = ['loan_tracker_token', 'lt_token', 'token', 'authToken', 'accessToken'];

function preferredAuthStorage() {
  return sessionStorage.getItem('lt_remember') === 'false' ? sessionStorage : localStorage;
}

function authStorages() {
  const preferred = preferredAuthStorage();
  return preferred === sessionStorage ? [sessionStorage, localStorage] : [localStorage, sessionStorage];
}

const Api = {
  get token() {
    const storages = authStorages();
    const token = storages.flatMap(storage => AUTH_TOKEN_KEYS.map(key => storage.getItem(key)))
      .find(value => value && value !== 'undefined' && value !== 'null');
    if (token && !AUTH_TOKEN_KEYS.some(key => preferredAuthStorage().getItem(key) === token)) this.token = token;
    return token || null;
  },
  set token(value) {
    const storage = preferredAuthStorage();
    [localStorage, sessionStorage].forEach(target => {
      AUTH_TOKEN_KEYS.forEach(key => {
        target.removeItem(key);
      });
    });
    if (value) AUTH_TOKEN_KEYS.forEach(key => storage.setItem(key, value));
  },
  get refreshToken() {
    const storages = authStorages();
    return storages.map(storage => storage.getItem('lt_refresh') || storage.getItem('refreshToken'))
      .find(value => value && value !== 'undefined' && value !== 'null') || null;
  },
  set refreshToken(value) {
    const storage = preferredAuthStorage();
    [localStorage, sessionStorage].forEach(target => {
      ['lt_refresh', 'refreshToken'].forEach(key => target.removeItem(key));
    });
    if (value) ['lt_refresh', 'refreshToken'].forEach(key => storage.setItem(key, value));
  },
  get user() {
    for (const storage of authStorages()) {
      for (const key of ['lt_user', 'user']) {
        try {
          const user = JSON.parse(storage.getItem(key) || 'null');
          if (user && typeof user === 'object') {
            if (storage !== preferredAuthStorage() || key !== 'lt_user') this.user = user;
            return user;
          }
        } catch (error) {
          console.warn(`Unable to read saved user from ${key}`, error);
        }
      }
    }
    return null;
  },
  set user(value) {
    const storage = preferredAuthStorage();
    [localStorage, sessionStorage].forEach(target => {
      ['lt_user', 'user'].forEach(key => target.removeItem(key));
    });
    if (value) ['lt_user', 'user'].forEach(key => storage.setItem(key, JSON.stringify(value)));
  },
  refreshPromise: null,

  async readResponse(res) {
    const text = await res.text();
    if (!text) return {};
    try {
      const data = JSON.parse(text);
      if (data && typeof data === 'object') return data;
    } catch (error) {
      if (res.ok) throw new Error(`Server returned a non-JSON response (${res.status})`);
    }
    return { success: false, message: `Request failed (${res.status})` };
  },

  async request(path, options = {}, retriedAfterRefresh = false) {
    const { skipAuth = false, ...requestOptions } = options;
    const headers = { 'Content-Type': 'application/json', ...(requestOptions.headers || {}) };
    const token = skipAuth ? null : this.token;
    if (token) headers.Authorization = `Bearer ${token}`;
    else delete headers.Authorization;
    let res;
    try {
      res = await fetch(API_BASE + path, { ...requestOptions, headers });
    } catch (e) {
      throw new Error(typeof t === 'function' ? t('error_generic') : 'Unable to reach the server');
    }
    const publicAuthRequest = /^\/api\/auth\/customer\/(login|register)$/.test(path);
    const data = await this.readResponse(res);
    if (res.status === 401 && !skipAuth && !path.includes('/api/auth/refresh-token') && !publicAuthRequest) {
      if (!retriedAfterRefresh && this.refreshToken) {
        const refreshed = await this.tryRefresh();
        if (refreshed) return this.request(path, options, true);
      }
      this.clearAuth();
      this.redirectToLogin();
    }
    if (!res.ok || data.success === false) {
      const fallback = typeof t === 'function' ? t('error_generic') : `Request failed (${res.status})`;
      const err = new Error(data.message || fallback);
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
        const data = await this.readResponse(res);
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
  async download(path) {
    let response = await fetch(API_BASE + path, {
      headers: this.token ? { Authorization: `Bearer ${this.token}` } : {}
    });
    if (response.status === 401 && this.refreshToken && await this.tryRefresh()) {
      response = await fetch(API_BASE + path, {
        headers: { Authorization: `Bearer ${this.token}` }
      });
    }
    if (response.status === 401) {
      this.clearAuth();
      this.redirectToLogin();
      throw new Error('Authentication required');
    }
    if (!response.ok) {
      let payload = {};
      try { payload = await response.json(); } catch (error) {
        console.warn('Unable to parse the download error response.', error);
      }
      const requestError = new Error(payload.message || `Request failed (${response.status})`);
      requestError.status = response.status;
      requestError.code = payload.code;
      throw requestError;
    }
    return response.blob();
  },
  getBorrowerProfile(id) {
    if (!id) return Promise.reject(new Error('Borrower ID is required'));
    return this.get(`/api/borrowers/${encodeURIComponent(id)}/profile`);
  },
  getCustomerProfile() { return this.get('/api/customer/profile'); },
  async getPublicOverview({ range = '7d', currency = 'USD' } = {}) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      return await this.request(`/api/public/overview?range=${encodeURIComponent(range)}&currency=${encodeURIComponent(currency)}`, {
        skipAuth: true,
        signal: controller.signal
      });
    } catch (error) {
      if (controller.signal.aborted) throw new Error('Public overview request timed out');
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  },
  post(path, body) { return this.request(path, { method: 'POST', body: JSON.stringify(body || {}) }); },
  postPublic(path, body) {
    return this.request(path, { method: 'POST', body: JSON.stringify(body || {}), skipAuth: true });
  },
  put(path, body) { return this.request(path, { method: 'PUT', body: JSON.stringify(body || {}) }); },
  del(path) { return this.request(path, { method: 'DELETE' }); },

  clearAuth() {
    [localStorage, sessionStorage].forEach(storage => {
      [...AUTH_TOKEN_KEYS, 'lt_refresh', 'refreshToken', 'lt_user', 'user', 'lt_remember']
        .forEach(key => storage.removeItem(key));
    });
  },
  redirectToLogin() {
    const currentPage = window.location.pathname.split('/').pop();
    const isCustomerPage = ['customer-portal.html', 'customer-dashboard.html', 'customer-schedule.html'].includes(currentPage)
      || ['customer', 'borrower'].includes(String((this.user || {}).role || '').toLowerCase());
    const loginPage = isCustomerPage ? 'customer-login.html' : 'login.html';
    if (currentPage !== loginPage) window.location.replace(`./${loginPage}`);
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
