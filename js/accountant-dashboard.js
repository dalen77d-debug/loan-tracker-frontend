let accountantPage = 1;
let accountantLimit = 20;
let accountantSearch = '';
let accountantStatus = '';
let accountantStartDate = '';
let accountantEndDate = '';
let accountantPayments = [];
let accountantDashboardData = null;
let accountantLoanRequests = [];
let accountantCapitalRequests = [];
let accountantCapitalBranches = [];
let accountantCapitalCos = [];
let accountantCOs = [];
let accountantPeriod = 'month';
let accountantCharts = {};
let accountantNotificationRequestId = null;

function accountantGoogleMapsButton(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value.trim());
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    const label = I18n.lang === 'km' ? '📍 បើកមើលលើ Google Maps' : '📍 Open in Google Maps';
    return `<a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;margin-top:.25rem;padding:.25rem .5rem;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-size:.74rem;font-weight:700;text-decoration:none;">${esc(label)}</a>`;
  } catch {
    return '';
  }
}

function debounce(fn, delay = 300) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

function buildAccountantDashboardLayout() {
  const content = document.getElementById('pageContent');
  if (!content) return;
  document.getElementById('pageTitle').textContent = t('accountant_dashboard');
  content.innerHTML = `
    <section id="accountantDashboardSection" data-accountant-panel="dashboard">
      <section class="welcome-hero hero-banner dashboard-welcome" role="img" aria-label="${esc(t('welcome_back').replace('{name}', (Api.user || {}).full_name || 'Accountant'))}">
        <div class="welcome-hero-copy welcome-hero-banner-copy">
          <span class="welcome-accent"></span>
          <div>
            <span class="welcome-hero-badge">LOAN TRACKER</span>
            <h1 id="accountantWelcomeTitle">${esc(t('welcome_back').replace('{name}', (Api.user || {}).full_name || 'Accountant'))}</h1>
            <p id="accountantWelcomeSubtitle">${esc(t('branches'))}</p>
          </div>
        </div>
      </section>
      <div class="toolbar">
        <div class="filter-pills" id="accountantPeriodPills">
          <button class="filter-pill" data-period="today">${t('today')}</button>
          <button class="filter-pill" data-period="week">${t('this_week')}</button>
          <button class="filter-pill active" data-period="month">${t('this_month')}</button>
          <button class="filter-pill" data-period="year">${t('this_year')}</button>
          <button class="filter-pill" data-period="custom">${t('custom')}</button>
        </div>
        <span id="accountantCustomRange" style="display:none" class="flex-gap">
          <input type="date" id="accountantFromDate" class="form-control" style="width:auto">
          <input type="date" id="accountantToDate" class="form-control" style="width:auto">
          <button class="btn btn-sm" type="button" id="accountantApplyRange">${t('apply')}</button>
        </span>
        <span style="flex:1"></span>
        <button class="btn btn-sm" type="button" onclick="openAccountantCapitalModal()">${icon('plus')} ${t('accountant_request_capital')}</button>
      </div>
      <div id="accountantStatsArea">
        ${[1,2,3,4,5,6,7,8].map(() => '<div class="skeleton" style="height:96px"></div>').join('')}
      </div>
      <div class="grid-equal">
        <div class="card"><div class="card-header"><h3>${icon('chart')} ${t('monthly_loans_chart')}</h3></div><div class="card-body" style="height:280px"><canvas id="accountantLoansChart"></canvas></div></div>
        <div class="card"><div class="card-header"><h3>${icon('card')} ${t('monthly_payments_chart')}</h3></div><div class="card-body" style="height:280px"><canvas id="accountantPaymentsChart"></canvas></div></div>
      </div>
    </section>

    <section id="accountantBorrowersSection" data-accountant-panel="borrowers" hidden>
      <div class="table-wrap"><table><thead><tr>
        <th>${t('full_name')}</th><th>${t('phone')}</th><th>${t('email')}</th><th>${t('address')}</th>
        <th>${t('created_date')}</th>
      </tr></thead><tbody id="accountantBorrowerTable"></tbody></table></div>
    </section>

    <section id="accountantCOManagementSection" data-accountant-panel="co_management" hidden>
      <div class="toolbar">
        <button class="btn" type="button" onclick="openAccountantCOModal()">${icon('plus')} ${t('create_co')}</button>
      </div>
      <div class="table-wrap"><table><thead><tr>
        <th>${t('profile_picture')}</th><th>${t('full_name')}</th><th>${t('employee_id')}</th><th>${t('email')}</th>
        <th>${t('phone')}</th><th>${t('status')}</th><th>${t('branch_capital_limit')}</th><th>${t('actions')}</th>
      </tr></thead><tbody id="accountantCOTable"></tbody></table></div>
    </section>

    <section id="accountantLoanRequestsSection" data-accountant-panel="loan_requests" hidden>
      <div class="table-wrap"><table><thead><tr>
        <th>${t('request')}</th><th>${t('borrower')}</th><th>${t('amount')}</th><th>${t('province')}</th>
        <th>${I18n.lang === 'km' ? 'ទីតាំងជួប' : 'Meetup Location'}</th><th>${t('status')}</th><th>${t('created_date')}</th><th>${t('actions')}</th>
      </tr></thead><tbody id="accountantLoanRequestTable"></tbody></table></div>
    </section>

    <section id="accountantPayoffRequestsSection" data-accountant-panel="payoff_requests" hidden>
      <div class="table-wrap"><table><thead><tr>
        <th>${t('loan_id')}</th><th>${t('borrower')}</th><th>${t('request_type') || 'Request Type'}</th>
        <th>${t('request_date') || 'Requested Date'}</th><th>${t('amount')}</th><th>${t('status')}</th><th>${t('actions')}</th>
      </tr></thead><tbody id="accountantPayoffRequestTable"></tbody></table></div>
    </section>

    <section id="accountantPaymentsSection" data-accountant-panel="payments" hidden>
      <div class="toolbar">
        <div class="search-box"><input id="accountantPaymentSearch" class="form-control" type="search" placeholder="${t('search')}">${icon('search')}</div>
        <select id="accountantPaymentStatus" class="form-control" style="width:auto">
          <option value="">${t('all_status')}</option>
          <option value="PENDING_VERIFICATION">${t('pending_verification')}</option>
          <option value="VERIFIED">${t('verified_payments')}</option>
          <option value="REJECTED">${t('rejected_payments')}</option>
        </select>
        <input id="accountantPaymentStart" type="date" class="form-control" style="width:auto">
        <input id="accountantPaymentEnd" type="date" class="form-control" style="width:auto">
      </div>
      <div class="table-wrap"><table><thead><tr>
        <th>${t('payment_id')}</th><th>${t('loan_id')}</th><th>${t('borrower')}</th><th>${t('payment_date')}</th>
        <th>${t('amount')}</th><th>${t('branches')}</th><th>${t('status')}</th><th>${t('actions')}</th>
      </tr></thead><tbody id="accountantPaymentTable"></tbody></table></div>
      <div class="pagination" id="accountantPaymentPagination"></div>
    </section>

    <section id="accountantLoansSection" data-accountant-panel="loans" hidden>
      <div class="table-wrap"><table><thead><tr>
        <th>${t('loan_id')}</th><th>${t('borrower')}</th><th>${t('branches')}</th><th>${t('principal')}</th>
        <th>${t('interest_amt')}</th><th>${t('total_amt')}</th><th>${t('outstanding')}</th><th>${t('status')}</th>
      </tr></thead><tbody id="accountantLoanTable"></tbody></table></div>
    </section>

    <section id="accountantReportsSection" data-accountant-panel="reports" hidden>
      <div class="grid-2">
        <div class="card"><div class="card-header"><h3>${t('daily_report')}</h3></div><div class="card-body">
          <div class="flex-gap"><input id="accountantDailyDate" type="date" class="form-control"><button class="btn" type="button" onclick="loadAccountantDailyReport()">${t('apply')}</button></div>
          <div id="accountantDailyReport" class="mt"></div>
        </div></div>
        <div class="card"><div class="card-header"><h3>${t('monthly_report')}</h3></div><div class="card-body">
          <div class="flex-gap"><input id="accountantMonthlyMonth" type="month" class="form-control"><button class="btn" type="button" onclick="loadAccountantMonthlyReport()">${t('apply')}</button></div>
          <div id="accountantMonthlyReport" class="mt"></div>
        </div></div>
      </div>
    </section>

    <section id="accountantCapitalRequestsSection" data-accountant-panel="capital_requests" hidden>
      <div class="toolbar">
        <button class="btn" type="button" onclick="openAccountantCapitalModal()">${icon('plus')} ${t('request_capital')}</button>
      </div>
      <div class="table-wrap"><table><thead><tr>
        <th>${t('created_date')}</th><th>${t('branches')}</th><th>${t('target_co')}</th>
        <th>${t('amount')}</th><th>${t('status')}</th><th>${t('actions')}</th>
      </tr></thead><tbody id="accountantCapitalRequestTable"></tbody></table></div>
    </section>

    <div class="modal-backdrop" id="accountantRejectModal">
      <div class="modal small">
        <div class="modal-header"><h3>${t('reject_payment')}</h3><button class="icon-btn" type="button" onclick="closeModal('accountantRejectModal')">${icon('x')}</button></div>
        <div class="modal-body">
          <input type="hidden" id="accountantRejectPaymentId">
          <div class="form-group"><label>${t('rejection_reason')} <span class="req">*</span></label><textarea id="accountantRejectReason" class="form-control" rows="4" required></textarea></div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" type="button" onclick="closeModal('accountantRejectModal')">${t('cancel')}</button>
          <button class="btn btn-danger" type="button" onclick="submitAccountantRejection()">${t('reject_payment')}</button>
        </div>
      </div>
    </div>`;

  content.insertAdjacentHTML('beforeend', `
    <div class="modal-backdrop" id="accountantLoanRejectModal">
      <div class="modal small">
        <div class="modal-header"><h3>${t('reject_payment')}</h3><button class="icon-btn" type="button" onclick="closeModal('accountantLoanRejectModal')">${icon('x')}</button></div>
        <div class="modal-body">
          <input type="hidden" id="accountantLoanRejectId">
          <div class="form-group"><label>${t('rejection_reason')} (${I18n.lang === 'km' ? 'ជាជម្រើស' : 'Optional'})</label><textarea id="accountantLoanRejectReason" class="form-control" rows="4"></textarea></div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" type="button" onclick="closeModal('accountantLoanRejectModal')">${t('cancel')}</button>
          <button class="btn btn-danger" type="button" onclick="submitAccountantLoanRequestRejection()">${t('reject_payment')}</button>
        </div>
      </div>
    </div>
    <div class="modal-backdrop" id="accountantLoanReviewModal">
      <div class="modal" style="display:flex;flex-direction:column;width:min(94vw,760px);max-width:760px;max-height:90vh;overflow:hidden;">
        <div class="modal-header" style="position:sticky;top:0;z-index:5;flex:0 0 auto;background:inherit;">
          <h3 id="accountantLoanReviewTitle">${t('accountant_loan_requests')}</h3>
          <button class="icon-btn" type="button" onclick="closeModal('accountantLoanReviewModal')">${icon('x')}</button>
        </div>
        <div class="modal-body" style="min-height:0;overflow-y:auto;flex:1 1 auto;">
          <input type="hidden" id="accountantLoanReviewId">
          <div id="accountantLoanReviewDetails"></div>
        </div>
        <div class="modal-footer" style="position:sticky;bottom:0;z-index:5;flex:0 0 auto;background:inherit;">
          <button class="btn btn-secondary" type="button" onclick="closeModal('accountantLoanReviewModal')">${t('cancel')}</button>
          <button class="btn btn-danger" id="accountantLoanReviewReject" type="button" onclick="openAccountantLoanRejectModal(document.getElementById('accountantLoanReviewId').value)">${t('reject_payment')}</button>
          <button class="btn" id="accountantLoanReviewApprove" type="button" style="background:#16a34a;border-color:#16a34a;color:#fff;" onclick="approveAccountantLoanRequest(document.getElementById('accountantLoanReviewId').value)">${t('approve')}</button>
        </div>
      </div>
    </div>
    <div class="modal-backdrop" id="accountantCapitalModal">
      <div class="modal">
        <div class="modal-header"><h3>${t('request_capital')}</h3><button class="icon-btn" type="button" onclick="closeModal('accountantCapitalModal')">${icon('x')}</button></div>
        <div class="modal-body">
          <form id="accountantCapitalForm">
            <div class="form-group"><label>${t('branches')} <span class="req">*</span></label><select id="accountantCapitalBranch" class="form-control" required></select></div>
            <div class="form-group"><label>${t('target_co')}</label><select id="accountantCapitalCo" class="form-control"><option value="">${t('branches')}</option></select></div>
            <div class="form-row">
              <div class="form-group"><label>USD</label><input id="accountantCapitalUsd" type="number" min="0" step="0.01" class="form-control" value="0"></div>
              <div class="form-group"><label>KHR</label><input id="accountantCapitalKhr" type="number" min="0" step="0.01" class="form-control" value="0"></div>
            </div>
            <div class="form-group"><label>${t('notes')} <span class="req">*</span></label><textarea id="accountantCapitalPurpose" class="form-control" rows="4" required></textarea></div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" type="button" onclick="closeModal('accountantCapitalModal')">${t('cancel')}</button>
          <button class="btn" type="button" onclick="submitAccountantCapitalRequest()">${t('save')}</button>
        </div>
      </div>
    </div>
    <div class="modal-backdrop" id="accountantCOModal">
      <div class="modal">
        <div class="modal-header"><h3 id="accountantCOModalTitle">${t('create_co')}</h3><button class="icon-btn" type="button" onclick="closeModal('accountantCOModal')">${icon('x')}</button></div>
        <div class="modal-body">
          <form id="accountantCOForm">
            <input type="hidden" id="accountantCOId">
            <div class="form-row">
              <div class="form-group"><label>${t('full_name')} <span class="req">*</span></label><input id="accountantCOFullName" class="form-control" required></div>
              <div class="form-group"><label>${t('email')} <span class="req">*</span></label><input id="accountantCOEmail" type="email" class="form-control" required></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>${t('employee_id')}</label><input id="accountantCOEmployeeId" class="form-control"></div>
              <div class="form-group"><label>${t('phone')}</label><input id="accountantCOPhone" class="form-control"></div>
            </div>
            <div class="form-group"><label>${t('profile_picture_url')}</label><input id="accountantCOProfilePicture" type="url" class="form-control" placeholder="https://..."></div>
            <div class="form-row">
              <div class="form-group"><label>USD ${t('capital_limit')}</label><input id="accountantCOCapitalUsd" type="number" min="0" step="0.01" class="form-control" value="0"></div>
              <div class="form-group"><label>KHR ${t('capital_limit')}</label><input id="accountantCOCapitalKhr" type="number" min="0" step="0.01" class="form-control" value="0"></div>
            </div>
            <div class="form-group"><label>${t('password')} <span id="accountantCOPasswordRequired" class="req">*</span></label><input id="accountantCOPassword" type="password" minlength="6" class="form-control" autocomplete="new-password"></div>
            <label style="display:flex;gap:.5rem;align-items:center"><input id="accountantCOActive" type="checkbox" checked> ${t('active')}</label>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" type="button" onclick="closeModal('accountantCOModal')">${t('cancel')}</button>
          <button class="btn" type="button" onclick="saveAccountantCO()">${t('save')}</button>
        </div>
      </div>
    </div>`);

  document.querySelectorAll('#accountantPeriodPills .filter-pill').forEach(button => {
    button.onclick = () => setAccountantPeriod(button.dataset.period);
  });
  document.getElementById('accountantApplyRange').onclick = () => loadAccountantDashboard();
  document.getElementById('accountantPaymentSearch').oninput = debounce(() => {
    accountantSearch = document.getElementById('accountantPaymentSearch').value;
    accountantPage = 1;
    loadAccountantPayments();
  }, 300);
  document.getElementById('accountantPaymentStatus').onchange = event => {
    accountantStatus = event.target.value;
    accountantPage = 1;
    loadAccountantPayments();
  };
  document.getElementById('accountantPaymentStart').onchange = event => {
    accountantStartDate = event.target.value;
    accountantPage = 1;
    loadAccountantPayments();
  };
  document.getElementById('accountantPaymentEnd').onchange = event => {
    accountantEndDate = event.target.value;
    accountantPage = 1;
    loadAccountantPayments();
  };
  document.getElementById('accountantDailyDate').value = new Date().toISOString().slice(0, 10);
  document.getElementById('accountantMonthlyMonth').value = new Date().toISOString().slice(0, 7);
  const hashParts = window.location.hash.split('&');
  accountantNotificationRequestId = new URLSearchParams(hashParts.slice(1).join('&')).get('request');
  switchAccountantSection({
    '#loan-requests': 'loan_requests',
    '#payoff-requests': 'payoff_requests',
    '#co-management': 'co_management',
    '#borrowers': 'borrowers',
    '#payments': 'payments',
    '#loans': 'loans',
    '#reports': 'reports',
    '#capital-requests': 'capital_requests'
  }[hashParts[0]] || 'dashboard');
}

