const isOwnerUser = () => ['owner', 'admin'].includes((Api.user || {}).role);
let loadedCOs = [];
let loadedCapitalRequests = [];
let capitalRequestsLoaded = false;
let loadedPendingLoans = [];
let loadedHandovers = [];
let coSearchTerm = '';
let coProvince = '';
let coPage = 1;
const CO_PAGE_SIZE = 5;

function prepareCOManagementUI() {
  const grid = document.querySelector('.kpi-grid');
  grid?.classList.add('co-kpi-grid');
  grid?.querySelectorAll(':scope > .card').forEach((card, index) => {
    card.classList.add('kpi-card', 'co-kpi-card');
    card.style.setProperty('--kpi-accent', ['#2563EB', '#D97706', '#7C3AED', '#059669'][index] || '#4F46E5');
    card.querySelector(':scope > div:first-child')?.classList.add('co-kpi-icon');
  });
  const dailyCollectionsLabel = document.getElementById('statPendingHandover')?.previousElementSibling;
  if (dailyCollectionsLabel) {
    dailyCollectionsLabel.dataset.i18n = 'daily_collections';
    dailyCollectionsLabel.textContent = t('daily_collections');
  }

  const toolbar = document.querySelector('#sectionHeaderTitle')?.parentElement;
  if (toolbar) {
    toolbar.classList.add('co-toolbar-shell');
    const actions = toolbar.querySelector(':scope > div');
    actions?.classList.add('co-toolbar');
    const count = document.createElement('span');
    count.id = 'coCountBadge';
    count.className = 'co-count-badge';
    count.textContent = t('co_count_summary', { total: 0 });
    toolbar.querySelector('#sectionHeaderTitle')?.after(count);

    const province = document.createElement('select');
    province.id = 'coProvinceFilter';
    province.className = 'co-province-filter';
    province.setAttribute('aria-label', t('province_filter'));
    province.innerHTML = `<option value="">${esc(t('all_provinces'))}</option>`;
    const provinceControl = document.createElement('div');
    provinceControl.className = 'co-province-control';
    provinceControl.innerHTML = '<svg class="co-toolbar-field-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>';
    provinceControl.appendChild(province);

    const search = document.createElement('input');
    search.type = 'search';
    search.id = 'coSearch';
    search.className = 'co-search';
    search.placeholder = t('co_search_placeholder');
    search.dataset.i18nPlaceholder = 'co_search_placeholder';
    search.setAttribute('aria-label', t('co_search_aria'));
    search.dataset.i18nAriaLabel = 'co_search_aria';
    const searchControl = document.createElement('div');
    searchControl.className = 'co-search-control';
    searchControl.innerHTML = '<svg class="co-toolbar-field-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';
    searchControl.appendChild(search);
    actions?.prepend(provinceControl, searchControl);
    search.addEventListener('input', () => { coSearchTerm = search.value.trim().toLocaleLowerCase(); coPage = 1; renderCOData(); });
    province.addEventListener('change', () => { coProvince = province.value; coPage = 1; renderCOData(); });

    const createButton = document.getElementById('btnAddCO');
    createButton?.classList.add('co-primary-action');
    document.getElementById('btnRequestCapital')?.remove();
  }

  const tableCard = document.getElementById('coTableBody')?.closest('.card');
  if (tableCard) {
    tableCard.classList.add('co-table-card');
    const table = tableCard.querySelector('table');
    table?.classList.add('co-performance-table');
    const wrap = document.createElement('div');
    wrap.className = 'co-table-wrap';
    table?.before(wrap);
    if (table) wrap.appendChild(table);
    const mobileList = document.createElement('div');
    mobileList.id = 'coMobileCardList';
    mobileList.className = 'co-mobile-card-list';
    wrap.before(mobileList);
    const footer = document.createElement('footer');
    footer.className = 'co-pagination';
    footer.innerHTML = `<span id="coPaginationSummary"></span><nav id="coPaginationControls" aria-label="${esc(t('co_table_pages'))}"></nav>`;
    tableCard.appendChild(footer);
  }

  document.getElementById('coPaginationControls')?.addEventListener('click', event => {
    const button = event.target.closest('[data-co-page]');
    if (!button) return;
    coPage = Number(button.dataset.coPage) || 1;
    renderCOData();
  });
}

