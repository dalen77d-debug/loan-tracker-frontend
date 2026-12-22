var currentPage = 1;
var currentLoans = [];
var allBorrowers = [];
var availableCOs = [];
var editingLoan = null;
var activeRequestAction = '';

var LOAN_TEXT = {
  km: {
    loans: 'កម្ចី',
    ownerPortfolio: 'ផលប័ត្ររបស់ម្ចាស់',
    borrower: 'អ្នកខ្ចី',
    amount: 'ចំនួនទឹកប្រាក់',
    interestRate: 'អត្រាការប្រាក់',
    ratePeriod: 'រយៈពេលគិតការប្រាក់',
    perMonth: 'ក្នុងមួយខែ (%)',
    perYear: 'ក្នុងមួយឆ្នាំ (%)',
    startDate: 'ថ្ងៃចាប់ផ្តើម',
    dueDate: 'ថ្ងៃកំណត់',
    status: 'ស្ថានភាព',
    active: 'សកម្ម',
    paid: 'បានបង់រួច',
    overdue: 'យឺតយ៉ាវ',
    cancelled: 'បានបោះបង់',
    remaining: 'ប្រាក់នៅសល់',
    newLoan: 'បង្កើតកម្ចីថ្មី',
    editLoan: 'កែប្រែកម្ចី',
    loanCode: 'លេខកូដកម្ចី',
    totalToRepay: 'ប្រាក់ត្រូវសងសរុប',
    paidAmount: 'បានបង់',
    interestAmount: 'ប្រាក់ការ',
    purpose: 'គោលបំណងកម្ចី',
    collateralNote: 'ទ្រព្យធានា / អ្នកធានា',
    searchPlaceholder: 'ស្វែងរកឈ្មោះអ្នកខ្ចី ឬលេខកូដ...',
    allStatus: 'ស្ថានភាពទាំងអស់',
    allCurrency: 'រូបិយប័ណ្ណទាំងអស់',
    sortNewest: 'ថ្មីបំផុត',
    sortDueDate: 'ថ្ងៃកំណត់',
    sortAmount: 'ចំនួនទឹកប្រាក់',
    totalLoans: 'កម្ចីសរុប',
    activeLoans: 'កម្ចីសកម្ម',
    overdueLoans: 'កម្ចីយឺតយ៉ាវ',
    totalRemaining: 'ប្រាក់នៅសល់សរុប',
    save: 'រក្សាទុក',
    cancel: 'បោះបង់',
    view: 'មើល',
    edit: 'កែប្រែ',
    addPayment: 'កត់ត្រាការទូទាត់',
    cancelLoan: 'បោះបង់កម្ចី',
    confirmCancel: 'តើអ្នកពិតជាចង់បោះបង់កម្ចីនេះមែនទេ? ទិន្នន័យនឹងត្រូវរក្សាទុក។',
    lockedFieldsNote: 'កម្ចីនេះមានការទូទាត់រួចហើយ មិនអាចកែប្រែចំនួនទឹកប្រាក់ អត្រាការប្រាក់ ឬរូបិយប័ណ្ណបានទេ។',
    noLoans: 'មិនទាន់មានកម្ចីនៅឡើយទេ',
    selectBorrower: '-- ជ្រើសរើសអ្នកខ្ចី --',
    addNewBorrower: '+ បន្ថែមអ្នកខ្ចីថ្មី',
    loanDetails: 'ព័ត៌មានលម្អិតកម្ចី',
    paymentHistory: 'ប្រវត្តិការទូទាត់',
    noPayments: 'មិនទាន់មានការទូទាត់ទេ',
    savedSuccess: 'រក្សាទុកកម្ចីបានជោគជ័យ',
    cancelledSuccess: 'បានបោះបង់កម្ចីរួចរាល់',
    errBorrower: 'សូមជ្រើសរើសអ្នកខ្ចី',
    errAmount: 'ចំនួនទឹកប្រាក់ត្រូវតែធំជាង 0',
    errRate: 'អត្រាការប្រាក់ត្រូវតែ 0 ឬធំជាង',
    errDates: 'ថ្ងៃកំណត់ត្រូវតែនៅក្រោយថ្ងៃចាប់ផ្តើម'
  },
  en: {
    loans: 'Loans',
    ownerPortfolio: 'Owner portfolio',
    borrower: 'Borrower',
    amount: 'Amount',
    interestRate: 'Interest Rate',
    ratePeriod: 'Rate Period',
    perMonth: 'Per Month (%)',
    perYear: 'Per Year (%)',
    startDate: 'Start Date',
    dueDate: 'Due Date',
    status: 'Status',
    active: 'Active',
    paid: 'Paid',
    overdue: 'Overdue',
    cancelled: 'Cancelled',
    remaining: 'Remaining',
    newLoan: 'New Loan',
    editLoan: 'Edit Loan',
    loanCode: 'Loan Code',
    totalToRepay: 'Total to Repay',
    paidAmount: 'Paid',
    interestAmount: 'Interest',
    purpose: 'Purpose',
    collateralNote: 'Collateral / Guarantor Note',
    searchPlaceholder: 'Search borrower or loan code...',
    allStatus: 'All Statuses',
    allCurrency: 'All Currencies',
    sortNewest: 'Newest',
    sortDueDate: 'Due Date',
    sortAmount: 'Amount',
    totalLoans: 'Total Loans',
    activeLoans: 'Active Loans',
    overdueLoans: 'Overdue Loans',
    totalRemaining: 'Total Remaining',
    save: 'Save',
    cancel: 'Cancel',
    view: 'View',
    edit: 'Edit',
    addPayment: 'Add Payment',
    cancelLoan: 'Cancel Loan',
    confirmCancel: 'Are you sure you want to cancel this loan? The record will be kept.',
    lockedFieldsNote: 'This loan already has payments; amount, interest rate, and currency cannot be changed.',
    noLoans: 'No loans found',
    selectBorrower: '-- Select Borrower --',
    addNewBorrower: '+ Add New Borrower',
    loanDetails: 'Loan Details',
    paymentHistory: 'Payment History',
    noPayments: 'No payments recorded yet',
    savedSuccess: 'Loan saved successfully',
    cancelledSuccess: 'Loan cancelled',
    errBorrower: 'Please select a borrower',
    errAmount: 'Amount must be greater than 0',
    errRate: 'Interest rate must be 0 or more',
    errDates: 'Due date must be after start date'
  }
};

function lt(key) {
  const lang = localStorage.getItem('lt_lang') || 'km';
  return (LOAN_TEXT[lang] && LOAN_TEXT[lang][key]) || LOAN_TEXT.en[key] || key;
}

