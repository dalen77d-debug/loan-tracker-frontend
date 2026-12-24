let accountantBranches = [];
let accountants = [];

function buildAccountantManagementLayout() {
  document.getElementById('pageTitle').textContent = t('accountant_management');
  const content = document.getElementById('pageContent');
  content.innerHTML = `
    <div class="toolbar">
      <button class="btn" type="button" onclick="openAccountantModal()">${icon('plus')} ${t('create_accountant')}</button>
    </div>
    <div class="table-wrap"><table><thead><tr>
      <th>${t('profile_picture')}</th><th>${t('full_name')}</th><th>${t('email')}</th><th>${t('employee_id')}</th><th>${t('phone')}</th>
      <th>${t('branches')}</th><th>${t('status')}</th><th>${t('actions')}</th>
    </tr></thead><tbody id="accountantTableBody"></tbody></table></div>

    <div class="modal-backdrop" id="accountantModal">
      <div class="modal">
        <div class="modal-header"><h3 id="accountantModalTitle">${t('create_accountant')}</h3><button class="icon-btn" type="button" onclick="closeModal('accountantModal')">${icon('x')}</button></div>
        <div class="modal-body">
          <form id="accountantForm">
            <input type="hidden" id="accountantId">
            <div class="form-row">
              <div class="form-group"><label>${t('full_name')} <span class="req">*</span></label><input id="accountantFullName" class="form-control" required></div>
              <div class="form-group"><label>${t('email')} <span class="req">*</span></label><input id="accountantEmail" type="email" class="form-control" required></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>${t('employee_id')} <span class="req">*</span></label><input id="accountantEmployeeId" class="form-control" required></div>
              <div class="form-group"><label>${t('phone')}</label><input id="accountantPhone" class="form-control"></div>
            </div>
            <div class="form-group"><label>${t('position')}</label><input id="accountantPosition" class="form-control" placeholder="e.g. Accountant / Senior Accountant"></div>
            <div class="form-group">
              <label>${t('branches')} <span class="req">*</span></label>
              <select id="accountantBranches" class="form-control" required></select>
            </div>
            <div class="form-group"><label>${t('profile_picture')}</label><input id="accountantProfilePicture" class="form-control" type="url" placeholder="https://..."></div>
            <div class="form-group"><label>${t('password')} <span id="accountantPasswordRequired" class="req">*</span></label><input id="accountantPassword" name="accountant_password" type="password" class="form-control" minlength="6" autocomplete="new-password"></div>
            <label style="display:flex;gap:.5rem;align-items:center"><input id="accountantActive" type="checkbox" checked> ${t('active')}</label>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" type="button" onclick="closeModal('accountantModal')">${t('cancel')}</button>
          <button class="btn" type="button" onclick="saveAccountant()">${t('save')}</button>
        </div>
      </div>
    </div>

    <div class="modal-backdrop" id="accountantPasswordModal">
      <div class="modal small">
        <div class="modal-header"><h3>${t('reset_password')}</h3><button class="icon-btn" type="button" onclick="closeModal('accountantPasswordModal')">${icon('x')}</button></div>
        <div class="modal-body">
          <input type="hidden" id="accountantPasswordId">
          <div class="form-group"><label>${t('new_password')} <span class="req">*</span></label><input id="accountantNewPassword" name="accountant_new_password" type="password" class="form-control" minlength="6" autocomplete="new-password"></div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" type="button" onclick="closeModal('accountantPasswordModal')">${t('cancel')}</button>
          <button class="btn" type="button" onclick="submitAccountantPasswordReset()">${t('reset_password')}</button>
        </div>
      </div>
    </div>`;
}

async function loadAccountantBranches() {
  const result = await Api.get('/api/accountants/branches');
  accountantBranches = result.data || [];
  document.getElementById('accountantBranches').innerHTML = `<option value="">-</option>` + accountantBranches
    .map(branch => `<option value="${esc(branch.id)}">${esc(I18n.lang === 'km' ? branch.province_km : branch.province_en)}</option>`)
    .join('');
}

async function loadAccountants() {
  const body = document.getElementById('accountantTableBody');
  try {
    const result = await Api.get('/api/accountants');
    accountants = result.data || [];
    body.innerHTML = accountants.length
      ? accountants.map(accountant => `
        <tr><td>${accountantProfileAvatarMarkup(accountant)}</td>
        <td><button class="table-name-button" type="button" onclick="openAccountantProfile('${esc(accountant.id)}')">${esc(accountant.full_name)}</button></td>
        <td>${esc(accountant.email)}</td><td>${esc(accountant.employee_id || '-')}</td>
        <td>${esc(accountant.phone || accountant.phone_number || '-')}</td>
        <td>${esc(accountant.branch ? (I18n.lang === 'km' ? accountant.branch.province_km : accountant.branch.province_en) : accountant.province || '-')}</td>
        <td>${accountant.is_active ? `<span class="badge-status st-paid">${t('active')}</span>` : `<span class="badge-status st-overdue">${t('inactive')}</span>`}</td>
        <td><div class="row-actions">
          <button class="action-btn" onclick="openAccountantProfile('${esc(accountant.id)}')" title="${t('view_profile')}">${icon('eye')}</button>
          <button class="action-btn" onclick="openAccountantModal('${esc(accountant.id)}')" title="${t('edit_accountant')}">${icon('edit')}</button>
          <button class="action-btn" onclick="openAccountantPasswordModal('${esc(accountant.id)}')" title="${t('reset_password')}">${icon('lock')}</button>
          <button class="action-btn ${accountant.is_active ? 'danger' : 'success'}" onclick="toggleAccountantStatus('${esc(accountant.id)}', ${!accountant.is_active})">${accountant.is_active ? icon('x') : icon('check')}</button>
        </div></td></tr>
      `).join('')
      : `<tr><td colspan="8"><div class="empty-state">${t('no_data')}</div></td></tr>`;
  } catch (error) {
    body.innerHTML = `<tr><td colspan="8"><div class="empty-state">${esc(error.message)}</div></td></tr>`;
  }
}

