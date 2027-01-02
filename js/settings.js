/* Settings page */
function buildSettingsLayout() {
  document.getElementById('pageTitle').textContent = t('settings');
  const c = document.getElementById('pageContent');
  c.innerHTML = `
    <div class="card mb"><div class="card-header"><h3>${icon('gear')} ${t('company_settings')}</h3></div><div class="card-body">
      <form id="companyForm" class="form-row">
        <div class="form-group"><label>${t('company_name')}</label><input type="text" name="company_name" class="form-control" value="Loan Tracker"></div>
        <div class="form-group"><label>${t('company_address')}</label><input type="text" name="company_address" class="form-control"></div>
        <div class="form-group"><label>${t('company_phone')}</label><input type="text" name="company_phone" class="form-control"></div>
      </form>
      <div class="flex-gap mt"><button class="btn" onclick="saveCompanySettings()">${t('save_settings')}</button></div>
    </div></div>

    <div class="card mb" id="ownerPaymentSettings" style="display:none"><div class="card-header"><h3>Owner Bank Payment Instructions / ព័ត៌មានធនាគាររបស់ Owner</h3></div><div class="card-body">
      <div class="form-row">
        <div class="form-group"><label for="ownerBankName">Bank Name / ឈ្មោះធនាគារ</label><input type="text" id="ownerBankName" class="form-control" maxlength="120"></div>
        <div class="form-group"><label for="ownerBankAccountName">Account Name / ឈ្មោះគណនី</label><input type="text" id="ownerBankAccountName" class="form-control" maxlength="255"></div>
        <div class="form-group"><label for="ownerBankAccountNumber">Account Number / លេខគណនី</label><input type="text" id="ownerBankAccountNumber" class="form-control" maxlength="120"></div>
      </div>
      <div class="form-group">
        <label for="ownerBankQr">Official Bank QR / QR ធនាគារផ្លូវការ</label>
        <input type="file" id="ownerBankQr" class="form-control" accept="image/png,image/jpeg,image/webp">
        <img id="ownerBankQrPreview" alt="Owner official bank QR" style="display:none;max-width:180px;max-height:180px;object-fit:contain;margin-top:.75rem;border:1px solid #cbd5e1;border-radius:8px;padding:.25rem;">
      </div>
      <button class="btn" type="button" onclick="saveOwnerPaymentInstructions()">${t('save_settings')}</button>
    </div></div>

    <div class="card mb"><div class="card-header"><h3>${icon('exchange_rate')} ${t('exchange_rate')}</h3></div><div class="card-body">
      <div class="form-row">
        <div class="form-group"><label>1 USD = KHR</label><input type="number" id="exRate" class="form-control" step="0.01" min="1" value="4100"></div>
        <div class="form-group" style="align-self:flex-end"><button class="btn" onclick="saveExchangeRate()">${t('save_settings')}</button></div>
      </div>
    </div></div>

    <div class="card mb"><div class="card-header"><h3>${icon('clock')} ${t('reminder_days')}</h3></div><div class="card-body">
      <div class="form-row">
        <div class="form-group"><label>${t('reminder_days')}</label><input type="number" id="remDays" class="form-control" min="0" max="30" value="3"></div>
        <div class="form-group" style="align-self:flex-end"><button class="btn" onclick="saveReminderDays()">${t('save_settings')}</button></div>
      </div>
    </div></div>

    <div class="card mb"><div class="card-header"><h3>${icon('undo')} ${t('overpayment')}</h3></div><div class="card-body">
      <div class="flex-gap" style="align-items:center">
        <label style="display:flex;align-items:center;gap:.5rem;cursor:pointer"><input type="checkbox" id="overpayCheck"> ${t('yes')}</label>
        <button class="btn" onclick="saveOverpayment()">${t('save_settings')}</button>
      </div>
    </div></div>

    <div class="card mb"><div class="card-header"><h3>${icon('user')} ${t('my_profile')}</h3></div><div class="card-body">
      <div class="my-profile-grid">
        <section>
          <div class="my-profile-header" id="myProfileHeader"></div>
          <h3 class="my-profile-section-title">${t('contact_account_info')}</h3>
          <div class="kv-grid" id="profileInfo"></div>
          <form id="coServiceAreaForm" style="display:none;margin-top:1rem;">
            <h4 style="margin:0 0 .75rem;">តំបន់បម្រើសេវា CO</h4>
            <div class="form-row">
              <div class="form-group"><label for="serviceProvince">ខេត្ត/រាជធានី (Province)</label><input id="serviceProvince" name="province" class="form-control" maxlength="100"></div>
              <div class="form-group"><label for="serviceDistrict">ស្រុក/ខណ្ឌ (District)</label><input id="serviceDistrict" name="district" class="form-control" maxlength="100"></div>
            </div>
            <button class="btn" type="submit">${t('save_settings')}</button>
          </form>
        </section>
        <aside id="myProfileQrCard"></aside>
      </div>
      <div class="flex-gap mt">
        <button class="btn btn-secondary" onclick="openPasswordModal()">${t('change_password')}</button>
      </div>
    </div></div>

    <div class="card mb"><div class="card-header"><h3>${icon('download')} ${t('export_csv')}</h3></div><div class="card-body">
      <div class="flex-gap" style="flex-wrap:wrap;gap:.5rem">
        <button class="btn btn-secondary" onclick="exportAll('loans')">${t('loans_report')}</button>
        <button class="btn btn-secondary" onclick="exportAll('payments')">${t('payments_report')}</button>
        <button class="btn btn-secondary" onclick="exportAll('borrowers')">${t('borrowers_report')}</button>
      </div>
    </div></div>

    <div class="card mb" id="adminSection" style="display:none"><div class="card-header"><h3>${icon('alert')} ${t('audit_logs')}</h3></div><div class="card-body">
      <div class="table-wrap"><table><thead><tr><th>${t('created_date')}</th><th>${t('actions')}</th><th>${t('entity_type')}</th><th>User</th><th>Details</th></tr></thead><tbody id="auditBody"></tbody></table></div>
      <div class="pagination" id="auditPagination"></div>
    </div></div>

    <!-- Password Modal -->
    <div class="modal-backdrop" id="passModal">
      <div class="modal small">
        <div class="modal-header"><h3>${icon('lock')} ${t('change_password')}</h3><button class="icon-btn" onclick="closeModal('passModal')">${icon('x')}</button></div>
        <div class="modal-body">
          <form id="passForm">
            <div class="form-group"><label>${t('current_password')} <span class="req">*</span></label><input type="password" name="current_password" class="form-control" required></div>
            <div class="form-group"><label>${t('new_password')} <span class="req">*</span></label><input type="password" name="new_password" class="form-control" required minlength="6"></div>
            <div class="form-group"><label>${t('confirm_password')} <span class="req">*</span></label><input type="password" name="confirm_password" class="form-control" required></div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick="closeModal('passModal')">${t('cancel')}</button>
          <button class="btn" onclick="savePassword()">${t('save')}</button>
        </div>
      </div>
    </div>`;

  loadSettings();
  if (Api.user?.role === 'admin') { document.getElementById('adminSection').style.display = ''; loadAuditLogs(); }
}