window.fmtMoney = window.fmtMoney || function(amount, currency) {
  const num = Number(amount) || 0;
  if (currency === 'KHR') {
    return '៛' + Math.round(num).toLocaleString('en-US');
  }
  return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

window.fmtDate = window.fmtDate || function(d) {
  if (!d) return '-';
  return String(d).slice(0, 10);
}

window.escapeHtml = window.escapeHtml || function(str) {
  return String(str ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function apiFetch(url, options = {}) {
  const token = Api.token;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });
  if (res.status === 401) {
    location.href = 'login.html';
    return;
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

async function loadSummary() {
  try {
    const res = await apiFetch('/api/loans/summary');
    const s = res.data;
    document.getElementById('statTotalLoans').textContent = s.totalLoans;
    document.getElementById('statActiveLoans').textContent = s.activeLoans;
    document.getElementById('statOverdueLoans').textContent = s.overdueLoans;
    const remParts = [];
    if (s.remainingUSD > 0 || s.remainingKHR === 0) remParts.push(fmtMoney(s.remainingUSD, 'USD'));
    if (s.remainingKHR > 0) remParts.push(fmtMoney(s.remainingKHR, 'KHR'));
    document.getElementById('statRemaining').textContent = remParts.join(' · ');
  } catch (e) {
    console.error(e);
  }
}

async function loadCustomerRequests() {
    const role = String((Api.user || {}).role || '').toLowerCase();
    if (['owner', 'admin'].includes(role)) {
      const panel = document.getElementById('customerRequestsSection');
      const toggle = document.getElementById('customerRequestsToggle');
      if (panel) panel.hidden = true;
      if (toggle) toggle.hidden = true;
      return;
    }
    const body = document.getElementById('customerRequestsBody');
    if (!body) return;
    body.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:2rem;">Loading...</td></tr>';
    try {
      const response = await apiFetch('/api/loan-requests');
      const requests = response.data || response.requests || (Array.isArray(response) ? response : []);
      document.getElementById('customerRequestsCount').textContent = `• ${requests.length}`;
      document.getElementById('customerRequestsHeaderCount').textContent = requests.length;

      if (!requests.length) {
        body.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:2rem;color:var(--text-muted);">មិនទាន់មានសំណើកម្ចីពីអតិថិជនទេ</td></tr>';
        return;
      }

      body.innerHTML = requests.map(request => {
        const statusStyle = loanRequestStatusStyle(request.status);
        const statusText = loanRequestStatusText(request.status);
        const requestId = escapeHtml(request.id);
        const reviewLabel = I18n.lang === 'km' ? 'ពិនិត្យ (Review)' : 'Review';
        const termMonths = Number(request.term_months);
        const termLabel = Number.isFinite(termMonths) && termMonths > 0
          ? `${termMonths} ${I18n.lang === 'km' ? 'ខែ' : termMonths === 1 ? 'month' : 'months'}`
          : '—';
        return `
          <tr class="request-review-row" onclick="openRequestApproval('${requestId}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openRequestApproval('${requestId}');}" tabindex="0">
            <td style="padding:.75rem;"><strong>${escapeHtml(request.request_id)}</strong><div style="font-size:.78rem;color:var(--text-muted);">${escapeHtml(request.customer_email || '')}</div></td>
            <td style="padding:.75rem;"><strong>${escapeHtml(request.customer_name || request.full_name || '-')}</strong><div style="font-size:.78rem;color:var(--text-muted);">${escapeHtml(request.customer_phone || request.phone_number || '-')}</div></td>
            <td style="padding:.75rem;font-weight:700;">${fmtMoney(request.amount, request.currency)}</td>
            <td style="padding:.75rem;white-space:nowrap;">${escapeHtml(loanRequestTierLabel(request))}</td>
            <td style="padding:.75rem;">${escapeHtml(termLabel)}</td>
            <td style="padding:.75rem;white-space:nowrap;">${escapeHtml(formatLoanRequestDate(request.borrow_date))} / ${escapeHtml(formatLoanRequestDate(request.repayment_date))}</td>
            <td style="padding:.75rem;max-width:220px;">${escapeHtml(request.reason || request.purpose || '-')}</td>
            <td style="padding:.75rem;">${escapeHtml(request.assigned_co_name || 'Auto-assign')}</td>
            <td style="padding:.75rem;">${escapeHtml(formatLoanRequestDate(request.created_at))}</td>
            <td class="request-actions" style="padding:.75rem;white-space:nowrap;">
              <span style="display:inline-block;padding:3px 9px;border-radius:999px;font-size:.78rem;font-weight:700;margin-right:.35rem;${statusStyle}">${escapeHtml(statusText)}</span>
              <button type="button" class="btn btn-sm request-action-review" onclick="event.stopPropagation();openRequestApproval('${requestId}')">${reviewLabel}</button>
            </td>
          </tr>`;
      }).join('');
    } catch (error) {
      body.innerHTML = `<tr><td colspan="10" style="text-align:center;padding:2rem;color:#dc2626;">${escapeHtml(error.message)}</td></tr>`;
    }
  }

function loanRequestStatusText(status) {
  const labels = {
    pending_co_review: ['រង់ចាំ CO ពិនិត្យ', 'Waiting for CO review'],
    pending_owner_approval: ['រង់ចាំ Owner អនុម័ត', 'Waiting for Owner approval'],
    owner_approved: ['Owner បានអនុម័ត - រង់ចាំ CO ទម្លាក់ប្រាក់', 'Owner approved - waiting for CO disbursement'],
    disbursed: ['បានបញ្ចេញប្រាក់', 'Funds disbursed'],
    rejected: ['បានបដិសេធ', 'Rejected'],
    cancelled: ['បានបោះបង់', 'Cancelled'],
    pending: ['រង់ចាំ CO ពិនិត្យ', 'Waiting for CO review'],
    approved: ['បានបញ្ចេញប្រាក់', 'Funds disbursed']
  };
  const label = labels[status];
  return label ? label[I18n.lang === 'km' ? 0 : 1] : status;
}

function loanRequestStatusStyle(status) {
  if (['owner_approved', 'approved'].includes(status)) return 'background:#dbeafe;color:#1d4ed8';
  if (['disbursed'].includes(status)) return 'background:#dcfce7;color:#15803d';
  if (status === 'rejected') return 'background:#fee2e2;color:#b91c1c';
  if (status === 'cancelled') return 'background:#e5e7eb;color:#374151';
  return 'background:#fef3c7;color:#b45309';
}

function loanRequestTierLabel(requestOrTier) {
  const tier = getLoanRequestTier(requestOrTier);
  const labels = I18n.lang === 'km'
    ? { 1: 'កម្រិតទី ១', 2: 'កម្រិតទី ២', 3: 'កម្រិតទី ៣' }
    : { 1: 'Tier 1', 2: 'Tier 2', 3: 'Tier 3' };
  return labels[tier] || '—';
}

function getLoanRequestTier(requestOrTier) {
  let tier = Number(requestOrTier && typeof requestOrTier === 'object'
    ? requestOrTier.tier ?? requestOrTier.tier_level
    : requestOrTier);
  if (![1, 2, 3].includes(tier)) {
    const tierText = String(requestOrTier && typeof requestOrTier === 'object' ? requestOrTier.tier || '' : requestOrTier || '');
    const tierMatch = tierText.match(/\b([123])\b/);
    tier = tierMatch ? Number(tierMatch[1]) : 0;
  }
  if (![1, 2, 3].includes(tier) && requestOrTier && typeof requestOrTier === 'object') {
    const amount = Number(requestOrTier.amount ?? requestOrTier.requested_amount);
    if (Number.isFinite(amount) && amount > 0) tier = amount < 500 ? 1 : amount < 5000 ? 2 : 3;
  }
  return [1, 2, 3].includes(tier) ? tier : 0;
}

function formatLoanRequestDate(value) {
  return value ? fmtDate(value) : '—';
}

function requestDocumentMarkup(label, url) {
  const isKhmer = I18n.lang === 'km';
  if (!url) {
    return `<div><strong>${escapeHtml(label)}:</strong> ${isKhmer ? 'មិនទាន់បញ្ចូលឯកសារ' : 'No document uploaded'}</div>`;
  }
  const rawUrl = String(url).trim();
  const safeUrl = escapeHtml(rawUrl);
  const isImage = /^data:image\/(?:png|jpe?g|webp);base64,/i.test(rawUrl)
    || (/^(https?:\/\/|\/|\.\/|\.\.\/)[^\s]*$/i.test(rawUrl) && /\.(?:png|jpe?g|webp)(?:[?#].*)?$/i.test(rawUrl));
  const isPdf = /^data:application\/pdf;base64,/i.test(rawUrl)
    || (/^(https?:\/\/|\/|\.\/|\.\.\/)[^\s]*$/i.test(rawUrl) && /\.pdf(?:[?#].*)?$/i.test(rawUrl));
  const isOpenableUrl = /^(data:application\/pdf;base64,|https?:\/\/|\/|\.\/|\.\.\/)/i.test(rawUrl)
    && (/^data:application\/pdf;base64,/i.test(rawUrl) || /^(https?:\/\/|\/|\.\/|\.\.\/)[^\s]*$/i.test(rawUrl));
  if (isImage) {
    return `<div><strong>${escapeHtml(label)}:</strong><br><a href="${safeUrl}" target="_blank" rel="noopener"><img src="${safeUrl}" alt="${escapeHtml(label)}" style="max-width:220px;max-height:150px;object-fit:contain;border:1px solid #cbd5e1;border-radius:8px;margin-top:.35rem;background:#fff;"></a></div>`;
  }
  if (isPdf || isOpenableUrl) {
    return `<div><strong>${escapeHtml(label)}:</strong> <a href="${safeUrl}" target="_blank" rel="noopener">${isKhmer ? 'បើកមើលឯកសារ' : isPdf ? 'View PDF' : 'Open document'}</a></div>`;
  }
  return `<div><strong>${escapeHtml(label)}:</strong> ${isKhmer ? 'បានបញ្ចូលឯកសារ' : 'Document uploaded'}</div>`;
}

async function openRequestApproval(id, termMonths) {
    activeRequestAction = '';
    document.getElementById('requestApprovalSubmitLabel').disabled = true;
    document.getElementById('requestApprovalSubmitLabel').hidden = true;
    document.getElementById('requestRejectButton').hidden = true;
    document.getElementById('disbursementTerms').hidden = true;
    document.getElementById('approvalRequestId').value = id;
    document.getElementById('approvalInterestRate').value = '3';
    const details = document.getElementById('approvalRequestDetails');
    details.innerHTML = '<p>Loading request details…</p>';
    document.getElementById('approvalStartDate').value = '';
    document.getElementById('approvalDueDate').value = '';
    document.getElementById('requestApprovalModal').style.display = 'flex';

    try {
      const response = await apiFetch(`/api/loan-requests/${encodeURIComponent(id)}`);
      const request = response.data;
      const role = String(Api.user?.role || '').toLowerCase();
      const ownerReview = ['owner', 'admin'].includes(role);
      const isCO = ['co', 'staff', 'credit_officer'].includes(role);
      const isAssignedCO = request.assigned_co_id === Api.user?.id || request.assigned_to === Api.user?.id;
      let canReject = false;
      if (ownerReview && request.status === 'pending_owner_approval') {
        activeRequestAction = 'approve';
        canReject = true;
      } else if (isCO && request.status === 'pending_co_review'
          && ((!request.assigned_co_id && !request.assigned_to) || isAssignedCO)) {
        activeRequestAction = 'forward';
        canReject = true;
      } else if (isCO && request.status === 'owner_approved' && isAssignedCO) {
        activeRequestAction = 'disburse';
      }
      const approvalButton = document.getElementById('requestApprovalSubmitLabel');
      const rejectButton = document.getElementById('requestRejectButton');
      approvalButton.hidden = !activeRequestAction;
      approvalButton.disabled = !activeRequestAction;
      rejectButton.hidden = !canReject;
      rejectButton.textContent = I18n.lang === 'km' ? 'បដិសេធ (Reject)' : 'Reject';
      const needsDisbursementTerms = activeRequestAction === 'disburse';
      document.getElementById('disbursementTerms').hidden = !needsDisbursementTerms;
      const requestTitle = activeRequestAction === 'forward'
        ? (I18n.lang === 'km' ? 'CO ពិនិត្យឯកសារ' : 'CO Document Review')
        : activeRequestAction === 'approve'
          ? (I18n.lang === 'km' ? 'Owner ពិនិត្យ និងអនុម័តសំណើ' : 'Owner Review & Approval')
          : activeRequestAction === 'disburse'
            ? (I18n.lang === 'km' ? 'អនុម័ត & បញ្ចេញប្រាក់ជូនអតិថិជន' : 'Final Approve & Disburse')
            : (I18n.lang === 'km' ? 'ព័ត៌មានលម្អិតសំណើកម្ចី' : 'Loan Request Review');
      document.getElementById('requestApprovalTitle').textContent = requestTitle;
      approvalButton.textContent = activeRequestAction === 'forward'
        ? (I18n.lang === 'km' ? 'ពិនិត្យរួច & ស្នើសុំការយល់ព្រមពី Owner (Forward to Owner)' : 'Forward to Owner')
        : activeRequestAction === 'approve'
          ? (I18n.lang === 'km' ? 'យល់ព្រម (Owner Approve)' : 'Owner Approve')
          : (I18n.lang === 'km'
            ? 'អនុម័ត & បញ្ចេញប្រាក់ជូនអតិថិជន (Final Approve & Disburse)'
            : 'Final Approve & Disburse');
      const startDate = String(request.borrow_date || '').slice(0, 10) || new Date().toISOString().slice(0, 10);
      const dueDate = String(request.repayment_date || '').slice(0, 10) || (() => {
        const due = new Date(`${startDate}T00:00:00`);
        due.setMonth(due.getMonth() + Number(request.term_months || termMonths || 1));
        return due.toISOString().slice(0, 10);
      })();
      document.getElementById('approvalStartDate').value = startDate;
      document.getElementById('approvalDueDate').value = dueDate;
      const isKhmer = I18n.lang === 'km';
      const labels = isKhmer
        ? {
            name: 'ឈ្មោះពេញអ្នកខ្ចី',
            phone: 'លេខទូរសព្ទ',
            email: 'អ៊ីមែល',
            amount: 'ចំនួនទឹកប្រាក់ស្នើសុំ',
            provinceAddress: 'ខេត្ត/រាជធានី / អាសយដ្ឋាន',
            status: 'ស្ថានភាព',
            method: 'វិធីទទួលប្រាក់',
            reason: 'មូលហេតុនៃការខ្ចី',
            term: 'រយៈពេលខ្ចី',
            borrowDate: 'ថ្ងៃ ខែ ឆ្នាំខ្ចី',
            repaymentDate: 'ថ្ងៃ ខែ ឆ្នាំត្រូវសង',
            idNumber: 'លេខអត្តសញ្ញាណប័ណ្ណអ្នកខ្ចី',
            collateralType: 'ប្រភេទទ្រព្យបញ្ចាំ',
            guarantorName: 'ឈ្មោះអ្នកធានា',
            guarantorPhone: 'លេខទូរសព្ទអ្នកធានា',
            guarantorId: 'លេខអត្តសញ្ញាណប័ណ្ណអ្នកធានា',
            idCard: 'អត្តសញ្ញាណប័ណ្ណអ្នកខ្ចី',
            birthCertificate: 'សំបុត្របញ្ជាក់កំណើត',
            collateral: 'ប្លង់ផ្ទះ/ដីបញ្ចាំ',
            guarantorIdDoc: 'អត្តសញ្ញាណប័ណ្ណអ្នកធានា',
            bankQr: 'QR ឬព័ត៌មានគណនីធនាគារអ្នកខ្ចី',
            noValue: '—'
          }
        : {
            name: 'Borrower Full Name',
            phone: 'Phone Number',
            email: 'Email',
            amount: 'Requested Amount',
            provinceAddress: 'Province / Address',
            status: 'Status',
            method: 'Disbursement Method',
            reason: 'Loan Reason',
            term: 'Loan Term / Duration',
            borrowDate: 'Borrow Date',
            repaymentDate: 'Repayment Due Date',
            idNumber: 'Borrower National ID Number',
            collateralType: 'Collateral Type',
            guarantorName: 'Guarantor Name',
            guarantorPhone: 'Guarantor Phone',
            guarantorId: 'Guarantor ID Number',
            idCard: 'Borrower National ID Card',
            birthCertificate: 'Birth Certificate',
            collateral: 'Land/House Collateral Title',
            guarantorIdDoc: 'Guarantor ID Card',
            bankQr: 'Borrower Bank QR / Account',
            noValue: '—'
          };
      const tier = getLoanRequestTier(request) || 1;
      const term = Number(request.term_months || termMonths);
      const termText = Number.isFinite(term) && term > 0
        ? `${term} ${isKhmer ? 'ខែ' : term === 1 ? 'month' : 'months'}`
        : labels.noValue;
      const methodText = request.disbursement_method === 'digital_qr'
        ? (isKhmer ? 'ឌីជីថល / ផ្ទេរតាម QR' : 'Digital / Bank QR Transfer')
        : request.disbursement_method === 'in_person'
          ? (isKhmer ? 'ណាត់ជួបទទួលផ្ទាល់' : 'In-Person / Direct Cash Handover')
          : labels.noValue;
      const provinceAddress = [request.customer_province || request.province, request.customer_district || request.address]
        .filter(Boolean)
        .join(' / ');
      const field = (label, value) => `<div style="padding:.7rem .8rem;border:1px solid #e2e8f0;border-radius:9px;background:#fff;"><strong>${escapeHtml(label)}</strong><div style="margin-top:.25rem;overflow-wrap:anywhere;">${escapeHtml(String(value || labels.noValue))}</div></div>`;
      const detailDocuments = [
        requestDocumentMarkup(labels.idCard, request.id_card_doc)
      ];
      if (tier >= 2) {
        detailDocuments.push(
          requestDocumentMarkup(labels.birthCertificate, request.birth_certificate_doc),
          requestDocumentMarkup(labels.collateral, request.collateral_doc)
        );
      }
      if (tier >= 3) {
        detailDocuments.push(requestDocumentMarkup(labels.guarantorIdDoc, request.guarantor_id_card_doc));
      }
      if (request.disbursement_method === 'digital_qr' && request.borrower_bank_qr) {
        detailDocuments.push(requestDocumentMarkup(labels.bankQr, request.borrower_bank_qr));
      }
      details.innerHTML = `
        <section class="request-detail-card" style="padding:1rem;border:1px solid #cbd5e1;border-radius:12px;background:#f8fafc;">
          <h3 style="margin:0 0 .75rem;">${isKhmer ? 'ព័ត៌មានសំណើកម្ចី និងឯកសារ' : 'Loan Request Details & Documents'}</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.55rem;">
            ${field(isKhmer ? 'កម្រិតកម្ចី' : 'Loan Tier', loanRequestTierLabel(request))}
            ${field(labels.name, request.full_name || request.customer_name)}
            ${field(labels.phone, request.phone_number || request.customer_phone)}
            ${field(labels.email, request.customer_email || request.email)}
            ${field(labels.amount, fmtMoney(request.amount ?? request.requested_amount, request.currency))}
            ${field(labels.provinceAddress, provinceAddress)}
            ${field(labels.status, loanRequestStatusText(request.status))}
            ${field(labels.method, methodText)}
            ${field(labels.term, termText)}
            ${field(labels.borrowDate, fmtDate(request.borrow_date))}
            ${field(labels.repaymentDate, fmtDate(request.repayment_date))}
            ${field(labels.reason, request.reason || request.purpose)}
            ${field(labels.idNumber, request.id_card_number)}
            ${tier >= 2 ? field(labels.collateralType, request.collateral_type) : ''}
            ${tier >= 3 ? field(labels.guarantorName, request.guarantor_name) : ''}
            ${tier >= 3 ? field(labels.guarantorPhone, request.guarantor_phone) : ''}
            ${tier >= 3 ? field(labels.guarantorId, request.guarantor_id_card_number) : ''}
            ${request.disbursement_method === 'digital_qr' ? field(isKhmer ? 'គណនីធនាគារអ្នកខ្ចី' : 'Borrower Bank Account', request.borrower_bank_account) : ''}
            ${request.disbursement_method === 'in_person' ? field(isKhmer ? 'ទីតាំងជួប' : 'Meeting Location', request.meeting_location) : ''}
            ${request.disbursement_method === 'in_person' && request.meeting_note ? field(isKhmer ? 'កំណត់ចំណាំជួប' : 'Meeting Note', request.meeting_note) : ''}
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:.75rem;margin-top:1rem;">
            ${detailDocuments.join('')}
          </div>
        </section>`;
    } catch (error) {
      activeRequestAction = '';
      document.getElementById('requestApprovalSubmitLabel').disabled = true;
      details.innerHTML = `<p style="color:#b91c1c;">${escapeHtml(error.message || 'Unable to load request details.')}</p>`;
    }
  }

function closeRequestApprovalModal() {
    document.getElementById('requestApprovalModal').style.display = 'none';
    document.getElementById('requestApprovalSubmitLabel').hidden = true;
    document.getElementById('requestApprovalSubmitLabel').disabled = true;
    document.getElementById('requestRejectButton').hidden = true;
    activeRequestAction = '';
  }

async function submitRequestApproval() {
    if (!['approve', 'forward', 'disburse'].includes(activeRequestAction)) return;
    const id = document.getElementById('approvalRequestId').value;
    const payload = {
      interest_rate: Number(document.getElementById('approvalInterestRate').value),
      start_date: document.getElementById('approvalStartDate').value,
      due_date: document.getElementById('approvalDueDate').value
    };
    if (activeRequestAction === 'disburse' && (!payload.start_date || !payload.due_date || payload.due_date <= payload.start_date)) {
      alert('ថ្ងៃដល់កំណត់ត្រូវតែនៅក្រោយថ្ងៃចាប់ផ្តើម');
      return;
    }

    try {
      const requestAction = {
        forward: { path: 'forward-owner', method: 'PATCH' },
        approve: { path: 'owner-approve', method: 'PATCH' },
        disburse: { path: 'disburse', method: 'POST' }
      }[activeRequestAction];
      await apiFetch(`/api/loan-requests/${encodeURIComponent(id)}/${requestAction.path}`, {
        method: requestAction.method,
        body: JSON.stringify(activeRequestAction === 'disburse' ? payload : {})
      });
      closeRequestApprovalModal();
      await Promise.all([loadCustomerRequests(), loadLoans(currentPage), loadSummary()]);
    } catch (error) {
      alert(error.message);
    }
  }

async function rejectCustomerRequest(id) {
    const requestId = id || document.getElementById('approvalRequestId').value;
    if (!requestId) return;
    const reason = prompt('ហេតុផលបដិសេធ (Reject reason):', '');
    if (reason === null) return;
    try {
      await apiFetch(`/api/loan-requests/${encodeURIComponent(requestId)}/reject`, {
        method: 'POST',
        body: JSON.stringify({ reason })
      });
      closeRequestApprovalModal();
      await Promise.all([loadCustomerRequests(), loadLoans(currentPage), loadSummary()]);
    } catch (error) {
      alert(error.message);
    }
  }

window.loadCustomerRequests = loadCustomerRequests;
window.openRequestApproval = openRequestApproval;
window.closeRequestApprovalModal = closeRequestApprovalModal;
window.submitRequestApproval = submitRequestApproval;
window.rejectCustomerRequest = rejectCustomerRequest;

function showCustomerRequests() {
  const panel = document.getElementById('customerRequestsSection');
  if (!panel) return;
  panel.classList.add('highlighted');
  panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.history.replaceState(null, '', '#requests');
  setTimeout(() => panel.classList.remove('highlighted'), 1400);
}

window.showCustomerRequests = showCustomerRequests;

async function loadBorrowersList() {
  try {
    const res = await apiFetch('/api/borrowers?limit=500');
    allBorrowers = res.data || res.borrowers || [];
    const sel = document.getElementById('loanBorrower');
    sel.innerHTML = `<option value="">${lt('selectBorrower')}</option>` +
      allBorrowers.map(b => `<option value="${b.id}">${escapeHtml(b.full_name || b.name)} (${escapeHtml(b.phone_number || b.phone || '')})</option>`).join('');

    if (['owner', 'admin'].includes((Api.user || {}).role)) {
      const coRes = await apiFetch('/api/cos');
      availableCOs = (coRes.data || []).filter(co => co.is_active && ['co', 'staff'].includes(co.role));
      const coSelect = document.getElementById('loanCo');
      coSelect.innerHTML = `<option value="">${lt('ownerPortfolio')}</option>` +
        availableCOs.map(co => `<option value="${escapeHtml(co.id)}">${escapeHtml(co.full_name)}</option>`).join('');
      document.getElementById('loanCoGroup').style.display = '';
      sel.onchange = () => {
        const borrower = allBorrowers.find(item => item.id === sel.value);
        coSelect.value = borrower ? borrower.co_id || '' : '';
      };
    }
  } catch (e) {
    console.error(e);
  }
}

async function loadLoans(page = 1) {
  currentPage = page;
  const tbody = document.getElementById('loansTableBody');
  tbody.innerHTML = `<tr><td colspan="10" style="text-align:center;padding:2rem;">Loading...</td></tr>`;

  const search = encodeURIComponent(document.getElementById('filterSearch').value || '');
  const status = document.getElementById('filterStatus').value || 'all';
  const currency = document.getElementById('filterCurrency').value || 'all';
  const sort = document.getElementById('filterSort').value || 'newest';

  try {
    const res = await apiFetch(`/api/loans?search=${search}&status=${status}&currency=${currency}&sort=${sort}&page=${page}&limit=10`);
    currentLoans = res.data || [];
    renderLoansTable(currentLoans);
    renderPagination(res.pagination);
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="10" style="text-align:center;color:#ef4444;padding:2rem;">${escapeHtml(err.message)}</td></tr>`;
  }
}

function renderLoansTable(loans) {
  const tbody = document.getElementById('loansTableBody');
  if (!loans.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="10" style="text-align:center;padding:2.5rem;">
          <p style="margin-bottom:1rem;color:var(--text-muted);">${lt('noLoans')}</p>
          <button class="btn" onclick="openLoanModal()">+ ${lt('newLoan')}</button>
        </td>
      </tr>`;
    return;
  }

  const badgeColors = {
    active: 'background:#dbeafe;color:#1d4ed8;',
    paid: 'background:#dcfce7;color:#15803d;',
    overdue: 'background:#fee2e2;color:#b91c1c;',
    cancelled: 'background:#f3f4f6;color:#4b5563;'
  };

  tbody.innerHTML = loans.map(l => {
    const pct = l.total_to_repay > 0 ? Math.min(100, Math.round((l.totalPaid / l.total_to_repay) * 100)) : 0;
    const isCancelled = l.status === 'cancelled';
    const isPaid = l.status === 'paid';
    return `
      <tr>
        <td><strong>${escapeHtml(l.loan_code)}</strong></td>
        <td>${escapeHtml(l.borrower_name)}</td>
        <td>${fmtMoney(l.principal, l.currency)}</td>
        <td>${l.interest_rate}% / ${l.rate_period === 'year' ? 'yr' : 'mo'}</td>
        <td>${fmtMoney(l.total_to_repay, l.currency)}</td>
        <td>
          <div>${fmtMoney(l.totalPaid, l.currency)} (${pct}%)</div>
          <div style="width:100%;height:6px;background:var(--border,#e5e7eb);border-radius:4px;overflow:hidden;margin-top:4px;">
            <div style="width:${pct}%;height:100%;background:${pct >= 100 ? '#16a34a' : '#2563eb'};"></div>
          </div>
        </td>
        <td><strong>${fmtMoney(l.remaining, l.currency)}</strong></td>
        <td>${fmtDate(l.due_date)}</td>
        <td><span style="padding:3px 10px;border-radius:999px;font-size:.78rem;font-weight:600;${badgeColors[l.status] || ''}">${lt(l.status)}</span></td>
        <td style="white-space:nowrap;">
          <button class="btn btn-sm" style="padding:4px 8px;font-size:.8rem;" onclick="viewLoan(${l.id})">${lt('view')}</button>
          ${!isCancelled ? `<button class="btn btn-sm" style="padding:4px 8px;font-size:.8rem;" onclick="openLoanModal(${l.id})">${lt('edit')}</button>` : ''}
          ${!isCancelled && !isPaid ? `<a class="btn btn-sm" style="padding:4px 8px;font-size:.8rem;text-decoration:none;" href="payments.html?loan_id=${l.id}">${lt('addPayment')}</a>` : ''}
          ${!isCancelled && !isPaid ? `<button class="btn btn-sm" style="padding:4px 8px;font-size:.8rem;background:#ef4444;color:#fff;" onclick="cancelLoan(${l.id})">${lt('cancelLoan')}</button>` : ''}
        </td>
      </tr>`;
  }).join('');
}

function renderPagination(p) {
  const container = document.getElementById('loansPagination');
  if (!p || p.totalPages <= 1) {
    container.innerHTML = '';
    return;
  }
  let html = '';
  for (let i = 1; i <= p.totalPages; i++) {
    html += `<button class="btn btn-sm" style="margin:0 3px;${i === p.page ? 'background:#2563eb;color:#fff;' : 'opacity:.75;'}" onclick="loadLoans(${i})">${i}</button>`;
  }
  container.innerHTML = html;
}

function updateLivePreview() {
  const principal = parseFloat(document.getElementById('loanAmount').value) || 0;
  const currency = document.getElementById('loanCurrency').value || 'USD';
  const rate = parseFloat(document.getElementById('loanRate').value) || 0;
  const period = document.getElementById('loanRatePeriod').value || 'month';
  const start = document.getElementById('loanStartDate').value;
  const due = document.getElementById('loanDueDate').value;

  let periods = 1;
  if (start && due && new Date(due) > new Date(start)) {
    const diffDays = Math.ceil((new Date(due) - new Date(start)) / (1000 * 60 * 60 * 24));
    periods = period === 'year' ? diffDays / 365 : Math.max(1, Math.ceil(diffDays / 30));
  }

  let interest = principal * (rate / 100) * periods;
  interest = currency === 'KHR' ? Math.round(interest) : Math.round(interest * 100) / 100;
  const total = currency === 'KHR' ? Math.round(principal + interest) : Math.round((principal + interest) * 100) / 100;
  const paid = editingLoan ? Number(editingLoan.totalPaid || 0) : 0;
  const remaining = Math.max(0, currency === 'KHR' ? Math.round(total - paid) : Math.round((total - paid) * 100) / 100);

  document.getElementById('previewInterest').textContent = fmtMoney(interest, currency);
  document.getElementById('previewTotal').textContent = fmtMoney(total, currency);
  document.getElementById('previewRemaining').textContent = fmtMoney(remaining, currency);
}

async function openLoanModal(loanId = null) {
  editingLoan = null;
  document.getElementById('loanFormError').style.display = 'none';
  document.getElementById('loanLockNotice').style.display = 'none';
  document.getElementById('loanForm').reset();
  const loanCoGroup = document.getElementById('loanCoGroup');
  if (loanCoGroup) loanCoGroup.style.display = !loanId && ['owner', 'admin'].includes((Api.user || {}).role) ? '' : 'none';

  const today = new Date().toISOString().slice(0, 10);
  const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  document.getElementById('loanStartDate').value = today;
  document.getElementById('loanDueDate').value = nextMonth;

  ['loanAmount', 'loanCurrency', 'loanRate'].forEach(id => {
    document.getElementById(id).disabled = false;
  });

  if (loanId) {
    const res = await apiFetch(`/api/loans/${loanId}`);
    editingLoan = res.data;
    document.getElementById('loanModalTitle').textContent = `${lt('editLoan')} (${editingLoan.loan_code})`;
    document.getElementById('loanBorrower').value = editingLoan.borrower_id;
    if (['owner', 'admin'].includes((Api.user || {}).role)) {
      document.getElementById('loanCo').value = editingLoan.co_id || '';
    }
    document.getElementById('loanAmount').value = editingLoan.principal;
    document.getElementById('loanCurrency').value = editingLoan.currency;
    document.getElementById('loanRate').value = editingLoan.interest_rate;
    document.getElementById('loanRatePeriod').value = editingLoan.rate_period || 'month';
    document.getElementById('loanStartDate').value = fmtDate(editingLoan.start_date);
    document.getElementById('loanDueDate').value = fmtDate(editingLoan.due_date);
    document.getElementById('loanPurpose').value = editingLoan.purpose || '';
    document.getElementById('loanCollateral').value = editingLoan.collateral_note || '';

    if (Number(editingLoan.totalPaid) > 0) {
      document.getElementById('loanLockNotice').textContent = lt('lockedFieldsNote');
      document.getElementById('loanLockNotice').style.display = 'block';
      ['loanAmount', 'loanCurrency', 'loanRate'].forEach(id => {
        document.getElementById(id).disabled = true;
      });
    }
  } else {
    document.getElementById('loanModalTitle').textContent = lt('newLoan');
  }

  updateLivePreview();
  document.getElementById('loanModal').style.display = 'flex';
}

function closeLoanModal() {
  document.getElementById('loanModal').style.display = 'none';
  editingLoan = null;
}

async function handleLoanSubmit(e) {
  e.preventDefault();
  const errBox = document.getElementById('loanFormError');
  errBox.style.display = 'none';

  const payload = {
    borrower_id: document.getElementById('loanBorrower').value,
    amount: parseFloat(document.getElementById('loanAmount').value),
    currency: document.getElementById('loanCurrency').value,
    interest_rate: parseFloat(document.getElementById('loanRate').value),
    rate_period: document.getElementById('loanRatePeriod').value,
    start_date: document.getElementById('loanStartDate').value,
    due_date: document.getElementById('loanDueDate').value,
    purpose: document.getElementById('loanPurpose').value.trim(),
    collateral_note: document.getElementById('loanCollateral').value.trim()
  };
  if (['owner', 'admin'].includes((Api.user || {}).role)) {
    payload.co_id = document.getElementById('loanCo').value || undefined;
  }

  if (!payload.borrower_id) { errBox.textContent = lt('errBorrower'); errBox.style.display = 'block'; return; }
  if (!payload.amount || payload.amount <= 0) { errBox.textContent = lt('errAmount'); errBox.style.display = 'block'; return; }
  if (isNaN(payload.interest_rate) || payload.interest_rate < 0) { errBox.textContent = lt('errRate'); errBox.style.display = 'block'; return; }
  if (!payload.start_date || !payload.due_date || new Date(payload.due_date) <= new Date(payload.start_date)) {
    errBox.textContent = lt('errDates'); errBox.style.display = 'block'; return;
  }

  try {
    if (editingLoan) {
      await apiFetch(`/api/loans/${editingLoan.id}`, { method: 'PUT', body: JSON.stringify(payload) });
    } else {
      await apiFetch('/api/loans', { method: 'POST', body: JSON.stringify(payload) });
    }
    closeLoanModal();
    await Promise.all([loadLoans(currentPage), loadSummary()]);
  } catch (err) {
    errBox.textContent = err.message;
    errBox.style.display = 'block';
  }
}

async function cancelLoan(id) {
  if (!confirm(lt('confirmCancel'))) return;
  try {
    await apiFetch(`/api/loans/${id}/cancel`, { method: 'PATCH' });
    await Promise.all([loadLoans(currentPage), loadSummary()]);
  } catch (err) {
    alert(err.message);
  }
}

async function viewLoan(id) {
  try {
    const res = await apiFetch(`/api/loans/${id}`);
    const l = res.data;
    const pct = l.total_to_repay > 0 ? Math.min(100, Math.round((l.totalPaid / l.total_to_repay) * 100)) : 0;
    const paymentsHtml = (l.payments && l.payments.length)
      ? l.payments.map(p => `<tr><td>${fmtDate(p.payment_date)}</td><td>${fmtMoney(p.amount, l.currency)}</td><td>${escapeHtml(p.payment_method || '-')}</td><td>${escapeHtml(p.note || '')}</td></tr>`).join('')
      : `<tr><td colspan="4" style="text-align:center;color:var(--text-muted);">${lt('noPayments')}</td></tr>`;

    document.getElementById('loanDetailBody').innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:.75rem;margin-bottom:1rem;">
        <div><strong>${lt('loanCode')}:</strong> ${escapeHtml(l.loan_code)}</div>
        <div><strong>${lt('borrower')}:</strong> ${escapeHtml(l.borrower_name)}</div>
        <div><strong>${lt('amount')}:</strong> ${fmtMoney(l.principal, l.currency)}</div>
        <div><strong>${lt('interestRate')}:</strong> ${l.interest_rate}% / ${l.rate_period}</div>
        <div><strong>${lt('totalToRepay')}:</strong> ${fmtMoney(l.total_to_repay, l.currency)}</div>
        <div><strong>${lt('remaining')}:</strong> ${fmtMoney(l.remaining, l.currency)}</div>
        <div><strong>${lt('startDate')}:</strong> ${fmtDate(l.start_date)}</div>
        <div><strong>${lt('dueDate')}:</strong> ${fmtDate(l.due_date)}</div>
      </div>
      <div style="margin-bottom:1rem;">
        <div style="display:flex;justify-content:space-between;font-size:.85rem;margin-bottom:4px;">
          <span>${lt('paidAmount')}: ${fmtMoney(l.totalPaid, l.currency)}</span>
          <span>${pct}%</span>
        </div>
        <div style="width:100%;height:8px;background:var(--border,#e5e7eb);border-radius:4px;overflow:hidden;">
          <div style="width:${pct}%;height:100%;background:#2563eb;"></div>
        </div>
      </div>
      <h4 style="margin:1rem 0 .5rem;">${lt('paymentHistory')}</h4>
      <table style="width:100%;border-collapse:collapse;font-size:.88rem;">
        <thead><tr><th style="text-align:left;padding:6px;border-bottom:1px solid var(--border);">${lt('startDate')}</th><th style="text-align:left;padding:6px;border-bottom:1px solid var(--border);">${lt('amount')}</th><th style="text-align:left;padding:6px;border-bottom:1px solid var(--border);">Method</th><th style="text-align:left;padding:6px;border-bottom:1px solid var(--border);">Note</th></tr></thead>
        <tbody>${paymentsHtml}</tbody>
      </table>
      ${l.status !== 'cancelled' && l.status !== 'paid' ? `<div style="margin-top:1rem;text-align:right;"><a class="btn" href="payments.html?loan_id=${l.id}">+ ${lt('addPayment')}</a></div>` : ''}
    `;
    document.getElementById('loanDetailModal').style.display = 'flex';
  } catch (err) {
    alert(err.message);
  }
}

function applyLoanLabels() {
  document.querySelectorAll('[data-lt]').forEach(el => {
    const key = el.getAttribute('data-lt');
    if (el.tagName === 'INPUT') el.placeholder = lt(key);
    else el.textContent = lt(key);
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  const role = String((Api.user || {}).role || '').toLowerCase();
  if (['owner', 'admin'].includes(role)) {
    location.href = 'dashboard.html';
    return;
  }
  applyLoanLabels();
  await Promise.all([loadBorrowersList(), loadSummary(), loadLoans(1), loadCustomerRequests()]);

  ['loanAmount', 'loanCurrency', 'loanRate', 'loanRatePeriod', 'loanStartDate', 'loanDueDate'].forEach(id => {
    document.getElementById(id).addEventListener('input', updateLivePreview);
    document.getElementById(id).addEventListener('change', updateLivePreview);
  });

  document.getElementById('loanForm').addEventListener('submit', handleLoanSubmit);

  const params = new URLSearchParams(window.location.search);
  if (params.get('action') === 'new') {
    openLoanModal();
  }
  if (window.location.hash === '#requests') {
    showCustomerRequests();
  }
});



// Auto-inject Monthly Repayment Schedule & Customer Share Link into Loan View Modal
document.addEventListener('click', async (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const label = (btn.textContent || '').trim();
  if (!['មើល', 'View'].includes(label)) return;

  const row = btn.closest('tr');
  const codeText = row ? (row.querySelector('td')?.textContent || '').replace(/\s+/g, '') : '';
  if (!codeText) return;

  setTimeout(async () => {
    try {
      const res = await fetch(`/api/loans/public/${encodeURIComponent(codeText)}`);
      const json = await res.json();
      if (!res.ok || !json.data) return;
      const loan = json.data;
      const shareUrl = `${window.location.origin}/customer-schedule.html?code=${encodeURIComponent(loan.loan_code)}`;

      const badge = {
        paid: '<span style="background:#dcfce7;color:#15803d;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600;">បានបង់រួច</span>',
        overdue: '<span style="background:#fee2e2;color:#b91c1c;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600;">មិនទាន់បង់ (យឺត)</span>',
        partial: '<span style="background:#fef3c7;color:#b45309;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600;">បង់បានខ្លះ</span>',
        unpaid: '<span style="background:#f1f5f9;color:#475569;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600;">មិនទាន់បង់</span>'
      };

      const rowsHtml = (loan.schedule || []).map(m => `
        <tr style="border-bottom:1px solid #e2e8f0;${m.status === 'overdue' ? 'background:#fff1f2;' : ''}">
          <td style="padding:6px 8px;font-weight:600;">ខែទី ${m.month_no}</td>
          <td style="padding:6px 8px;">${m.due_date}</td>
          <td style="padding:6px 8px;text-align:right;font-weight:700;">${loan.currency} ${Number(m.total_due).toLocaleString()}</td>
          <td style="padding:6px 8px;text-align:right;color:#15803d;">${loan.currency} ${Number(m.paid_amount).toLocaleString()}</td>
          <td style="padding:6px 8px;text-align:center;">${badge[m.status] || m.status}</td>
        </tr>
      `).join('');

      const modals = Array.from(document.querySelectorAll('[id*="Modal"], [id*="modal"], .modal'));
      const openModal = modals.find(m => m.offsetParent !== null && !m.classList.contains('hidden'));
      if (!openModal) return;

      const targetBox = openModal.querySelector('.modal-body, .space-y-4, form') || openModal.firstElementChild;
      const existing = openModal.querySelector('#monthlyScheduleBox');
      if (existing) existing.remove();

      const box = document.createElement('div');
      box.id = 'monthlyScheduleBox';
      box.style.cssText = 'margin-top:16px;padding:12px;border:1px solid #cbd5e1;border-radius:12px;background:#f8fafc;';
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
          <strong style="font-size:13px;color:#0f172a;">📅 តារាងបង់ប្រាក់ប្រចាំខែ (មួយខែបង់ប៉ុន្មានៗ)</strong>
          <button type="button" id="copyCustScheduleBtn" style="background:#2563eb;color:#fff;border:none;padding:5px 10px;border-radius:8px;font-size:12px;cursor:pointer;">
            🧾 បើកវិក្កយបត្រ (១-១២ ខែ) & Copy Link
          </button>
        </div>
        <div style="overflow-x:auto;max-height:220px;">
          <table style="width:100%;font-size:12px;border-collapse:collapse;">
            <thead>
              <tr style="background:#e2e8f0;color:#334155;">
                <th style="padding:6px 8px;text-align:left;">ខែ</th>
                <th style="padding:6px 8px;text-align:left;">ថ្ងៃកំណត់</th>
                <th style="padding:6px 8px;text-align:right;">ត្រូវបង់ប្រចាំខែ</th>
                <th style="padding:6px 8px;text-align:right;">បានបង់</th>
                <th style="padding:6px 8px;text-align:center;">ស្ថានភាព</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      `;
      targetBox.appendChild(box);

      box.querySelector('#copyCustScheduleBtn').addEventListener('click', () => {
        navigator.clipboard.writeText(shareUrl); window.open(shareUrl + "&months=12", "_blank");
      });
    } catch (_) {}
  }, 250);
});


// Inject direct "🧾 វិក្កយបត្រ & Link" button into every row in the Loans table ACTIONS column
(function injectLoanReceiptActions() {
  function enhanceRows() {
    document.querySelectorAll('table tbody tr').forEach(tr => {
      if (tr.querySelector('.direct-receipt-btn')) return;
      const cells = tr.querySelectorAll('td');
      if (cells.length < 2) return;
      const codeText = (cells[0].textContent || '').replace(/\s+/g, '');
      if (!codeText || !codeText.startsWith('LN-')) return;

      const actionCell = cells[cells.length - 1];
      const wrap = actionCell.querySelector('div') || actionCell;

      const receiptBtn = document.createElement('button');
      receiptBtn.type = 'button';
      receiptBtn.className = 'direct-receipt-btn';
      receiptBtn.style.cssText = 'background:#4f46e5;color:#fff;border:none;padding:6px 10px;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;margin-left:4px;';
      receiptBtn.textContent = '🧾 វិក្កយបត្រ & Link';
      receiptBtn.title = 'មើល បោះពុម្ព និងចម្លងតំណភ្ជាប់ឱ្យអតិថិជន';

      receiptBtn.addEventListener('click', () => {
        const shareUrl = `${window.location.origin}/customer-schedule.html?code=${encodeURIComponent(codeText)}&months=12`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareUrl).catch(() => {});
        }
        window.open(shareUrl, '_blank');
      });

      wrap.appendChild(receiptBtn);
    });
  }

  enhanceRows();
  const observer = new MutationObserver(enhanceRows);
  observer.observe(document.body, { childList: true, subtree: true });
})();
