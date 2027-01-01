/* Loan Details page */
let loanId = null;
let currentLoanDetails = null;

function loanDetailsGoogleMapsButton(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value.trim());
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    const label = I18n.lang === 'km' ? '📍 បើកមើលលើ Google Maps' : '📍 Open in Google Maps';
    return `<a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;margin-left:.4rem;padding:.3rem .6rem;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-size:.78rem;font-weight:700;text-decoration:none;">${esc(label)}</a>`;
  } catch {
    return '';
  }
}

function buildLoanDetailsLayout() {
  const c = document.getElementById('pageContent');
  const canRecordPayment = ['owner', 'admin', 'co', 'staff', 'credit_officer'].includes(String(Api.user?.role || '').toLowerCase());
  c.innerHTML = `
    <div class="toolbar">
      <button class="btn btn-secondary" onclick="history.back()">${icon('chevL')} <span data-i18n="loans">${t('loans')}</span></button>
      <button class="btn" id="recordPayBtn" style="margin-left:auto;${canRecordPayment ? '' : 'display:none'}">${icon('card')} <span data-i18n="record_payment">${t('record_payment')}</span></button>
      <button class="btn btn-secondary" onclick="printReceipt()">${icon('printer')} <span data-i18n="print_receipt">${t('print_receipt')}</span></button>
    </div>
    <div id="loanInfo" class="mb skeleton" style="height:160px"></div>
    <div class="grid-2 mb">
      <div>
        <div class="card mb"><div class="card-header"><h3>${icon('chart')} <span data-i18n="payment_schedule">${t('payment_schedule')}</span></h3></div>
          <div class="table-wrap"><table><thead><tr><th data-i18n="installment_no">${t('installment_no')}</th><th data-i18n="payment_date">${t('payment_date')}</th><th class="text-right" data-i18n="principal_amt">${t('principal_amt')}</th><th class="text-right" data-i18n="interest_amt">${t('interest_amt')}</th><th class="text-right" data-i18n="total_amt">${t('total_amt')}</th><th class="text-right" data-i18n="paid_amt">${t('paid_amt')}</th><th class="text-right" data-i18n="remaining_amt">${t('remaining_amt')}</th><th data-i18n="status">${t('status')}</th></tr></thead>
          <tbody id="scheduleBody"></tbody></table></div></div>
        <div class="card"><div class="card-header"><h3>${icon('card')} <span data-i18n="payment_history">${t('payment_history')}</span></h3></div>
          <div id="paymentHistory"></div></div>
      </div>
      <div>
        <div class="card mb"><div class="card-header"><h3>${icon('lock')} <span data-i18n="loan_details">${t('loan_details')}</span></h3></div>
          <div class="kv-grid" id="detailGrid"></div></div>
        <div class="card"><div class="card-header"><h3>${icon('percent')} <span data-i18n="progress">${t('progress')}</span></h3></div>
          <div class="kv-grid" id="progressGrid"></div></div>
      </div>
    </div>

    <!-- Payment Modal -->
    <div class="modal-backdrop" id="payModal">
      <div class="modal">
        <div class="modal-header"><h3>${icon('card')} <span data-i18n="record_payment">${t('record_payment')}</span></h3><button class="icon-btn" onclick="closeModal('payModal')">${icon('x')}</button></div>
        <div class="modal-body">
          <form id="payForm">
            <input type="hidden" name="loan_id" id="payLoanId">
            <div class="form-group"><label><span data-i18n="amount">${t('amount')}</span> <span class="req">*</span></label><input type="number" name="amount" class="form-control" step="0.01" min="0.01" required></div>
            <div class="form-group"><label><span data-i18n="currency">${t('currency')}</span> <span class="req">*</span></label><select name="currency_id" id="payCurrency" class="form-control" required></select></div>
            <div class="form-group"><label><span data-i18n="payment_date">${t('payment_date')}</span> <span class="req">*</span></label><input type="date" name="payment_date" class="form-control" required></div>
            <div class="form-group"><label><span data-i18n="payment_method">${t('payment_method')}</span> <span class="req">*</span></label><select name="payment_method" class="form-control" required><option value="bank_transfer" data-i18n="bank_transfer">${t('bank_transfer')}</option><option value="aba" data-i18n="aba">${t('aba')}</option><option value="acleda" data-i18n="acleda">${t('acleda')}</option><option value="other" data-i18n="other">${t('other')}</option></select></div>
            <div class="form-group"><label data-i18n="reference">${t('reference')}</label><input type="text" name="reference_number" class="form-control"></div>
            <div class="form-group"><label><span data-i18n="view_proof">${t('view_proof')}</span> <span class="req">*</span></label><input type="file" name="proof_image_file" id="paymentProofFile" class="form-control" accept="image/png,image/jpeg,image/webp" required></div>
            <div class="form-group"><label data-i18n="notes">${t('notes')}</label><textarea name="notes" class="form-control" rows="2"></textarea></div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick="closeModal('payModal')" data-i18n="cancel">${t('cancel')}</button>
          <button class="btn" onclick="savePayment()" data-i18n="save">${t('save')}</button>
        </div>
      </div>
    </div>`;

  document.getElementById('recordPayBtn').onclick = openPaymentModal;
  const params = new URLSearchParams(location.search);
  loanId = params.get('id');
  if (!loanId) { toast(t('error_generic'), 'error'); location.href = 'loans.html'; return; }
  loadLoanDetails();
}

