(function () {
  const isKm = () => (window.I18n && I18n.lang === 'km');
  const txt = (km, en) => (isKm() ? km : en);

  let activeTab = 'logs';
  let logRange = 'all';
  let perfRange = 'all';
  let logOffset = 0;
  const logLimit = 50;
  let logTotal = 0;
  let staffList = [];
  let searchTimer = null;
  let logsReqSeq = 0;
  let teamReqSeq = 0;
  let perfReqSeq = 0;
  let coCustomersReqSeq = 0;
  let coCustomersSearchTimer = null;
  let coCustomersStatus = 'all';
  let activeCoCustomersId = '';
  let coCustomersReturnFocus = null;

  function dateBounds(range) {
    const now = new Date();
    const fmt = d => d.toISOString().slice(0, 10);
    if (range === 'today') return { fromDate: fmt(now), toDate: fmt(now) };
    if (range === 'week') {
      const start = new Date(now);
      const day = start.getDay() || 7;
      start.setDate(start.getDate() - day + 1);
      return { fromDate: fmt(start), toDate: fmt(now) };
    }
    if (range === 'month') {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      return { fromDate: fmt(start), toDate: fmt(now) };
    }
    if (range === 'year') {
      const start = new Date(now.getFullYear(), 0, 1);
      return { fromDate: fmt(start), toDate: fmt(now) };
    }
    return { fromDate: '', toDate: '' };
  }

  function actionMeta(action) {
    const map = {
      customer_created: ['បង្កើតអតិថិជន', 'Customer Created', 'sa-act-blue'],
      loan_submitted: ['ដាក់ស្នើកម្ចី', 'Loan Submitted', 'sa-act-blue'],
      sent_to_accountant: ['បញ្ជូនទៅគណនេយ្យ', 'Sent to Accountant', 'sa-act-purple'],
      loan_approved: ['អនុម័តកម្ចី', 'Loan Approved', 'sa-act-green'],
      loan_rejected: ['បដិសេធកម្ចី', 'Loan Rejected', 'sa-act-red'],
      loan_disbursed: ['បញ្ចេញប្រាក់', 'Loan Disbursed', 'sa-act-green'],
      payment_recorded: ['កត់ត្រាការបង់ប្រាក់', 'Payment Recorded', 'sa-act-green'],
      payment_submitted: ['បញ្ជូនបង្កាន់ដៃបង់ប្រាក់', 'Payment Submitted', 'sa-act-blue'],
      payoff_requested: ['ស្នើបង់ផ្ដាច់ / ការប្រាក់', 'Payoff Requested', 'sa-act-amber'],
      payoff_payment_submitted: ['បង់ប្រាក់បង់ផ្ដាច់', 'Payoff Payment Submitted', 'sa-act-blue'],
      payoff_approved: ['អនុម័តបង់ផ្ដាច់', 'Payoff Approved', 'sa-act-amber'],
      profile_updated: ['កែប្រែប្រវត្តិរូប', 'Profile Updated', 'sa-act-purple'],
      portal_login: ['ចូលប្រើប្រព័ន្ធ', 'Portal Login', 'sa-act-blue'],
      team_assigned: ['ចាត់ចែងក្រុម', 'Team Assigned', 'sa-act-purple']
    };
    const m = map[action] || [action, action, 'sa-act-blue'];
    return { label: txt(m[0], m[1]), cls: m[2] };
  }

  const ACTIONS_BY_ROLE = {
    accountant: ['loan_approved', 'loan_rejected', 'payoff_approved', 'payment_recorded'],
    co: ['customer_created', 'loan_submitted', 'sent_to_accountant', 'loan_disbursed', 'payment_recorded'],
    customer: ['loan_submitted', 'payment_submitted', 'payoff_requested', 'payoff_payment_submitted', 'profile_updated', 'portal_login'],
    admin: ['loan_approved', 'loan_rejected', 'payoff_approved', 'team_assigned', 'payment_recorded']
  };

  function renderActionFilter(selectedAction) {
    const role = document.getElementById('logRoleFilter').value;
    const actionSelect = document.getElementById('logActionFilter');
    if (!actionSelect) return;
    const keys = ACTIONS_BY_ROLE[role] || [];
    const selected = keys.includes(selectedAction) ? selectedAction : 'all';
    actionSelect.innerHTML = `<option value="all">${txt('សកម្មភាពទាំងអស់', 'All Actions')}</option>` +
      keys.map(k => `<option value="${k}">${esc(actionMeta(k).label)}</option>`).join('');
    actionSelect.value = selected;
  }

  function roleBadge(role) {
    const r = String(role || '').toLowerCase();
    const cls = r === 'admin' || r === 'owner'
      ? 'sa-role-admin'
      : r === 'accountant'
        ? 'sa-role-accountant'
        : r === 'customer' || r === 'borrower'
          ? 'sa-role-customer'
          : 'sa-role-co';
    return `<span class="sa-role-badge ${cls}">${esc(r || 'staff')}</span>`;
  }

  function renderStaffFilter(selectedUserId) {
    const role = document.getElementById('logRoleFilter').value;
    const userSelect = document.getElementById('logUserFilter');
    if (!role) {
      userSelect.innerHTML = `<option value="">${txt('សូមជ្រើសរើសតួនាទីជាមុន', 'Select a role first')}</option>`;
      userSelect.disabled = true;
      return;
    }
    userSelect.disabled = false;
    const matchingStaff = staffList.filter(staff => {
      const staffRole = String(staff.role || '').toLowerCase();
      if (role === 'co') return ['co', 'staff', 'credit_officer'].includes(staffRole);
      if (role === 'customer') return ['customer', 'borrower'].includes(staffRole);
      if (role === 'admin') return ['admin', 'owner'].includes(staffRole);
      return staffRole === role;
    });
    const selected = matchingStaff.some(staff => String(staff.id) === String(selectedUserId))
      ? selectedUserId
      : '';
    const allLabel = role === 'customer'
      ? txt('អតិថិជនទាំងអស់', 'All Customers')
      : txt('បុគ្គលិកទាំងអស់', 'All Staff');
    userSelect.innerHTML = `<option value="">${allLabel}</option>` +
      matchingStaff.map(staff => `<option value="${esc(staff.id)}">${esc(staff.full_name)} (${esc(staff.role)})</option>`).join('');
    userSelect.value = selected;
  }

  function fmtDateTime(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso).slice(0, 16);
    return d.toLocaleString(isKm() ? 'km-KH' : 'en-US', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit'
    });
  }

  function fmtUsd(n) {
    if (n === null || n === undefined || n === '') return '-';
    return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtDateOnly(value) {
    if (!value) return '-';
    const datePart = String(value).slice(0, 10);
    const match = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return datePart;
    return isKm() ? `${match[3]}/${match[2]}/${match[1]}` : `${match[2]}/${match[3]}/${match[1]}`;
  }

  function customerStatus(status) {
    const value = String(status || '').toLowerCase();
    if (value === 'active' || value === 'disbursed') {
      return { label: txt('សកម្ម', 'Active'), cls: 'sa-customer-status-active' };
    }
    if (value === 'paid') {
      return { label: txt('បានបង់រួច', 'Paid Off'), cls: 'sa-customer-status-paid' };
    }
    if (value === 'overdue') {
      return { label: txt('ហួសកំណត់', 'Overdue'), cls: 'sa-customer-status-overdue' };
    }
    return { label: esc(status || '-'), cls: 'sa-customer-status-other' };
  }

  function renderCOCustomerRows(customers) {
    const tbody = document.getElementById('coCustomersTableBody');
    const message = document.getElementById('coCustomersMessage');
    if (!tbody || !message) return;

    if (!customers.length) {
      tbody.innerHTML = '';
      message.textContent = txt('រកមិនឃើញអតិថិជនសម្រាប់ CO នេះទេ', 'No customers found for this CO');
      message.hidden = false;
      return;
    }

    message.hidden = true;
    tbody.innerHTML = customers.map(customer => {
      const status = customerStatus(customer.status);
      const loanHref = `loan-details.html?id=${encodeURIComponent(customer.loan_id)}`;
      return `<tr>
        <td><strong>${esc(customer.customer_name || '-')}</strong><div style="font-size:.77rem;color:var(--text-muted);">${esc(customer.customer_phone || '-')}</div></td>
        <td><a href="${esc(loanHref)}" title="${txt('មើលកម្ចី និងបង្កាន់ដៃ', 'View loan and receipt')}">${esc(customer.loan_code || '-')}</a></td>
        <td class="num">${fmtUsd(customer.amount_disbursed)}</td>
        <td class="num">${fmtUsd(customer.remaining_balance)}</td>
        <td><span class="sa-customer-status ${status.cls}">${status.label}</span></td>
        <td style="white-space:nowrap;">${fmtDateOnly(customer.disbursed_at || customer.start_date)} / ${fmtDateOnly(customer.due_date)}</td>
      </tr>`;
    }).join('');
  }

  async function loadCOCustomers() {
    if (!activeCoCustomersId) return;
    const seq = ++coCustomersReqSeq;
    const tbody = document.getElementById('coCustomersTableBody');
    const message = document.getElementById('coCustomersMessage');
    const search = document.getElementById('coCustomerSearch').value.trim();
    const params = new URLSearchParams();
    if (coCustomersStatus !== 'all') params.set('status', coCustomersStatus);
    if (search) params.set('search', search);
    tbody.innerHTML = '';
    message.textContent = txt('កំពុងផ្ទុក...', 'Loading customers...');
    message.hidden = false;

    try {
      const query = params.toString();
      const url = `/api/admin/cos/${encodeURIComponent(activeCoCustomersId)}/customers${query ? `?${query}` : ''}`;
      const res = await Api.get(url);
      if (seq !== coCustomersReqSeq) return;
      const co = res.co || {};
      document.getElementById('coCustomersTitle').textContent = co.full_name || '-';
      document.getElementById('coCustomersPhone').textContent = co.phone || '-';
      document.getElementById('coCustomersAccountant').textContent = co.assigned_accountant_name
        ? `${txt('Accountant', 'Accountant')}: ${co.assigned_accountant_name}`
        : txt('មិនទាន់ចាត់ចែង Accountant', 'Accountant unassigned');
      document.getElementById('coCustomersTotal').textContent = Number(co.total_customers || 0).toLocaleString();
      document.getElementById('coCustomersDisbursed').textContent = fmtUsd(co.total_disbursed_usd || 0);
      document.getElementById('coCustomersOverdue').textContent = Number(co.overdue_count || 0).toLocaleString();
      renderCOCustomerRows(res.customers || []);
    } catch (err) {
      if (seq !== coCustomersReqSeq) return;
      tbody.innerHTML = '';
      const errorTitle = txt('មិនអាចផ្ទុកអតិថិជនបានទេ', 'Unable to load customers');
      const status = err.status ? ` (${err.status})` : '';
      message.textContent = `${errorTitle}${status}: ${err.message || txt('សូមព្យាយាមម្ដងទៀត', 'Please try again')}`;
      message.hidden = false;
    }
  }

  function openCOCustomers(coId) {
    const modal = document.getElementById('coCustomersModal');
    if (!modal) return;
    activeCoCustomersId = coId;
    coCustomersStatus = 'all';
    coCustomersReturnFocus = document.activeElement;
    document.getElementById('coCustomerSearch').value = '';
    document.querySelectorAll('#coCustomerStatusPills .sa-pill').forEach(pill => {
      pill.classList.toggle('active', pill.dataset.status === 'all');
    });
    document.getElementById('coCustomersTitle').textContent = txt('កំពុងផ្ទុក...', 'Loading...');
    document.getElementById('coCustomersPhone').textContent = '';
    document.getElementById('coCustomersAccountant').textContent = '';
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.getElementById('coCustomersClose').focus();
    loadCOCustomers();
  }

  function closeCOCustomers() {
    const modal = document.getElementById('coCustomersModal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    activeCoCustomersId = '';
    coCustomersReqSeq++;
    if (coCustomersReturnFocus && typeof coCustomersReturnFocus.focus === 'function') {
      coCustomersReturnFocus.focus();
    }
  }

  function applyLabels() {
    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) pageTitle.textContent = txt('សកម្មភាព & ប្រវត្តិបុគ្គលិក', 'Staff Activity & Team Performance');

    const set = (id, km, en) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt(km, en);
    };
    set('tabBtnLogs', 'ប្រវត្តិសកម្មភាព', 'Activity Audit Log');
    set('tabBtnTeam', 'ក្រុម Accountant & CO', 'Team Mapping');
    set('tabBtnPerf', 'ស្នាដៃ CO', 'CO Performance');

    set('kpiTotalLabel', 'សកម្មភាពសរុប', 'Total Actions');
    set('kpiAccLabel', 'សកម្មភាព Accountant', 'Accountant Actions');
    set('kpiCoLabel', 'សកម្មភាព CO', 'CO Actions');
    set('kpiCustLabel', 'សកម្មភាព Customer', 'Customer Actions');

    set('pillAll', 'ទាំងអស់', 'All Time');
    set('pillToday', 'ថ្ងៃនេះ', 'Today');
    set('pillWeek', 'សប្តាហ៍នេះ', 'This Week');
    set('pillMonth', 'ខែនេះ', 'This Month');
    set('pillYear', 'ឆ្នាំនេះ', 'This Year');
    set('pillCustom', 'ផ្ទាល់ខ្លួន', 'Custom');

    set('thTime', 'កាលបរិច្ឆេទ & ម៉ោង', 'Date & Time');
    set('optRolePlaceholder', 'ជ្រើសរើសតួនាទី...', 'Select Role...');
    set('thStaff', 'បុគ្គលិក / អតិថិជន', 'Staff / Customer');
    renderActionFilter(document.getElementById('logActionFilter')?.value || 'all');
    set('thAction', 'សកម្មភាព', 'Action');
    set('thLoan', 'លេខកូដកម្ចី', 'Loan Code');
    set('thCustomer', 'អតិថិជន', 'Customer');
    set('thAmount', 'ទឹកប្រាក់ (USD)', 'Amount (USD)');
    set('thDesc', 'ការពិពណ៌នា', 'Description');

    set('pthRank', 'ចំណាត់ថ្នាក់', 'Rank');
    set('pthCo', 'ឈ្មោះ CO & ទូរស័ព្ទ', 'CO Name & Phone');
    set('pthAcc', 'Accountant ទទួលបន្ទុក', 'Assigned Accountant');
    set('pthTotalCust', 'អតិថិជនសរុប', 'Total Customers');
    set('pthNewCust', 'អតិថិជនថ្មី', 'New Customers');
    set('pthDisbursed', 'ទម្លាក់សរុប (USD)', 'Disbursed (USD)');
    set('pthRate', 'អត្រាប្រមូល', 'Collection Rate');
    set('pthOverdue', 'យឺតកំណត់', 'Overdue');
    set('pthAction', 'ប្រវត្តិ', 'History');

    set('coCustomersTotalLabel', 'អតិថិជនសរុប', 'Total Customers');
    set('coCustomersDisbursedLabel', 'ទម្លាក់សរុប (USD)', 'Total Disbursed (USD)');
    set('coCustomersOverdueLabel', 'កម្ចីហួសកំណត់', 'Overdue Loans');
    set('coCustomerNameHeader', 'អតិថិជន', 'Customer');
    set('coCustomerLoanHeader', 'លេខកូដកម្ចី', 'Loan Code');
    set('coCustomerAmountHeader', 'ទឹកប្រាក់ (USD)', 'Disbursed (USD)');
    set('coCustomerBalanceHeader', 'សមតុល្យនៅសល់ (USD)', 'Remaining Balance (USD)');
    set('coCustomerStatusHeader', 'ស្ថានភាព', 'Status');
    set('coCustomerDatesHeader', 'ថ្ងៃចាប់ផ្តើម / កំណត់សង', 'Start / Due Date');

    const statusLabels = {
      all: ['ទាំងអស់', 'All'],
      active: ['សកម្ម', 'Active'],
      paid_off: ['បានបង់រួច', 'Paid Off'],
      overdue: ['ហួសកំណត់', 'Overdue']
    };
    document.querySelectorAll('#coCustomerStatusPills .sa-pill').forEach(pill => {
      const label = statusLabels[pill.dataset.status];
      if (label) pill.textContent = txt(label[0], label[1]);
    });
    const customerSearch = document.getElementById('coCustomerSearch');
    if (customerSearch) customerSearch.placeholder = txt('ស្វែងរកឈ្មោះ ទូរស័ព្ទ ឬលេខកូដកម្ចី', 'Search customer, phone, or loan code');
  }

  function switchTab(tab) {
    activeTab = tab;
    document.querySelectorAll('.sa-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.saTab === tab);
    });
    document.getElementById('saPanelLogs').hidden = tab !== 'logs';
    document.getElementById('saPanelTeam').hidden = tab !== 'team';
    document.getElementById('saPanelPerf').hidden = tab !== 'performance';
    if (tab === 'logs') loadLogs();
    if (tab === 'team') loadTeamMapping();
    if (tab === 'performance') loadPerformance();
  }

  function viewCoHistory(coId) {
    const roleSel = document.getElementById('logRoleFilter');
    if (roleSel) roleSel.value = 'co';
    renderActionFilter('all');
    renderStaffFilter(coId);
    logOffset = 0;
    switchTab('logs');
  }
  window.viewCoHistory = viewCoHistory;

  async function assignAccountant(coId, accountantId) {
    try {
      await Api.patch(`/api/admin/cos/${encodeURIComponent(coId)}/assign-accountant`, {
        accountantId: accountantId || null
      });
      toast(txt('បានធ្វើបច្ចុប្បន្នភាពការចាត់ចែងក្រុម', 'Team assignment updated'), 'success');
      loadTeamMapping();
    } catch (err) {
      toast(err.message || 'Failed to assign accountant', 'error');
    }
  }
  window.assignAccountant = assignAccountant;

  async function loadLogs() {
    const tbody = document.getElementById('logsTableBody');
    if (!tbody) return;
    const role = document.getElementById('logRoleFilter').value;
    const userId = document.getElementById('logUserFilter').value;
    const action = document.getElementById('logActionFilter').value;
    const search = document.getElementById('logSearch').value.trim();
    const fromDate = logRange === 'custom' ? document.getElementById('logFromDate').value : dateBounds(logRange).fromDate;
    const toDate = logRange === 'custom' ? document.getElementById('logToDate').value : dateBounds(logRange).toDate;

    // Require a role selection before displaying activity logs
    if (!role) {
      document.getElementById('kpiTotalVal').textContent = '0';
      document.getElementById('kpiAccVal').textContent = '0';
      document.getElementById('kpiCoVal').textContent = '0';
      const custKpi = document.getElementById('kpiCustVal');
      if (custKpi) custKpi.textContent = '0';
      document.getElementById('logsPageInfo').textContent = '0–0 / 0';
      document.getElementById('logsPrevBtn').disabled = true;
      document.getElementById('logsNextBtn').disabled = true;
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:2.5rem 1rem;color:var(--text-muted);font-weight:500;">${txt('សូមជ្រើសរើសតួនាទី ដើម្បីមើលប្រវត្តិសកម្មភាព។', 'Please select a role to view activity logs.')}</td></tr>`;
      return;
    }

    const params = new URLSearchParams({ role, limit: logLimit, offset: logOffset });
    if (userId) params.set('userId', userId);
    if (action && action !== 'all') params.set('action', action);
    if (fromDate) params.set('fromDate', fromDate);
    if (toDate) params.set('toDate', toDate);
    if (search) params.set('search', search);

    const seq = ++logsReqSeq;
    try {
      const res = await Api.get(`/api/admin/activity-logs?${params.toString()}`);
      if (seq !== logsReqSeq) return; // Ignore stale out-of-order response
      const rows = res.data || [];
      logTotal = res.total || 0;
      const summary = res.summary || {};
      document.getElementById('kpiTotalVal').textContent = summary.totalActions ?? 0;
      document.getElementById('kpiAccVal').textContent = summary.accountantActions ?? 0;
      document.getElementById('kpiCoVal').textContent = summary.coActions ?? 0;
      const custKpi = document.getElementById('kpiCustVal');
      if (custKpi) custKpi.textContent = summary.customerActions ?? 0;

      if (Array.isArray(res.staff)) {
        staffList = res.staff;
        renderStaffFilter(document.getElementById('logUserFilter').value);
      }

      tbody.innerHTML = rows.length ? rows.map(r => {
        const meta = actionMeta(r.action);
        const loanCell = r.loan_code
          ? `<a href="customer-schedule.html?code=${encodeURIComponent(r.loan_code)}" target="_blank" style="color:#1d4ed8;font-weight:700;text-decoration:none;">${esc(r.loan_code)}</a>`
          : '-';
        return `<tr>
          <td class="num" style="white-space:nowrap;">${esc(fmtDateTime(r.created_at))}</td>
          <td style="white-space:nowrap;"><strong>${esc(r.user_name || '-')}</strong> ${roleBadge(r.role)}</td>
          <td><span class="sa-action-badge ${meta.cls}">${esc(meta.label)}</span></td>
          <td style="white-space:nowrap;">${loanCell}</td>
          <td>${esc(r.customer_name || '-')}</td>
          <td class="num" style="text-align:right;font-weight:600;">${esc(fmtUsd(r.amount))}</td>
          <td style="min-width:220px;">${esc(r.description || '-')}</td>
        </tr>`;
      }).join('') : `<tr><td colspan="7" style="text-align:center;padding:2rem;color:var(--text-muted);">${txt('មិនទាន់មានប្រវត្តិសកម្មភាពទេ', 'No activity logs found')}</td></tr>`;

      const start = logTotal ? logOffset + 1 : 0;
      const end = Math.min(logOffset + rows.length, logTotal);
      document.getElementById('logsPageInfo').textContent = `${start}–${end} / ${logTotal}`;
      document.getElementById('logsPrevBtn').disabled = logOffset <= 0;
      document.getElementById('logsNextBtn').disabled = logOffset + logLimit >= logTotal;
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:2rem;color:#dc2626;">${esc(err.message)}</td></tr>`;
    }
  }

  function renderCoRow(co, allAccountants) {
    const opts = `<option value="">${txt('— មិនទាន់ចាត់ចែង —', '— Unassigned —')}</option>` +
      allAccountants.map(a => `<option value="${esc(a.id)}" ${String(co.assigned_accountant_id) === String(a.id) ? 'selected' : ''}>${esc(a.full_name)}</option>`).join('');
    return `<tr>
      <td style="white-space:nowrap;"><strong>${esc(co.full_name)}</strong><div style="font-size:.78rem;color:var(--text-muted);">${esc(co.phone || co.email || '')}</div></td>
      <td class="num" style="text-align:right;font-weight:600;">${co.total_customers}</td>
      <td class="num" style="text-align:right;color:#1d4ed8;font-weight:600;">${co.active_loans}</td>
      <td class="num" style="text-align:right;color:${co.overdue_loans > 0 ? '#dc2626' : '#64748b'};font-weight:600;">${co.overdue_loans}</td>
      <td class="num" style="text-align:right;">${fmtUsd(co.total_disbursed_usd)}</td>
      <td style="min-width:190px;">
        <select class="form-control" style="padding:5px 8px;font-size:.82rem;" onchange="assignAccountant('${esc(co.id)}', this.value)">${opts}</select>
      </td>
      <td style="text-align:center;white-space:nowrap;">
        <button type="button" class="btn btn-secondary btn-sm" onclick="viewCoHistory('${esc(co.id)}')">${txt('មើលប្រវត្តិ', 'View History')}</button>
      </td>
    </tr>`;
  }

  async function loadTeamMapping() {
    const container = document.getElementById('teamMappingContainer');
    if (!container) return;
    const seq = ++teamReqSeq;
    try {
      const res = await Api.get('/api/admin/team-mapping');
      if (seq !== teamReqSeq) return;
      const accountants = res.accountants || [];
      const unassigned = res.unassigned_cos || [];
      const allAcc = res.all_accountants || [];

      const parts = [];
      if (unassigned.length) {
        parts.push(`<div class="sa-acc-card sa-unassigned-card">
          <div class="sa-acc-head">
            <div><strong>⚠️ ${txt('CO មិនទាន់ចាត់ចែង Accountant', 'Unassigned COs')}</strong></div>
            <div class="sa-acc-stats"><span class="sa-acc-stat">${unassigned.length} CO</span></div>
          </div>
          <div class="table-responsive">
            <table style="width:100%;border-collapse:collapse;">
              <thead><tr>
                <th>CO</th><th style="text-align:right;">${txt('អតិថិជន', 'Customers')}</th>
                <th style="text-align:right;">${txt('សកម្ម', 'Active')}</th>
                <th style="text-align:right;">${txt('យឺត', 'Overdue')}</th>
                <th style="text-align:right;">${txt('ទម្លាក់ USD', 'Disbursed')}</th>
                <th>${txt('ចាត់ចែង Accountant', 'Assign Accountant')}</th>
                <th style="text-align:center;">${txt('ប្រវត្តិ', 'History')}</th>
              </tr></thead>
              <tbody>${unassigned.map(co => renderCoRow(co, allAcc)).join('')}</tbody>
            </table>
          </div>
        </div>`);
      }

      for (const acc of accountants) {
        parts.push(`<div class="sa-acc-card">
          <div class="sa-acc-head">
            <div><strong>${esc(acc.full_name)}</strong> <span class="sa-role-badge sa-role-accountant">Accountant</span>
              <div style="font-size:.78rem;color:var(--text-muted);">${esc(acc.phone || acc.email || '')}</div>
            </div>
            <div class="sa-acc-stats">
              <span class="sa-acc-stat">${txt('CO', 'COs')}: ${acc.total_assigned_cos}</span>
              <span class="sa-acc-stat">${txt('អនុម័ត', 'Approved')}: ${acc.total_loans_approved}</span>
              <span class="sa-acc-stat" style="color:#059669;">${fmtUsd(acc.total_usd_approved)}</span>
            </div>
          </div>
          ${acc.cos.length ? `<div class="table-responsive">
            <table style="width:100%;border-collapse:collapse;">
              <thead><tr>
                <th>CO</th><th style="text-align:right;">${txt('អតិថិជន', 'Customers')}</th>
                <th style="text-align:right;">${txt('សកម្ម', 'Active')}</th>
                <th style="text-align:right;">${txt('យឺត', 'Overdue')}</th>
                <th style="text-align:right;">${txt('ទម្លាក់ USD', 'Disbursed')}</th>
                <th>${txt('ប្តូរ Accountant', 'Change Accountant')}</th>
                <th style="text-align:center;">${txt('ប្រវត្តិ', 'History')}</th>
              </tr></thead>
              <tbody>${acc.cos.map(co => renderCoRow(co, allAcc)).join('')}</tbody>
            </table>
          </div>` : `<div style="padding:14px 18px;color:var(--text-muted);font-size:.86rem;">${txt('មិនទាន់មាន CO ចាត់ចែងឱ្យ Accountant នេះទេ', 'No COs assigned to this Accountant yet.')}</div>`}
        </div>`);
      }

      container.innerHTML = parts.join('') || `<div class="card" style="padding:2rem;text-align:center;color:var(--text-muted);">${txt('មិនមានទិន្នន័យក្រុមទេ', 'No team data found.')}</div>`;
    } catch (err) {
      container.innerHTML = `<div class="card" style="padding:2rem;text-align:center;color:#dc2626;">${esc(err.message)}</div>`;
    }
  }

  async function loadPerformance() {
    const tbody = document.getElementById('perfTableBody');
    if (!tbody) return;
    const fromDate = perfRange === 'custom' ? document.getElementById('perfFromDate').value : dateBounds(perfRange).fromDate;
    const toDate = perfRange === 'custom' ? document.getElementById('perfToDate').value : dateBounds(perfRange).toDate;
    const params = new URLSearchParams();
    if (fromDate) params.set('fromDate', fromDate);
    if (toDate) params.set('toDate', toDate);

    const seq = ++perfReqSeq;
    try {
      const res = await Api.get(`/api/admin/co-performance?${params.toString()}`);
      if (seq !== perfReqSeq) return;
      const rows = res.data || [];
      tbody.innerHTML = rows.length ? rows.map(r => `<tr>
        <td class="num">${r.rank === 1 ? `<span class="sa-rank-1">👑 #1</span>` : `#${r.rank}`}</td>
        <td style="white-space:nowrap;"><button type="button" class="sa-co-name-button" data-co-customer-id="${esc(r.co_id)}" title="Click to view customers" aria-label="Click to view customers for ${esc(r.co_name)}">${esc(r.co_name)}</button><div style="font-size:.78rem;color:var(--text-muted);">${esc(r.phone || '-')}</div></td>
        <td>${esc(r.assigned_accountant_name || txt('— មិនទាន់ចាត់ចែង —', '— Unassigned —'))}</td>
        <td class="num" style="text-align:right;font-weight:700;">${r.total_customers}</td>
        <td class="num" style="text-align:right;color:#059669;font-weight:700;">+${r.new_customers_in_range}</td>
        <td class="num" style="text-align:right;font-weight:600;">${fmtUsd(r.total_disbursed_usd)}</td>
        <td class="num" style="text-align:right;font-weight:600;color:${r.collection_rate >= 90 ? '#059669' : '#b45309'};">${r.collection_rate}%</td>
        <td class="num" style="text-align:right;font-weight:600;color:${r.overdue_count > 0 ? '#dc2626' : '#64748b'};">${r.overdue_count}</td>
        <td style="text-align:center;"><button type="button" class="btn btn-secondary btn-sm" onclick="viewCoHistory('${esc(r.co_id)}')">${txt('ប្រវត្តិ', 'History')}</button></td>
      </tr>`).join('') : `<tr><td colspan="9" style="text-align:center;padding:2rem;color:var(--text-muted);">${txt('មិនមានទិន្នន័យ CO ទេ', 'No CO performance data')}</td></tr>`;
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:2rem;color:#dc2626;">${esc(err.message)}</td></tr>`;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    if (!requireAuth()) return;
    if (!['admin', 'owner'].includes((Api.user || {}).role)) {
      location.href = 'dashboard.html';
      return;
    }
    mountGlobals();
    renderLayout('staff_activity');

    const content = document.getElementById('pageContent');
    const tpl = document.getElementById('staffActivityTemplate');
    if (content && tpl) content.appendChild(tpl.content.cloneNode(true));

    applyLabels();

    const optRolePh = document.getElementById('optRolePlaceholder');
    if (optRolePh) optRolePh.textContent = txt('ជ្រើសរើសតួនាទី...', 'Select Role...');
    document.getElementById('logRoleFilter').value = '';
    document.getElementById('logUserFilter').value = '';
    document.getElementById('logActionFilter').value = 'all';
    renderStaffFilter('');
    renderActionFilter('all');

    document.querySelectorAll('.sa-tab-btn').forEach(btn => {
      btn.onclick = () => switchTab(btn.dataset.saTab);
    });

    document.querySelectorAll('#logDatePills .sa-pill').forEach(pill => {
      pill.onclick = () => {
        logRange = pill.dataset.range;
        document.querySelectorAll('#logDatePills .sa-pill').forEach(p => p.classList.toggle('active', p === pill));
        const showCustom = logRange === 'custom';
        document.getElementById('logFromDate').style.display = showCustom ? '' : 'none';
        document.getElementById('logToDate').style.display = showCustom ? '' : 'none';
        logOffset = 0;
        loadLogs();
      };
    });

    document.getElementById('logRoleFilter').onchange = () => {
      renderStaffFilter('');
      renderActionFilter('all');
      logOffset = 0;
      loadLogs();
    };
    ['logUserFilter', 'logActionFilter', 'logFromDate', 'logToDate'].forEach(id => {
      document.getElementById(id).onchange = () => { logOffset = 0; loadLogs(); };
    });
    document.getElementById('logSearch').oninput = () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => { logOffset = 0; loadLogs(); }, 280);
    };
    document.getElementById('logsPrevBtn').onclick = () => {
      logOffset = Math.max(0, logOffset - logLimit);
      loadLogs();
    };
    document.getElementById('logsNextBtn').onclick = () => {
      if (logOffset + logLimit < logTotal) { logOffset += logLimit; loadLogs(); }
    };

    document.querySelectorAll('#perfDatePills .sa-pill').forEach(pill => {
      pill.onclick = () => {
        perfRange = pill.dataset.range;
        document.querySelectorAll('#perfDatePills .sa-pill').forEach(p => p.classList.toggle('active', p === pill));
        document.getElementById('perfCustomDates').style.display = perfRange === 'custom' ? 'flex' : 'none';
        loadPerformance();
      };
    });
    document.getElementById('perfFromDate').onchange = loadPerformance;
    document.getElementById('perfToDate').onchange = loadPerformance;
    document.getElementById('perfTableBody').addEventListener('click', event => {
      const button = event.target.closest('.sa-co-name-button');
      if (button) openCOCustomers(button.dataset.coCustomerId);
    });

    document.getElementById('coCustomersClose').onclick = closeCOCustomers;
    document.getElementById('coCustomersModal').addEventListener('click', event => {
      if (event.target.id === 'coCustomersModal') closeCOCustomers();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && document.getElementById('coCustomersModal').classList.contains('open')) {
        closeCOCustomers();
      }
    });
    document.querySelectorAll('#coCustomerStatusPills .sa-pill').forEach(pill => {
      pill.onclick = () => {
        coCustomersStatus = pill.dataset.status;
        document.querySelectorAll('#coCustomerStatusPills .sa-pill').forEach(item => item.classList.toggle('active', item === pill));
        loadCOCustomers();
      };
    });
    document.getElementById('coCustomerSearch').oninput = () => {
      clearTimeout(coCustomersSearchTimer);
      coCustomersSearchTimer = setTimeout(loadCOCustomers, 250);
    };

    loadLogs();

    if (window.I18n && typeof I18n.onChange === 'function') {
      I18n.onChange(() => { applyLabels(); switchTab(activeTab); });
    }
  });
})();
