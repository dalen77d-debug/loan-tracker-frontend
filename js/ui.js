/* Shared UI: layout injection, toasts, confirm dialog, modals, theme, counters */
const ICONS = {
  wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>',
  dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  activity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
  mapPin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  money: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>',
  card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M7 14l4-4 4 3 5-6"/></svg>',
  calculator: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M8 10h2M14 10h2M8 14h2M14 14h2M8 18h2M14 18h2"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  doubleCheck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 6-7 7-3-3"/><path d="m22 10-7 7-3-3"/><path d="m2 12 4 4 6-6"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  printer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  trending: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
  percent: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/></svg>',
  chevL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
  chevR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
};

function icon(name) { return ICONS[name] || ''; }

function brandLogoMarkup() {
  return '<img class="fintech-logo shell-logo" src="assets/loan-tracker-logo.png" alt="Loan Tracker" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'grid\';"><span class="brand-icon-fallback" aria-hidden="true">$</span>';
}

/* ---------- Theme ---------- */
function initTheme() {
  const saved = localStorage.getItem('lt_theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
}
function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', cur);
  localStorage.setItem('lt_theme', cur);
  renderThemeButton();
}
function renderThemeButton() {
  const btn = document.getElementById('themeBtn');
  if (!btn) return;
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  btn.setAttribute('aria-pressed', String(dark));
  btn.innerHTML = `<span class="theme-switch-track"><span class="theme-switch-thumb">${icon(dark ? 'moon' : 'sun')}</span></span>`;
}

/* ---------- Toasts ---------- */
function toast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const duplicate = [...container.children].find(el =>
    el.classList.contains(type) && el.dataset.message === String(message) && !el.classList.contains('leaving')
  );
  if (duplicate) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.dataset.message = String(message);
  const ic = type === 'success' ? 'check' : type === 'error' ? 'x' : type === 'warning' ? 'alert' : 'info';
  el.innerHTML = `${icon(ic)}<div>${esc(message)}</div>`;
  container.appendChild(el);
  setTimeout(() => { el.classList.add('leaving'); setTimeout(() => el.remove(), 260); }, 3600);
}

/* ---------- Confirm dialog ---------- */
let confirmResolve = null;
function confirmDialog(message, danger = true, summary = '') {
  return new Promise(resolve => {
    confirmResolve = resolve;
    const m = document.getElementById('confirmModal');
    const textEl = document.getElementById('confirmText');
    let summaryEl = document.getElementById('confirmSummary');
    if (!summaryEl && textEl && textEl.parentNode) {
      summaryEl = document.createElement('div');
      summaryEl.id = 'confirmSummary';
      summaryEl.style.cssText = 'margin:0 0 10px;padding:10px 14px;border-radius:10px;background:rgba(37,99,235,.08);border:1px solid rgba(37,99,235,.22);color:inherit;font-weight:700;font-size:.9rem;font-variant-numeric:tabular-nums;text-align:center;';
      textEl.parentNode.insertBefore(summaryEl, textEl);
    }
    if (summaryEl) {
      if (summary) {
        summaryEl.textContent = summary;
        summaryEl.style.display = '';
      } else {
        summaryEl.textContent = '';
        summaryEl.style.display = 'none';
      }
    }
    textEl.textContent = message;
    document.getElementById('confirmYes').className = 'btn ' + (danger ? 'btn-danger' : '');
    m.classList.add('open');
  });
}
function closeConfirm(val) {
  document.getElementById('confirmModal').classList.remove('open');
  if (confirmResolve) confirmResolve(val);
  confirmResolve = null;
}