function switchAccountantSection(section) {
  document.querySelectorAll('[data-accountant-panel]').forEach(panel => {
    panel.hidden = panel.dataset.accountantPanel !== section;
  });
  document.querySelectorAll('[data-accountant-sidebar-section]').forEach(button => {
    button.classList.toggle('active', button.dataset.accountantSidebarSection === section);
  });
  const hash = {
    dashboard: '',
    co_management: '#co-management',
    borrowers: '#borrowers',
    loan_requests: '#loan-requests',
    payoff_requests: '#payoff-requests',
    capital_requests: '#capital-requests',
    payments: '#payments',
    loans: '#loans',
    reports: '#reports'
  }[section] || '';
  const hashParams = window.location.hash.split('&').slice(1).join('&');
  const targetHash = `${hash}${hashParams ? `&${hashParams}` : ''}`;
  if (window.location.hash !== targetHash) {
    history.replaceState(null, '', `${window.location.pathname}${targetHash}`);
  }
  if (section === 'dashboard') loadAccountantDashboard();
  if (section === 'co_management') loadAccountantCOs();
  if (section === 'borrowers') loadAccountantBorrowers();
  if (section === 'loan_requests') loadAccountantLoanRequests();
  if (section === 'payoff_requests') loadAccountantPayoffRequests();
  if (section === 'payments') loadAccountantPayments();
  if (section === 'loans') loadAccountantLoans();
  if (section === 'reports') {
    loadAccountantDailyReport();
    loadAccountantMonthlyReport();
  }
  if (section === 'capital_requests') loadAccountantCapitalRequests();
}

