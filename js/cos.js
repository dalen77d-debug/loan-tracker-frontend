const isOwnerUser = () => ['owner', 'admin'].includes((Api.user || {}).role);
let loadedCOs = [];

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
    const cos = cosRes.data || [];
    loadedCOs = cos;
    const capReqs = capRes.data || [];
    const pending = pendRes.data || [];
    const handovers = hoRes.data || [];

    if (isOwnerUser()) {
      document.getElementById('lblCard1').textContent = 'មន្ត្រីឥណទាន (CO) សរុប';
      document.getElementById('statCard1').textContent = cos.length + ' នាក់';
    } else if (cos.length > 0) {
      const me = cos[0];
      const remUsd = Math.max(0, Number(me.capital_limit_usd || 0) - Number(me.active_principal_usd || 0));
      document.getElementById('lblCard1').textContent = 'កញ្ចប់ទុន USD នៅសល់របស់ខ្ញុំ';
      document.getElementById('statCard1').textContent = '$' + remUsd.toLocaleString();
    }

    document.getElementById('statPendingLoans').textContent = pending.length;
    document.getElementById('statPendingCap').textContent = capReqs.filter(r => r.status === 'pending').length;
    document.getElementById('statPendingHandover').textContent = handovers.filter(h => h.status === 'pending').length;

    // 1. CO Portfolio Table (Owner only)
    const coBody = document.getElementById('coTableBody');
    const coTableCard = coBody ? coBody.closest('.card') : null;
    if (!isOwnerUser() && coTableCard) {
      coTableCard.style.display = 'none';
    } else if (coBody) {
      coBody.innerHTML = cos.length ? cos.map(c => `
        <tr style="border-bottom:1px solid var(--border,#e2e8f0);">
          <td style="padding:.85rem;"><strong>${esc(c.full_name)}</strong><div style="font-size:.8rem;color:var(--text-muted);">${esc(c.phone_number || c.email)}</div></td>
          <td style="padding:.85rem;"><span style="display:inline-block;padding:.25rem .5rem;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-size:.8rem;">📍 ${esc(c.province || '-')} • ${esc(c.district || '-')}</span><div style="font-size:.8rem;color:var(--text-muted);margin-top:.25rem;">${esc(c.zone_area || '')}</div></td>
          <td style="padding:.85rem;">$${Number(c.capital_limit_usd || 0).toLocaleString()}<div style="font-size:.8rem;color:var(--text-muted);">៛${Number(c.capital_limit_khr || 0).toLocaleString()}</div></td>
          <td style="padding:.85rem;">${c.total_borrowers} នាក់</td>
          <td style="padding:.85rem;"><span style="color:#2563eb;font-weight:600;">${c.active_loans} សកម្ម</span> / <span style="color:#dc2626;font-weight:600;">${c.overdue_loans} យឺត</span></td>
          <td style="padding:.85rem;">$${Number(c.active_principal_usd || 0).toLocaleString()}<div style="font-size:.8rem;color:var(--text-muted);">៛${Number(c.active_principal_khr || 0).toLocaleString()}</div></td>
          <td style="padding:.85rem;">${c.is_active ? '<span style="color:#16a34a;font-weight:600;">សកម្ម</span>' : '<span style="color:#dc2626;">បិទគណនី</span>'}</td>
          <td style="padding:.85rem;">
            <button class="btn btn-secondary" style="padding:.3rem .6rem;font-size:.8rem;" onclick="openEditCOModal('${c.id}')">កែប្រែ</button>
            <button class="btn btn-secondary" style="padding:.3rem .6rem;font-size:.8rem;" onclick="toggleCOStatus('${c.id}', ${!c.is_active})">${c.is_active ? 'បិទគណនី' : 'បើកវិញ'}</button>
          </td>
        </tr>
      `).join('') : '<tr><td colspan="8" style="padding:1.5rem;text-align:center;color:var(--text-muted);">មិនទាន់មានទិន្នន័យ CO ទេ</td></tr>';
    }

    // 2. Capital Requests Table
    const capBody = document.getElementById('capReqBody');
    capBody.innerHTML = capReqs.length ? capReqs.map(r => `
      <tr style="border-bottom:1px solid var(--border,#e2e8f0);">
        <td style="padding:.75rem;">${String(r.created_at).slice(0, 10)}</td>
        <td style="padding:.75rem;font-weight:600;">${esc(r.co_name)}</td>
        <td style="padding:.75rem;font-weight:600;color:#2563eb;">$${Number(r.amount_usd).toLocaleString()}</td>
        <td style="padding:.75rem;">៛${Number(r.amount_khr).toLocaleString()}</td>
        <td style="padding:.75rem;">${esc(r.purpose || '-')}</td>
        <td style="padding:.75rem;">
          ${r.status === 'approved' ? '<span style="color:#16a34a;font-weight:600;">បានអនុម័តទម្លាក់ទុន</span>'
            : r.status === 'rejected' ? '<span style="color:#dc2626;font-weight:600;">បានបដិសេធ</span>'
            : '<span style="color:#d97706;font-weight:600;">រង់ចាំ Owner អនុម័ត</span>'}
        </td>
        <td style="padding:.75rem;">
          ${isOwnerUser() && r.status === 'pending' ? `
            <button class="btn btn-primary" style="padding:.3rem .65rem;font-size:.8rem;" onclick="decideCapital('${r.id}','approved')">អនុម័តទម្លាក់ទុន</button>
            <button class="btn btn-danger" style="padding:.3rem .65rem;font-size:.8rem;" onclick="decideCapital('${r.id}','rejected')">បដិសេធ</button>
          ` : esc(r.decided_by_name || (r.status === 'pending' ? 'កំពុងរង់ចាំ' : '-'))}
        </td>
      </tr>
    `).join('') : '<tr><td colspan="7" style="padding:1rem;text-align:center;color:var(--text-muted);">មិនទាន់មានសំណើសុំទុនបន្ថែមទេ</td></tr>';

    // 3. Pending Loans Table
    const pBody = document.getElementById('pendingLoansBody');
    pBody.innerHTML = pending.length ? pending.map(l => `
      <tr style="border-bottom:1px solid var(--border,#e2e8f0);">
        <td style="padding:.75rem;font-weight:600;">${esc(l.loan_id)}</td>
        <td style="padding:.75rem;">${esc(l.co_name || '-')}</td>
        <td style="padding:.75rem;">${esc(l.borrower_name)}</td>
        <td style="padding:.75rem;font-weight:600;">${esc(l.currency_symbol)}${Number(l.principal_amount).toLocaleString()}</td>
        <td style="padding:.75rem;">${String(l.due_date).slice(0, 10)}</td>
        <td style="padding:.75rem;">
          ${isOwnerUser() ? `
            <button class="btn btn-primary" style="padding:.3rem .65rem;font-size:.8rem;" onclick="decideLoan('${l.id}','approve')">អនុម័ត (Approve)</button>
            <button class="btn btn-danger" style="padding:.3rem .65rem;font-size:.8rem;" onclick="decideLoan('${l.id}','reject')">បដិសេធ</button>
          ` : '<span style="color:#d97706;font-weight:600;">កំពុងរង់ចាំ Owner អនុម័ត</span>'}
        </td>
      </tr>
    `).join('') : '<tr><td colspan="6" style="padding:1rem;text-align:center;color:var(--text-muted);">មិនមានកម្ចីរង់ចាំការអនុម័តទេ</td></tr>';

    // 4. Daily Handovers Table
    const hBody = document.getElementById('handoverTableBody');
    hBody.innerHTML = handovers.length ? handovers.map(h => `
      <tr style="border-bottom:1px solid var(--border,#e2e8f0);">
        <td style="padding:.75rem;">${String(h.handover_date).slice(0, 10)}</td>
        <td style="padding:.75rem;font-weight:600;">${esc(h.co_name)}</td>
        <td style="padding:.75rem;">$${Number(h.amount_usd).toLocaleString()}</td>
        <td style="padding:.75rem;">៛${Number(h.amount_khr).toLocaleString()}</td>
        <td style="padding:.75rem;">${esc(h.notes || '-')}</td>
        <td style="padding:.75rem;">${h.status === 'verified' ? '<span style="color:#16a34a;font-weight:600;">បានផ្ទៀងផ្ទាត់</span>' : '<span style="color:#d97706;font-weight:600;">រង់ចាំផ្ទៀងផ្ទាត់</span>'}</td>
        <td style="padding:.75rem;">
          ${isOwnerUser() && h.status === 'pending'
            ? `<button class="btn btn-primary" style="padding:.3rem .65rem;font-size:.8rem;" onclick="verifyHandover('${h.id}')">បញ្ជាក់ទទួលប្រាក់</button>`
            : esc(h.verified_by_name || (h.status === 'pending' ? 'រង់ចាំ Owner ផ្ទៀងផ្ទាត់' : '-'))}
        </td>
      </tr>
    `).join('') : '<tr><td colspan="7" style="padding:1rem;text-align:center;color:var(--text-muted);">មិនទាន់មានទិន្នន័យបញ្ជូនប្រាក់ប្រចាំថ្ងៃទេ</td></tr>';
  } catch (err) {
    toast(err.message || 'Error loading CO data', 'error');
  }
}

