/* Reports page */
let reportType = 'loans';
let reportFrom = '', reportTo = '', reportCurrency = '';

function buildReportsLayout() {
  document.getElementById('pageTitle').textContent = t('reports');
  const c = document.getElementById('pageContent');
  const isCreditOfficer = ['co', 'staff'].includes((Api.user || {}).role);
  c.innerHTML = `
    ${isCreditOfficer ? `<div class="badge" role="status" style="display:inline-block;margin-bottom:1rem;background:#dbeafe;color:#1d4ed8;padding:.45rem .75rem;border-radius:999px;font-weight:700;">${t('co_portfolio_only')}</div>` : ''}
    <div class="toolbar">
      <div class="filter-pills" id="reportTabs">
        <button class="filter-pill active" data-type="loans">${t('loans_report')}</button>
        <button class="filter-pill" data-type="payments">${t('payments_report')}</button>
        <button class="filter-pill" data-type="outstanding">${t('outstanding_report')}</button>
        ${isCreditOfficer ? '' : `<button class="filter-pill" data-type="interest">${t('interest_income_report')}</button>`}
        <button class="filter-pill" data-type="overdue">${t('overdue_report')}</button>
        <button class="filter-pill" data-type="borrowers">${t('borrowers_report')}</button>
      </div>
      <span style="flex:1"></span>
      <input type="date" id="rFrom" class="form-control" style="width:auto" value="${esc(reportFrom)}" title="${t('from_date')}">
      <input type="date" id="rTo" class="form-control" style="width:auto" value="${esc(reportTo)}" title="${t('to_date')}">
      <select class="form-control" id="rCurrency" style="width:auto"><option value="">${t('currency')}</option></select>
      <button class="btn btn-secondary" onclick="exportReport()">${icon('download')} ${t('export_csv')}</button>
      <button class="btn btn-secondary" onclick="printReport()">${icon('printer')} ${t('print')}</button>
    </div>
    <div class="table-wrap"><table>
      <thead id="rTableHead"><tr></tr></thead>
      <tbody id="rTableBody"></tbody>
    </table></div>
    <div class="pagination" id="rPagination"></div>`;

  document.querySelectorAll('#reportTabs .filter-pill').forEach(b => b.onclick = () => switchReport(b.dataset.type));
  document.getElementById('rFrom').onchange = () => { reportFrom = document.getElementById('rFrom').value; loadReport(); };
  document.getElementById('rTo').onchange = () => { reportTo = document.getElementById('rTo').value; loadReport(); };
  document.getElementById('rCurrency').onchange = () => { reportCurrency = document.getElementById('rCurrency').value; loadReport(); };
  loadCurrencyOptions();
}

async function loadCurrencyOptions() {
  try {
    const res = await Api.get('/api/settings/currencies');
    const sel = document.getElementById('rCurrency');
    sel.innerHTML = `<option value="">${t('currency')}</option>` + res.data.map(c => `<option value="${c.id}">${c.code} (${c.symbol})</option>`).join('');
  } catch {}
}

function switchReport(type) {
  if (type === 'interest' && ['co', 'staff'].includes((Api.user || {}).role)) return;
  reportType = type;
  document.querySelectorAll('#reportTabs .filter-pill').forEach(b => b.classList.toggle('active', b.dataset.type === type));
  loadReport();
}