function renderAccountantSummary(summary) {
  const cards = [
    { icon: 'money', cls: 'blue', label: t('branch_capital_limit'), value: `${fmtMoney(summary.branch_capital_usd || 0, '$', 'USD')} / ${fmtMoney(summary.branch_capital_khr || 0, '៛', 'KHR')}` },
    { icon: 'users', cls: 'navy', label: t('active_cos'), value: summary.active_co_count || 0 },
    { icon: 'check', cls: 'green', label: t('total_received'), value: fmtMoney(summary.total_collected || summary.total_payments_received || 0, '$', 'USD') },
    { icon: 'clock', cls: 'orange', label: t('pending_loan_requests'), value: summary.pending_loan_requests || 0 },
    { icon: 'percent', cls: 'purple', label: t('interest_expected'), value: fmtMoney(summary.expected_interest || 0, '$', 'USD') },
    { icon: 'check', cls: 'green', label: t('paid_loans'), value: summary.paid_loans || 0 },
    { icon: 'alert', cls: 'red', label: t('overdue_loans'), value: summary.overdue_loans || 0 },
    { icon: 'users', cls: 'blue', label: t('total_borrowers'), value: summary.total_borrowers || 0 }
  ];
  document.getElementById('accountantStatsArea').innerHTML = `<div class="stats-grid">${cards.map(card => `
    <div class="stat-card">
      <div class="stat-icon ${card.cls}">${icon(card.icon)}</div>
      <div><div class="stat-label">${esc(card.label)}</div><div class="stat-value">${esc(card.value)}</div></div>
    </div>
  `).join('')}</div>`;
}

function setAccountantPeriod(period) {
  accountantPeriod = period;
  document.querySelectorAll('#accountantPeriodPills .filter-pill').forEach(button => {
    button.classList.toggle('active', button.dataset.period === period);
  });
  document.getElementById('accountantCustomRange').style.display =
    period === 'custom' ? 'inline-flex' : 'none';
  if (period !== 'custom') loadAccountantDashboard();
}

async function loadAccountantCOs() {
  const body = document.getElementById('accountantCOTable');
  if (!body) return;
  try {
    const result = await Api.get('/api/cos');
    accountantCOs = result.data || [];
    body.innerHTML = accountantCOs.length
      ? accountantCOs.map(co => `
        <tr>
          <td>${accountantProfileAvatarMarkup(co)}</td>
          <td><strong>${esc(co.full_name)}</strong></td>
          <td>${esc(co.employee_id || '-')}</td>
          <td>${esc(co.email || '-')}</td>
          <td>${esc(co.phone || co.phone_number || '-')}</td>
          <td>${co.is_active ? `<span class="badge-status st-paid">${t('active')}</span>` : `<span class="badge-status st-overdue">${t('inactive')}</span>`}</td>
          <td>${esc(fmtMoney(co.capital_limit_usd || 0, '$', 'USD'))}<br>${esc(fmtMoney(co.capital_limit_khr || 0, '៛', 'KHR'))}</td>
          <td><div class="row-actions">
            <button class="action-btn" onclick="openAccountantCOModal('${esc(co.id)}')" title="${t('edit')}">${icon('edit')}</button>
            <button class="action-btn ${co.is_active ? 'danger' : 'success'}" onclick="toggleAccountantCOStatus('${esc(co.id)}', ${!co.is_active})" title="${co.is_active ? t('inactive') : t('active')}">${icon(co.is_active ? 'x' : 'check')}</button>
          </div></td>
        </tr>
      `).join('')
      : `<tr><td colspan="8"><div class="empty-state">${t('no_data')}</div></td></tr>`;
  } catch (error) {
    body.innerHTML = `<tr><td colspan="8"><div class="empty-state">${esc(error.message)}</div></td></tr>`;
  }
}