async function loadLoanDetails() {
  try {
    const res = await Api.get(`/api/loans/${loanId}`);
    const loan = res.data;
    currentLoanDetails = loan;
    renderLoanInfo(loan);
    renderSchedule(loan.payment_schedule || []);
    renderPaymentHistory(loan.payment_history || []);
    await loadPaymentCurrencies();
  } catch (e) {
    document.getElementById('loanInfo').innerHTML = `<div class="card"><div class="empty-state">${icon('alert')}<h4>${esc(e.message)}</h4></div></div>`;
  }
}

function renderLoanInfo(l) {
  const cur = currenciesCache.find(c => c.id === l.currency_id) || { code: '', symbol: '' };
  document.getElementById('pageTitle').textContent = `${t('loan_details')}: ${l.loan_id}`;
  const top = document.getElementById('loanInfo');
  top.classList.remove('skeleton');
  top.innerHTML = `
    <div class="grid-2" style="margin:0">
      <div class="card">
        <div class="kv"><div class="k">${t('borrower')}</div><div class="v">${esc(l.borrower_name)}</div></div>
        <div class="kv"><div class="k">${t('loan_id')}</div><div class="v">${esc(l.loan_id)}</div></div>
        <div class="kv"><div class="k">${t('currency')}</div><div class="v">${cur.code} (${cur.symbol})</div></div>
      </div>
      <div class="card">
        <div class="kv"><div class="k">${t('principal')}</div><div class="v">${fmtMoney(l.principal_amount, l.currency_symbol, l.currency_code)}</div></div>
        <div class="kv"><div class="k">${t('total_paid')}</div><div class="v" style="color:var(--green)">${fmtMoney(l.total_paid, l.currency_symbol, l.currency_code)}</div></div>
        <div class="kv"><div class="k">${t('remaining')}</div><div class="v" style="color:var(--orange)">${fmtMoney(l.remaining_balance, l.currency_symbol, l.currency_code)}</div></div>
      </div>
    </div>`;

  document.getElementById('detailGrid').innerHTML = `
    <div class="kv"><div class="k">${t('interest_type')}</div><div class="v">${t(l.interest_type)}</div></div>
    <div class="kv"><div class="k">${t('interest_rate')}</div><div class="v">${l.interest_rate}%</div></div>
    <div class="kv"><div class="k">${t('start_date')}</div><div class="v">${fmtDate(l.loan_start_date)}</div></div>
    <div class="kv"><div class="k">${t('due_date')}</div><div class="v">${fmtDate(l.due_date)}</div></div>
    <div class="kv"><div class="k">${t('duration_days')}</div><div class="v">${l.loan_duration} ${t('days_overdue').replace('days overdue','days')}</div></div>
    <div class="kv"><div class="k">${t('frequency')}</div><div class="v">${t(l.payment_frequency)}</div></div>
    <div class="kv"><div class="k">${t('status')}</div><div class="v">${statusBadge(l.status)}</div></div>
    <div class="kv"><div class="k">${t('created_date')}</div><div class="v">${fmtDate(l.created_at)}</div></div>
    ${(l.meeting_location || l.google_maps_link) ? `<div class="kv" style="grid-column:1/-1"><div class="k">${I18n.lang === 'km' ? 'ទីតាំងជួបប្រគល់សាច់ប្រាក់' : 'Meetup Location'}</div><div class="v">${esc(l.meeting_location || '-')} ${loanDetailsGoogleMapsButton(l.google_maps_link)}</div></div>` : ''}
    ${l.notes ? `<div class="kv" style="grid-column:1/-1"><div class="k">${t('notes')}</div><div class="v">${esc(l.notes)}</div></div>` : ''}`;

  document.getElementById('progressGrid').innerHTML = `
    <div class="kv" style="grid-column:1/-1">
      <div class="k">${t('progress')}</div>
      <div style="width:100%;margin-top:6px"><div class="progress" style="height:12px"><div class="progress-bar ${l.payment_progress === '100.00' ? 'green' : ''}" style="width:${l.payment_progress}%"></div></div></div>
      <div class="v" style="margin-top:6px">${l.payment_progress}%</div>
    </div>
    <div class="kv"><div class="k">${t('next_payment')}</div><div class="v">${l.next_payment_date ? fmtDate(l.next_payment_date) + (l.next_payment_amount ? ' · ' + fmtMoney(l.next_payment_amount, l.currency_symbol, l.currency_code) : '') : '-'}</div></div>
    <div class="kv"><div class="k">${t('interest_expected')}</div><div class="v">${fmtMoney(l.interest_amount, l.currency_symbol, l.currency_code)}</div></div>
    <div class="kv"><div class="k">${t('total_repayment')}</div><div class="v">${fmtMoney(l.total_repayment, l.currency_symbol, l.currency_code)}</div></div>`;
}