async function loadReport() {
  const head = document.getElementById('rTableHead');
  const body = document.getElementById('rTableBody');
  body.innerHTML = `<tr><td colspan="10"><div class="empty-state">${icon('clock')}</div></td></tr>`;

  const params = new URLSearchParams({ start_date: reportFrom, end_date: reportTo, currency_id: reportCurrency, limit: 10000 });
  let endpoint = `/api/reports/${reportType}?${params}`;
  try {
    const res = await Api.get(endpoint);
    const rows = res.data;

    if (reportType === 'loans') {
      head.innerHTML = `<tr><th>${t('loan_id')}</th><th>${t('borrower')}</th><th class="text-right">${t('principal')}</th><th>${t('currency')}</th><th>${t('interest_type')}</th><th>${t('interest_rate')}</th><th>${t('start_date')}</th><th>${t('due_date')}</th><th>${t('status')}</th><th class="text-right">${t('total_paid')}</th><th class="text-right">${t('remaining')}</th></tr>`;
      body.innerHTML = rows.map(r => `
        <tr>
          <td><span class="cell-name">${esc(r.loan_id)}</span></td>
          <td>${esc(r.borrower_name)}</td>
          <td class="text-right">${fmtMoney(r.principal_amount, r.currency_symbol, r.currency_code)}</td>
          <td>${r.currency_code}</td>
          <td>${t(r.interest_type)}</td>
          <td>${r.interest_rate}%</td>
          <td>${fmtDate(r.loan_start_date)}</td>
          <td>${fmtDate(r.due_date)}</td>
          <td>${statusBadge(r.status)}</td>
          <td class="text-right">${fmtMoney(r.total_paid, r.currency_symbol, r.currency_code)}</td>
          <td class="text-right" style="color:${parseFloat(r.remaining_balance) > 0 ? 'var(--orange)' : 'var(--green)'};font-weight:700">${fmtMoney(r.remaining_balance, r.currency_symbol, r.currency_code)}</td>
        </tr>`).join('');
    } else if (reportType === 'payments') {
      head.innerHTML = `<tr><th>${t('payment_id')}</th><th>${t('loan_id')}</th><th>${t('borrower')}</th><th>${t('payment_date')}</th><th class="text-right">${t('amount')}</th><th>${t('currency')}</th><th>${t('payment_method')}</th><th>${t('reference')}</th></tr>`;
      body.innerHTML = rows.map(r => `
        <tr>
          <td><span class="cell-name">${esc(r.payment_id)}</span></td>
          <td>${esc(r.loan_id)}</td>
          <td>${esc(r.borrower_name)}</td>
          <td>${fmtDate(r.payment_date)}</td>
          <td class="text-right" style="font-weight:700;color:var(--green)">${fmtMoney(r.amount, r.currency_symbol, r.currency_code)}</td>
          <td>${r.currency_code}</td>
          <td>${t(r.payment_method)}</td>
          <td>${esc(r.reference_number || '-')}</td>
        </tr>`).join('');
    } else if (reportType === 'outstanding') {
      head.innerHTML = `<tr><th>${t('loan_id')}</th><th>${t('borrower')}</th><th>${t('currency')}</th><th class="text-right">${t('principal')}</th><th class="text-right">${t('interest_amount')}</th><th class="text-right">${t('total_repayment')}</th><th class="text-right">${t('total_paid')}</th><th class="text-right">${t('outstanding_balance')}</th></tr>`;
      body.innerHTML = rows.map(r => `
        <tr>
          <td><span class="cell-name">${esc(r.loan_id)}</span></td>
          <td>${esc(r.borrower_name)}</td>
          <td>${r.currency_code}</td>
          <td class="text-right">${fmtMoney(r.principal_amount, r.currency_symbol, r.currency_code)}</td>
          <td class="text-right">${fmtMoney(r.interest_amount, r.currency_symbol, r.currency_code)}</td>
          <td class="text-right">${fmtMoney(r.total_repayment, r.currency_symbol, r.currency_code)}</td>
          <td class="text-right">${fmtMoney(r.total_paid, r.currency_symbol, r.currency_code)}</td>
          <td class="text-right" style="font-weight:700;color:var(--orange)">${fmtMoney(r.outstanding_balance, r.currency_symbol, r.currency_code)}</td>
        </tr>`).join('');
    } else if (reportType === 'interest') {
      head.innerHTML = `<tr><th>${t('loan_id')}</th><th>${t('borrower')}</th><th>${t('currency')}</th><th class="text-right">${t('principal')}</th><th>${t('interest_type')}</th><th>${t('interest_rate')}</th><th class="text-right">${t('total_interest')}</th><th class="text-right">${t('interest_income')}</th></tr>`;
      body.innerHTML = rows.map(r => `
        <tr>
          <td><span class="cell-name">${esc(r.loan_id)}</span></td>
          <td>${esc(r.borrower_name)}</td>
          <td>${r.currency_code}</td>
          <td class="text-right">${fmtMoney(r.principal_amount, r.currency_symbol, r.currency_code)}</td>
          <td>${t(r.interest_type)}</td>
          <td>${r.interest_rate}%</td>
          <td class="text-right">${fmtMoney(r.total_interest, r.currency_symbol, r.currency_code)}</td>
          <td class="text-right" style="font-weight:700;color:var(--green)">${fmtMoney(r.interest_income, r.currency_symbol, r.currency_code)}</td>
        </tr>`).join('');
    } else if (reportType === 'overdue') {
      head.innerHTML = `<tr><th>${t('loan_id')}</th><th>${t('borrower')}</th><th>${t('phone')}</th><th>${t('currency')}</th><th>${t('days_overdue')}</th><th class="text-right">${t('overdue_amount')}</th><th>${t('first_overdue_date')}</th></tr>`;
      body.innerHTML = rows.map(r => `
        <tr>
          <td><span class="cell-name">${esc(r.loan_id)}</span></td>
          <td>${esc(r.borrower_name)}</td>
          <td>${esc(r.phone_number)}</td>
          <td>${r.currency_code}</td>
          <td style="color:var(--red);font-weight:600">${r.days_overdue || Math.floor((new Date() - new Date(r.first_overdue_date)) / 86400000)} ${t('days_overdue')}</td>
          <td class="text-right" style="color:var(--red);font-weight:700">${fmtMoney(r.overdue_amount, r.currency_symbol, r.currency_code)}</td>
          <td>${fmtDate(r.first_overdue_date)}</td>
        </tr>`).join('');
    } else if (reportType === 'borrowers') {
      head.innerHTML = `<tr><th>${t('full_name')}</th><th>${t('phone')}</th><th>${t('total_loans')}</th><th>${t('active_loans')}</th><th>${t('paid_loans')}</th><th>${t('overdue_loans')}</th><th class="text-right">${t('total_paid')}</th></tr>`;
      body.innerHTML = rows.map(r => `
        <tr>
          <td><span class="cell-name">${esc(r.full_name)}</span></td>
          <td>${esc(r.phone_number)}</td>
          <td>${r.total_loans}</td>
          <td>${r.active_loans}</td>
          <td>${r.paid_loans}</td>
          <td>${r.overdue_loans}</td>
          <td class="text-right">${fmtMoney(r.total_paid, '', r.currency_code)}</td>
        </tr>`).join('');
    }

    if (!rows.length) body.innerHTML = `<tr><td colspan="10"><div class="empty-state">${icon('chart')}<h4>${t('no_data')}</h4></div></td></tr>`;
    document.getElementById('rPagination').innerHTML = '';
  } catch (e) {
    body.innerHTML = `<tr><td colspan="10"><div class="empty-state">${icon('alert')}<h4>${esc(e.message)}</h4></div></td></tr>`;
  }
}