async function loadSettings() {
  try {
    const res = await Api.get('/api/settings');
    const s = res.data;
    const ownerPaymentSection = document.getElementById('ownerPaymentSettings');
    if (['owner', 'admin'].includes(Api.user?.role)) ownerPaymentSection.style.display = '';
    document.getElementById('ownerBankName').value = s.owner_bank_name || '';
    document.getElementById('ownerBankAccountName').value = s.owner_bank_account_name || '';
    document.getElementById('ownerBankAccountNumber').value = s.owner_bank_account_number || '';
    const qrPreview = document.getElementById('ownerBankQrPreview');
    if (typeof s.owner_bank_qr === 'string' && /^data:image\/(?:png|jpe?g|webp);base64,/i.test(s.owner_bank_qr)) {
      qrPreview.src = s.owner_bank_qr;
      qrPreview.style.display = 'block';
    } else {
      qrPreview.removeAttribute('src');
      qrPreview.style.display = 'none';
    }
    document.getElementById('exRate').value = s.exchange_rate || '4100';
    document.getElementById('remDays').value = s.reminder_days_before || '3';
    document.getElementById('overpayCheck').checked = s.overpayment_allowed === true || s.overpayment_allowed === 'true';

    const profileResult = await Api.get('/api/auth/me');
    const user = profileResult.data;
    Api.user = { ...(Api.user || {}), ...user };
    const profileName = user.full_name || user.username || user.email || 'User';
    const photo = user.profile_picture || user.avatar_url;
    const displayUserId = window.formatShortDisplayId
      ? window.formatShortDisplayId(user)
      : (user.employee_id || user.customer_code || (String(user.id || '').replace(/-/g, '').slice(0, 6).toUpperCase() || '-'));
    document.getElementById('myProfileHeader').innerHTML = `
      <div class="my-profile-avatar">
        ${photo ? `<img src="${esc(photo)}" alt="${esc(profileName)}" onerror="this.hidden=true;this.nextElementSibling.hidden=false">` : ''}
        <span${photo ? ' hidden' : ''}>${esc(initials(profileName))}</span>
      </div>
      <div class="my-profile-identity">
        <h2>${esc(profileName)}</h2>
        <div class="my-profile-badges">
          <span>${esc(displayUserId)}</span>
          <span>${esc(t(user.role))}</span>
          <span class="${user.is_active === false ? 'inactive' : 'active'}">${user.is_active === false ? t('inactive') : t('active')}</span>
        </div>
      </div>`;
    document.getElementById('ownerPaymentSettings').style.display =
      ['owner', 'admin'].includes(user.role) ? '' : 'none';
    document.getElementById('profileInfo').innerHTML = `
      <div class="kv"><div class="k">${t('full_name')}</div><div class="v">${esc(user.full_name)}</div></div>
      <div class="kv"><div class="k">${t('username')}</div><div class="v">${esc(user.username)}</div></div>
      <div class="kv"><div class="k">${t('email')}</div><div class="v">${esc(user.email)}</div></div>
      <div class="kv"><div class="k">${t('role')}</div><div class="v">${t(user.role)}</div></div>
      <div class="kv"><div class="k">${t('employee_id')}</div><div class="v">${esc(displayUserId)}</div></div>
      <div class="kv"><div class="k">${t('created_date')}</div><div class="v">${fmtDate(user.created_at)}</div></div>
      <div class="kv"><div class="k">${t('last_login')}</div><div class="v">${user.last_login ? fmtDateTime(user.last_login) : '-'}</div></div>`;
    renderQrProfileCard(document.getElementById('myProfileQrCard'), user);
    if (['co', 'staff'].includes(user.role)) {
      const serviceAreaForm = document.getElementById('coServiceAreaForm');
      serviceAreaForm.style.display = '';
      document.getElementById('serviceProvince').value = user.province || '';
      document.getElementById('serviceDistrict').value = user.district || '';
      serviceAreaForm.onsubmit = saveCOServiceArea;
    }
  } catch (error) { toast(error.message, 'error'); }
}

