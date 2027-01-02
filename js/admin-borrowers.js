(function () {
  const isKm = () => (window.I18n && I18n.lang === 'km');
  const txt = (km, en) => (isKm() ? km : en);
  const unassigned = () => txt('មិនទាន់កំណត់', 'Unassigned');

  let searchTimer = null;

  function statusPill(status) {
    if (['late', 'risk', 'warning'].includes(status)) return `<span class="ab-pill overdue">${txt('Late / Overdue', 'Late / Overdue')}</span>`;
    if (['none', 'no_history'].includes(status)) return `<span class="ab-pill none">${txt('No history', 'No history')}</span>`;
    if (status === 'overdue') return `<span class="ab-pill overdue">${txt('យឺតកំណត់', 'Overdue')}</span>`;
    if (status === 'active') return `<span class="ab-pill active">${txt('សកម្ម', 'Active')}</span>`;
    return `<span class="ab-pill good">${txt('ល្អ / ទៀងទាត់', 'Good / On-Time')}</span>`;
  }

  function applyLabels() {
    const title = document.getElementById('pageTitle');
    if (title) title.textContent = txt('អ្នកខ្ចី', 'Borrowers');
    const set = (id, km, en) => { const el = document.getElementById(id); if (el) el.textContent = txt(km, en); };
    set('abKpiTotalLabel', 'អ្នកខ្ចីសរុប', 'Total Borrowers');
    set('abKpiActiveLabel', 'អ្នកខ្ចីសកម្ម', 'Active Borrowers');
    set('abKpiGoodLabel', 'សងទៀងទាត់ / ល្អ', 'Good / On-Time');
    set('abKpiOverdueLabel', 'យឺតកំណត់ / ហួសកាល', 'Late / Overdue');
    set('abThBorrower', 'ឈ្មោះអ្នកខ្ចី & ទូរស័ព្ទ', 'Borrower & Phone');
    set('abThCo', 'មន្ត្រី CO', 'CO Officer');
    set('abThAcc', 'គណនេយ្យករ (Accountant)', 'Accountant');
    set('abThLoans', 'ចំនួនដងខ្ចី', 'Total Loans');
    set('abThRepay', 'ការសងប្រាក់', 'Repayments');
    set('abThStatus', 'ស្ថានភាព', 'Status');
    const s = document.getElementById('abSearch');
    if (s) s.placeholder = txt('ស្វែងរកឈ្មោះ ទូរស័ព្ទ ឬអត្តសញ្ញាណប័ណ្ណ...', 'Search name, phone, ID...');
  }

  async function loadBorrowers() {
    const tbody = document.getElementById('abTableBody');
    if (!tbody) return;
    const search = document.getElementById('abSearch').value.trim();
    const coId = document.getElementById('abCoFilter').value;
    const province = document.getElementById('abProvFilter').value;
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (coId) params.set('coId', coId);
    if (province) params.set('province', province);

    try {
      const res = await Api.get(`/api/admin/borrowers${params.toString() ? `?${params.toString()}` : ''}`);
      const rows = res.data;
      const summary = res.summary;
      if (!Array.isArray(rows) || !summary
          || !['total', 'active', 'good', 'overdue', 'total_loans', 'active_loans', 'total_repayments']
            .every(key => Number.isFinite(Number(summary[key])))) {
        throw new Error(txt('ទិន្នន័យសង្ខេបមិនត្រឹមត្រូវ', 'The borrower summary response is incomplete.'));
      }
      document.getElementById('abKpiTotal').textContent = summary.total;
      document.getElementById('abKpiActive').textContent = summary.active;
      document.getElementById('abKpiGood').textContent = summary.good;
      document.getElementById('abKpiOverdue').textContent = summary.overdue;

      if (res.filters) {
        const coSel = document.getElementById('abCoFilter');
        const selectedCo = coSel.value;
        coSel.innerHTML = `<option value="">${txt('មន្ត្រី CO ទាំងអស់', 'All CO Officers')}</option>` +
          (res.filters.cos || []).map(c => `<option value="${esc(c.id)}">${esc(c.full_name)}</option>`).join('');
        if ([...coSel.options].some(option => option.value === selectedCo)) coSel.value = selectedCo;
        const provSel = document.getElementById('abProvFilter');
        const selectedProvince = provSel.value;
        provSel.innerHTML = `<option value="">${txt('គ្រប់ខេត្តទាំងអស់', 'All Provinces')}</option>` +
          (res.filters.provinces || []).map(p => `<option value="${esc(p)}">${esc(p)}</option>`).join('');
        if ([...provSel.options].some(option => option.value === selectedProvince)) provSel.value = selectedProvince;
      }

             tbody.innerHTML = rows.length ? rows.map(b => `
        <tr data-borrower-row="${esc(b.id)}">
          <td data-label="${txt('ឈ្មោះអ្នកខ្ចី', 'Borrower')}">
            <button type="button" class="ab-borrower-link" onclick="openBorrowerProfile('${esc(b.id)}')">${esc(b.full_name || '-')}</button>
            <span class="ab-sub">${esc(b.phone_number || '-')}${b.national_id ? ` • ID: ${esc(b.national_id)}` : ''}</span>
          </td>
          <td data-label="${txt('មន្ត្រី CO', 'CO Officer')}">
            <strong>${esc(b.co_name || unassigned())}</strong>
            ${b.co_province ? `<span class="ab-sub">${esc(b.co_province)}</span>` : ''}
          </td>
          <td data-label="${txt('គណនេយ្យករ', 'Accountant')}">${esc(b.accountant_name || unassigned())}</td>
          <td data-label="${txt('ចំនួនដងខ្ចី', 'Total Loans')}" style="text-align:right;font-weight:700;">${Number(b.total_loans)} <span class="ab-sub">${txt(`សកម្ម ${b.active_loans}`, `${b.active_loans} active`)}</span></td>
          <td data-label="${txt('ការសងប្រាក់', 'Repayments')}" style="text-align:right;font-weight:700;">${Number(b.total_repayments)} ${txt('ដង', 'times')}</td>
          <td data-label="${txt('ស្ថានភាព', 'Status')}">${statusPill(b.reliability_status || b.computed_status)}</td>
        </tr>
      `).join('') : `<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--text-muted);">${txt('មិនទាន់មានទិន្នន័យអ្នកខ្ចីទេ', 'No borrowers found')}</td></tr>`;
    } catch (err) {
      ['abKpiTotal', 'abKpiActive', 'abKpiGood', 'abKpiOverdue'].forEach(id => {
        document.getElementById(id).textContent = '—';
      });
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:2rem;color:#dc2626;">${esc(err.message || 'Failed to load borrowers')}</td></tr>`;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    if (!requireAuth()) return;
    if (!['admin', 'owner'].includes((Api.user || {}).role)) {
      location.href = 'borrowers.html';
      return;
    }
    mountGlobals();
    renderLayout('borrowers');
    const content = document.getElementById('pageContent');
    const tpl = document.getElementById('adminBorrowersTemplate');
    if (content && tpl) content.appendChild(tpl.content.cloneNode(true));
    applyLabels();
    loadBorrowers();

    document.getElementById('abSearch').oninput = () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(loadBorrowers, 260);
    };
    document.getElementById('abCoFilter').onchange = loadBorrowers;
    document.getElementById('abProvFilter').onchange = loadBorrowers;
    if (window.I18n && typeof I18n.onChange === 'function') {
      I18n.onChange(() => { applyLabels(); loadBorrowers(); });
    }
  });
})();