/* ---------- Animated counters ---------- */
function animateValue(el, endValue, formatter) {
  if (!el) return;
  const duration = 900;
  const start = performance.now();
  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = formatter(endValue * eased);
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* ---------- CSV export ---------- */
function downloadCSV(filename, rows) {
  const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ---------- Pagination renderer ---------- */
function renderPagination(containerId, pagination, onPage) {
  const c = document.getElementById(containerId);
  if (!c) return;
  const { page, totalPages, total, limit } = pagination;
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  let pages = '';
  for (let i = 1; i <= totalPages; i++) {
    if (totalPages > 7 && Math.abs(i - page) > 2 && i !== 1 && i !== totalPages) {
      if (!pages.includes('�')) pages += '<span class="page-btn" style="border:none;background:none">�</span>';
      continue;
    }
    pages += `<button class="page-btn ${i === page ? 'active' : ''}" data-page="${i}">${i}</button>`;
  }
  c.innerHTML = `
    <span class="page-info">${t('showing')} ${from}�${to} ${t('of')} ${total}</span>
    <button class="page-btn" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>${icon('chevL')}</button>
    ${pages}
    <button class="page-btn" data-page="${page + 1}" ${page >= totalPages ? 'disabled' : ''}>${icon('chevR')}</button>`;
  c.querySelectorAll('[data-page]').forEach(b => b.onclick = () => onPage(parseInt(b.dataset.page)));
}

/* ---------- Layout (sidebar + topbar) injected on app pages ---------- */
function renderLayout(activePage) {
  const user = Api.user || { full_name: 'User', role: 'staff' };
  const isAccountant = String(user.role || '').toLowerCase() === 'accountant';
  const isOwnerOrAdmin = ['owner', 'admin'].includes(String(user.role || '').toLowerCase());
  const displayName = user.full_name || user.fullName || user.name || user.username || user.email || 'User';
  const roleName = t(user.role || 'staff');
  const navItem = (href, ic, key, badgeId) =>
    `<a class="nav-link ${activePage === key ? 'active' : ''}" href="${href}">${icon(ic)}<span data-i18n="${key}">${t(key)}</span>${badgeId ? `<span class="badge" id="${badgeId}" style="display:none"></span>` : ''}</a>`;
  const accountantTabItem = (section, ic, key, badgeId) =>
    `<button class="nav-link${section === 'dashboard' ? ' active' : ''}" type="button" data-accountant-sidebar-section="${section}" onclick="switchAccountantSection('${section}')">${icon(ic)}<span data-i18n="${key}">${t(key)}</span>${badgeId ? `<span class="badge" id="${badgeId}" style="display:none"></span>` : ''}</button>`;
  const profileNavItem = isAccountant
    ? `<button class="nav-link" type="button" onclick="openAccountantProfile()">${icon('users')}<span data-i18n="my_profile">${t('my_profile')}</span></button>`
    : `<button class="nav-link" type="button" onclick="openMyProfileModal()">${icon('users')}<span data-i18n="my_profile">${t('my_profile')}</span></button>`;
  const shell = document.getElementById('appShell');
  shell.insertAdjacentHTML('afterbegin', `
    <div class="sidebar-overlay" id="sidebarOverlay"></div>
    <aside class="sidebar" id="sidebar">
      <div class="brand">
        <div class="brand-lockup">
          <div class="brand-icon">${brandLogoMarkup()}</div>
          <div class="brand-copy"><div class="brand-name">LOAN TRACKER</div><div class="brand-khmer" data-i18n="brand_system">${I18n.lang === 'km' ? '??????????????????????' : 'SMART LOAN MANAGEMENT'}</div></div>
        </div>
      </div>
      <div class="sidebar-profile">
        ${isAccountant
          ? `<button class="user-chip customer-profile-trigger" type="button" onclick="openAccountantProfile()">
          <div class="avatar">${accountantProfileAvatarMarkup(user, 'sidebar-avatar')}</div>
          <div class="user-chip-copy"><div class="uname">${esc(displayName)}</div><div class="urole" data-i18n="${esc(user.role || 'staff')}">${roleName}</div></div>
          </button>`
          : `<button class="user-chip customer-profile-trigger" type="button" onclick="openMyProfileModal()" aria-label="${esc(t('my_profile'))}">
          <div class="avatar" id="sidebarProfileAvatar">
            <img class="avatar-photo" alt="" ${user.avatar_url || user.profile_picture ? `src="${esc(user.avatar_url || user.profile_picture)}"` : ''} ${user.avatar_url || user.profile_picture ? '' : 'hidden'} onerror="this.hidden=true;this.nextElementSibling.hidden=false">
            <span class="avatar-initial" ${user.avatar_url || user.profile_picture ? 'hidden' : ''}>${initials(displayName)}</span>
          </div>
          <div class="user-chip-copy"><div class="uname">${esc(displayName)}</div><div class="urole" data-i18n="${esc(user.role || 'staff')}">${roleName}</div></div>
          </button>`}
      </div>
      <nav class="side-nav">
        <div class="nav-section" data-i18n="menu_main">${t('menu_main')}</div>
        ${isAccountant
          ? accountantTabItem('dashboard', 'dashboard', 'accountant_dashboard')
          : navItem('dashboard.html', 'dashboard', 'dashboard')}
        ${isAccountant ? accountantTabItem('co_management', 'users', 'co_management') : ''}
        ${isAccountant ? accountantTabItem('borrowers', 'users', 'borrowers') : ''}
        ${isAccountant ? accountantTabItem('loan_requests', 'card', 'customer_requests') : ''}
        ${isAccountant ? accountantTabItem('payoff_requests', 'calculator', 'payoff_requests', 'accountantPayoffBadge') : ''}
        ${isAccountant || isOwnerOrAdmin ? '' : navItem('borrowers.html', 'users', 'borrowers')}
        ${isAccountant || isOwnerOrAdmin ? '' : navItem('loans.html', 'money', 'loans')}
        ${!isAccountant && !isOwnerOrAdmin && ['co','staff'].includes(user.role) ? navItem('loans.html#requests', 'card', 'customer_requests', 'navLoanRequestsBadge') : ''}
        ${isAccountant || isOwnerOrAdmin ? '' : navItem('payments.html', 'card', 'payments', 'navOverdueBadge')}
        ${isAccountant ? '' : (isOwnerOrAdmin ? navItem('cos.html', 'users', 'co_management') : navItem('cos.html', 'wallet', 'co_workspace'))}
        ${isOwnerOrAdmin ? navItem('admin-borrowers.html', 'users', 'borrowers') : ''}
        ${isOwnerOrAdmin ? navItem('accountants.html', 'users', 'accountant_management') : ''}
        ${isOwnerOrAdmin ? navItem('provinces.html', 'mapPin', 'province_co_management') : ''}
        ${isOwnerOrAdmin ? navItem('cos.html#capital-requests', 'money', 'capital_requests') : ''}
        <div class="nav-section" data-i18n="menu_finance">${t('menu_finance')}</div>
        ${isAccountant ? accountantTabItem('capital_requests', 'money', 'capital_requests') : ''}
        ${isAccountant ? accountantTabItem('payments', 'card', 'accountant_payments') : ''}
        ${isAccountant ? accountantTabItem('loans', 'money', 'accountant_loans') : ''}
        ${isAccountant ? accountantTabItem('reports', 'chart', 'accountant_reports') : ''}
        ${isAccountant ? '' : navItem('reports.html', 'chart', 'reports')}
        <div class="nav-section" data-i18n="menu_system">${t('menu_system')}</div>
        ${isOwnerOrAdmin ? navItem('staff-activity.html', 'activity', 'staff_activity') : ''}
        ${profileNavItem}
        ${isAccountant ? '' : navItem('settings.html', 'gear', 'settings')}
      </nav>
      <div class="side-footer">
        <div class="sidebar-promo"><strong data-i18n="sidebar_promo_title">${t('sidebar_promo_title')}</strong><span data-i18n="sidebar_promo_text">${t('sidebar_promo_text')}</span></div>
        <button class="sidebar-logout" type="button" id="logoutBtn">${icon('logout')}<span data-i18n="logout">${t('logout')}</span></button>
      </div>
    </aside>
    <div class="main">
      <header class="topbar">
        <button class="icon-btn menu-btn" id="menuBtn" aria-label="Open menu"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg></button>
        <div class="page-title" id="pageTitle"></div>
        ${['co', 'staff'].includes(user.role) ? `<span class="badge" data-i18n="co_portfolio_only" style="background:#dbeafe;color:#1d4ed8;padding:.35rem .65rem;border-radius:999px;font-size:.75rem;font-weight:700;">${t('co_portfolio_only')}</span>` : ''}
        <div class="topbar-spacer"></div>
        <div class="notification-menu">
          <button class="icon-btn notification-button" type="button" id="notificationBtn" aria-label="${esc(t('notifications'))}" title="${esc(t('notifications'))}" aria-expanded="false" aria-controls="appNotificationDropdown">
            ${icon('bell')}<span class="notification-badge" id="headerNotificationBadge" hidden></span>
          </button>
          <section class="app-notification-dropdown" id="appNotificationDropdown" aria-label="${esc(t('notifications'))}" hidden>
            <div class="app-notification-heading">
              <strong>${esc(t('notifications'))}</strong>
              <button type="button" id="markAllNotificationsRead" hidden>${icon('doubleCheck')}${esc(t('notifications_mark_all'))}</button>
            </div>
            <div class="app-notification-list" id="appNotificationList"></div>
          </section>
        </div>
        <div class="language-control"><div class="lang-toggle">
          <button data-lang="km">ខ្មែរ</button>
          <button data-lang="en">EN</button>
        </div></div>
        <button class="theme-switch" id="themeBtn" type="button" aria-label="${esc(t('toggle_theme'))}"></button>
      </header>
      <div class="content" id="pageContent"></div>
    </div>`);

  renderThemeButton();
  document.getElementById('themeBtn').onclick = toggleTheme;

  document.querySelectorAll('.lang-toggle button').forEach(b => b.onclick = () => {
    I18n.setLang(b.dataset.lang);
    renderAppNotifications();
  });
  document.getElementById('logoutBtn').onclick = doLogout;
  document.getElementById('menuBtn').onclick = toggleSidebar;
  document.getElementById('sidebarOverlay').onclick = toggleSidebar;
  document.getElementById('notificationBtn').addEventListener('click', () => {
    const dropdown = document.getElementById('appNotificationDropdown');
    const button = document.getElementById('notificationBtn');
    if (!dropdown || !button) return;
    dropdown.hidden = !dropdown.hidden;
    button.setAttribute('aria-expanded', String(!dropdown.hidden));
    if (!dropdown.hidden) loadAppNotifications();
  });
  document.addEventListener('click', event => {
    const menu = document.getElementById('appNotificationDropdown');
    const button = document.getElementById('notificationBtn');
    if (menu && !menu.hidden && !menu.parentElement?.contains(event.target)) {
      menu.hidden = true;
      button?.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const dropdown = document.getElementById('appNotificationDropdown');
    const button = document.getElementById('notificationBtn');
    if (!dropdown || dropdown.hidden) return;
    dropdown.hidden = true;
    button?.setAttribute('aria-expanded', 'false');
  });
  document.getElementById('markAllNotificationsRead').addEventListener('click', markAllAppNotificationsRead);

  I18n.setLang(I18n.lang);
  loadNavBadge();
  startAppNotificationPolling();
}

function makeTablesResponsive(root = document) {
  const tables = root.matches && root.matches('table')
    ? [root]
    : Array.from(root.querySelectorAll('table'));

  tables.forEach(table => {
    if (table.closest('.table-responsive')) return;
    const existingWrapper = table.closest('.table-wrap');
    if (existingWrapper) {
      existingWrapper.classList.add('table-responsive');
      return;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'table-responsive';
    table.parentNode.insertBefore(wrapper, table);
    wrapper.appendChild(table);
  });
}

function observeResponsiveTables() {
  makeTablesResponsive(document.body);
  const observer = new MutationObserver(records => {
    records.forEach(record => {
      record.addedNodes.forEach(node => {
        if (node.nodeType === Node.ELEMENT_NODE) makeTablesResponsive(node);
      });
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', observeResponsiveTables, { once: true });
} else {
  observeResponsiveTables();
}

function renderCustomerLayout(user) {
  const shell = document.getElementById('appShell');
  if (!shell) return;
  const customer = user || Api.user || { full_name: 'Customer', role: 'customer' };
  const displayName = customer.full_name || customer.fullName || customer.name || customer.username || customer.email || 'User';
  const avatarInitial = Array.from(String(displayName).trim())[0]?.toLocaleUpperCase() || '?';
  shell.className = 'app-shell customer-shell';
  shell.insertAdjacentHTML('afterbegin', `
    <div class="sidebar-overlay" id="sidebarOverlay"></div>
    <aside class="sidebar" id="sidebar">
      <div class="brand">
        <div class="brand-lockup">
          <div class="brand-icon">${brandLogoMarkup()}</div>
          <div class="brand-copy"><div class="brand-name">LOAN TRACKER</div><div class="brand-khmer" data-i18n="brand_system">${I18n.lang === 'km' ? '??????????????????????' : 'SMART LOAN MANAGEMENT'}</div></div>
        </div>
      </div>
      <div class="sidebar-profile">
        <button class="user-chip customer-profile-trigger" id="customerProfileButton" type="button" aria-label="${esc(t('profile'))}" aria-haspopup="dialog" aria-controls="customerProfileModal">
          <div class="avatar">
            <span class="avatar-initial">${esc(avatarInitial)}</span>
            <img class="avatar-photo" alt="" hidden>
            <span class="avatar-edit-badge">${icon('edit')}</span>
          </div>
          <div class="user-chip-copy"><div class="uname">${esc(displayName)}</div><div class="urole" data-i18n="customer">${t('customer')}</div></div>
        </button>
      </div>
      <nav class="side-nav">
        <div class="nav-section" data-i18n="menu_main">${t('menu_main')}</div>
        <a class="nav-link active" href="#overview" data-customer-tab="overview">${icon('dashboard')}<span data-i18n="customer_overview">${t('customer_overview')}</span></a>
        <a class="nav-link" href="#repayment-schedule" data-customer-tab="schedule">${icon('calendar')}<span data-i18n="repayment_schedule">${t('repayment_schedule')}</span></a>
        <a class="nav-link" href="#payoff-calculator" data-customer-tab="calculator">${icon('calculator')}<span data-i18n="payoff_calculator">${t('payoff_calculator')}</span></a>
        <a class="nav-link" href="#payment-receipts" data-customer-tab="receipts">${icon('card')}<span data-i18n="payment_receipts">${t('payment_receipts')}</span></a>
        <a class="nav-link" href="#apply-loan" data-customer-tab="apply">${icon('plus')}<span data-i18n="apply_loan">${t('apply_loan')}</span></a>
        <a class="nav-link" href="#customer-profile" data-customer-tab="profile">${icon('users')}<span data-i18n="profile">${t('profile')}</span></a>
      </nav>
      <div class="side-footer">
        <div class="sidebar-promo"><strong data-i18n="sidebar_promo_title">${t('sidebar_promo_title')}</strong><span data-i18n="sidebar_promo_text">${t('sidebar_promo_text')}</span></div>
        <button class="sidebar-logout" type="button" id="logoutBtn">${icon('logout')}<span data-i18n="logout">${t('logout')}</span></button>
      </div>
    </aside>
    <div class="main">
      <header class="topbar">
        <button class="icon-btn menu-btn" id="menuBtn" aria-label="Open menu"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg></button>
        <div class="page-title" id="pageTitle">${t('customer_overview')}</div>
        <div class="topbar-spacer"></div>
        <div class="customer-notification-menu">
          <button class="icon-btn notification-button" type="button" id="notificationBtn" aria-label="${esc(t('notifications'))}" title="${esc(t('notifications'))}" aria-expanded="false" aria-controls="customerNotificationDropdown">
            ${icon('bell')}<span class="notification-badge" id="headerNotificationBadge" hidden></span>
          </button>
          <section class="customer-notification-dropdown" id="customerNotificationDropdown" aria-label="${esc(t('notifications'))}" hidden>
            <div class="customer-notification-heading" id="customerNotificationHeading"></div>
            <div class="customer-notification-list" id="customerNotificationList"></div>
          </section>
        </div>
        <div class="language-control"><div class="lang-toggle">
          <button data-lang="km">ខ្មែរ</button>
          <button data-lang="en">EN</button>
        </div></div>
        <button class="theme-switch" id="themeBtn" type="button" aria-label="${esc(t('toggle_theme'))}"></button>
        <button class="icon-btn" id="printBtn" title="${t('print')}">${icon('printer')}</button>
      </header>
      <div class="content" id="pageContent"></div>
    </div>`);

  renderThemeButton();
  document.getElementById('themeBtn').onclick = toggleTheme;
  document.querySelectorAll('.lang-toggle button').forEach(b => b.onclick = () => I18n.setLang(b.dataset.lang));
  document.getElementById('menuBtn').onclick = toggleSidebar;
  document.getElementById('sidebarOverlay').onclick = toggleSidebar;
  document.getElementById('printBtn').onclick = () => window.print();
  document.getElementById('logoutBtn').onclick = doLogout;
  document.getElementById('customerProfileButton').onclick = () => {
    if (typeof window.openCustomerProfileSettings === 'function') window.openCustomerProfileSettings();
  };
  document.getElementById('notificationBtn').addEventListener('click', () => {
    const dropdown = document.getElementById('customerNotificationDropdown');
    const button = document.getElementById('notificationBtn');
    if (!dropdown) return;
    dropdown.hidden = !dropdown.hidden;
    button.setAttribute('aria-expanded', String(!dropdown.hidden));
    if (!dropdown.hidden && typeof window.loadCustomerNotifications === 'function') {
      window.loadCustomerNotifications();
    }
  });
  document.addEventListener('click', event => {
    const menu = document.getElementById('customerNotificationDropdown');
    const button = document.getElementById('notificationBtn');
    if (menu && !menu.hidden && !menu.parentElement?.contains(event.target)) {
      menu.hidden = true;
      button?.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const dropdown = document.getElementById('customerNotificationDropdown');
    const button = document.getElementById('notificationBtn');
    if (!dropdown || dropdown.hidden) return;
    dropdown.hidden = true;
    button?.setAttribute('aria-expanded', 'false');
  });
  document.querySelectorAll('[data-customer-tab]').forEach(link => {
    link.onclick = event => {
      event.preventDefault();
      if (typeof window.switchCustomerTab === 'function') {
        window.switchCustomerTab(link.dataset.customerTab);
      }
      document.getElementById('sidebar')?.classList.remove('open');
      document.getElementById('sidebarOverlay')?.classList.remove('show');
    };
  });

}

function updateCustomerLayoutProfile(user) {
  const chip = document.querySelector('.customer-shell .user-chip');
  if (!chip || !user) return;
  const displayName = user.full_name || user.fullName || user.name || user.username || user.email || 'User';
  const avatarInitial = Array.from(String(displayName).trim())[0]?.toLocaleUpperCase() || '?';
  const avatar = chip.querySelector('.avatar');
  const initial = avatar.querySelector('.avatar-initial');
  const photo = avatar.querySelector('.avatar-photo');
  initial.textContent = avatarInitial;
  if (user.avatar_url) {
    photo.src = user.avatar_url;
    photo.hidden = false;
    initial.hidden = true;
  } else {
    photo.removeAttribute('src');
    photo.hidden = true;
    initial.hidden = false;
  }
  chip.querySelector('.uname').textContent = displayName;
}

let appNotifications = [];
let appUnreadNotificationCount = 0;
let appNotificationIds = null;
let appNotificationPollingTimer = null;
let appNotificationErrorLogged = false;

function notificationTimeAgo(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  const khmer = I18n.lang === 'km';
  if (seconds < 60) return khmer ? 'ថ្មីៗនេះ' : 'just now';
  if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    return khmer ? `${minutes} នាទីមុន` : `${minutes} mins ago`;
  }
  if (seconds < 86400) {
    const hours = Math.floor(seconds / 3600);
    return khmer ? `${hours} ម៉ោងមុន` : `${hours} hrs ago`;
  }
  const days = Math.floor(seconds / 86400);
  return khmer ? `${days} ថ្ងៃមុន` : `${days} days ago`;
}

function notificationCategoryIcon(category) {
  if (category === 'payment') return icon('card');
  if (category === 'reminder') return icon('calendar');
  if (category === 'loan_request') return icon('users');
  return icon('money');
}

function notificationTone(item, title, message) {
  const identity = `${item.type || item.entity_type || item.category || ''} ${title || ''} ${message || ''}`.toLowerCase();
  if (/reject|overdue|past.due/.test(identity)) return 'category-rose';
  if (/payoff|interest.only/.test(identity)) return 'category-amber';
  if (/approv|disburs|paid|confirm/.test(identity)) return 'category-green';
  return 'category-blue';
}

function renderAppNotifications() {
  const list = document.getElementById('appNotificationList');
  const markAllButton = document.getElementById('markAllNotificationsRead');
  if (!list || !markAllButton) return;
  const heading = document.querySelector('.app-notification-heading strong');
  if (heading) heading.textContent = `${t('notifications')} (${appUnreadNotificationCount})`;
  markAllButton.hidden = appUnreadNotificationCount === 0;
  list.innerHTML = appNotifications.length
    ? appNotifications.map(item => {
      const title = I18n.lang === 'km' ? item.title_km : item.title_en;
      const message = I18n.lang === 'km' ? item.message_km : item.message_en;
      return `<button type="button" class="app-notification-item${item.is_read ? '' : ' unread'}" data-open-app-notification="${esc(item.id)}" ${item.opening ? 'disabled' : ''}>
        <span class="app-notification-icon ${notificationTone(item, title, message)}">${notificationCategoryIcon(item.category)}</span>
        <span class="app-notification-copy">
          <strong>${esc(title)}</strong>
          <span>${esc(message)}</span>
          <time datetime="${esc(item.created_at)}">${esc(notificationTimeAgo(item.created_at))}</time>
        </span>
        ${item.is_read ? '' : '<span class="app-notification-unread-dot" aria-label="Unread"></span>'}
      </button>`;
    }).join('')
    : `<p class="app-notification-empty">${esc(t('notifications_empty'))}</p>`;
  list.querySelectorAll('[data-open-app-notification]').forEach(button => {
    button.onclick = () => openAppNotification(button.dataset.openAppNotification, button);
  });
}

async function loadAppNotifications() {
  try {
    const result = await Api.get('/api/notifications');
    appNotifications = Array.isArray(result.notifications) ? result.notifications : [];
    appUnreadNotificationCount = Number(result.unread_count) || 0;
    const currentIds = new Set(appNotifications.map(item => item.id));
    if (appNotificationIds) {
      appNotifications.filter(item => !item.is_read && !appNotificationIds.has(item.id)).forEach(item => {
        const title = I18n.lang === 'km' ? item.title_km : item.title_en;
        toast(title, 'info');
      });
    }
    appNotificationIds = currentIds;
    appNotificationErrorLogged = false;
    const badge = document.getElementById('headerNotificationBadge');
    if (badge) {
      badge.textContent = appUnreadNotificationCount > 9 ? '9+' : String(appUnreadNotificationCount);
      badge.hidden = appUnreadNotificationCount === 0;
    }
    renderAppNotifications();
  } catch (error) {
    if (!appNotificationErrorLogged) {
      console.warn('Unable to refresh notifications:', error.message);
      appNotificationErrorLogged = true;
    }
    const list = document.getElementById('appNotificationList');
    if (list) list.innerHTML = `<p class="app-notification-empty">${esc(t('notifications_error'))}</p>`;
  }
}

async function openAppNotification(id, button) {
  const notification = appNotifications.find(item => item.id === id);
  if (!notification) return;
  button.disabled = true;
  notification.opening = true;
  const wasUnread = !notification.is_read;
  notification.is_read = true;
  if (wasUnread) appUnreadNotificationCount = Math.max(0, appUnreadNotificationCount - 1);
  updateAppNotificationBadge();
  renderAppNotifications();
  try {
    await Api.request(`/api/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' });
    const dropdown = document.getElementById('appNotificationDropdown');
    const toggle = document.getElementById('notificationBtn');
    if (dropdown) dropdown.hidden = true;
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
    if (notification.target_path
      && !notification.target_path.startsWith('//')
      && !/^[a-z][a-z\d+.-]*:/i.test(notification.target_path)) {
      location.href = notification.target_path;
      return;
    }
    notification.opening = false;
    renderAppNotifications();
  } catch (error) {
    notification.opening = false;
    notification.is_read = !wasUnread;
    if (wasUnread) appUnreadNotificationCount += 1;
    updateAppNotificationBadge();
    renderAppNotifications();
    toast(error.message, 'error');
  }
}

function updateAppNotificationBadge() {
  const badge = document.getElementById('headerNotificationBadge');
  if (!badge) return;
  badge.textContent = appUnreadNotificationCount > 9 ? '9+' : String(appUnreadNotificationCount);
  badge.hidden = appUnreadNotificationCount === 0;
}

async function markAllAppNotificationsRead() {
  const button = document.getElementById('markAllNotificationsRead');
  const previousNotifications = appNotifications;
  const previousUnreadCount = appUnreadNotificationCount;
  if (button) button.disabled = true;
  appNotifications = appNotifications.map(item => ({ ...item, is_read: true }));
  appUnreadNotificationCount = 0;
  updateAppNotificationBadge();
  renderAppNotifications();
  try {
    await Api.post('/api/notifications/read-all');
  } catch (error) {
    appNotifications = previousNotifications;
    appUnreadNotificationCount = previousUnreadCount;
    updateAppNotificationBadge();
    renderAppNotifications();
    toast(error.message, 'error');
  } finally {
    if (button) button.disabled = false;
  }
}

function startAppNotificationPolling() {
  loadAppNotifications();
  if (!appNotificationPollingTimer) {
    appNotificationPollingTimer = window.setInterval(() => {
      if (!document.hidden) loadAppNotifications();
    }, 30000);
    window.addEventListener('focus', loadAppNotifications);
  }
}

function toggleSidebar() {
  const s = document.getElementById('sidebar');
  const o = document.getElementById('sidebarOverlay');
  if (s) s.classList.toggle('open');
  if (o) o.classList.toggle('show');
}

async function loadNavBadge() {
  try {
    const res = await Api.get('/api/reports/dashboard?period=year');
    const totalOverdue = (res.data.totals || {}).overdue_loans || 0;
    const badge = document.getElementById('navOverdueBadge');
    if (badge) {
      badge.textContent = totalOverdue;
      badge.style.display = totalOverdue > 0 ? '' : 'none';
    }
  } catch {}
  if (['owner', 'admin', 'co', 'staff'].includes((Api.user || {}).role)) {
    try {
      const requests = await Api.get('/api/loan-requests');
      const list = requests.data || requests.requests || (Array.isArray(requests) ? requests : []);
      const pending = list.filter(request => ['pending', 'pending_co'].includes(request.status)).length;
      const requestBadge = document.getElementById('navLoanRequestsBadge');
      if (requestBadge) {
        requestBadge.textContent = pending;
        requestBadge.style.display = pending > 0 ? '' : 'none';
      }
    } catch (error) {
      console.error('Unable to load loan request badge:', error);
    }
  }
}

async function doLogout() {
  try { await Api.post('/api/auth/logout', {}); } catch {}
  Api.clearAuth();
  location.href = 'login.html';
}

function requireAuth() {
  if (!Api.isLoggedIn()) { location.href = 'login.html'; return false; }
  return true;
}

/* Global modals (confirm) markup */
function mountGlobals() {
  document.body.insertAdjacentHTML('beforeend', `
    <div class="toast-container" id="toastContainer"></div>
    <div class="modal-backdrop" id="confirmModal">
      <div class="modal small">
        <div class="modal-header"><h3>${icon('alert')}</h3><button class="icon-btn" onclick="closeConfirm(false)">${icon('x')}</button></div>
        <div class="modal-body"><p id="confirmText"></p><p class="text-muted" style="font-size:.85rem;margin-top:.4rem">${t('delete_warning')}</p></div>
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick="closeConfirm(false)">${t('cancel')}</button>
          <button class="btn btn-danger" id="confirmYes" onclick="closeConfirm(true)">${t('confirm')}</button>
        </div>
      </div>
    </div>`);
}

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

let qrProfileAssetsPromise;
let genericProfileUser = null;
function loadQrProfileAssets() {
  if (window.renderQrProfileCard) return Promise.resolve();
  if (!qrProfileAssetsPromise) {
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = 'css/qr-profile.css';
    document.head.appendChild(stylesheet);
    qrProfileAssetsPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'js/qr-profile.js';
      script.onload = resolve;
      script.onerror = () => reject(new Error('Profile QR components could not be loaded'));
      document.body.appendChild(script);
    });
  }
  return qrProfileAssetsPromise;
}

function mountMyProfileModal() {
  if (document.getElementById('genericMyProfileModal')) return;
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-backdrop" id="genericMyProfileModal" role="dialog" aria-modal="true" aria-labelledby="genericMyProfileTitle">
      <div class="modal modal-wide generic-my-profile-modal">
        <div class="modal-header">
          <h3 id="genericMyProfileTitle">${esc(t('my_profile'))}</h3>
          <button class="icon-btn" type="button" onclick="closeModal('genericMyProfileModal')" aria-label="${esc(t('close'))}">&times;</button>
        </div>
        <div class="modal-body">
          <div class="my-profile-grid profile-modal-grid">
            <section class="profile-left-col">
              <div id="genericMyProfileHeader" class="my-profile-header"></div>
              <h3 class="my-profile-section-title">${esc(t('contact_account_info'))}</h3>
              <div id="genericMyProfileDetails" class="accountant-profile-details"></div>
              <section class="accountant-profile-section">
                <h3>${esc(t('branch_summary'))}</h3>
                <div id="genericMyProfileBranch" class="my-profile-branch-card"></div>
              </section>
            </section>
            <aside id="genericMyProfileQrCard" class="profile-right-col"></aside>
          </div>
        </div>
      </div>
    </div>`);
}

function updateProfileAvatarVisual(container, photo, name) {
  if (!container) return;
  let image = container.querySelector('img');
  let initial = container.querySelector('.avatar-initial') || container.querySelector('span');
  if (!image) {
    image = document.createElement('img');
    image.alt = '';
    container.prepend(image);
  }
  if (!initial) {
    initial = document.createElement('span');
    container.appendChild(initial);
  }
  initial.textContent = initials(name);
  image.onerror = () => {
    image.hidden = true;
    initial.hidden = false;
  };
  if (photo) {
    image.src = photo;
    image.hidden = false;
    initial.hidden = true;
  } else {
    image.removeAttribute('src');
    image.hidden = true;
    initial.hidden = false;
  }
}

function syncGenericProfileAvatar(user) {
  const photo = user.profile_picture || user.avatar_url || '';
  const name = user.full_name || user.name || user.username || user.email || 'User';
  updateProfileAvatarVisual(document.getElementById('genericMyProfileAvatar'), photo, name);
  updateProfileAvatarVisual(document.getElementById('sidebarProfileAvatar'), photo, name);
  if (typeof window.updateQrProfileAvatar === 'function') window.updateQrProfileAvatar(photo, name);
}

function genericProfileAvatarError(error) {
  if (error.code === 'INVALID_AVATAR') return t('profile_photo_invalid');
  if (error.code === 'AVATAR_TOO_LARGE') return t('profile_photo_too_large');
  return error.message || t('error_generic');
}

async function saveGenericProfileAvatar(data, successMessage) {
  const updated = data.data || {};
  Object.assign(genericProfileUser, updated);
  genericProfileUser.avatar_url = updated.avatar_url ?? null;
  genericProfileUser.profile_picture = updated.profile_picture ?? genericProfileUser.avatar_url;
  Api.user = { ...(Api.user || {}), ...genericProfileUser };
  syncGenericProfileAvatar(genericProfileUser);
  toast(t(successMessage), 'success');
}

async function uploadGenericProfileAvatar(event) {
  const input = event.currentTarget;
  const file = input.files && input.files[0];
  if (!file) return;
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    input.value = '';
    toast(t('profile_photo_invalid'), 'warning');
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    input.value = '';
    toast(t('profile_photo_too_large'), 'warning');
    return;
  }

  const removeButton = document.getElementById('genericMyProfileAvatarRemove');
  input.disabled = true;
  if (removeButton) removeButton.disabled = true;
  try {
    const imageData = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => typeof reader.result === 'string'
        ? resolve(reader.result)
        : reject(new Error(t('profile_photo_invalid')));
      reader.onerror = () => reject(reader.error || new Error(t('profile_photo_invalid')));
      reader.readAsDataURL(file);
    });
    const response = await Api.post('/api/profile/avatar', { avatar_url: imageData });
    await saveGenericProfileAvatar(response, 'profile_photo_updated');
  } catch (error) {
    toast(genericProfileAvatarError(error), 'error');
  } finally {
    input.value = '';
    input.disabled = false;
    if (removeButton) removeButton.disabled = false;
  }
}

async function removeGenericProfileAvatar(event) {
  const button = event.currentTarget;
  const input = document.getElementById('genericMyProfileAvatarFile');
  button.disabled = true;
  if (input) input.disabled = true;
  try {
    const response = await Api.del('/api/profile/avatar');
    await saveGenericProfileAvatar(response, 'profile_photo_removed');
  } catch (error) {
    toast(genericProfileAvatarError(error), 'error');
  } finally {
    button.disabled = false;
    if (input) input.disabled = false;
  }
}

async function openMyProfileModal() {
  mountMyProfileModal();
  openModal('genericMyProfileModal');
  const details = document.getElementById('genericMyProfileDetails');
  details.innerHTML = `<p class="qr-profile-loading">${esc(t('loading'))}</p>`;
  try {
    const [response] = await Promise.all([
      Api.get('/api/auth/me'),
      loadQrProfileAssets()
    ]);
    const user = response.data || {};
    genericProfileUser = user;
    Api.user = { ...(Api.user || {}), ...user };
    const name = user.full_name || user.name || user.username || user.email || 'User';
    const photo = user.profile_picture || user.avatar_url || '';
    const userId = window.formatShortDisplayId
      ? window.formatShortDisplayId(user)
      : (user.employee_id || user.customer_code || (String(user.id || '').replace(/-/g, '').slice(0, 6).toUpperCase() || '-'));
    const branchName = user.branch_name || user.branch_province_en || user.branch_province_km
      || [user.province, user.district].filter(Boolean).join(' · ') || user.branch_id || '-';
    document.getElementById('genericMyProfileHeader').innerHTML = `
      <div class="my-profile-identity-row">
        <div class="my-profile-avatar" id="genericMyProfileAvatar">
          <img src="${esc(photo)}" alt="${esc(name)}" ${photo ? '' : 'hidden'} onerror="this.hidden=true;this.nextElementSibling.hidden=false">
          <span class="avatar-initial" ${photo ? 'hidden' : ''}>${esc(initials(name))}</span>
        </div>
        <div class="my-profile-identity">
          <h2>${esc(name)}</h2>
          <div class="my-profile-badges">
            <span>${esc(userId)}</span>
            <span>${esc(window.qrProfileRole ? qrProfileRole(user) : String(user.role || 'staff').replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase()))}</span>
            <span class="${user.is_active === false ? 'inactive' : 'active'}">${esc(user.is_active === false ? t('inactive') : t('active'))}</span>
          </div>
        </div>
      </div>
      <div class="my-profile-avatar-actions">
        <label class="btn btn-secondary" for="genericMyProfileAvatarFile">${esc(t('profile_photo_change'))}</label>
        <input id="genericMyProfileAvatarFile" type="file" accept="image/png,image/jpeg,image/webp" hidden>
        <button class="btn btn-secondary" id="genericMyProfileAvatarRemove" type="button">${esc(t('profile_photo_remove'))}</button>
        <small>${esc(t('profile_photo_hint'))}</small>
      </div>`;
    document.getElementById('genericMyProfileAvatarFile').addEventListener('change', uploadGenericProfileAvatar);
    document.getElementById('genericMyProfileAvatarRemove').addEventListener('click', removeGenericProfileAvatar);
    syncGenericProfileAvatar(user);
    details.innerHTML = `
      <div><span>${esc(t('email'))}</span><strong title="${esc(user.email || '-')}">${esc(user.email || '-')}</strong></div>
      <div><span>${esc(t('phone'))}</span><strong>${esc(user.phone_number || user.phone || '-')}</strong></div>
      <div><span>${esc(t('employee_id'))}</span><strong>${esc(userId)}</strong></div>
      <div><span>${esc(t('role'))}</span><strong>${esc(window.qrProfileRole ? qrProfileRole(user) : String(user.role || 'staff').replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase()))}</strong></div>
      <div><span>${esc(t('branch_code'))}</span><strong>${esc(user.branch_code || '-')}</strong></div>
      <div><span>${esc(t('date_created'))}</span><strong>${esc(fmtDate(user.created_at))}</strong></div>
      <div><span>${esc(t('last_login'))}</span><strong>${esc(user.last_login ? fmtDateTime(user.last_login) : '-')}</strong></div>`;
    document.getElementById('genericMyProfileBranch').innerHTML = `
      <div><span>${esc(t('branches'))}</span><strong>${esc(branchName)}</strong></div>
      <div><span>${esc(t('position'))}</span><strong>${esc(window.qrProfileRole ? qrProfileRole(user) : String(user.role || 'staff').replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase()))}</strong></div>`;
    renderQrProfileCard(document.getElementById('genericMyProfileQrCard'), user);
  } catch (error) {
    details.innerHTML = `<p class="qr-profile-error">${esc(error.message || t('error_generic'))}</p>`;
    toast(error.message || t('error_generic'), 'error');
  }
}

/* Print a payment receipt in a new window (uses browser print → Save as PDF) */
function printReceipt(html) {
  const w = window.open('', '_blank', 'width=640,height=800');
  if (!w) { toast(t('error_generic'), 'error'); return; }
  w.document.write(`<!DOCTYPE html><html><head><title>${esc(t('receipt'))}</title><style>
    body{font-family:'Noto Sans Khmer',Arial,sans-serif;color:#0F172A;padding:36px;max-width:560px;margin:0 auto}
    h1{font-size:20px;margin:0 0 4px} .sub{color:#64748B;font-size:13px}
    .head{display:flex;justify-content:space-between;border-bottom:3px solid #2563EB;padding-bottom:14px;margin-bottom:18px}
    table{width:100%;border-collapse:collapse;font-size:14px}
    td{padding:8px 0;border-bottom:1px solid #E2E8F0} td:first-child{color:#64748B;width:45%}
    .amt{font-size:22px;font-weight:800;color:#2563EB}
    .foot{margin-top:26px;font-size:12px;color:#64748B;text-align:center}
    @media print{body{padding:10px}}
  </style></head><body>${html}<script>window.onload=()=>window.print()<\/script></body></html>`);
  w.document.close();
}

// Customer Role Guard: keep customers inside customer-portal.html
(function enforceCustomerPortal() {
  try {
    const user = Api.user || JSON.parse(localStorage.getItem('user') || sessionStorage.getItem('user') || '{}');
    if (['customer', 'borrower'].includes(String(user.role || '').toLowerCase())
      && !window.location.pathname.endsWith('customer-portal.html')) {
      window.location.replace('customer-portal.html');
    }
  } catch (_) {}
})();

(function enforceAccountantPortal() {
  try {
    const user = Api.user || JSON.parse(localStorage.getItem('lt_user') || localStorage.getItem('user')
      || sessionStorage.getItem('lt_user') || sessionStorage.getItem('user') || '{}');
    if (String(user.role || '').toLowerCase() === 'accountant'
      && !window.location.pathname.endsWith('accountant-dashboard.html')
      && !window.location.pathname.endsWith('login.html')) {
      window.location.replace('accountant-dashboard.html');
    }
  } catch (_) {}
})();

// Auto-load real profile photo into sidebar avatar for Accountants
(async function syncSidebarAvatarPhoto() {
  try {
    const token = Api.token;
    if (!token) return;
    const res = await fetch('/api/auth/me', { headers: { Authorization: 'Bearer ' + token } });
    if (!res.ok) return;
    const data = await res.json();
    const u = data.user || data;
    const photo = u?.profile_picture || u?.avatar_url || u?.avatar;
    if (!photo) return;
    const slot = document.querySelector('.sidebar-profile .profile-avatar');
    if (slot) {
      slot.innerHTML = `<img src="${photo}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;">`;
    }
  } catch {}
})();