async function saveOwnerPaymentInstructions() {
  try {
    const file = document.getElementById('ownerBankQr').files[0];
    let owner_bank_qr = '';
    if (file) {
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
        toast('QR must be PNG, JPEG, or WebP', 'error');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast('QR image must be 10 MB or smaller', 'error');
        return;
      }
      owner_bank_qr = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Unable to read QR image'));
        reader.readAsDataURL(file);
      });
    } else {
      const currentQr = document.getElementById('ownerBankQrPreview').src;
      owner_bank_qr = currentQr.startsWith('data:image/') ? currentQr : '';
    }
    await Api.put('/api/settings/owner-payment-instructions', {
      owner_bank_name: document.getElementById('ownerBankName').value.trim(),
      owner_bank_account_name: document.getElementById('ownerBankAccountName').value.trim(),
      owner_bank_account_number: document.getElementById('ownerBankAccountNumber').value.trim(),
      owner_bank_qr
    });
    document.getElementById('ownerBankQr').value = '';
    const qrPreview = document.getElementById('ownerBankQrPreview');
    if (owner_bank_qr) {
      qrPreview.src = owner_bank_qr;
      qrPreview.style.display = 'block';
    } else {
      qrPreview.removeAttribute('src');
      qrPreview.style.display = 'none';
    }
    toast(t('success_update'));
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function saveCOServiceArea(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const province = form.province.value.trim();
  const district = form.district.value.trim();
  try {
    const result = await Api.put('/api/auth/profile', { province, district });
    Api.user = { ...(Api.user || {}), ...result.data };
    toast(t('success_update'));
  } catch (error) { toast(error.message, 'error'); }
}

