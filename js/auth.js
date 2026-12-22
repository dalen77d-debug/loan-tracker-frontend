/* Login / register handled inline in login.html; this file provides shared auth helpers */
function saveSession(data) {
  Api.token = data.token;
  Api.refreshToken = data.refreshToken;
  Api.user = data.user;
}
function redirectAfterLogin() {
  const params = new URLSearchParams(location.search);
  const next = params.get('next');
  const role = String((Api.user || {}).role || '').toLowerCase();
  location.href = role === 'accountant'
    ? 'accountant-dashboard.html'
    : ((next === 'dashboard.html' || !next) ? 'dashboard.html' : next);
}
