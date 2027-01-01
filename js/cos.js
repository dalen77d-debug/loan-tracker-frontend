const isOwnerUser = () => ['owner', 'admin'].includes((Api.user || {}).role);
let loadedCOs = [];
let loadedCapitalRequests = [];
let loadedPendingLoans = [];
let loadedHandovers = [];

function openCOModal() { document.getElementById('coModal').style.display = 'flex'; }
function openEditCOModal(id) {
  const co = loadedCOs.find(item => item.id === id);
  if (!co) return;
  document.getElementById('editCoId').value = co.id;
  document.getElementById('editCoFullName').value = co.full_name || '';
  document.getElementById('editCoPhone').value = co.phone || co.phone_number || '';
  document.getElementById('editCoProvince').value = co.province || '';
  document.getElementById('editCoDistrict').value = co.district || '';
  document.getElementById('editCoZone').value = co.zone_area || '';
  document.getElementById('editCoLimitUsd').value = co.capital_limit_usd || 0;
  document.getElementById('editCoLimitKhr').value = co.capital_limit_khr || 0;
  document.getElementById('editCoModal').style.display = 'flex';
}
function openCapReqModal() { document.getElementById('capReqModal').style.display = 'flex'; }
function openHandoverModal() {
  document.getElementById('hoDate').value = new Date().toISOString().slice(0, 10);
  document.getElementById('handoverModal').style.display = 'flex';
}

async function loadCOData() {
  try {
    const capitalRequestsEndpoint = isOwnerUser()
      ? '/api/admin/capital-requests'
      : '/api/cos/capital-requests';
    const [cosRes, capRes, pendRes, hoRes] = await Promise.all([
      Api.get('/api/cos'),
      Api.get(capitalRequestsEndpoint),
      Api.get('/api/cos/pending-loans'),
      Api.get('/api/cos/handovers')
    ]);
    loadedCOs = cosRes.data || [];
    loadedCapitalRequests = capRes.data || [];
    loadedPendingLoans = pendRes.data || [];
    loadedHandovers = hoRes.data || [];
    renderCOData();
  } catch (err) {
    toast(err.message || t('error_generic'), 'error');
  }
}

function localizedCOValue(value) {
  const raw = String(value || '').trim();
  if (!raw) return '-';

  const parts = raw.split(/\s*[-–—]\s*/);
  const provinces = window.CAMBODIA_PROVINCES || [];
  const province = provinces.find(item =>
    parts.includes(item.en) || parts.includes(item.km) || item.en === raw || item.km === raw
  );
  if (province) return I18n.lang === 'en' ? province.en : province.km;

  const khmerPart = parts.find(part => /[\u1780-\u17ff]/.test(part));
  const latinPart = parts.find(part => !/[\u1780-\u17ff]/.test(part));
  if (parts.length > 1) return I18n.lang === 'en' ? latinPart || raw : khmerPart || raw;
  return raw;
}

