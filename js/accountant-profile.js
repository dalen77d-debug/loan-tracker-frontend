let accountantProfileData = null;

function accountantProfileAvatarMarkup(user, sizeClass = '') {
  const name = user?.full_name || user?.fullName || user?.name || 'Accountant';
  const photo = user?.profile_picture || user?.avatar_url || '';
  return `<span class="profile-avatar ${sizeClass}" aria-label="${esc(name)}">
    <span class="profile-avatar-initial"${photo ? ' hidden' : ''}>${esc(initials(name))}</span>
    ${photo ? `<img src="${esc(photo)}" alt="${esc(name)}" onerror="this.hidden=true;this.previousElementSibling.hidden=false">` : ''}
  </span>`;
}

function mountAccountantProfile() {
  if (document.getElementById('accountantProfileModal')) return;
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-backdrop" id="accountantProfileModal">
      <div class="modal accountant-profile-modal">
        <div class="modal-header">
          <h3 id="accountantProfileModalTitle">${t('accountant_profile')}</h3>
          <button class="icon-btn" type="button" onclick="closeModal('accountantProfileModal')">${icon('x')}</button>
        </div>
        <div class="modal-body" id="accountantProfileModalBody"></div>
      </div>
    </div>
    <div class="modal-backdrop" id="accountantSelfEditModal">
      <div class="modal small">
        <div class="modal-header"><h3>${t('edit_profile')}</h3><button class="icon-btn" type="button" onclick="closeModal('accountantSelfEditModal')">${icon('x')}</button></div>
        <div class="modal-body">
          <div class="form-group"><label>${t('phone')}</label><input id="accountantSelfPhone" class="form-control"></div>
          <div class="form-group"><label>${t('profile_picture_url')}</label><input id="accountantSelfProfilePicture" type="url" class="form-control" placeholder="https://..."></div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" type="button" onclick="closeModal('accountantSelfEditModal')">${t('cancel')}</button>
          <button class="btn" type="button" onclick="submitAccountantSelfProfile()">${t('save')}</button>
        </div>
      </div>
    </div>
    <div class="modal-backdrop" id="accountantSelfPasswordModal">
      <div class="modal small">
        <div class="modal-header"><h3>${t('change_password')}</h3><button class="icon-btn" type="button" onclick="closeModal('accountantSelfPasswordModal')">${icon('x')}</button></div>
        <div class="modal-body">
          <div class="form-group"><label>${t('current_password')} <span class="req">*</span></label><input id="accountantSelfCurrentPassword" type="password" class="form-control" autocomplete="current-password"></div>
          <div class="form-group"><label>${t('new_password')} <span class="req">*</span></label><input id="accountantSelfNewPassword" type="password" class="form-control" minlength="6" autocomplete="new-password"></div>
          <div class="form-group"><label>${t('confirm_password')} <span class="req">*</span></label><input id="accountantSelfConfirmPassword" type="password" class="form-control" minlength="6" autocomplete="new-password"></div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" type="button" onclick="closeModal('accountantSelfPasswordModal')">${t('cancel')}</button>
          <button class="btn" type="button" onclick="submitAccountantSelfPassword()">${t('change_password')}</button>
        </div>
      </div>
    </div>`);
}

async function openAccountantProfile(id = null) {
  mountAccountantProfile();
  const accountId = id || (Api.user || {}).id;
  if (!accountId) {
    toast(t('error_generic'), 'error');
    return;
  }
  try {
    const result = await Api.get(`/api/accountants/${encodeURIComponent(accountId)}/profile`);
    accountantProfileData = result.data;
    renderAccountantProfile(accountantProfileData);
    openModal('accountantProfileModal');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function renderAccountantProfile(profile) {
  const branch = profile.branch || {};
  const stats = profile.stats || {};
  const isSelf = String((Api.user || {}).role || '').toLowerCase() === 'accountant';
  const active = profile.is_active !== false;
  const branchName = I18n.lang === 'km' ? branch.province_km : branch.province_en;
  document.getElementById('accountantProfileModalTitle').textContent =
    isSelf ? t('my_profile') : t('accountant_profile');
  document.getElementById('accountantProfileModalBody').innerHTML = `
    <div class="${isSelf ? 'accountant-profile-layout' : ''}">
      <div class="accountant-profile-left">
        <div class="accountant-profile-header">
          ${accountantProfileAvatarMarkup(profile, 'accountant-profile-avatar')}
          <div class="accountant-profile-heading">
            <h2>${esc(profile.full_name)}</h2>
            <div class="accountant-profile-meta">
              <span>${esc(t('employee_id'))}: ${esc(profile.employee_id || '-')}</span>
              <span>${esc(t('position'))}: ${esc(profile.position || t('accountant'))}</span>
            </div>
            <div class="accountant-profile-meta">
              <span>${esc(t('branches'))}: ${esc(branchName || branch.name || '-')}</span>
              <span class="badge-status ${active ? 'st-paid' : 'st-overdue'}">${active ? t('active') : t('inactive')}</span>
            </div>
          </div>
        </div>

        <div class="accountant-profile-section">
          <h3>${t('contact_account_info')}</h3>
          <div class="accountant-profile-details">
            <div><span>${t('email')}</span><strong>${esc(profile.email || '-')}</strong></div>
            <div><span>${t('phone')}</span><strong>${esc(profile.phone || profile.phone_number || '-')}</strong></div>
            <div><span>${t('branch_code')}</span><strong>${esc(branch.code || '-')}</strong></div>
            <div><span>${t('date_created')}</span><strong>${esc(fmtDate(profile.created_at))}</strong></div>
            <div><span>${t('last_login')}</span><strong>${esc(profile.last_login ? fmtDateTime(profile.last_login) : '-')}</strong></div>
          </div>
        </div>

        <div class="accountant-profile-section">
          <h3>${t('branch_summary')}</h3>
          <div class="accountant-profile-stats">
            <div><span>${t('total_credit_officers')}</span><strong>${esc(stats.total_credit_officers || 0)}</strong></div>
            <div><span>${t('total_borrowers')}</span><strong>${esc(stats.total_borrowers || 0)}</strong></div>
            <div><span>${t('active_loans')}</span><strong>${esc(stats.active_loans || 0)}</strong></div>
            <div><span>${t('pending_loan_requests')}</span><strong>${esc(stats.pending_loan_requests || 0)}</strong></div>
            <div class="accountant-profile-capital">
              <span>${t('branch_capital_limit')}</span>
              <strong>${esc(fmtMoney(branch.capital_limit_usd || 0, '$', 'USD'))}</strong>
              <strong>${esc(fmtMoney(branch.capital_limit_khr || 0, '៛', 'KHR'))}</strong>
            </div>
          </div>
        </div>
      </div>

      ${isSelf ? '<aside id="accountantMyQrCard"></aside>' : ''}
    </div>

    <div class="accountant-profile-actions">
      <button class="btn" type="button" onclick="openAccountantProfileEdit()">${icon('edit')} ${t('edit_profile')}</button>
      <button class="btn btn-secondary" type="button" onclick="openAccountantProfilePassword()">${icon('lock')} ${t('reset_password')}</button>
      ${isSelf ? '' : `<button class="btn ${active ? 'btn-danger' : ''}" type="button" onclick="toggleAccountantProfileStatus()">${icon(active ? 'x' : 'check')} ${active ? t('deactivate_accountant') : t('activate_accountant')}</button>`}
    </div>`;
  if (isSelf) renderQrProfileCard(document.getElementById('accountantMyQrCard'), profile);
}

function openAccountantProfileEdit() {
  if (!accountantProfileData) return;
  if (String((Api.user || {}).role || '').toLowerCase() !== 'accountant') {
    closeModal('accountantProfileModal');
    if (typeof openAccountantModal === 'function') openAccountantModal(accountantProfileData.id);
    return;
  }
  document.getElementById('accountantSelfPhone').value =
    accountantProfileData.phone || accountantProfileData.phone_number || '';
  document.getElementById('accountantSelfProfilePicture').value =
    accountantProfileData.profile_picture || accountantProfileData.avatar_url || '';
  openModal('accountantSelfEditModal');
}

function openAccountantProfilePassword() {
  if (String((Api.user || {}).role || '').toLowerCase() !== 'accountant') {
    closeModal('accountantProfileModal');
    if (typeof openAccountantPasswordModal === 'function') {
      openAccountantPasswordModal(accountantProfileData.id);
    }
    return;
  }
  document.getElementById('accountantSelfCurrentPassword').value = '';
  document.getElementById('accountantSelfNewPassword').value = '';
  document.getElementById('accountantSelfConfirmPassword').value = '';
  openModal('accountantSelfPasswordModal');
}

async function submitAccountantSelfProfile() {
  const phone = document.getElementById('accountantSelfPhone').value.trim();
  const profilePicture = document.getElementById('accountantSelfProfilePicture').value.trim();
  try {
    const result = await Api.put('/api/accountant/profile', {
      phone,
      profile_picture: profilePicture,
      avatar_url: profilePicture
    });
    const current = Api.user || {};
    Api.user = {
      ...current,
      phone,
      profile_picture: profilePicture,
      avatar_url: profilePicture
    };
    updateAccountantSidebarProfile(Api.user);
    closeModal('accountantSelfEditModal');
    toast(t('success_update'));
    await openAccountantProfile();
  } catch (error) {
    toast(error.message, 'error');
  }

  function updateAccountantSidebarProfile(user) {
    const profileAvatar = document.querySelector('.sidebar-profile .profile-avatar');
    if (profileAvatar) {
      profileAvatar.outerHTML = accountantProfileAvatarMarkup(user, 'sidebar-avatar');
    }
    const name = document.querySelector('.sidebar-profile .uname');
    if (name) name.textContent = user.full_name || user.fullName || user.name || user.username || user.email || 'User';
  }
}

async function submitAccountantSelfPassword() {
  const currentPassword = document.getElementById('accountantSelfCurrentPassword').value;
  const newPassword = document.getElementById('accountantSelfNewPassword').value;
  const confirmPassword = document.getElementById('accountantSelfConfirmPassword').value;
  if (newPassword.length < 6) {
    toast(t('password_requirements') || 'Password must be at least 6 characters', 'warning');
    return;
  }
  if (newPassword !== confirmPassword) {
    toast(I18n.lang === 'km' ? 'ពាក្យសម្ងាត់មិនត្រូវគ្នា' : 'Passwords do not match', 'warning');
    return;
  }
  try {
    await Api.post('/api/auth/change-password', {
      current_password: currentPassword,
      new_password: newPassword
    });
    closeModal('accountantSelfPasswordModal');
    toast(t('success_update'));
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function toggleAccountantProfileStatus() {
  if (!accountantProfileData) return;
  const isActive = accountantProfileData.is_active === false;
  const confirmed = await confirmDialog(t('confirm'));
  if (!confirmed) return;
  try {
    await Api.post(`/api/accountants/${encodeURIComponent(accountantProfileData.id)}/status`, {
      is_active: isActive
    });
    toast(t('success_update'));
    await openAccountantProfile(accountantProfileData.id);
  } catch (error) {
    toast(error.message, 'error');
  }
}