async function saveCompanySettings() {
  try {
    const f = document.getElementById('companyForm');
    const data = Object.fromEntries(new FormData(f).entries());
    for (const [k, v] of Object.entries(data)) {
      await Api.put(`/api/settings/${k}`, { value: v });
    }
    toast(t('success_update'));
  } catch (e) { toast(e.message, 'error'); }
}

async function saveExchangeRate() {
  try {
    await Api.post('/api/settings/currencies/exchange-rates', { from_currency_id: 'USD', to_currency_id: 'KHR', rate: document.getElementById('exRate').value, effective_date: new Date().toISOString().split('T')[0] });
    toast(t('success_update'));
  } catch (e) { toast(e.message, 'error'); }
}

async function saveReminderDays() {
  try {
    await Api.put('/api/settings/reminder_days_before', { value: parseInt(document.getElementById('remDays').value) });
    toast(t('success_update'));
  } catch (e) { toast(e.message, 'error'); }
}

async function saveOverpayment() {
  try {
    await Api.put('/api/settings/overpayment_allowed', { value: document.getElementById('overpayCheck').checked });
    toast(t('success_update'));
  } catch (e) { toast(e.message, 'error'); }
}

function openPasswordModal() { document.getElementById('passForm').reset(); openModal('passModal'); }

async function savePassword() {
  const f = document.getElementById('passForm');
  const data = Object.fromEntries(new FormData(f).entries());
  if (data.new_password !== data.confirm_password) { toast('Passwords do not match', 'error'); return; }
  try { await Api.post('/api/auth/change-password', { current_password: data.current_password, new_password: data.new_password }); toast(t('success_update')); closeModal('passModal'); }
  catch (e) { toast(e.message, 'error'); }
}

let auditPage = 1;
async function loadAuditLogs() {
  try {
    const res = await Api.get(`/api/settings/audit-logs?page=${auditPage}&limit=20`);
    const body = document.getElementById('auditBody');
    body.innerHTML = res.data.map(a => `
      <tr>
        <td>${fmtDateTime(a.created_at)}</td>
        <td>${a.action}</td>
        <td>${a.entity_type}</td>
        <td>${esc(a.user_name || '-')}</td>
        <td style="max-width:300px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.8rem">${esc(JSON.stringify(a.new_data || a.old_data || {}))}</td>
      </tr>`).join('');
    renderPagination('auditPagination', res.pagination, p => { auditPage = p; loadAuditLogs(); });
  } catch {}
}

async function exportAll(type) {
  try {
    const res = await Api.get(`/api/reports/${type}?limit=10000`);
    const rows = res.data;
    let csv;
    if (type === 'loans') csv = [['Loan ID', 'Borrower', 'Principal', 'Currency', 'Interest Type', 'Rate %', 'Start Date', 'Due Date', 'Status', 'Total Paid', 'Remaining'].concat(rows.map(r => [r.loan_id, r.borrower_name, fmtMoney(r.principal_amount, r.currency_symbol, r.currency_code), r.currency_code, t(r.interest_type), r.interest_rate, fmtDate(r.loan_start_date), fmtDate(r.due_date), t(r.status), fmtMoney(r.total_paid, r.currency_symbol, r.currency_code), fmtMoney(r.remaining_balance, r.currency_symbol, r.currency_code)]))];
    else if (type === 'payments') csv = [['Payment ID', 'Loan ID', 'Borrower', 'Date', 'Amount', 'Currency', 'Method', 'Reference'].concat(rows.map(r => [r.payment_id, r.loan_id, r.borrower_name, fmtDate(r.payment_date), fmtMoney(r.amount, r.currency_symbol, r.currency_code), r.currency_code, t(r.payment_method), r.reference_number || '']))];
    else csv = [['Name', 'Phone', 'Total Loans', 'Active', 'Paid', 'Overdue', 'Total Paid'].concat(rows.map(r => [r.full_name, r.phone_number, r.total_loans, r.active_loans, r.paid_loans, r.overdue_loans, fmtMoney(r.total_paid, '', r.currency_code)]))];
    downloadCSV(`${type}-export-${new Date().toISOString().split('T')[0]}.csv`, csv);
    toast(t('success_create'));
  } catch (e) { toast(e.message, 'error'); }
}

function onLanguageChanged() {
  document.getElementById('pageTitle').textContent = t('settings');
  loadSettings();
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  if (!requireAuth()) return;
  mountGlobals();
  renderLayout('settings');
  buildSettingsLayout();
});