async function toggleCOStatus(id, is_active) {
  await Api.put(`/api/cos/${id}`, { is_active });
  toast('បានធ្វើបច្ចុប្បន្នភាពស្ថានភាព CO');
  loadCOData();
}

async function decideCapital(id, decision) {
  const reason = decision === 'rejected' ? prompt('Reject reason / មូលហេតុបដិសេធ:', '') : '';
  if (decision === 'rejected' && reason === null) return;
  await Api.post(`/api/admin/capital-requests/${id}/${decision === 'approved' ? 'approve' : 'reject'}`, {
    reason: reason || ''
  });
  toast(decision === 'approved' ? 'បានអនុម័តទម្លាក់ទុនបន្ថែមជូន CO!' : 'បានបដិសេធសំណើសុំទុន');
  loadCOData();
}

async function decideLoan(id, decision) {
  await Api.post(`/api/cos/loans/${id}/decision`, { decision });
  toast(decision === 'approve' ? 'បានអនុម័តកម្ចីជោគជ័យ!' : 'បានបដិសេធសំណើកម្ចី');
  loadCOData();
}

async function verifyHandover(id) {
  await Api.post(`/api/cos/handovers/${id}/verify`, { status: 'verified' });
  toast('បានបញ្ជាក់ទទួលប្រាក់ពី CO ត្រឹមត្រូវ!');
  loadCOData();
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  if (!requireAuth()) return;
  mountGlobals();
  const activeNav = isOwnerUser() ? 'co_management' : 'co_workspace';
  renderLayout(activeNav);

  const title = document.getElementById('pageTitle');
  if (title) title.textContent = isOwnerUser() ? 'គ្រប់គ្រងមន្ត្រីឥណទាន (CO)' : 'ការងារ CO & ស្នើទុនពី Owner';

  const content = document.getElementById('pageContent');
  const tpl = document.getElementById('cosPageTemplate');
  if (content && tpl) content.appendChild(tpl.content.cloneNode(true));

  const secTitle = document.getElementById('sectionHeaderTitle');
  if (!isOwnerUser()) {
    const btnAdd = document.getElementById('btnAddCO');
    if (btnAdd) btnAdd.style.display = 'none';
    if (secTitle) secTitle.textContent = 'សកម្មភាពការងាររបស់ CO (ស្នើទុន / គ្រប់គ្រងអតិថិជន / បញ្ជូនប្រាក់)';
  } else {
    const btnReq = document.getElementById('btnRequestCapital');
    if (btnReq) btnReq.style.display = 'none';
  }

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
      toast('បានផ្ញើសំណើសុំទុនទៅ Owner រង់ចាំការអនុម័ត!');
      loadCOData();
    } catch (err) { toast(err.message || 'Failed to submit request', 'error'); }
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
      toast('បង្កើតគណនី CO ថ្មីជោគជ័យ!');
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
      toast('បានធ្វើបច្ចុប្បន្នភាពព័ត៌មាន CO ជោគជ័យ');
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
      toast('បានបញ្ជូនរបាយការណ៍ប្រាក់ប្រចាំថ្ងៃទៅ Owner!');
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