async function exportReport() {
  try {
    const params = new URLSearchParams({ start_date: reportFrom, end_date: reportTo, currency_id: reportCurrency, limit: 10000 });
    const res = await Api.get(`/api/reports/${reportType}?${params}`);
    const rows = res.data;
    let csv;
    if (reportType === 'loans') {
      csv = [['Loan ID', 'Borrower', 'Principal', 'Currency', 'Interest Type', 'Rate %', 'Start Date', 'Due Date', 'Status', 'Total Paid', 'Remaining'].concat(rows.map(r => [
        r.loan_id, r.borrower_name, fmtMoney(r.principal_amount, r.currency_symbol, r.currency_code), r.currency_code, t(r.interest_type), r.interest_rate, fmtDate(r.loan_start_date), fmtDate(r.due_date), t(r.status), fmtMoney(r.total_paid, r.currency_symbol, r.currency_code), fmtMoney(r.remaining_balance, r.currency_symbol, r.currency_code)
      ]))];
    } else if (reportType === 'payments') {
      csv = [['Payment ID', 'Loan ID', 'Borrower', 'Date', 'Amount', 'Currency', 'Method', 'Reference'].concat(rows.map(r => [
        r.payment_id, r.loan_id, r.borrower_name, fmtDate(r.payment_date), fmtMoney(r.amount, r.currency_symbol, r.currency_code), r.currency_code, t(r.payment_method), r.reference_number || ''
      ]))];
    } else if (reportType === 'outstanding') {
      csv = [['Loan ID', 'Borrower', 'Currency', 'Principal', 'Interest', 'Total Repayment', 'Total Paid', 'Outstanding'].concat(rows.map(r => [
        r.loan_id, r.borrower_name, r.currency_code, fmtMoney(r.principal_amount, r.currency_symbol, r.currency_code), fmtMoney(r.interest_amount, r.currency_symbol, r.currency_code), fmtMoney(r.total_repayment, r.currency_symbol, r.currency_code), fmtMoney(r.total_paid, r.currency_symbol, r.currency_code), fmtMoney(r.outstanding_balance, r.currency_symbol, r.currency_code)
      ]))];
    } else if (reportType === 'interest') {
      csv = [['Loan ID', 'Borrower', 'Currency', 'Principal', 'Interest Type', 'Rate %', 'Total Interest', 'Interest Income'].concat(rows.map(r => [
        r.loan_id, r.borrower_name, r.currency_code, fmtMoney(r.principal_amount, r.currency_symbol, r.currency_code), t(r.interest_type), r.interest_rate, fmtMoney(r.total_interest, r.currency_symbol, r.currency_code), fmtMoney(r.interest_income, r.currency_symbol, r.currency_code)
      ]))];
    } else if (reportType === 'overdue') {
      csv = [['Loan ID', 'Borrower', 'Phone', 'Currency', 'Days Overdue', 'Overdue Amount', 'First Overdue'].concat(rows.map(r => [
        r.loan_id, r.borrower_name, r.phone_number, r.currency_code, r.days_overdue || Math.floor((new Date() - new Date(r.first_overdue_date)) / 86400000), fmtMoney(r.overdue_amount, r.currency_symbol, r.currency_code), fmtDate(r.first_overdue_date)
      ]))];
    } else {
      csv = [['Name', 'Phone', 'Total Loans', 'Active', 'Paid', 'Overdue', 'Total Paid'].concat(rows.map(r => [
        r.full_name, r.phone_number, r.total_loans, r.active_loans, r.paid_loans, r.overdue_loans, fmtMoney(r.total_paid, '', r.currency_code)
      ]))];
    }
    downloadCSV(`${reportType}-report-${new Date().toISOString().split('T')[0]}.csv`, csv);
    toast(t('success_create'));
  } catch (e) { toast(e.message, 'error'); }
}

function printReport() {
  const table = document.querySelector('.table-wrap table').cloneNode(true);
  const w = window.open('', '_blank', 'width=900,height=700');
  w.document.write(`<!DOCTYPE html><html><head><title>${t('reports')}</title><style>body{font-family:sans-serif;padding:20px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccc;padding:6px;font-size:12px}th{background:#f1f5f9}</style></head><body><h2>${t(reportType + '_report') || t('reports')}</h2>${table.outerHTML}<p>${new Date().toLocaleString()}</p></body></html>`);
  w.document.close();
  w.onload = () => w.print();
}

function onLanguageChanged() {
  document.getElementById('pageTitle').textContent = t('reports');
  loadReport();
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  if (!requireAuth()) return;
  mountGlobals();
  renderLayout('reports');
  buildReportsLayout();
  loadReport();
});