async function loadAccountantBorrowers() {
  const body = document.getElementById('accountantBorrowerTable');
  if (!body) return;
  try {
    const result = await Api.get('/api/borrowers');
    const rows = result.data || [];
    body.innerHTML = rows.length
      ? rows.map(row => `
        <tr><td>${esc(row.full_name)}</td><td>${esc(row.phone_number || '-')}</td>
        <td>${esc(row.email || '-')}</td><td>${esc(row.address || '-')}</td>
        <td>${fmtDate(row.created_at)}</td></tr>
      `).join('')
      : `<tr><td colspan="5"><div class="empty-state">${t('no_data')}</div></td></tr>`;
  } catch (error) {
    body.innerHTML = `<tr><td colspan="5"><div class="empty-state">${esc(error.message)}</div></td></tr>`;
  }
}

function openAccountantCOModal(id = null) {
  const co = id ? accountantCOs.find(item => item.id === id) : null;
  document.getElementById('accountantCOModalTitle').textContent = co ? t('edit_co') : t('create_co');
  document.getElementById('accountantCOId').value = co?.id || '';
  document.getElementById('accountantCOFullName').value = co?.full_name || '';
  document.getElementById('accountantCOEmail').value = co?.email || '';
  document.getElementById('accountantCOEmail').disabled = Boolean(co);
  document.getElementById('accountantCOEmployeeId').value = co?.employee_id || '';
  document.getElementById('accountantCOPhone').value = co?.phone || co?.phone_number || '';
  document.getElementById('accountantCOProfilePicture').value =
    co?.profile_picture || co?.avatar_url || '';
  document.getElementById('accountantCOCapitalUsd').value = co?.capital_limit_usd || 0;
  document.getElementById('accountantCOCapitalKhr').value = co?.capital_limit_khr || 0;
  document.getElementById('accountantCOPassword').value = '';
  document.getElementById('accountantCOPassword').required = !co;
  document.getElementById('accountantCOPasswordRequired').style.display = co ? 'none' : '';
  document.getElementById('accountantCOActive').checked = co ? co.is_active !== false : true;
  openModal('accountantCOModal');
}

async function saveAccountantCO() {
  const id = document.getElementById('accountantCOId').value;
  const password = document.getElementById('accountantCOPassword').value;
  if (!id && password.length < 6) {
    toast(t('password_requirements') || 'Password must be at least 6 characters', 'warning');
    return;
  }
  const body = {
    full_name: document.getElementById('accountantCOFullName').value.trim(),
    employee_id: document.getElementById('accountantCOEmployeeId').value.trim(),
    phone: document.getElementById('accountantCOPhone').value.trim(),
    profile_picture: document.getElementById('accountantCOProfilePicture').value.trim(),
    avatar_url: document.getElementById('accountantCOProfilePicture').value.trim(),
    capital_limit_usd: Number(document.getElementById('accountantCOCapitalUsd').value || 0),
    capital_limit_khr: Number(document.getElementById('accountantCOCapitalKhr').value || 0),
    is_active: document.getElementById('accountantCOActive').checked
  };
  if (!id) {
    body.email = document.getElementById('accountantCOEmail').value.trim();
    body.password = password;
  }
  try {
    if (id) await Api.put(`/api/cos/${encodeURIComponent(id)}`, body);
    else await Api.post('/api/cos', body);
    closeModal('accountantCOModal');
    toast(t('success_update'));
    loadAccountantCOs();
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function toggleAccountantCOStatus(id, isActive) {
  const confirmed = await confirmDialog(t('confirm'));
  if (!confirmed) return;
  try {
    await Api.put(`/api/cos/${encodeURIComponent(id)}`, { is_active: isActive });
    toast(t('success_update'));
    loadAccountantCOs();
  } catch (error) {
    toast(error.message, 'error');
  }
}

function paymentStatusBadge(status) {
  const normalized = String(status || '').toUpperCase();
  if (normalized === 'PENDING_VERIFICATION') return `<span class="badge-status st-due_soon">${t('pending_verification')}</span>`;
  if (normalized === 'VERIFIED') return `<span class="badge-status st-paid">${t('verified_payments')}</span>`;
  if (normalized === 'REJECTED') return `<span class="badge-status st-overdue">${t('rejected_payments')}</span>`;
  return `<span class="badge-status st-pending">${esc(status || '-')}</span>`;
}

function renderAccountantDashboard() {
  const data = accountantDashboardData;
  if (!data) return;
  renderAccountantSummary(data.summary);
  const displayName = (Api.user || {}).full_name || (Api.user || {}).name || 'Accountant';
  const welcomeTitle = document.getElementById('accountantWelcomeTitle');
  const welcomeSubtitle = document.getElementById('accountantWelcomeSubtitle');
  if (welcomeTitle) {
    welcomeTitle.textContent = t('welcome_back').replace('{name}', displayName);
  }
  if (welcomeSubtitle) {
    welcomeSubtitle.textContent = t('welcome_back_subtitle');
  }
  renderAccountantCharts(data);
}

function accountantChartDatasets(rows, months, field) {
  const byCurrency = {};
  (rows || []).forEach(row => {
    const key = row.currency_id || row.currency_code || 'default';
    (byCurrency[key] ||= []).push(row);
  });
  const ids = Object.keys(byCurrency);
  if (!ids.length) return [{ label: t('no_data'), data: [] }];
  const palette = ['#2563EB', '#F59E0B', '#7C3AED', '#16A34A'];
  return ids.map((id, index) => ({
    label: byCurrency[id][0].currency_code || id,
    data: months.map(month => {
      const row = byCurrency[id].find(item => item.month === month);
      return row ? parseFloat(row[field] || 0) : 0;
    }),
    backgroundColor: palette[index % palette.length] + 'CC',
    borderColor: palette[index % palette.length],
    borderWidth: 2,
    tension: .35,
    fill: index === 0,
    pointRadius: 3
  }));
}

function accountantChartOptions() {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { position: 'bottom' },
      tooltip: { callbacks: { label: context => ` ${context.dataset.label}: ${fmtMoney(context.parsed.y)}` } }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(148,163,184,.15)' },
        ticks: { callback: value => value >= 1000 ? `${value / 1000}k` : value }
      },
      x: { grid: { display: false } }
    }
  };
}

function renderAccountantCharts(data) {
  if (typeof Chart === 'undefined') return;
  Chart.defaults.font.family = "'Inter','Noto Sans Khmer',sans-serif";
  Chart.defaults.color = getComputedStyle(document.documentElement).getPropertyValue('--text-muted') || '#64748B';
  const months = [...new Set([
    ...(data.monthly_loans || []).map(row => row.month),
    ...(data.monthly_collection_overview || []).map(row => row.month)
  ])].sort();
  const labels = months.map(month => {
    const date = new Date(`${month}-15`);
    return date.toLocaleDateString(I18n.lang === 'km' ? 'km-KH' : 'en-US', {
      month: 'short',
      year: '2-digit'
    });
  });
  if (accountantCharts.loans) accountantCharts.loans.destroy();
  accountantCharts.loans = new Chart(document.getElementById('accountantLoansChart'), {
    type: 'bar',
    data: {
      labels,
      datasets: accountantChartDatasets(data.monthly_loans, months, 'total_amount')
    },
    options: accountantChartOptions()
  });
  if (accountantCharts.payments) accountantCharts.payments.destroy();
  accountantCharts.payments = new Chart(document.getElementById('accountantPaymentsChart'), {
    type: 'line',
    data: {
      labels,
      datasets: accountantChartDatasets(data.monthly_collection_overview, months, 'total_amount')
    },
    options: accountantChartOptions()
  });
}

