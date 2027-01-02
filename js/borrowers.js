/* Borrowers management page */
let borrowersPage = 1, borrowersLimit = 20;
let borrowersSearch = '', borrowersSortBy = 'created_at', borrowersSortOrder = 'desc';
let borrowerCoOptionsPromise = Promise.resolve();

const isOwnerUser = () => ['owner', 'admin'].includes(String((Api.user || {}).role || '').toLowerCase());
const canEditBorrowers = () => ['owner', 'admin', 'co', 'staff', 'credit_officer'].includes(String((Api.user || {}).role || '').toLowerCase());

async function loadBorrowerCoOptions() {
  const select = document.getElementById('bCoId');
  if (!select) return;
  const res = await Api.get('/api/cos');
  select.innerHTML = `<option value="">${t('owner_portfolio')}</option>` +
    res.data.filter(co => co.is_active && ['co', 'staff'].includes(co.role))
      .map(co => `<option value="${esc(co.id)}">${esc(co.full_name)}</option>`).join('');
}

function buildBorrowersLayout() {
  document.getElementById('pageTitle').textContent = t('borrowers');
  const c = document.getElementById('pageContent');
  const coAssignmentField = isOwnerUser() ? `
            <div class="form-group" id="bCoAssignmentGroup"><label>${t('assigned_co')}</label><select name="co_id" id="bCoId" class="form-control"><option value="">${t('owner_portfolio')}</option></select></div>` : '';
  if (c) c.innerHTML = `
    <div class="toolbar">
      <div class="search-box"><input type="text" id="bSearch" class="form-control" placeholder="${t('search')}" value="${esc(borrowersSearch)}">${icon('search')}</div>
      <select class="form-control" id="bSort"><option value="created_at_desc">${t('created_date')} ↓</option><option value="created_at_asc">${t('created_date')} ↑</option><option value="full_name_asc">${t('full_name')} A-Z</option><option value="full_name_desc">${t('full_name')} Z-A</option></select>
      <button class="btn" onclick="openBorrowerModal()">${icon('plus')} ${t('add_borrower')}</button>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>${t('full_name')}</th><th>${t('phone')}</th><th>${t('email')}</th><th>${t('address')}</th><th>${t('national_id')}</th><th>${t('created_date')}</th><th>${t('actions')}</th></tr></thead>
      <tbody id="bTableBody"></tbody>
    </table></div>
    <div class="pagination" id="bPagination"></div>

    <div class="modal-backdrop" id="borrowerModal">
      <div class="modal">
        <div class="modal-header"><h3>${icon('users')} <span id="bModalTitle"></span></h3><button class="icon-btn" onclick="closeModal('borrowerModal')">${icon('x')}</button></div>
        <div class="modal-body">
          <form id="bForm">
            <input type="hidden" name="id" id="bId">
            <div class="form-group"><label>${t('full_name')} <span class="req">*</span></label><input type="text" name="full_name" class="form-control" required></div>
            <div class="form-group"><label>${t('phone')} <span class="req">*</span></label><input type="text" name="phone_number" class="form-control" required></div>
            <div class="form-group"><label>${t('email')}</label><input type="email" name="email" class="form-control"></div>
            <div class="form-group"><label>${t('address')}</label><textarea name="address" class="form-control" rows="2"></textarea></div>
            <div class="form-group"><label>${t('national_id')}</label><input type="text" name="national_id" class="form-control"></div>
            ${coAssignmentField}
            <div class="form-group"><label>${t('notes')}</label><textarea name="notes" class="form-control" rows="2"></textarea></div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick="closeModal('borrowerModal')">${t('cancel')}</button>
          <button class="btn" onclick="saveBorrower()">${t('save')}</button>
        </div>
      </div>
    </div>

  `;

  document.getElementById('bSearch').oninput = debounce(() => { borrowersSearch = document.getElementById('bSearch').value; borrowersPage = 1; loadBorrowers(); }, 300);
  document.getElementById('bSort').onchange = () => { const [f, o] = document.getElementById('bSort').value.split('_'); borrowersSortBy = f; borrowersSortOrder = o; borrowersPage = 1; loadBorrowers(); };
  document.addEventListener('click', event => {
    const trigger = event.target.closest('.borrower-history-trigger');
    if (trigger) {
      const id = trigger.dataset.borrowerId;
      window.openBorrowerProfile(id);
    }
  });
  if (isOwnerUser()) {
    borrowerCoOptionsPromise = loadBorrowerCoOptions().catch(error => {
      toast(error.message, 'error');
    });
  }
}