function renderCOData() {
  if (!document.getElementById('coTableBody')) return;
  const cos = loadedCOs;
  const capReqs = loadedCapitalRequests;
  const pending = loadedPendingLoans;
  const handovers = loadedHandovers;

  if (isOwnerUser()) {
    document.getElementById('lblCard1').textContent = t('co_total_cos');
    document.getElementById('statCard1').textContent = `${cos.length}${I18n.lang === 'km' ? ` ${t('people')}` : ''}`;
  } else {
    const me = cos[0];
    const remaining = me
      ? Math.max(0, Number(me.capital_limit_usd || 0) - Number(me.active_principal_usd || 0))
      : 0;
    document.getElementById('lblCard1').textContent = t('co_remaining_limit');
    document.getElementById('statCard1').textContent = '$' + remaining.toLocaleString();
  }

  document.getElementById('statPendingLoans').textContent = pending.length;
  document.getElementById('statPendingCap').textContent = capReqs.filter(r => r.status === 'pending').length;
  document.getElementById('statPendingHandover').textContent = handovers.filter(h => h.status === 'pending').length;

  const coBody = document.getElementById('coTableBody');
  const coTableCard = coBody.closest('.card');
  if (!isOwnerUser()) {
    coTableCard.style.display = 'none';
  } else {
    coTableCard.style.display = '';
    coBody.innerHTML = cos.length ? cos.map(c => `
      <tr style="border-bottom:1px solid var(--border,#e2e8f0);">
        <td style="padding:.85rem;"><strong>${esc(c.full_name)}</strong><div style="font-size:.8rem;color:var(--text-muted);">${esc(c.phone_number || c.email || '')}</div></td>
        <td style="padding:.85rem;"><span style="display:inline-block;padding:.25rem .5rem;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-size:.8rem;">📍 ${esc(localizedCOValue(c.province))} • ${esc(localizedCOValue(c.district))}</span><div style="font-size:.8rem;color:var(--text-muted);margin-top:.25rem;">${esc(c.zone_area || '')}</div></td>
        <td style="padding:.85rem;">$${Number(c.capital_limit_usd || 0).toLocaleString()}<div style="font-size:.8rem;color:var(--text-muted);">៛${Number(c.capital_limit_khr || 0).toLocaleString()}</div></td>
        <td style="padding:.85rem;">${Number(c.total_borrowers || 0)}${I18n.lang === 'km' ? ` ${t('people')}` : ''}</td>
        <td style="padding:.85rem;"><span style="color:#2563eb;font-weight:600;">${Number(c.active_loans || 0)} ${t('co_active')}</span> / <span style="color:#dc2626;font-weight:600;">${Number(c.overdue_loans || 0)} ${t('co_overdue')}</span></td>
        <td style="padding:.85rem;">$${Number(c.active_principal_usd || 0).toLocaleString()}<div style="font-size:.8rem;color:var(--text-muted);">៛${Number(c.active_principal_khr || 0).toLocaleString()}</div></td>
        <td style="padding:.85rem;">${c.is_active ? `<span style="color:#16a34a;font-weight:600;">${t('co_active')}</span>` : `<span style="color:#dc2626;">${t('co_disabled')}</span>`}</td>
        <td style="padding:.85rem;">
          <button class="btn btn-secondary" style="padding:.3rem .6rem;font-size:.8rem;" onclick="openEditCOModal('${esc(c.id)}')">${t('edit')}</button>
          <button class="btn btn-secondary" style="padding:.3rem .6rem;font-size:.8rem;" onclick="toggleCOStatus('${esc(c.id)}', ${!c.is_active})">${c.is_active ? t('co_disable') : t('co_enable')}</button>
        </td>
      </tr>
    `).join('') : `<tr><td colspan="8" style="padding:1.5rem;text-align:center;color:var(--text-muted);">${t('co_no_records')}</td></tr>`;
  }

  const capBody = document.getElementById('capReqBody');
  capBody.innerHTML = capReqs.length ? capReqs.map(r => `
    <tr style="border-bottom:1px solid var(--border,#e2e8f0);">
      <td style="padding:.75rem;">${String(r.created_at || '').slice(0, 10)}</td>
      <td style="padding:.75rem;font-weight:600;">${esc(r.co_name || '-')}</td>
      <td style="padding:.75rem;font-weight:600;color:#2563eb;">$${Number(r.amount_usd || 0).toLocaleString()}</td>
      <td style="padding:.75rem;">៛${Number(r.amount_khr || 0).toLocaleString()}</td>
      <td style="padding:.75rem;">${esc(r.purpose || '-')}</td>
      <td style="padding:.75rem;">
        ${r.status === 'approved' ? `<span style="color:#16a34a;font-weight:600;">${t('approved_capital')}</span>`
          : r.status === 'rejected' ? `<span style="color:#dc2626;font-weight:600;">${t('rejected')}</span>`
          : `<span style="color:#d97706;font-weight:600;">${t('pending_owner_approval')}</span>`}
      </td>
      <td style="padding:.75rem;">
        ${isOwnerUser() && r.status === 'pending' ? `
          <button class="btn btn-primary" style="padding:.3rem .65rem;font-size:.8rem;" onclick="decideCapital('${esc(r.id)}','approved')">${t('approve_capital')}</button>
          <button class="btn btn-danger" style="padding:.3rem .65rem;font-size:.8rem;" onclick="decideCapital('${esc(r.id)}','rejected')">${t('reject')}</button>
        ` : esc(r.decided_by_name || (r.status === 'pending' ? t('pending') : '-'))}
      </td>
    </tr>
  `).join('') : `<tr><td colspan="7" style="padding:1rem;text-align:center;color:var(--text-muted);">${t('co_no_capital_requests')}</td></tr>`;

  const pendingBody = document.getElementById('pendingLoansBody');
  pendingBody.innerHTML = pending.length ? pending.map(loan => `
    <tr style="border-bottom:1px solid var(--border,#e2e8f0);">
      <td style="padding:.75rem;font-weight:600;">${esc(loan.loan_id)}</td>
      <td style="padding:.75rem;">${esc(loan.co_name || '-')}</td>
      <td style="padding:.75rem;">${esc(loan.borrower_name || '-')}</td>
      <td style="padding:.75rem;font-weight:600;">${esc(loan.currency_symbol || '')}${Number(loan.principal_amount || 0).toLocaleString()}</td>
      <td style="padding:.75rem;">${String(loan.due_date || '').slice(0, 10)}</td>
      <td style="padding:.75rem;">
        ${isOwnerUser() ? `
          <button class="btn btn-primary" style="padding:.3rem .65rem;font-size:.8rem;" onclick="decideLoan('${esc(loan.id)}','approve')">${t('approve_loan')}</button>
          <button class="btn btn-danger" style="padding:.3rem .65rem;font-size:.8rem;" onclick="decideLoan('${esc(loan.id)}','reject')">${t('reject')}</button>
        ` : `<span style="color:#d97706;font-weight:600;">${t('pending_owner_approval')}</span>`}
      </td>
    </tr>
  `).join('') : `<tr><td colspan="6" style="padding:1rem;text-align:center;color:var(--text-muted);">${t('co_no_pending_loans')}</td></tr>`;

  const handoverBody = document.getElementById('handoverTableBody');
  handoverBody.innerHTML = handovers.length ? handovers.map(handover => `
    <tr style="border-bottom:1px solid var(--border,#e2e8f0);">
      <td style="padding:.75rem;">${String(handover.handover_date || '').slice(0, 10)}</td>
      <td style="padding:.75rem;font-weight:600;">${esc(handover.co_name || '-')}</td>
      <td style="padding:.75rem;">$${Number(handover.amount_usd || 0).toLocaleString()}</td>
      <td style="padding:.75rem;">៛${Number(handover.amount_khr || 0).toLocaleString()}</td>
      <td style="padding:.75rem;">${esc(handover.notes || '-')}</td>
      <td style="padding:.75rem;">${handover.status === 'verified' ? `<span style="color:#16a34a;font-weight:600;">${t('verified')}</span>` : `<span style="color:#d97706;font-weight:600;">${t('awaiting_verification')}</span>`}</td>
      <td style="padding:.75rem;">
        ${isOwnerUser() && handover.status === 'pending'
          ? `<button class="btn btn-primary" style="padding:.3rem .65rem;font-size:.8rem;" onclick="verifyHandover('${esc(handover.id)}')">${t('confirm_handover')}</button>`
          : esc(handover.verified_by_name || (handover.status === 'pending' ? t('pending_owner_approval') : '-'))}
      </td>
    </tr>
  `).join('') : `<tr><td colspan="7" style="padding:1rem;text-align:center;color:var(--text-muted);">${t('co_no_handovers')}</td></tr>`;
}