function openAccountantModal(id = null) {
  const accountant = id ? accountants.find(item => item.id === id) : null;
  document.getElementById('accountantModalTitle').textContent = accountant ? t('edit_accountant') : t('create_accountant');
  document.getElementById('accountantId').value = accountant?.id || '';
  document.getElementById('accountantFullName').value = accountant?.full_name || '';
  document.getElementById('accountantEmail').value = accountant?.email || '';
  document.getElementById('accountantEmployeeId').value = accountant?.employee_id || '';
  document.getElementById('accountantPhone').value = accountant?.phone || accountant?.phone_number || '';
  document.getElementById('accountantPosition').value = accountant?.position || '';
  document.getElementById('accountantProfilePicture').value = accountant?.profile_picture || '';
  document.getElementById('accountantPassword').value = '';
  document.getElementById('accountantPassword').required = !accountant;
  document.getElementById('accountantPasswordRequired').style.display = accountant ? 'none' : '';
  document.getElementById('accountantActive').checked = accountant ? accountant.is_active : true;
  document.getElementById('accountantBranches').value = accountant?.branch_id || '';
  openModal('accountantModal');
}

async function saveAccountant() {
  const id = document.getElementById('accountantId').value;
  const branchSelect = document.getElementById('accountantBranches');
  const branchId = String(branchSelect.value || '').trim();
  const password = document.getElementById('accountantPassword').value;
  if (!branchId) {
    toast(I18n.lang === 'km'
      ? 'សូមជ្រើសរើសយ៉ាងហោចណាស់មួយសាខា'
      : 'Please select at least one branch', 'warning');
    branchSelect.focus();
    return;
  }
  if (!id && password.length < 6) {
    toast(t('password_requirements') || 'Password must be at least 6 characters', 'warning');
    return;
  }
  const body = {
    full_name: document.getElementById('accountantFullName').value.trim(),
    email: document.getElementById('accountantEmail').value.trim(),
    employee_id: document.getElementById('accountantEmployeeId').value.trim(),
    phone: document.getElementById('accountantPhone').value.trim(),
    position: document.getElementById('accountantPosition').value.trim(),
    profile_picture: document.getElementById('accountantProfilePicture').value.trim(),
    branch_id: branchId,
    is_active: document.getElementById('accountantActive').checked
  };
  if (!id) body.password = password;
  try {
    if (id) await Api.put(`/api/accountants/${id}`, body);
    else await Api.post('/api/accountants', body);
    closeModal('accountantModal');
    toast(t('success_update'));
    loadAccountants();
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function toggleAccountantStatus(id, isActive) {
  const confirmed = await confirmDialog(t('confirm'));
  if (!confirmed) return;
  try {
    await Api.post(`/api/accountants/${id}/status`, { is_active: isActive });
    toast(t('success_update'));
    loadAccountants();
  } catch (error) {
    toast(error.message, 'error');
  }
}

function openAccountantPasswordModal(id) {
  document.getElementById('accountantPasswordId').value = id;
  document.getElementById('accountantNewPassword').value = '';
  openModal('accountantPasswordModal');
}

async function submitAccountantPasswordReset() {
  const id = document.getElementById('accountantPasswordId').value;
  const password = document.getElementById('accountantNewPassword').value;
  if (password.length < 6) {
    toast(t('password_requirements') || 'Password must be at least 6 characters', 'warning');
    return;
  }
  try {
    await Api.post(`/api/accountants/${id}/reset-password`, { password });
    closeModal('accountantPasswordModal');
    toast(t('success_update'));
  } catch (error) {
    toast(error.message, 'error');
  }
}

window.onLanguageChanged = () => {
  buildAccountantManagementLayout();
  loadAccountantBranches().then(loadAccountants);
};

document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  if (!requireAuth()) return;
  if (!['admin', 'owner'].includes(String((Api.user || {}).role || '').toLowerCase())) {
    location.href = 'dashboard.html';
    return;
  }
  renderLayout('accountant_management');
  mountGlobals();
  mountAccountantProfile();
  buildAccountantManagementLayout();
  await loadAccountantBranches();
  loadAccountants();
});
