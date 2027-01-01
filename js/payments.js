/* Payments page */
let payPage = 1, payLimit = 20;
let paySearch = '', payLoan = new URLSearchParams(location.search).get('loan_id') || '', payMethod = '', payFrom = '', payTo = '';
let payTargetPaymentId = new URLSearchParams(location.search).get('payment_id') || '';
let paymentById = new Map();

function buildPaymentsLayout() {
  document.getElementById('pageTitle').textContent = t('payments');
  const c = document.getElementById('pageContent');
  c.innerHTML = `
    <div class="toolbar">
      <div class="search-box"><input type="text" id="pSearch" class="form-control" placeholder="${t('search')}" value="${esc(paySearch)}">${icon('search')}</div>
      <input type="date" id="pFrom" class="form-control" style="width:auto" value="${esc(payFrom)}" title="${t('from_date')}">
      <input type="date" id="pTo" class="form-control" style="width:auto" value="${esc(payTo)}" title="${t('to_date')}">
      <select class="form-control" id="pMethod" style="width:auto"><option value="">${t('payment_method')}</option><option value="cash">${t('cash')}</option><option value="bank_transfer">${t('bank_transfer')}</option><option value="aba">${t('aba')}</option><option value="acleda">${t('acleda')}</option><option value="other">${t('other')}</option></select>
      <button class="btn btn-secondary" onclick="exportPayments()">${icon('download')} ${t('export_csv')}</button>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>${t('payment_id')}</th><th>${t('loan_id')}</th><th>${t('borrower')}</th><th>${t('payment_date')}</th><th class="text-right">${t('amount')}</th><th>${t('payment_method')}</th><th>${t('reference')}</th><th>${t('status')}</th><th>${t('actions')}</th></tr></thead>
      <tbody id="pTableBody"></tbody>
    </table></div>
    <div class="pagination" id="pPagination"></div>`;

  document.getElementById('pSearch').oninput = debounce(() => { paySearch = document.getElementById('pSearch').value; payPage = 1; loadPayments(); }, 300);
  document.getElementById('pMethod').value = payMethod;
  document.getElementById('pFrom').onchange = () => { payFrom = document.getElementById('pFrom').value; payPage = 1; loadPayments(); };
  document.getElementById('pTo').onchange = () => { payTo = document.getElementById('pTo').value; payPage = 1; loadPayments(); };
  document.getElementById('pMethod').onchange = () => { payMethod = document.getElementById('pMethod').value; payPage = 1; loadPayments(); };
}

async function loadPayments() {
  const body = document.getElementById('pTableBody');
  body.innerHTML = `<tr><td colspan="9"><div class="empty-state">${icon('clock')}</div></td></tr>`;
  try {
    const params = new URLSearchParams({ page: payPage, limit: payLimit, search: paySearch, loan_id: payLoan, start_date: payFrom, end_date: payTo, payment_method: payMethod });
    const res = await Api.get(`/api/payments?${params}`);
    const rows = Array.isArray(res.data) ? res.data : [];
    paymentById = new Map(rows.map(row => [String(row.id), row]));
    if (!rows.length) { body.innerHTML = `<tr><td colspan="9"><div class="empty-state">${icon('card')}<h4>${t('no_data')}</h4></div></td></tr>`; }
    else body.innerHTML = rows.map(r => `
      <tr${String(r.id) === String(payTargetPaymentId) ? ' class="notification-target-highlight"' : ''} data-payment-id="${esc(r.id)}">
        <td><span class="cell-name">${esc(r.receipt_number || r.payment_id)}</span></td>
        <td>${esc(r.loan_number)}</td>
        <td>${esc(r.customer_name || r.borrower_name)}</td>
        <td>${fmtDate(r.payment_date)}</td>
        <td class="text-right" style="font-weight:700;color:var(--green)">${fmtMoney(r.amount, r.currency_symbol, r.currency_code)}</td>
        <td>${t(r.payment_method)}</td>
        <td>${esc(r.reference_number || '-')}</td>
        <td>${paymentStatusBadge(r.status)}</td>
        <td><div class="row-actions">${paymentActions(r)}</div></td>
      </tr>`).join('');
    if (payTargetPaymentId) {
      const targetRow = body.querySelector(`[data-payment-id="${payTargetPaymentId}"]`);
      if (targetRow) {
        targetRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        viewPaymentProof(payTargetPaymentId);
        payTargetPaymentId = '';
      }
    }
    renderPagination('pPagination', res.pagination, loadPayments);
  } catch (e) {
    body.innerHTML = `<tr><td colspan="9"><div class="empty-state">${icon('alert')}<h4>${esc(e.message)}</h4></div></td></tr>`;
  }
}