async function loadAccountantDashboard() {
  try {
    let url = `/api/accountant/dashboard?period=${encodeURIComponent(accountantPeriod)}`;
    if (accountantPeriod === 'custom') {
      const from = document.getElementById('accountantFromDate')?.value;
      const to = document.getElementById('accountantToDate')?.value;
      if (!from || !to) {
        toast(t('required'), 'warning');
        return;
      }
      url += `&start_date=${encodeURIComponent(from)}&end_date=${encodeURIComponent(to)}`;
    }
    const result = await Api.get(url);
    accountantDashboardData = result.data;
    renderAccountantDashboard();
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function loadAccountantPayments() {
  const body = document.getElementById('accountantPaymentTable');
  if (!body) return;
  try {
    const params = new URLSearchParams({
      page: accountantPage,
      limit: accountantLimit,
      search: accountantSearch,
      status: accountantStatus,
      start_date: accountantStartDate,
      end_date: accountantEndDate
    });
    const result = await Api.get(`/api/accountant/payments?${params}`);
    accountantPayments = result.data || [];
    body.innerHTML = accountantPayments.length
      ? accountantPayments.map(row => `
        <tr><td>${esc(row.payment_id)}</td><td>${esc(row.loan_code || row.loan_id)}</td><td>${esc(row.borrower_name)}</td>
        <td>${fmtDate(row.payment_date)}</td><td>${fmtMoney(row.amount, row.currency_symbol, row.currency_code)}</td>
        <td>${esc(row.branch_name || '-')}</td><td>${paymentStatusBadge(row.status)}</td>
        <td>${row.status === 'PENDING_VERIFICATION'
          ? `<div class="row-actions">${row.proof_url ? `<button class="action-btn" onclick="viewAccountantProof('${esc(row.proof_url)}')">${icon('eye')}</button>` : ''}
            <button class="action-btn success" onclick="approveAccountantPayment('${esc(row.id)}')">${icon('check')}</button>
            <button class="action-btn danger" onclick="openAccountantRejectModal('${esc(row.id)}')">${icon('x')}</button></div>`
          : row.proof_url ? `<button class="action-btn" onclick="viewAccountantProof('${esc(row.proof_url)}')">${icon('eye')}</button>` : '-'}</td></tr>
      `).join('')
      : `<tr><td colspan="8"><div class="empty-state">${t('no_data')}</div></td></tr>`;
    renderPagination('accountantPaymentPagination', result.pagination, page => {
      accountantPage = page;
      loadAccountantPayments();
    });
  } catch (error) {
    body.innerHTML = `<tr><td colspan="8"><div class="empty-state">${esc(error.message)}</div></td></tr>`;
  }
}

async function loadAccountantLoans() {
  const body = document.getElementById('accountantLoanTable');
  if (!body) return;
  try {
    const result = await Api.get('/api/accountant/loans');
    body.innerHTML = (result.data || []).length
      ? result.data.map(row => `
        <tr><td>${esc(row.loan_id || row.loan_code)}</td><td>${esc(row.borrower_name)}</td><td>${esc(row.branch_name || '-')}</td>
        <td>${fmtMoney(row.principal_amount, row.currency_symbol, row.currency_code)}</td>
        <td>${fmtMoney(row.interest_amount, row.currency_symbol, row.currency_code)}</td>
        <td>${fmtMoney(row.total_repayment, row.currency_symbol, row.currency_code)}</td>
        <td>${fmtMoney(row.outstanding_balance, row.currency_symbol, row.currency_code)}</td>
        <td>${statusBadge(row.overdue ? 'overdue' : row.completed ? 'paid' : row.status)}</td></tr>
      `).join('')
      : `<tr><td colspan="8"><div class="empty-state">${t('no_data')}</div></td></tr>`;
  } catch (error) {
    body.innerHTML = `<tr><td colspan="8"><div class="empty-state">${esc(error.message)}</div></td></tr>`;
  }
}

function loanRequestStatusBadge(status) {
  const normalized = String(status || '').toLowerCase();
  if (normalized === 'pending_accountant') return `<span class="badge-status st-due_soon">${t('pending_accountant')}</span>`;
  if (normalized === 'accountant_approved') return `<span class="badge-status st-pending">${t('accountant_approved')}</span>`;
  if (normalized === 'rejected') return `<span class="badge-status st-overdue">${t('payment_rejected')}</span>`;
  if (normalized === 'disbursed' || normalized === 'approved') return `<span class="badge-status st-paid">${t('payment_approved')}</span>`;
  return `<span class="badge-status st-pending">${esc(status || '-')}</span>`;
}

function accountantLoanRequestDocument(label, value) {
  const isKhmer = I18n.lang === 'km';
  if (!value) {
    return `<div><strong>${esc(label)}:</strong> ${isKhmer ? 'មិនទាន់បញ្ចូលឯកសារ' : 'No document uploaded'}</div>`;
  }
  const raw = String(value).trim();
  const safe = esc(raw);
  const image = /^data:image\/(?:png|jpe?g|webp);base64,/i.test(raw)
    || (/^(https?:\/\/|\/|\.\.?\/)[^\s]*$/i.test(raw) && /\.(?:png|jpe?g|webp)(?:[?#].*)?$/i.test(raw));
  const openable = /^data:application\/pdf;base64,/i.test(raw)
    || /^(https?:\/\/|\/|\.\.?\/)[^\s]*$/i.test(raw);
  if (image) {
    return `<div><strong>${esc(label)}:</strong><br><a href="${safe}" target="_blank" rel="noopener noreferrer"><img src="${safe}" alt="${esc(label)}" style="max-width:220px;max-height:150px;object-fit:contain;border:1px solid #cbd5e1;border-radius:8px;margin-top:.35rem;background:#fff;"></a></div>`;
  }
  if (openable) {
    return `<div><strong>${esc(label)}:</strong> <a href="${safe}" target="_blank" rel="noopener noreferrer">${isKhmer ? 'បើកមើលឯកសារ' : 'Open document'}</a></div>`;
  }
  return `<div><strong>${esc(label)}:</strong> ${isKhmer ? 'បានបញ្ចូលឯកសារ' : 'Document uploaded'}</div>`;
}

function openAccountantLoanReview(id) {
  const request = accountantLoanRequests.find(item => String(item.id) === String(id));
  if (!request) {
    toast(I18n.lang === 'km' ? 'រកមិនឃើញសំណើកម្ចីនេះទេ' : 'Loan request not found', 'error');
    return;
  }
  const isKhmer = I18n.lang === 'km';
  const field = (label, value, valueClass = '') => `
    <div style="min-width:0;padding:.7rem .8rem;border:1px solid #e2e8f0;border-radius:9px;background:#fff;">
      <strong>${esc(label)}</strong>
      <div class="request-detail-value ${valueClass}" style="margin-top:.25rem;overflow-wrap:anywhere;word-break:break-word;">${esc(String(value || '—'))}</div>
    </div>`;
  const hasValue = value => value !== null && value !== undefined
    && String(value).trim() !== '' && String(value).trim() !== '—';
  const documents = [
    accountantLoanRequestDocument(isKhmer ? 'អត្តសញ្ញាណប័ណ្ណអ្នកខ្ចី' : 'Borrower ID Card', request.id_card_doc),
    accountantLoanRequestDocument(isKhmer ? 'រូបថតអ្នកខ្ចី' : 'Borrower Photo', request.borrower_photo_doc)
  ];
  if (request.borrower_bank_qr) {
    documents.push(accountantLoanRequestDocument(isKhmer ? 'QR ធនាគារអ្នកខ្ចី' : 'Borrower Bank QR', request.borrower_bank_qr));
  }
  const email = request.customer_email || request.email;
  const meetingLocation = request.meeting_location || '';
  const googleMaps = accountantGoogleMapsButton(request.google_maps_link);
  const method = request.disbursement_method === 'in_person'
    ? (isKhmer ? 'ជួបផ្ទាល់ / ប្រគល់សាច់ប្រាក់' : 'In-Person / Cash Handover')
    : request.disbursement_method === 'digital_qr'
      ? (isKhmer ? 'ឌីជីថល / ផ្ទេរតាម QR ឬធនាគារ' : 'Digital / QR or Bank Transfer')
      : '—';
  const provinceAddress = [request.customer_province, request.customer_district].filter(Boolean).join(' / ') || '—';

  document.getElementById('accountantLoanReviewId').value = request.id;
  document.getElementById('accountantLoanReviewDetails').innerHTML = `
    <section class="request-detail-card" style="padding:1rem;border:1px solid #cbd5e1;border-radius:12px;background:#f8fafc;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:.55rem;">
        ${field(isKhmer ? 'លេខសំណើ' : 'Request ID', request.request_id)}
        ${field(isKhmer ? 'ឈ្មោះពេញអ្នកខ្ចី' : 'Borrower Full Name', request.full_name || request.customer_name)}
        ${field(isKhmer ? 'លេខទូរសព្ទ' : 'Phone Number', request.phone_number || request.customer_phone)}
        ${field(isKhmer ? 'អ៊ីមែល' : 'Email', email, 'request-email-value')}
        ${field(isKhmer ? 'ចំនួនទឹកប្រាក់ស្នើសុំ' : 'Requested Amount', fmtMoney(request.amount || request.requested_amount, request.currency))}
        ${field(isKhmer ? 'ខេត្ត/រាជធានី / អាសយដ្ឋាន' : 'Province / Address', provinceAddress)}
        ${field(isKhmer ? 'ស្ថានភាព' : 'Status', request.status === 'pending_accountant' ? t('pending_accountant') : request.status)}
        ${field(isKhmer ? 'វិធីទទួលប្រាក់' : 'Disbursement Method', method)}
        ${hasValue(request.id_card_number) ? field(isKhmer ? 'លេខអត្តសញ្ញាណប័ណ្ណអ្នកខ្ចី' : 'Borrower ID Number', request.id_card_number) : ''}
        ${request.disbursement_method === 'digital_qr' && hasValue(request.borrower_bank_account)
          ? field(isKhmer ? 'គណនីធនាគារអ្នកខ្ចី' : 'Borrower Bank Account', request.borrower_bank_account)
          : ''}
        ${meetingLocation || request.google_maps_link ? `
          <div style="min-width:0;padding:.7rem .8rem;border:1px solid #e2e8f0;border-radius:9px;background:#fff;">
            <strong>${isKhmer ? 'ទីតាំងជួបប្រគល់សាច់ប្រាក់' : 'Meetup Location'}</strong>
            <div class="request-detail-value" style="margin-top:.25rem;overflow-wrap:anywhere;word-break:break-word;">${esc(meetingLocation || '—')} ${googleMaps}</div>
          </div>` : ''}
        ${request.meeting_note ? field(isKhmer ? 'កំណត់ចំណាំទីតាំង/ពេលវេលា' : 'Location / Time Notes', request.meeting_note) : ''}
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:.75rem;margin-top:1rem;">${documents.join('')}</div>
    </section>`;

  const canReview = request.status === 'pending_accountant';
  document.getElementById('accountantLoanReviewApprove').hidden = !canReview;
  document.getElementById('accountantLoanReviewReject').hidden = !canReview;
  openModal('accountantLoanReviewModal');
}

async function loadAccountantLoanRequests() {
  const body = document.getElementById('accountantLoanRequestTable');
  if (!body) return;
  try {
    const result = await Api.get('/api/accountant/loan-requests');
    accountantLoanRequests = result.data || [];
    body.innerHTML = accountantLoanRequests.length
      ? accountantLoanRequests.map(request => `
        <tr${String(request.id) === String(accountantNotificationRequestId) ? ' class="notification-target-highlight"' : ''} data-accountant-loan-request-id="${esc(request.id)}"><td>${esc(request.request_id)}</td><td>${esc(request.customer_name || request.full_name)}</td>
        <td>${fmtMoney(request.amount || request.requested_amount, request.currency)}</td>
        <td>${esc(request.branch_name || request.customer_province || '-')}</td>
        <td>${esc(request.meeting_location || '-')} ${accountantGoogleMapsButton(request.google_maps_link)}</td>
        <td>${loanRequestStatusBadge(request.status)}</td><td>${fmtDate(request.created_at)}</td>
        <td>${request.status === 'pending_accountant'
          ? `<div class="row-actions">
              <button class="action-btn" title="${I18n.lang === 'km' ? 'មើលព័ត៌មានលម្អិត' : 'View details'}" onclick="openAccountantLoanReview('${esc(request.id)}')">${I18n.lang === 'km' ? 'មើល' : 'View'}</button>
              <button class="action-btn success" title="${esc(t('approve'))}" aria-label="${esc(t('approve'))}" onclick="approveAccountantLoanRequest('${esc(request.id)}')">${icon('check')}</button>
              <button class="action-btn danger" title="${esc(t('reject_payment'))}" aria-label="${esc(t('reject_payment'))}" onclick="openAccountantLoanRejectModal('${esc(request.id)}')">${icon('x')}</button>
            </div>`
          : '-'}</td></tr>
      `).join('')
      : `<tr><td colspan="8"><div class="empty-state">${t('no_data')}</div></td></tr>`;
    if (accountantNotificationRequestId) {
      const requestId = accountantNotificationRequestId;
      const row = body.querySelector(`[data-accountant-loan-request-id="${requestId}"]`);
      if (row) {
        row.scrollIntoView({ behavior: 'smooth', block: 'center' });
        openAccountantLoanReview(requestId);
        accountantNotificationRequestId = null;
        clearAccountantRequestDeepLink();
      }
    }
  } catch (error) {
    body.innerHTML = `<tr><td colspan="8"><div class="empty-state">${esc(error.message)}</div></td></tr>`;
  }
}

function accountantPayoffRequestTypeLabel(type) {
  if (type === 'early_payoff') return I18n.lang === 'km' ? 'បង់ផ្ដាច់មុនកាលកំណត់' : 'Full Early Payoff';
  return I18n.lang === 'km' ? 'បង់តែការប្រាក់' : 'Interest-Only';
}

function clearAccountantRequestDeepLink() {
  const hashParts = window.location.hash.split('&');
  const params = new URLSearchParams(hashParts.slice(1).join('&'));
  if (!params.has('request')) return;
  params.delete('request');
  const remainingParams = params.toString();
  history.replaceState(null, '', `${window.location.pathname}${hashParts[0]}${remainingParams ? `&${remainingParams}` : ''}`);
}

async function loadAccountantPayoffRequests() {
  const body = document.getElementById('accountantPayoffRequestTable');
  if (!body) return;
  try {
    const result = await Api.get('/api/loan-requests/payoff-requests');
    const requests = result.data || [];
    const pendingCount = requests.filter(request =>
      request.status === 'pending' || (request.status === 'approved' && request.payment_status === 'pending_verification')
    ).length;
    const badge = document.getElementById('accountantPayoffBadge');
    if (badge) {
      badge.textContent = pendingCount;
      badge.style.display = pendingCount ? '' : 'none';
    }
    const isKm = I18n.lang === 'km';
    const highlightedId = new URLSearchParams(window.location.hash.split('&').slice(1).join('&')).get('request');
    window.__accountantPayoffCache = requests;
    body.innerHTML = requests.length
      ? requests.map(request => {
        const payStatus = request.payment_status || '';
        let statusHtml = '';
        let actionHtml = '-';
        if (request.status === 'pending') {
          statusHtml = `<span class="badge-status st-due_soon">${esc(t('pending'))}</span>`;
          actionHtml = `<div class="row-actions">
              <button class="action-btn success" onclick="approveAccountantPayoffRequest('${esc(request.id)}')" title="${esc(t('confirm'))}">${icon('check')}</button>
              <button class="action-btn danger" onclick="rejectAccountantPayoffRequest('${esc(request.id)}')" title="${esc(t('reject_payment'))}">${icon('x')}</button>
            </div>`;
        } else if (request.status === 'approved' && payStatus === 'pending_verification') {
          statusHtml = `<span class="badge-status st-due_soon">${esc(isKm ? 'រង់ចាំផ្ទៀងផ្ទាត់បង្កាន់ដៃ' : 'Awaiting Verification')}</span>`;
          actionHtml = `<div class="row-actions" style="gap:.35rem;flex-wrap:wrap;">
              ${request.payment_proof ? `<button class="btn btn-sm btn-secondary" onclick="viewAccountantPayoffSlip('${esc(request.id)}')">${esc(isKm ? 'មើលបង្កាន់ដៃ' : 'View Slip')}</button>` : ''}
              <button class="btn btn-sm" style="background:#16a34a;color:#fff;border-color:#16a34a;" onclick="confirmAccountantPayoffPayment('${esc(request.id)}')">${esc(isKm ? 'បញ្ជាក់បានទទួលប្រាក់' : 'Confirm Payment')}</button>
            </div>`;
        } else if (request.status === 'approved' && payStatus === 'confirmed') {
          statusHtml = `<span class="badge-status st-paid">${esc(isKm ? 'បានទទួលប្រាក់' : 'Payment Confirmed')}</span>`;
          actionHtml = request.payment_proof
            ? `<button class="btn btn-sm btn-secondary" onclick="viewAccountantPayoffSlip('${esc(request.id)}')">${esc(isKm ? 'មើលបង្កាន់ដៃ' : 'View Slip')}</button>`
            : '-';
        } else if (request.status === 'approved') {
          statusHtml = `<span class="badge-status st-paid">${esc(t('payment_approved'))}</span>`;
        } else {
          statusHtml = `<span class="badge-status st-overdue">${esc(t('payment_rejected'))}</span>`;
        }
        return `
        <tr${highlightedId === request.id ? ' class="payoff-request-highlight"' : ''} data-payoff-request-id="${esc(request.id)}">
          <td><strong>${esc(request.loan_code)}</strong></td>
          <td>${esc(request.borrower_name || request.customer_name)}</td>
          <td>${esc(accountantPayoffRequestTypeLabel(request.request_type))}</td>
          <td>${fmtDate(request.selected_date)}</td>
          <td>${fmtMoney(request.calculated_amount, '$', 'USD')}${request.transaction_ref ? `<div style="font-size:.75rem;color:var(--text-muted);">Ref: ${esc(request.transaction_ref)}</div>` : ''}</td>
          <td>${statusHtml}</td>
          <td>${actionHtml}</td>
        </tr>`;
      }).join('')
      : `<tr><td colspan="7"><div class="empty-state">${t('no_data')}</div></td></tr>`;
    if (highlightedId) {
      const targetRow = body.querySelector(`[data-payoff-request-id="${highlightedId}"]`);
      if (targetRow) {
        targetRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        clearAccountantRequestDeepLink();
      }
    }
  } catch (error) {
    body.innerHTML = `<tr><td colspan="7"><div class="empty-state">${esc(error.message)}</div></td></tr>`;
  }
}

async function approveAccountantPayoffRequest(id) {
  const confirmed = await confirmDialog(t('confirm'));
  if (!confirmed) return;
  try {
    await Api.post(`/api/loan-requests/payoff-requests/${encodeURIComponent(id)}/approve`);
    toast(t('success_update'));
    loadAccountantPayoffRequests();
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function rejectAccountantPayoffRequest(id) {
  const reason = prompt(t('rejection_reason'), '');
  if (reason === null) return;
  try {
    await Api.post(`/api/loan-requests/payoff-requests/${encodeURIComponent(id)}/reject`, { reason });
    toast(t('success_update'));
    loadAccountantPayoffRequests();
  } catch (error) {
    toast(error.message, 'error');
  }
}

function viewAccountantPayoffSlip(id) {
  const req = (window.__accountantPayoffCache || []).find(r => String(r.id) === String(id));
  if (!req || !req.payment_proof) return;
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:2000;display:flex;align-items:center;justify-content:center;padding:1rem;';
  overlay.innerHTML = `<div style="background:var(--card,#fff);color:var(--text,#0f172a);border-radius:14px;padding:1.25rem;max-width:480px;width:95%;max-height:90vh;overflow:auto;display:grid;gap:.75rem;">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <strong>${esc(req.loan_code)} — ${fmtMoney(req.calculated_amount, '$', 'USD')}</strong>
      <button type="button" style="border:0;background:none;font-size:1.4rem;cursor:pointer;color:inherit;" aria-label="Close">&times;</button>
    </div>
    ${req.transaction_ref ? `<div style="font-size:.88rem;"><b>Ref:</b> ${esc(req.transaction_ref)}</div>` : ''}
    ${req.payment_note ? `<div style="font-size:.88rem;"><b>Note:</b> ${esc(req.payment_note)}</div>` : ''}
    <img src="${esc(req.payment_proof)}" alt="Payment slip" style="width:100%;max-height:60vh;object-fit:contain;border-radius:10px;border:1px solid var(--border,#e2e8f0);">
  </div>`;
  overlay.onclick = e => {
    if (e.target === overlay || e.target.tagName === 'BUTTON') overlay.remove();
  };
  document.body.appendChild(overlay);
}

async function confirmAccountantPayoffPayment(id) {
  const isKm = I18n.lang === 'km';
  const confirmed = await confirmDialog(isKm ? 'បញ្ជាក់ថាបានទទួលប្រាក់ និងកែប្រែស្ថានភាពកម្ចី?' : 'Confirm payment received and update the loan?');
  if (!confirmed) return;
  try {
    await Api.post(`/api/loan-requests/payoff-requests/${encodeURIComponent(id)}/confirm-payment`);
    toast(t('success_update'));
    loadAccountantPayoffRequests();
    if (typeof loadAccountantOverview === 'function') loadAccountantOverview();
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function approveAccountantLoanRequest(id) {
  const confirmed = await confirmDialog(t('confirm'));
  if (!confirmed) return;
  try {
    await Api.post(`/api/accountant/loan-requests/${id}/approve`);
    toast(t('success_update'));
    closeModal('accountantLoanReviewModal');
    loadAccountantLoanRequests();
  } catch (error) {
    toast(error.message, 'error');
  }
}

function openAccountantLoanRejectModal(id) {
  closeModal('accountantLoanReviewModal');
  document.getElementById('accountantLoanRejectId').value = id;
  document.getElementById('accountantLoanRejectReason').value = '';
  openModal('accountantLoanRejectModal');
}

async function submitAccountantLoanRequestRejection() {
  const id = document.getElementById('accountantLoanRejectId').value;
  const reason = document.getElementById('accountantLoanRejectReason').value.trim();
  try {
    await Api.post(`/api/accountant/loan-requests/${id}/reject`, { reason });
    closeModal('accountantLoanRejectModal');
    toast(t('success_update'));
    loadAccountantLoanRequests();
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function loadAccountantCapitalRequests() {
  const body = document.getElementById('accountantCapitalRequestTable');
  if (!body) return;
  try {
    const result = await Api.get('/api/accountant/capital-requests');
    accountantCapitalRequests = result.data || [];
    body.innerHTML = accountantCapitalRequests.length
      ? accountantCapitalRequests.map(request => `
        <tr><td>${fmtDate(request.created_at)}</td><td>${esc(request.branch_name || '-')}</td>
        <td>${esc(request.target_co_name || '-')}</td>
        <td>${fmtMoney(request.amount_usd, '$', 'USD')} / ${fmtMoney(request.amount_khr, '៛', 'KHR')}</td>
        <td>${esc(request.status)}</td><td>${esc(request.reject_reason || '-')}</td></tr>
      `).join('')
      : `<tr><td colspan="6"><div class="empty-state">${t('no_data')}</div></td></tr>`;
  } catch (error) {
    body.innerHTML = `<tr><td colspan="6"><div class="empty-state">${esc(error.message)}</div></td></tr>`;
  }
}

async function openAccountantCapitalModal() {
  try {
    const [branchesResult, cosResult] = await Promise.all([
      Api.get('/api/accountant/branches'),
      Api.get('/api/accountant/cos')
    ]);
    accountantCapitalBranches = branchesResult.data || [];
    accountantCapitalCos = cosResult.data || [];
    const branchSelect = document.getElementById('accountantCapitalBranch');
    branchSelect.innerHTML = accountantCapitalBranches.map(branch =>
      `<option value="${esc(branch.id)}">${esc(I18n.lang === 'km' ? branch.province_km : branch.province_en)}</option>`
    ).join('');
    branchSelect.onchange = renderAccountantCapitalCos;
    renderAccountantCapitalCos();
    document.getElementById('accountantCapitalUsd').value = '0';
    document.getElementById('accountantCapitalKhr').value = '0';
    document.getElementById('accountantCapitalPurpose').value = '';
    openModal('accountantCapitalModal');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function renderAccountantCapitalCos() {
  const branchId = document.getElementById('accountantCapitalBranch')?.value;
  const coSelect = document.getElementById('accountantCapitalCo');
  if (!coSelect) return;
  const cos = accountantCapitalCos.filter(co => !branchId || co.branch_id === branchId);
  coSelect.innerHTML = `<option value="">${t('branches')}</option>` +
    cos.map(co => `<option value="${esc(co.id)}">${esc(co.full_name)}</option>`).join('');
}

async function submitAccountantCapitalRequest() {
  const branchId = document.getElementById('accountantCapitalBranch').value;
  const targetCoId = document.getElementById('accountantCapitalCo').value || null;
  const amountUsd = Number(document.getElementById('accountantCapitalUsd').value) || 0;
  const amountKhr = Number(document.getElementById('accountantCapitalKhr').value) || 0;
  const purpose = document.getElementById('accountantCapitalPurpose').value.trim();
  if (!branchId || (!amountUsd && !amountKhr) || !purpose) {
    toast(t('required'), 'warning');
    return;
  }
  try {
    await Api.post('/api/accountant/capital-requests', {
      branch_id: branchId,
      target_co_id: targetCoId,
      amount_usd: amountUsd,
      amount_khr: amountKhr,
      purpose
    });
    closeModal('accountantCapitalModal');
    toast(t('success_create'));
    loadAccountantCapitalRequests();
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function approveAccountantPayment(id) {
  const confirmed = await confirmDialog(t('confirm'));
  if (!confirmed) return;
  try {
    await Api.post(`/api/accountant/payments/${id}/approve`);
    toast(t('success_update'));
    loadAccountantDashboard();
    loadAccountantPayments();
  } catch (error) {
    toast(error.message, 'error');
  }
}

function openAccountantRejectModal(id) {
  document.getElementById('accountantRejectPaymentId').value = id;
  document.getElementById('accountantRejectReason').value = '';
  openModal('accountantRejectModal');
}

async function submitAccountantRejection() {
  const id = document.getElementById('accountantRejectPaymentId').value;
  const reason = document.getElementById('accountantRejectReason').value.trim();
  if (!reason) {
    toast(t('rejection_reason'), 'warning');
    return;
  }
  try {
    await Api.post(`/api/accountant/payments/${id}/reject`, { reason });
    closeModal('accountantRejectModal');
    toast(t('success_update'));
    loadAccountantDashboard();
    loadAccountantPayments();
  } catch (error) {
    toast(error.message, 'error');
  }
}

function viewAccountantProof(proof) {
  if (!proof) return;
  try {
    const url = new URL(proof, window.location.origin);
    if (!['http:', 'https:', 'data:'].includes(url.protocol)) throw new Error('Unsupported proof URL');
    window.open(url.href, '_blank', 'noopener,noreferrer');
  } catch (_) {
    toast(t('proof_unavailable'), 'warning');
  }
}

function renderAccountantReport(containerId, report) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = `
    <div class="kv-grid">
      <div class="kv"><div class="k">${t('principal_collected')}</div><div class="v">${esc(report.principal_collected)}</div></div>
      <div class="kv"><div class="k">${t('interest_collected')}</div><div class="v">${esc(report.interest_collected)}</div></div>
      <div class="kv"><div class="k">${t('total_received')}</div><div class="v">${esc(report.total_received)}</div></div>
      <div class="kv"><div class="k">${t('outstanding')}</div><div class="v">${esc(report.outstanding_balance)}</div></div>
      <div class="kv"><div class="k">${t('overdue_loans')}</div><div class="v">${esc(report.overdue_loans)}</div></div>
    </div>`;
}

async function loadAccountantDailyReport() {
  try {
    const date = document.getElementById('accountantDailyDate')?.value;
    const result = await Api.get(`/api/accountant/reports/daily${date ? `?date=${encodeURIComponent(date)}` : ''}`);
    renderAccountantReport('accountantDailyReport', result.data);
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function loadAccountantMonthlyReport() {
  try {
    const month = document.getElementById('accountantMonthlyMonth')?.value;
    const result = await Api.get(`/api/accountant/reports/monthly${month ? `?month=${encodeURIComponent(month)}` : ''}`);
    renderAccountantReport('accountantMonthlyReport', result.data);
  } catch (error) {
    toast(error.message, 'error');
  }
}

window.onLanguageChanged = () => {
  buildAccountantDashboardLayout();
};

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  if (!requireAuth()) return;
  const role = String((Api.user || {}).role || '').toLowerCase();
  if (role !== 'accountant') {
    location.href = 'dashboard.html';
    return;
  }
  renderLayout('accountant_dashboard');
  mountGlobals();
  mountAccountantProfile();
  buildAccountantDashboardLayout();
  loadAccountantDashboard();
  window.setInterval(() => {
    if (!document.hidden) loadAccountantDashboard();
  }, 30000);
});
