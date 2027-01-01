/* Dashboard: stats, charts, recent transactions, deadlines */
let dashPeriod = 'month';
let charts = {};
let lastDashData = null;

function buildDashboardLayout() {
  document.getElementById('pageTitle').textContent = t('dashboard');
  const c = document.getElementById('pageContent');
  const user = Api.user || {};
  const displayName = user.full_name || user.fullName || user.name || user.username || user.email || 'User';
  c.innerHTML = `
    <section class="welcome-hero hero-banner dashboard-welcome" role="img" aria-label="${esc(t('welcome_back').replace('{name}', displayName))}">
      <div class="welcome-hero-copy welcome-hero-banner-copy">
        <span class="welcome-accent"></span>
        <div>
          <span class="welcome-hero-badge">LOAN TRACKER</span>
          <h1>${esc(t('welcome_back').replace('{name}', displayName))}</h1>
          <p>${t('welcome_back_subtitle')}</p>
        </div>
      </div>
    </section>
    <div class="toolbar">
      <div class="filter-pills" id="periodPills">
        <button class="filter-pill" data-period="today">${t('today')}</button>
        <button class="filter-pill" data-period="week">${t('this_week')}</button>
        <button class="filter-pill active" data-period="month">${t('this_month')}</button>
        <button class="filter-pill" data-period="year">${t('this_year')}</button>
        <button class="filter-pill" data-period="custom">${t('custom')}</button>
      </div>
      <span id="customRange" style="display:none" class="flex-gap">
        <input type="date" id="fromDate" class="form-control" style="width:auto">
        <input type="date" id="toDate" class="form-control" style="width:auto">
        <button class="btn btn-sm" id="applyRange">${t('apply')}</button>
      </span>
      <span style="flex:1"></span>
      <button class="btn btn-sm" onclick="location.href='loans.html?action=new'">${icon('plus')} ${t('new_loan')}</button>
    </div>
    <div id="statsArea">
      ${[1,2,3,4].map(() => '<div class="skeleton" style="height:96px"></div>').join('')}
    </div>
    <div class="grid-equal">
      <div class="card"><div class="card-header"><h3>${icon('chart')} ${t('monthly_loans_chart')}</h3></div><div class="card-body" style="height:280px"><canvas id="loansChart"></canvas></div></div>
      <div class="card"><div class="card-header"><h3>${icon('card')} ${t('monthly_payments_chart')}</h3></div><div class="card-body" style="height:280px"><canvas id="paymentsChart"></canvas></div></div>
    </div>
    <div class="grid-2">
      <div>
        <div class="card mb"><div class="card-header"><h3>${icon('clock')} ${t('recent_transactions')}</h3><a href="payments.html">${t('view_all')}</a></div>
          <div class="table-wrap"><table><thead><tr><th>${t('payment_id')}</th><th>${t('borrower')}</th><th>${t('payment_date')}</th><th class="text-right">${t('amount')}</th></tr></thead><tbody id="recentBody"></tbody></table></div></div>
        <div class="card"><div class="card-header"><h3>${icon('calendar')} ${t('upcoming_deadlines')}</h3></div><div id="upcomingList"></div></div>
      </div>
      <div>
        <div class="card mb"><div class="card-header"><h3>${icon('chart')} ${t('loan_status_chart')}</h3></div><div class="card-body" style="height:250px"><canvas id="statusChart"></canvas></div></div>
        <div class="card"><div class="card-header"><h3 style="color:var(--red)">${icon('alert')} ${t('overdue_list')}</h3></div><div id="overdueList"></div></div>
      </div>
    </div>`;
  document.querySelectorAll('#periodPills .filter-pill').forEach(b => b.onclick = () => setPeriod(b.dataset.period));
  document.getElementById('applyRange').onclick = () => loadDashboard();
}

function setPeriod(p) {
  dashPeriod = p;
  document.querySelectorAll('#periodPills .filter-pill').forEach(b => b.classList.toggle('active', b.dataset.period === p));
  document.getElementById('customRange').style.display = p === 'custom' ? 'inline-flex' : 'none';
  if (p !== 'custom') loadDashboard();
}