function paymentStatusBadge(status) {
  const normalized = String(status || 'approved').toLowerCase();
  if (normalized === 'pending' || normalized === 'pending_owner_verification' || normalized === 'pending_verification') {
    const label = normalized === 'pending'
      ? t('payment_pending')
      : normalized === 'pending_verification'
        ? t('payment_pending_verification')
        : t('payment_pending_owner');
    return `<span class="badge-status st-due_soon">${label}</span>`;
  }
  if (normalized === 'owner_verified') {
    return `<span class="badge-status st-pending">${t('payment_owner_verified')}</span>`;
  }
  if (normalized === 'rejected') {
    return `<span class="badge-status st-overdue">${t('payment_rejected')}</span>`;
  }
  if (normalized === 'approved' || normalized === 'confirmed' || normalized === 'verified') {
    return `<span class="badge-status st-paid">${t('payment_approved')}</span>`;
  }
  return `<span class="badge-status st-pending">${esc(status || '-')}</span>`;
}

function paymentActions(payment) {
  const id = esc(payment.id);
  const status = String(payment.status || '').toLowerCase();
  const role = String(Api.user?.role || '').toLowerCase();
  const isOwner = ['owner', 'admin'].includes(role);
  const isCO = ['co', 'staff', 'credit_officer'].includes(role);
  if (status === 'pending_owner_verification' || status === 'pending') {
    return `
      <button class="action-btn" type="button" onclick="viewPaymentProof('${id}')" title="${t('view_proof')}" aria-label="${t('view_proof')}">🖼️</button>
      ${isOwner ? `<button class="action-btn success" type="button" onclick="verifyPayment('${id}')" title="${t('verify_payment')}" aria-label="${t('verify_payment')}">${icon('check')}</button>
      <button class="action-btn danger" type="button" onclick="rejectPayment('${id}')" title="${t('reject_payment')}" aria-label="${t('reject_payment')}">${icon('x')}</button>` : ''}`;
  }
  if (status === 'owner_verified') {
    return `
      <button class="action-btn" type="button" onclick="viewPaymentProof('${id}')" title="${t('view_proof')}" aria-label="${t('view_proof')}">🖼️</button>
      ${isCO ? `<button class="action-btn success" type="button" onclick="approvePayment('${id}')" title="${t('approve_payment')}" aria-label="${t('approve_payment')}">${icon('check')}</button>
      <button class="action-btn danger" type="button" onclick="rejectPayment('${id}')" title="${t('reject_payment')}" aria-label="${t('reject_payment')}">${icon('x')}</button>` : ''}`;
  }
  if (status === 'approved' || status === 'confirmed' || status === 'verified') {
    return `
      <button class="action-btn" type="button" onclick="location.href='loan-details.html?id=${esc(payment.loan_id)}'" title="${t('view')}" aria-label="${t('view')}">${icon('eye')}</button>
      ${payment.is_reversed ? '' : `<button class="action-btn danger" type="button" onclick="reversePayment('${id}')" title="${t('reverse_payment')}" aria-label="${t('reverse_payment')}">${icon('undo')}</button>`}`;
  }
  return '';
}