function onLanguageChanged() {
  I18n.apply();
  const titleKey = isOwnerUser() ? 'co_management' : 'co_workspace';
  const pageTitle = document.getElementById('pageTitle');
  if (pageTitle) {
    pageTitle.dataset.i18n = titleKey;
    pageTitle.textContent = t(titleKey);
  }
  const documentTitle = document.getElementById('documentTitle');
  if (documentTitle) {
    documentTitle.dataset.i18n = titleKey;
    documentTitle.textContent = t(titleKey);
  }
  const sectionTitleKey = isOwnerUser() ? 'co_overview_title' : 'co_workspace_title';
  const sectionTitle = document.getElementById('sectionHeaderTitle');
  if (sectionTitle) {
    sectionTitle.dataset.i18n = sectionTitleKey;
    sectionTitle.textContent = t(sectionTitleKey);
  }
  renderCOData();
}

async function toggleCOStatus(id, is_active) {
  await Api.put(`/api/cos/${id}`, { is_active });
  toast(t('co_status_updated'));
  loadCOData();
}

async function decideCapital(id, decision) {
  const reason = decision === 'rejected' ? prompt(t('co_rejection_reason'), '') : '';
  if (decision === 'rejected' && reason === null) return;
  await Api.post(`/api/admin/capital-requests/${id}/${decision === 'approved' ? 'approve' : 'reject'}`, {
    reason: reason || ''
  });
  toast(t(decision === 'approved' ? 'co_capital_approved_success' : 'co_capital_rejected_success'));
  loadCOData();
}