async function loadDashboard() {
  let url = `/api/reports/dashboard?period=${dashPeriod}`;
  if (dashPeriod === 'custom') {
    const f = document.getElementById('fromDate').value, to = document.getElementById('toDate').value;
    if (!f || !to) { toast(t('required'), 'warning'); return; }
    url += `&start_date=${f}&end_date=${to}`;
  }
  try {
    const res = await Api.get(url);
    if (!res.data || !res.data.totals || !Array.isArray(res.data.by_currency)
        || !Array.isArray(res.data.monthly_loans) || !Array.isArray(res.data.monthly_payments)) {
      throw new Error(t('error_generic'));
    }
    lastDashData = res.data;
    renderStats(res.data);
    renderCharts(res.data);
    renderRecent(res.data.recent_transactions || []);
    renderDeadlines(res.data);
  } catch (e) {
    document.getElementById('statsArea').innerHTML = `<div class="card"><div class="empty-state">${icon('alert')}<h4>${esc(e.message)}</h4></div></div>`;
  }
}

function renderStats(data) {
  const totals = data.totals;
  for (const key of ['total_loans', 'active_loans', 'paid_loans', 'overdue_loans']) {
    if (!Number.isFinite(Number(totals[key]))) throw new Error(t('error_generic'));
  }
  const cards = [
    { icon: 'money', cls: 'blue', label: t('total_loans'), id: 'cTotalLoans', sub: `${t('active_loans')}: ${totals.active_loans}` },
    { icon: 'trending', cls: 'navy', label: t('total_lent'), id: 'cLent', sub: '', perCurrency: 'total_lent' },
    { icon: 'check', cls: 'green', label: t('total_received'), id: 'cReceived', sub: '', perCurrency: 'total_received' },
    { icon: 'clock', cls: 'orange', label: t('outstanding'), id: 'cOutstanding', sub: '', perCurrency: 'outstanding_balance' },
    { icon: 'percent', cls: 'purple', label: t('interest_expected'), id: 'cInterest', sub: '', perCurrency: 'interest_expected' },
    { icon: 'check', cls: 'green', label: t('paid_loans'), id: 'cPaid', sub: '' },
    { icon: 'alert', cls: 'red', label: t('overdue_loans'), id: 'cOverdue', sub: '' },
    { icon: 'users', cls: 'blue', label: t('active_loans'), id: 'cActive', sub: '' },
  ];
  document.getElementById('statsArea').innerHTML = `<div class="stats-grid">${cards.map(card => `
    <div class="stat-card kpi-card">
      <div class="stat-icon ${card.cls}">${icon(card.icon)}</div>
      <div><div class="stat-label">${card.label}</div>
      <div class="stat-value" id="${card.id}">0</div>
      ${card.sub ? `<div class="stat-sub">${card.sub}</div>` : ''}
      ${card.perCurrency ? `<div class="stat-sub" id="${card.id}Sub"></div>` : ''}
      </div>
    </div>`).join('')}</div>`;

  animateValue(document.getElementById('cTotalLoans'), totals.total_loans, v => Math.round(v));
  animateValue(document.getElementById('cPaid'), totals.paid_loans, v => Math.round(v));
  animateValue(document.getElementById('cOverdue'), totals.overdue_loans, v => Math.round(v));
  animateValue(document.getElementById('cActive'), totals.active_loans, v => Math.round(v));

  data.by_currency.forEach(cur => {
    const sym = cur.currency_symbol, code = cur.currency_code;
    const set = (id, key) => { const el = document.getElementById(id); if (el) animateValue(el, parseFloat(cur[key] || 0), v => fmtMoney(v, sym, code)); };
    set('cLent', 'total_lent'); set('cReceived', 'total_received'); set('cOutstanding', 'outstanding_balance'); set('cInterest', 'interest_expected');
  });
  // Secondary per-currency lines for lent card
  const subEl = document.getElementById('cLentSub');
  if (subEl && data.by_currency.length > 1) {
    subEl.textContent = data.by_currency.map(c => fmtMoney(c.total_lent, c.currency_symbol, c.currency_code)).join('  ·  ');
  }
}