function coInitials(name) {
  return String(name || 'CO').trim().split(/\s+/).slice(0, 2).map(part => part[0] || '').join('').toUpperCase();
}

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
    capitalRequestsLoaded = true;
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

function renderCODataBase() {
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
  document.getElementById('statPendingHandover').textContent = handovers.length;

  const coBody = document.getElementById('coTableBody');
  const coTableCard = coBody.closest('.card');
  if (!isOwnerUser()) {
    coTableCard.style.display = 'none';
  } else {
    coTableCard.style.display = '';
    coBody.innerHTML = cos.length ? cos.map(c => `
      <tr style="border-bottom:1px solid var(--border,#e2e8f0);">
        <td style="padding:.85rem;"><strong>${esc(c.full_name)}</strong><div style="font-size:.8rem;color:var(--text-muted);">${esc(c.phone_number || c.email || '')}</div></td>
        <td style="padding:.85rem;"><span style="display:inline-flex;align-items:center;gap:5px;padding:.25rem .6rem;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-size:var(--fs-meta,.8125rem);"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>${esc(localizedCOValue(c.province))} • ${esc(localizedCOValue(c.district))}</span><div style="font-size:var(--fs-meta,.8125rem);color:var(--text-muted);margin-top:.25rem;">${esc(c.zone_area || '')}</div></td>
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

function renderCOData() {
  renderCODataBase();
  if (!isOwnerUser()) return;

  const provinceSelect = document.getElementById('coProvinceFilter');
  if (provinceSelect) {
    const selected = coProvince;
    const provinces = [...new Set(loadedCOs.map(co => String(co.province || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    provinceSelect.setAttribute('aria-label', t('province_filter'));
    provinceSelect.innerHTML = `<option value="">${esc(t('all_provinces'))}</option>` + provinces.map(value => `<option value="${esc(value)}">${esc(localizedCOValue(value))}</option>`).join('');
    provinceSelect.value = provinces.includes(selected) ? selected : '';
    coProvince = provinceSelect.value;
  }

  const normalizedProvince = value => String(value || '').trim().toLocaleLowerCase();
  const filtered = loadedCOs.filter(co => {
    const haystack = [co.full_name, co.employee_id, co.username, co.phone, co.phone_number, co.email].join(' ').toLocaleLowerCase();
    return (!coSearchTerm || haystack.includes(coSearchTerm)) && (!coProvince || normalizedProvince(co.province) === normalizedProvince(coProvince));
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / CO_PAGE_SIZE));
  coPage = Math.min(coPage, pageCount);
  const first = (coPage - 1) * CO_PAGE_SIZE;
  const pageItems = filtered.slice(first, first + CO_PAGE_SIZE);
  const countBadge = document.getElementById('coCountBadge');
  if (countBadge) countBadge.textContent = t('co_count_summary', { total: filtered.length });

  const tbody = document.getElementById('coTableBody');
  if (tbody) tbody.innerHTML = pageItems.length ? pageItems.map(co => {
    const code = co.employee_id || co.username || 'CO';
    const province = localizedCOValue(co.province);
    const contactDetails = [co.email || co.username, co.phone || co.phone_number].filter(Boolean).join(' · ');
    const locationDetails = [localizedCOValue(co.district), co.zone_area].filter(value => value && value !== '-').join(' · ');
    return `<tr>
      <td data-label="${esc(t('co_name'))}"><div class="co-name-cell"><span class="co-avatar" aria-hidden="true">${esc(coInitials(co.full_name))}</span><span class="co-name-copy"><strong title="${esc(co.full_name || '')}">${esc(co.full_name || '-')} <span class="co-name-code">(${esc(code)})</span></strong><small class="co-meta">${esc(contactDetails || code)}</small></span></div></td>
      <td data-label="${esc(t('province'))}"><span class="co-location"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="1.75" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg><span title="${esc(province)}">${esc(province)}</span></span>${locationDetails ? `<small class="co-location-detail">${esc(locationDetails)}</small>` : ''}</td>
      <td data-label="${esc(t('capital_limit'))}"><span class="co-usd">$${Number(co.capital_limit_usd || 0).toLocaleString()}</span><small class="co-khr">៛${Number(co.capital_limit_khr || 0).toLocaleString()}</small></td>
      <td data-label="${esc(t('customers'))}">${Number(co.total_borrowers || 0).toLocaleString()}</td>
      <td data-label="${esc(t('active_overdue'))}"><span class="co-loan-active">${Number(co.active_loans || 0)} ${esc(t('co_active'))}</span> / <span class="co-loan-late">${Number(co.overdue_loans || 0)} ${esc(t('co_overdue'))}</span></td>
      <td data-label="${esc(t('capital_used'))}"><span class="co-usd">$${Number(co.active_principal_usd || 0).toLocaleString()}</span><small class="co-khr">៛${Number(co.active_principal_khr || 0).toLocaleString()}</small></td>
      <td data-label="${esc(t('status'))}"><span class="co-status ${co.is_active ? 'active' : 'inactive'}"><i aria-hidden="true"></i>${co.is_active ? esc(t('co_active')) : esc(t('co_disabled'))}</span></td>
      <td data-label="${esc(t('actions'))}"><div class="co-actions"><button class="co-row-button" type="button" onclick="openEditCOModal('${esc(co.id)}')">${esc(t('edit'))}</button><button class="co-row-button ${co.is_active ? 'is-disable' : 'is-enable'}" type="button" onclick="toggleCOStatus('${esc(co.id)}', ${!co.is_active})">${co.is_active ? esc(t('co_disable')) : esc(t('co_enable'))}</button></div></td>
    </tr>`;
  }).join('') : `<tr><td colspan="8" class="co-empty-state">${esc(t('co_no_records'))}</td></tr>`;

  const mobileList = document.getElementById('coMobileCardList');
  if (mobileList) mobileList.innerHTML = pageItems.length ? pageItems.map(co => {
    const employeeCode = co.employee_id || co.username || 'CO';
    const accountCode = co.username || employeeCode;
    const email = co.email || co.username || '-';
    const phone = co.phone || co.phone_number || '-';
    const capitalUsd = Number(co.capital_limit_usd || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const capitalKhr = Number(co.capital_limit_khr || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `<article class="co-mobile-card">
      <header class="co-mobile-card-header">
        <div class="co-mobile-card-identity">
          <span class="co-mobile-avatar" aria-hidden="true">${esc(coInitials(co.full_name))}</span>
          <span class="co-mobile-card-copy">
            <strong>${esc(co.full_name || '-')} (${esc(employeeCode)})</strong>
            <small>${esc(accountCode)}</small>
          </span>
        </div>
        <span class="co-mobile-status ${co.is_active ? 'active' : 'inactive'}"><i aria-hidden="true"></i>${co.is_active ? esc(t('co_active')) : esc(t('co_disabled'))}</span>
      </header>
      <div class="co-mobile-card-details">
        <div class="co-mobile-detail"><span>${esc(t('email'))}</span><strong>${esc(email)}</strong></div>
        <div class="co-mobile-detail"><span>${esc(t('phone'))}</span><strong>${esc(phone)}</strong></div>
        <div class="co-mobile-detail co-mobile-capital"><span>${esc(t('capital_limit'))}</span><strong><span>$${capitalUsd} USD</span><small>៛${capitalKhr} KHR</small></strong></div>
      </div>
      <div class="co-mobile-card-actions">
        <button class="co-mobile-action edit" type="button" onclick="openEditCOModal('${esc(co.id)}')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>${esc(t('edit'))}</button>
        <button class="co-mobile-action ${co.is_active ? 'disable' : 'enable'}" type="button" onclick="toggleCOStatus('${esc(co.id)}', ${!co.is_active})"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"/></svg>${co.is_active ? esc(t('co_disable')) : esc(t('co_enable'))}</button>
      </div>
    </article>`;
  }).join('') : `<div class="co-mobile-empty">${esc(t('co_no_records'))}</div>`;

  const summary = document.getElementById('coPaginationSummary');
  if (summary) summary.textContent = t('co_pagination_summary', {
    start: filtered.length ? first + 1 : 0,
    end: Math.min(first + CO_PAGE_SIZE, filtered.length),
    total: filtered.length
  });
  const controls = document.getElementById('coPaginationControls');
  if (controls) {
    let pages;
    if (pageCount <= 5) {
      pages = Array.from({ length: pageCount }, (_, index) => index + 1);
    } else if (coPage <= 2) {
      pages = [1, 2, 3, 'ellipsis', pageCount];
    } else if (coPage >= pageCount - 1) {
      pages = [1, 'ellipsis', pageCount - 2, pageCount - 1, pageCount];
    } else {
      const firstWindowPage = Math.max(2, coPage - 1);
      const lastWindowPage = Math.min(pageCount - 1, coPage + 1);
      pages = [1];
      if (firstWindowPage > 2) pages.push('ellipsis');
      for (let page = firstWindowPage; page <= lastWindowPage; page += 1) pages.push(page);
      if (lastWindowPage < pageCount - 1) pages.push('ellipsis');
      pages.push(pageCount);
    }

    controls.setAttribute('aria-label', t('co_table_pages'));
    controls.innerHTML = `<button type="button" data-co-page="${Math.max(1, coPage - 1)}" aria-label="${esc(t('previous_page'))}" ${coPage === 1 ? 'disabled' : ''}>‹</button>${pages.map(page => page === 'ellipsis'
      ? '<span class="co-page-ellipsis">…</span>'
      : `<button type="button" data-co-page="${page}" class="${page === coPage ? 'is-current' : ''}" aria-current="${page === coPage ? 'page' : 'false'}">${page}</button>`).join('')}<button type="button" data-co-page="${Math.min(pageCount, coPage + 1)}" aria-label="${esc(t('next_page'))}" ${coPage === pageCount ? 'disabled' : ''}>›</button>`;
  }
}

function onLanguageChanged() {
  I18n.apply();
  const titleKey = isCapitalRequestsView()
    ? 'capital_requests'
    : isOwnerUser() ? 'co_management' : 'co_workspace';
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
  const search = document.getElementById('coSearch');
  if (search) {
    search.placeholder = t('co_search_placeholder');
    search.setAttribute('aria-label', t('co_search_aria'));
  }
  renderCOData();
  updateCOPageView();
}

function isCapitalRequestsView() {
  return isOwnerUser() && window.location.hash === '#capital-requests';
}

function updateCOPageView(scrollToRequests = false) {
  const showCapitalRequests = isCapitalRequestsView();
  const content = document.getElementById('pageContent');
  const capitalSection = document.getElementById('capitalRequestsSection');
  if (content && capitalSection) {
    Array.from(content.children).forEach(child => {
      child.hidden = showCapitalRequests && child !== capitalSection;
    });
  }

  const titleKey = showCapitalRequests
    ? 'capital_requests'
    : isOwnerUser() ? 'co_management' : 'co_workspace';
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

  const activeHref = showCapitalRequests ? 'cos.html#capital-requests' : 'cos.html';
  document.querySelectorAll('.side-nav .nav-link[href="cos.html"], .side-nav .nav-link[href="cos.html#capital-requests"]')
    .forEach(link => link.classList.toggle('active', link.getAttribute('href') === activeHref));

  if (showCapitalRequests && scrollToRequests) {
    window.setTimeout(() => {
      if (isCapitalRequestsView()) {
        capitalSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 0);
  }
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
  prepareCOManagementUI();

  if (!isOwnerUser()) {
    const btnAdd = document.getElementById('btnAddCO');
    if (btnAdd) btnAdd.style.display = 'none';
  } else {
    const btnReq = document.getElementById('btnRequestCapital');
    if (btnReq) btnReq.style.display = 'none';
  }
  onLanguageChanged();
  updateCOPageView(true);
  window.addEventListener('hashchange', () => {
    updateCOPageView(true);
    if (isCapitalRequestsView() && !capitalRequestsLoaded) loadCOData();
  });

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
});