async function decideLoan(id, decision) {
  await Api.post(`/api/cos/loans/${id}/decision`, { decision });
  toast(t(decision === 'approve' ? 'co_loan_approved_success' : 'co_loan_rejected_success'));
  loadCOData();
}

async function verifyHandover(id) {
  await Api.post(`/api/cos/handovers/${id}/verify`, { status: 'verified' });
  toast(t('co_handover_verified_success'));
  loadCOData();
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  if (!requireAuth()) return;
  mountGlobals();
  const activeNav = isOwnerUser() ? 'co_management' : 'co_workspace';
  renderLayout(activeNav);

  const content = document.getElementById('pageContent');
  const tpl = document.getElementById('cosPageTemplate');
  if (content && tpl) content.appendChild(tpl.content.cloneNode(true));

  if (!isOwnerUser()) {
    const btnAdd = document.getElementById('btnAddCO');
    if (btnAdd) btnAdd.style.display = 'none';
  } else {
    const btnReq = document.getElementById('btnRequestCapital');
    if (btnReq) btnReq.style.display = 'none';
  }
  onLanguageChanged();

  document.getElementById('capReqForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await Api.post('/api/cos/capital-requests', {
        amount_usd: document.getElementById('reqUsd').value,
        amount_khr: document.getElementById('reqKhr').value,
        purpose: document.getElementById('reqPurpose').value
      });
      document.getElementById('capReqModal').style.display = 'none';
      e.target.reset();
      toast(t('co_capital_request_sent'));
      loadCOData();
    } catch (err) { toast(err.message || t('error_generic'), 'error'); }
  };

  document.getElementById('coForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await Api.post('/api/cos', {
        full_name: document.getElementById('coFullName').value,
        username: document.getElementById('coUsername').value,
        email: document.getElementById('coEmail').value,
        password: document.getElementById('coPassword').value,
        phone_number: document.getElementById('coPhone').value,
        province: document.getElementById('coProvince').value.trim(),
        district: document.getElementById('coDistrict').value.trim(),
        zone_area: document.getElementById('coZone').value,
        capital_limit_usd: document.getElementById('coLimitUsd').value,
        capital_limit_khr: document.getElementById('coLimitKhr').value
      });
      document.getElementById('coModal').style.display = 'none';
      e.target.reset();
      toast(t('co_created_success'));
      loadCOData();
    } catch (err) { toast(err.message || 'Failed to create CO', 'error'); }
  };

  document.getElementById('editCoForm').onsubmit = async (e) => {
    e.preventDefault();
    const id = document.getElementById('editCoId').value;
    try {
      await Api.put(`/api/cos/${id}`, {
        full_name: document.getElementById('editCoFullName').value,
        phone_number: document.getElementById('editCoPhone').value,
        province: document.getElementById('editCoProvince').value.trim(),
        district: document.getElementById('editCoDistrict').value.trim(),
        zone_area: document.getElementById('editCoZone').value,
        capital_limit_usd: document.getElementById('editCoLimitUsd').value,
        capital_limit_khr: document.getElementById('editCoLimitKhr').value
      });
      document.getElementById('editCoModal').style.display = 'none';
      toast(t('co_profile_updated_success'));
      loadCOData();
    } catch (err) { toast(err.message || 'Failed to update CO', 'error'); }
  };

  document.getElementById('handoverForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await Api.post('/api/cos/handovers', {
        handover_date: document.getElementById('hoDate').value,
        amount_usd: document.getElementById('hoUsd').value,
        amount_khr: document.getElementById('hoKhr').value,
        notes: document.getElementById('hoNotes').value
      });
      document.getElementById('handoverModal').style.display = 'none';
      e.target.reset();
      toast(t('co_handover_sent_success'));
      loadCOData();
    } catch (err) { toast(err.message || 'Failed to submit handover', 'error'); }
  };

  loadCOData();
  if (window.location.hash === '#capital-requests') {
    setTimeout(() => document.getElementById('capitalRequestsSection')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    }), 0);
  }
});