function renderCharts(data) {
  Chart.defaults.font.family = "'Inter','Noto Sans Khmer',sans-serif";
  Chart.defaults.color = getComputedStyle(document.documentElement).getPropertyValue('--text-muted') || '#64748B';

  const months = [...new Set((data.monthly_loans || []).map(r => r.month))].sort();
  const labels = months.map(m => { const d = new Date(m + '-15'); return d.toLocaleDateString(I18n.lang === 'km' ? 'km-KH' : 'en-US', { month: 'short', year: '2-digit' }); });

  const loanDatasets = moneyDatasets(data.monthly_loans, months, 'total_amount');
  const payDatasets = moneyDatasets(data.monthly_payments, months, 'total_amount');

  if (charts.loans) charts.loans.destroy();
  charts.loans = new Chart(document.getElementById('loansChart'), {
    type: 'bar',
    data: { labels, datasets: loanDatasets },
    options: chartOpts()
  });

  if (charts.payments) charts.payments.destroy();
  charts.payments = new Chart(document.getElementById('paymentsChart'), {
    type: 'line',
    data: { labels, datasets: payDatasets },
    options: chartOpts()
  });

  if (charts.status) charts.status.destroy();
  const tot = data.totals;
  charts.status = new Chart(document.getElementById('statusChart'), {
    type: 'doughnut',
    data: {
      labels: [t('active'), t('paid'), t('overdue')],
      datasets: [{ data: [tot.active_loans, tot.paid_loans, tot.overdue_loans], backgroundColor: ['#2563EB', '#16A34A', '#DC2626'], borderWidth: 3, borderColor: getComputedStyle(document.body).getPropertyValue('--card') }]
    },
    options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'bottom' } } }
  });
}

const PALETTE = ['#2563EB', '#F59E0B', '#7C3AED', '#16A34A'];
function moneyDatasets(rows, months, field) {
  const byCur = {};
  (rows || []).forEach(r => { (byCur[r.currency_id] = byCur[r.currency_id] || []).push(r); });
  const ids = Object.keys(byCur);
  if (ids.length === 0) return [{ label: t('no_data'), data: [] }];
  return ids.map((cid, i) => ({
    label: (byCur[cid][0].currency_code || cid),
    data: months.map(m => { const r = byCur[cid].find(x => x.month === m); return r ? parseFloat(r[field]) : 0; }),
    backgroundColor: PALETTE[i % PALETTE.length] + 'CC',
    borderColor: PALETTE[i % PALETTE.length],
    borderWidth: 2, tension: .35, fill: i === 0, pointRadius: 3
  }));
}
function chartOpts() {
  return {
    responsive: true, maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: c => ` ${c.dataset.label}: ${fmtMoney(c.parsed.y)}` } } },
    scales: { y: { beginAtZero: true, grid: { color: 'rgba(148,163,184,.15)' }, ticks: { callback: v => v >= 1000 ? (v / 1000) + 'k' : v } }, x: { grid: { display: false } } }
  };
}

function renderRecent(rows) {
  const body = document.getElementById('recentBody');
  if (!rows.length) { body.innerHTML = `<tr><td colspan="4"><div class="empty-state">${icon('card')}<h4>${t('no_data')}</h4></div></td></tr>`; return; }
  body.innerHTML = rows.map(r => `
    <tr>
      <td><span class="cell-name">${esc(r.payment_id)}</span></td>
      <td>${esc(r.borrower_name)}</td>
      <td>${fmtDate(r.payment_date)}</td>
      <td class="text-right" style="font-weight:700;color:var(--green)">+ ${fmtMoney(r.amount, r.currency_symbol, r.currency_code)}</td>
    </tr>`).join('');
}

function renderDeadlines(data) {
  const up = data.upcoming_deadlines || [];
  const od = data.overdue_payments || [];
  document.getElementById('upcomingList').innerHTML = up.length ? up.map(r => `
    <div class="list-item">
      <div class="avatar" style="width:36px;height:36px;font-size:.8rem">${initials(r.borrower_name)}</div>
      <div style="flex:1;min-width:0"><div class="cell-name">${esc(r.borrower_name)}</div><div class="cell-sub">${esc(r.loan_id)} · ${fmtDate(r.payment_date)}</div></div>
      <div class="text-right"><div style="font-weight:700">${fmtMoney(r.remaining_amount, r.currency_symbol, r.currency_code)}</div></div>
      <a class="action-btn" href="loan-details.html?id=${r.loan_db_id}">${icon('eye')}</a>
    </div>`).join('') : `<div class="empty-state">${icon('calendar')}<h4>${t('no_data')}</h4></div>`;

  document.getElementById('overdueList').innerHTML = od.length ? od.map(r => `
    <div class="list-item">
      <div class="avatar" style="width:36px;height:36px;font-size:.8rem;background:linear-gradient(135deg,#DC2626,#F87171)">${initials(r.borrower_name)}</div>
      <div style="flex:1;min-width:0"><div class="cell-name">${esc(r.borrower_name)}</div><div class="cell-sub">${esc(r.loan_id)} · ${r.days_overdue} ${t('days_overdue')}</div></div>
      <div class="text-right"><div style="font-weight:700;color:var(--red)">${fmtMoney(r.remaining_amount, r.currency_symbol, r.currency_code)}</div></div>
    </div>`).join('') : `<div class="empty-state">${icon('check')}<h4>${t('no_data')}</h4></div>`;
}