async function loadBorrowers() {
  const body = document.getElementById('bTableBody');
  if (body) body.innerHTML = `<tr><td colspan="7"><div class="empty-state">${icon('clock')}</div></td></tr>`;
  try {
    const params = new URLSearchParams({ page: borrowersPage, limit: borrowersLimit, search: borrowersSearch, sortBy: borrowersSortBy, sortOrder: borrowersSortOrder });
    const res = await Api.get(`/api/borrowers?${params}`);
    const rows = res.data;
    if (!rows.length) { if (body) body.innerHTML = `<tr><td colspan="7"><div class="empty-state">${icon('users')}<h4>${t('no_data')}</h4></div></td></tr>`; }
    else if (body) body.innerHTML = rows.map(r => `
      <tr>
        <td data-label="${esc(t('full_name'))}"><button class="cell-name borrower-history-trigger" type="button" data-borrower-id="${esc(r.id)}">${esc(r.full_name)}</button></td>
        <td data-label="${esc(t('phone'))}">${esc(r.phone_number)}</td>
        <td data-label="${esc(t('email'))}">${esc(r.email || '-')}</td>
        <td data-label="${esc(t('address'))}" style="max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.address || '-')}</td>
        <td data-label="${esc(t('national_id'))}">${esc(r.national_id || '-')}</td>
        <td data-label="${esc(t('date'))}">${fmtDate(r.created_at)}</td>
        <td data-label="${esc(t('actions'))}"><div class="row-actions">
          ${canEditBorrowers() ? `<button class="action-btn" onclick="openBorrowerModal('${esc(r.id)}')" title="${t('edit')}">${icon('edit')}</button>` : ''}
          ${isOwnerUser() ? `<button class="action-btn danger" onclick="deleteBorrower('${esc(r.id)}', '${esc(r.full_name)}')" title="${t('delete')}">${icon('trash')}</button>` : ''}
        </div></td>
      </tr>`).join('');
    renderPagination('bPagination', res.pagination, loadBorrowers);
  } catch (e) {
    if (body) body.innerHTML = `<tr><td colspan="7"><div class="empty-state">${icon('alert')}<h4>${esc(e.message)}</h4></div></td></tr>`;
  }
}

async function openBorrowerModal(id) {
  const f = document.getElementById('bForm');
  f.reset();
  document.getElementById('bModalTitle').textContent = id ? t('edit') + ' ' + t('borrower') : t('add_borrower');
  document.getElementById('bId').value = id || '';
  if (isOwnerUser()) await borrowerCoOptionsPromise;
  if (id) {
    try {
      const res = await Api.get(`/api/borrowers/${id}`);
      const d = res.data;
      f.full_name.value = d.full_name;
      f.phone_number.value = d.phone_number;
      f.email.value = d.email || '';
      f.address.value = d.address || '';
      f.national_id.value = d.national_id || '';
      f.notes.value = d.notes || '';
      if (isOwnerUser()) f.co_id.value = d.co_id || '';
    } catch (error) {
      toast(error.message, 'error');
      return;
    }
  }
  openModal('borrowerModal');
}

async function saveBorrower() {
  const f = document.getElementById('bForm');
  const data = Object.fromEntries(new FormData(f).entries());
  const id = data.id; delete data.id;
  try {
    if (id) await Api.put(`/api/borrowers/${id}`, data);
    else await Api.post('/api/borrowers', data);
    toast(t(id ? 'success_update' : 'success_create'));
    closeModal('borrowerModal');
    loadBorrowers();
  } catch (e) { toast(e.message, 'error'); }
}

async function deleteBorrower(id, name) {
  if (!await confirmDialog(`${t('delete_confirm')} "${esc(name)}"?`)) return;
  try { await Api.del(`/api/borrowers/${id}`); toast(t('success_delete')); loadBorrowers(); }
  catch (e) { toast(e.message, 'error'); }
}

function onLanguageChanged() {
  document.getElementById('pageTitle').textContent = t('borrowers');
  loadBorrowers();
}

function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  if (!requireAuth()) return;
  if (isOwnerUser()) {
    location.href = 'dashboard.html';
    return;
  }
  mountGlobals();
  renderLayout('borrowers');
  buildBorrowersLayout();
  loadBorrowers();
});