function viewPaymentProof(id) {
  const payment = paymentById.get(String(id));
  const proof = payment && (payment.proof_image || payment.receipt_url || payment.receipt_image);
  if (!proof) {
    toast(t('proof_unavailable'), 'warning');
    return;
  }

  let source;
  if (/^data:image\/(?:png|jpe?g|gif|webp);base64,/i.test(proof)) {
    source = proof;
  } else {
    try {
      const url = new URL(proof, window.location.origin);
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Unsupported proof URL');
      source = url.href;
    } catch (error) {
      toast(t('proof_unavailable'), 'warning');
      return;
    }
  }

  document.getElementById('paymentProofModal')?.remove();
  const backdrop = document.createElement('div');
  backdrop.id = 'paymentProofModal';
  backdrop.className = 'modal-backdrop open';
  backdrop.setAttribute('role', 'presentation');
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  const header = document.createElement('div');
  header.className = 'modal-header';
  const title = document.createElement('h3');
  title.textContent = `${t('view_proof')} — ${payment.receipt_number || payment.payment_id}`;
  const close = document.createElement('button');
  close.className = 'icon-btn';
  close.type = 'button';
  close.setAttribute('aria-label', t('close'));
  close.innerHTML = icon('x');
  header.append(title, close);
  const content = document.createElement('div');
  content.className = 'modal-body';
  const image = document.createElement('img');
  image.src = source;
  image.alt = t('view_proof');
  image.referrerPolicy = 'no-referrer';
  image.style.cssText = 'display:block;max-width:100%;max-height:70vh;margin:auto;object-fit:contain;';
  content.appendChild(image);
  modal.append(header, content);
  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);
  close.onclick = () => backdrop.remove();
  backdrop.onclick = event => {
    if (event.target === backdrop) backdrop.remove();
  };
}

async function approvePayment(id) {
  if (!await confirmDialog(`${t('approve_payment')}?`)) return;
  try {
    await Api.request(`/api/payments/${encodeURIComponent(id)}/approve`, { method: 'PATCH' });
    toast(t('success_update'));
    await loadPayments();
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function verifyPayment(id) {
  if (!await confirmDialog(`${t('verify_payment')}?`)) return;
  try {
    await Api.request(`/api/payments/${encodeURIComponent(id)}/verify`, { method: 'PATCH' });
    toast(t('success_update'));
    await loadPayments();
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function rejectPayment(id) {
  const reason = window.prompt(t('reject_payment_prompt'));
  if (reason === null || !await confirmDialog(`${t('reject_payment')}?`)) return;
  try {
    await Api.request(`/api/payments/${encodeURIComponent(id)}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ reason })
    });
    toast(t('success_update'));
    await loadPayments();
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function reversePayment(id) {
  if (!await confirmDialog(`${t('reverse_payment')}?`)) return;
  try { await Api.post(`/api/payments/${id}/reverse`); toast(t('success_update')); loadPayments(); }
  catch (e) { toast(e.message, 'error'); }
}

async function exportPayments() {
  try {
    const params = new URLSearchParams({ search: paySearch, loan_id: payLoan, start_date: payFrom, end_date: payTo, payment_method: payMethod, limit: 10000 });
    const res = await Api.get(`/api/payments?${params}`);
    const rows = [['Payment ID', 'Loan ID', 'Borrower', 'Date', 'Amount', 'Currency', 'Method', 'Reference'].concat(res.data.map(r => [
      r.payment_id, r.loan_number, r.borrower_name, fmtDate(r.payment_date),
      fmtMoney(r.amount, r.currency_symbol, r.currency_code), r.currency_code, t(r.payment_method), r.reference_number || ''
    ]))];
    downloadCSV(`payments-${new Date().toISOString().split('T')[0]}.csv`, rows);
    toast(t('success_create'));
  } catch (e) { toast(e.message, 'error'); }
}

function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

function onLanguageChanged() {
  buildPaymentsLayout();
  loadPayments();
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  if (!requireAuth()) return;
  mountGlobals();
  renderLayout('payments');
  buildPaymentsLayout();
  loadPayments();
});