function onLanguageChanged() {
  document.getElementById('pageTitle').textContent = t('dashboard');
  buildDashboardLayout();
  loadDashboard();
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  if (!requireAuth()) return;
  mountGlobals();
  renderLayout('dashboard');
  buildDashboardLayout();
  loadDashboard();
});
// Owner Multi-CO Overview Widget (Shows how many clients & loans each CO manages)
(async function initOwnerCoOverview() {
  try {
    const user = Api.user || {};
    if (!['owner', 'admin'].includes(String(user.role || '').toLowerCase())) return;
    if (!Api.token) return;

    const json = await Api.get('/api/cos');
    const cos = json.data || json.cos || [];
    if (!Array.isArray(cos)) return;

    const mainContainer = document.querySelector('main .space-y-6, main > div, .dashboard-content') || document.querySelector('main');
    if (!mainContainer || document.getElementById('ownerCoSummaryCard')) return;

    const card = document.createElement('div');
    card.id = 'ownerCoSummaryCard';
    card.style.cssText = 'background:#fff;border-radius:16px;padding:20px;margin-top:20px;border:1px solid #e2e8f0;box-shadow:0 1px 3px rgba(0,0,0,0.04);';
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:8px;">
        <div>
          <h3 style="font-size:16px;font-weight:700;color:#0f172a;margin:0;">👥 សង្ខេបការគ្រប់គ្រង CO ទាំងអស់ (${cos.length} នាក់)</h3>
          <p style="font-size:12px;color:#64748b;margin:2px 0 0;">ពិនិត្យចំនួនអតិថិជន ចំនួនកម្ចី និងទុនរបស់ CO ម្នាក់ៗ</p>
        </div>
        <a href="cos.html" style="font-size:12px;font-weight:600;color:#2563eb;text-decoration:none;">គ្រប់គ្រង CO ទាំងអស់ →</a>
      </div>
      <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <thead>
            <tr style="background:#f8fafc;color:#475569;text-align:left;border-bottom:1px solid #e2e8f0;">
              <th style="padding:10px 12px;">ឈ្មោះ CO</th>
              <th style="padding:10px 12px;text-align:center;">ចំនួនអតិថិជន</th>
              <th style="padding:10px 12px;text-align:center;">កម្ចីសរុប</th>
              <th style="padding:10px 12px;text-align:right;">ទុនប្រើប្រាស់ (USD)</th>
              <th style="padding:10px 12px;text-align:center;">សកម្មភាព</th>
            </tr>
          </thead>
          <tbody>
            ${cos.length === 0 ? '<tr><td colspan="5" style="padding:16px;text-align:center;color:#94a3b8;">មិនទាន់មានគណនី CO នៅឡើយទេ</td></tr>' : cos.map(c => `
              <tr style="border-bottom:1px solid #f1f5f9;">
                <td style="padding:10px 12px;font-weight:600;color:#0f172a;">${c.full_name}<div style="font-size:11px;color:#64748b;font-weight:400;">${c.email || ''}</div></td>
                <td style="padding:10px 12px;text-align:center;">
                  <span style="background:#eff6ff;color:#1d4ed8;padding:3px 10px;border-radius:999px;font-weight:700;">
                    ${c.borrowers_count ?? c.total_borrowers ?? 0} នាក់
                  </span>
                </td>
                <td style="padding:10px 12px;text-align:center;font-weight:600;">${c.loans_count ?? c.total_loans ?? 0}</td>
                <td style="padding:10px 12px;text-align:right;font-weight:600;">$${Number(c.used_usd || 0).toLocaleString()} / $${Number(c.capital_limit_usd || 0).toLocaleString()}</td>
                <td style="padding:10px 12px;text-align:center;">
                  <button type="button" data-co-id="${c.id}" class="view-co-clients-btn" style="background:#2563eb;color:#fff;border:none;padding:5px 12px;border-radius:8px;font-size:12px;cursor:pointer;">
                    មើលបញ្ជីអតិថិជន
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    mainContainer.appendChild(card);

    card.addEventListener('click', async (e) => {
      const btn = e.target.closest('.view-co-clients-btn');
      if (!btn) return;
      const coId = btn.getAttribute('data-co-id');
      let data;
      try {
        data = await Api.get(`/api/cos/${coId}/clients`);
      } catch (error) {
        toast(error.message || t('error_generic'), 'error');
        return;
      }

      const old = document.getElementById('coClientsPopup');
      if (old) old.remove();

      const modal = document.createElement('div');
      modal.id = 'coClientsPopup';
      modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;';
      modal.innerHTML = `
        <div style="background:#fff;border-radius:16px;max-width:650px;width:100%;padding:20px;max-height:85vh;overflow-y:auto;">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e2e8f0;padding-bottom:12px;margin-bottom:14px;">
            <div>
              <h4 style="margin:0;font-size:16px;font-weight:700;">អតិថិជនរបស់ CO៖ ${data.co.full_name}</h4>
              <p style="margin:2px 0 0;font-size:12px;color:#64748b;">ចំនួនអតិថិជនសរុប៖ <strong>${data.borrower_count} នាក់</strong></p>
            </div>
            <button type="button" id="closeCoPopup" style="background:#f1f5f9;border:none;border-radius:8px;padding:6px 12px;cursor:pointer;font-weight:700;">✕</button>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:13px;">
            <thead>
              <tr style="background:#f8fafc;color:#475569;text-align:left;">
                <th style="padding:8px;">ឈ្មោះអតិថិជន</th>
                <th style="padding:8px;">លេខទូរស័ព្ទ</th>
                <th style="padding:8px;text-align:center;">កម្ចី</th>
                <th style="padding:8px;text-align:right;">ទឹកប្រាក់ខ្ចីសរុប</th>
              </tr>
            </thead>
            <tbody>
              ${data.borrowers.length === 0
                ? '<tr><td colspan="4" style="padding:16px;text-align:center;color:#94a3b8;">CO នេះមិនទាន់មានអតិថិជននៅឡើយទេ</td></tr>'
                : data.borrowers.map(b => `
                  <tr style="border-bottom:1px solid #f1f5f9;">
                    <td style="padding:8px;font-weight:600;">${b.full_name}</td>
                    <td style="padding:8px;">${b.phone_number || '-'}</td>
                    <td style="padding:8px;text-align:center;">${b.total_loans}</td>
                    <td style="padding:8px;text-align:right;font-weight:600;">$${Number(b.total_usd || 0).toLocaleString()} / ៛${Number(b.total_khr || 0).toLocaleString()}</td>
                  </tr>
                `).join('')}
            </tbody>
          </table>
        </div>
      `;
      document.body.appendChild(modal);
      modal.querySelector('#closeCoPopup').onclick = () => modal.remove();
      modal.onclick = (ev) => { if (ev.target === modal) modal.remove(); };
    });
  } catch (_) {}
})();

// Role-Based Dashboard: Hide Owner Financial Charts for CO and show CO Field Operations Workspace
(async function customizeCoDashboard() {
  try {
    const user = Api.user || {};
    if (['owner', 'admin'].includes(String(user.role || '').toLowerCase())) return;
    if (!Api.token) return;

    // 1. Hide Owner-only financial charts & revenue KPIs on CO Dashboard
    document.querySelectorAll('canvas').forEach(c => {
      const card = c.closest('.bg-white, .card, .rounded-xl, .rounded-2xl, div[class*="shadow"]') || c.parentElement?.parentElement;
      if (card) card.style.display = 'none';
    });

    // Also hide "របាយការណ៍" (Financial Reports) from CO sidebar if present
    document.querySelectorAll('a[href*="reports"]').forEach(a => {
      const li = a.closest('li') || a;
      li.style.display = 'none';
    });

    const mainContainer = document.querySelector('main .space-y-6, main > div, .dashboard-content') || document.querySelector('main');
    if (!mainContainer || document.getElementById('coFieldWorkspace')) return;

    // 2. Fetch CO Capital & Loans
    const [coRes, loansRes] = await Promise.all([
      Api.get('/api/cos/me').catch(() => null),
      Api.get('/api/loans?limit=50').catch(() => null)
    ]);

    const coData = coRes && coRes.data || {};
    const loansData = loansRes && loansRes.data || [];

    const capUsd = Number(coData.capital_limit_usd || 0);
    const usedUsd = Number(coData.used_usd || 0);
    const availUsd = Math.max(0, capUsd - usedUsd);

    const pendingLoans = loansData.filter(l => l.status === 'pending');
    const dueOrOverdueLoans = loansData.filter(l => ['active', 'disbursed', 'overdue'].includes(l.status));

    const workspace = document.createElement('div');
    workspace.id = 'coFieldWorkspace';
    workspace.style.cssText = 'margin-top:18px;display:grid;gap:16px;';
    workspace.innerHTML = `
      <!-- CO Capital Limit Banner -->
      <div style="background:linear-gradient(135deg,#1e3a8a,#2563eb);color:#fff;border-radius:16px;padding:20px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px;">
        <div>
          <div style="font-size:12px;opacity:0.85;">កញ្ចប់ទុនប្រតិបត្តិការរបស់ CO (${user.full_name || 'CO'})</div>
          <div style="font-size:24px;font-weight:800;margin-top:4px;">ទុននៅសល់៖ $${availUsd.toLocaleString()} USD</div>
          <div style="font-size:12px;opacity:0.9;margin-top:4px;">បានប្រើប្រាស់៖ $${usedUsd.toLocaleString()} / កញ្ចប់ទុនសរុប៖ $${capUsd.toLocaleString()} USD</div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <a href="cos.html" style="background:#fff;color:#1d4ed8;font-weight:700;font-size:13px;padding:9px 16px;border-radius:10px;text-decoration:none;">
            + ស្នើបន្ថែមទុនពី Owner
          </a>
          <a href="loans.html" style="background:rgba(255,255,255,0.18);color:#fff;font-weight:600;font-size:13px;padding:9px 16px;border-radius:10px;text-decoration:none;">
            + បង្កើតកម្ចីថ្មី
          </a>
        </div>
      </div>

      <!-- Two-Column Operational Tasks: Pending Approval vs Active Collection -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;">
        <!-- Pending Owner Approval -->
        <div style="background:#fff;border-radius:16px;padding:18px;border:1px solid #e2e8f0;">
          <h3 style="margin:0 0 12px;font-size:15px;font-weight:700;color:#0f172a;">⏳ កម្ចីកំពុងរង់ចាំ Owner អនុម័ត (${pendingLoans.length})</h3>
          ${pendingLoans.length === 0
            ? '<p style="font-size:13px;color:#94a3b8;margin:8px 0;">មិនមានសំណើកម្ចីកំពុងរង់ចាំទេ</p>'
            : pendingLoans.map(l => `
              <div style="padding:10px 12px;border:1px solid #fef3c7;background:#fffbeb;border-radius:10px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;">
                <div>
                  <div style="font-weight:700;font-size:13px;color:#0f172a;">${l.borrower_name} (${l.loan_code})</div>
                  <div style="font-size:12px;color:#64748b;">ចំនួនទឹកប្រាក់៖ <strong>${l.currency} ${Number(l.principal).toLocaleString()}</strong></div>
                </div>
                <span style="background:#fef3c7;color:#b45309;font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;">Pending</span>
              </div>
            `).join('')}
        </div>

        <!-- Active / Overdue Loans to Collect -->
        <div style="background:#fff;border-radius:16px;padding:18px;border:1px solid #e2e8f0;">
          <h3 style="margin:0 0 12px;font-size:15px;font-weight:700;color:#0f172a;">📋 បញ្ជីអតិថិជនត្រូវតាមដានប្រមូលប្រាក់ (${dueOrOverdueLoans.length})</h3>
          ${dueOrOverdueLoans.length === 0
            ? '<p style="font-size:13px;color:#94a3b8;margin:8px 0;">មិនទាន់មានកម្ចីកំពុងដំណើរការទេ</p>'
            : dueOrOverdueLoans.slice(0, 6).map(l => `
              <div style="padding:10px 12px;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;">
                <div>
                  <div style="font-weight:700;font-size:13px;color:#0f172a;">${l.borrower_name}</div>
                  <div style="font-size:12px;color:#64748b;">នៅសល់៖ <strong>${l.currency} ${Number(l.remaining).toLocaleString()}</strong> • ថ្ងៃកំណត់៖ ${String(l.due_date).slice(0, 10)}</div>
                </div>
                <a href="payments.html" style="background:#10b981;color:#fff;font-size:11px;font-weight:700;padding:5px 10px;border-radius:8px;text-decoration:none;">
                  ប្រមូលប្រាក់
                </a>
              </div>
            `).join('')}
        </div>
      </div>
    `;
    mainContainer.appendChild(workspace);
  } catch (_) {}
})();