function renderSchedule(schedule) {
  const body = document.getElementById('scheduleBody');
  if (!schedule.length) { body.innerHTML = `<tr><td colspan="8"><div class="empty-state">${icon('calendar')}<h4>${t('no_data')}</h4></div></td></tr>`; return; }
  body.innerHTML = schedule.map(s => `
    <tr>
      <td>${s.installment_number}</td>
      <td>${fmtDate(s.payment_date)}</td>
      <td class="text-right">${fmtMoney(s.principal_amount)}</td>
      <td class="text-right">${fmtMoney(s.interest_amount)}</td>
      <td class="text-right" style="font-weight:600">${fmtMoney(s.total_amount)}</td>
      <td class="text-right">${fmtMoney(s.paid_amount)}</td>
      <td class="text-right" style="color:${parseFloat(s.remaining_amount) > 0 ? 'var(--orange)' : 'var(--green)'};font-weight:600">${fmtMoney(s.remaining_amount)}</td>
      <td>${statusBadge(s.status)}</td>
    </tr>`).join('');
}

function renderPaymentHistory(payments) {
  const c = document.getElementById('paymentHistory');
  if (!payments.length) { c.innerHTML = `<div class="empty-state">${icon('card')}<h4>${t('no_data')}</h4></div>`; return; }
  c.innerHTML = payments.map(p => `
    <div class="list-item">
      <div class="avatar" style="width:36px;height:36px;font-size:.8rem;background:linear-gradient(135deg,#16A34A,#4ADE80)">${icon('check')}</div>
      <div style="flex:1;min-width:0"><div class="cell-name">${esc(p.payment_id)}</div><div class="cell-sub">${fmtDate(p.payment_date)} · ${t(p.payment_method)} · ${p.reference_number || ''}</div></div>
      <div class="text-right"><div style="font-weight:700;color:var(--green)">${fmtMoney(p.amount, p.currency_symbol, p.currency_code)}</div></div>
      ${!p.is_reversed ? `<button class="action-btn danger" onclick="reversePayment('${p.id}')" title="${t('reverse_payment')}">${icon('undo')}</button>` : ''}
    </div>`).join('');
}

async function loadPaymentCurrencies() {
  const res = await Api.get('/api/settings/currencies');
  currenciesCache = res.data;
  const sel = document.getElementById('payCurrency');
  sel.innerHTML = currenciesCache.map(c => `<option value="${c.id}">${c.code} (${c.symbol})</option>`).join('');
  const def = currenciesCache.find(c => c.code === 'USD');
  if (def) sel.value = def.id;
}

function openPaymentModal() {
  document.getElementById('payForm').reset();
  document.getElementById('payLoanId').value = loanId;
  document.getElementById('payCurrency').value = (currenciesCache.find(c => c.code === 'USD') || currenciesCache[0])?.id || '';
  document.getElementById('payForm').payment_date.value = new Date().toISOString().split('T')[0];
  openModal('payModal');
}

async function savePayment() {
  const f = document.getElementById('payForm');
  const data = Object.fromEntries(new FormData(f).entries());
  try {
    const proofFile = document.getElementById('paymentProofFile').files[0];
    if (!proofFile || !['image/png', 'image/jpeg', 'image/webp'].includes(proofFile.type) || proofFile.size > 10 * 1024 * 1024) {
      throw new Error('A PNG, JPEG, or WebP receipt image under 10 MB is required');
    }
    data.proof_image = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Unable to read receipt image'));
      reader.readAsDataURL(proofFile);
    });
    delete data.proof_image_file;
    await Api.post('/api/payments', data);
    toast(t('success_payment'));
    closeModal('payModal');
    loadLoanDetails();
  } catch (e) { toast(e.message, 'error'); }
}

async function reversePayment(id) {
  if (!await confirmDialog(`${t('reverse_payment')}?`)) return;
  try { await Api.post(`/api/payments/${id}/reverse`); toast(t('success_update')); loadLoanDetails(); }
  catch (e) { toast(e.message, 'error'); }
}

function printReceipt() {
  const info = document.getElementById('loanInfo').innerText; // simplified; in real app pass loan object
  const html = `<div class="head"><div><h1>${t('receipt')}</h1><div class="sub">${t('loan_details')}: ${info}</div></div><div class="sub">${new Date().toLocaleString()}</div></div><table><tr><td>${t('amount')}</td><td class="amt">...</td></tr></table><div class="foot">${t('receipt_footer')}</div>`;
  printReceipt(html);
}

window.onLanguageChanged = () => {
  if (!currentLoanDetails) return;
  renderLoanInfo(currentLoanDetails);
  renderSchedule(currentLoanDetails.payment_schedule || []);
  renderPaymentHistory(currentLoanDetails.payment_history || []);
};

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  if (!requireAuth()) return;
  mountGlobals();
  renderLayout('loans');
  buildLoanDetailsLayout();
});