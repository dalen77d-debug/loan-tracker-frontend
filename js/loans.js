var currentPage = 1;
var currentLoans = [];
var allBorrowers = [];
var availableCOs = [];
var editingLoan = null;
var activeRequestAction = '';
var activeRequestModalId = null;
var activeDisbursementReceipt = null;
var disbursementProofObjectUrl = null;
var activeLoanDetailId = null;
var loanEligibility = null;
var customerLoanRequests = [];
var customerRequestPage = 1;
var customerRequestPageSize = 7;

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
    meetingLocation: 'ទីតាំងជួបប្រគល់សាច់ប្រាក់',
    openGoogleMaps: '📍 បើកមើលលើ Google Maps',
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
    errAmount: 'ចំនួនប្រាក់កម្ចីអប្បបរមាគឺ $10 ។',
    borrowingEligibility: 'កម្ចីសកម្ម៖ {active} / {max} • ឥណទាននៅសល់៖ ${available} • អប្បបរមា៖ $10',
    minimumLoanError: 'ចំនួនប្រាក់កម្ចីអប្បបរមាគឺ $10 ។',
    activeLoansError: 'អ្នកបានឈានដល់ចំនួនកម្ចីសកម្មអតិបរមា ៥។ សូមសងកម្ចីដែលមានស្រាប់មួយជាមុនសិន។',
    creditLimitError: 'សំណើនេះលើសកម្រិតឥណទានអតិបរមា ${limit} ។',
    overdueLoanError: 'អ្នកមានកម្ចីហួសកាលកំណត់។ សូមទូទាត់ប្រាក់ហួសកាលកំណត់មុនពេលខ្ចីប្រាក់ម្ដងទៀត។',
    pendingLoanError: 'អ្នកមានសំណើកម្ចីមួយកំពុងរង់ចាំការអនុម័តរួចហើយ។',
    eligibilityLoading: 'កំពុងពិនិត្យសិទ្ធិខ្ចីប្រាក់...',
    eligibilityFailed: 'មិនអាចពិនិត្យសិទ្ធិខ្ចីប្រាក់បានទេ។ សូមព្យាយាមម្ដងទៀត។',
    errRate: 'អត្រាការប្រាក់ត្រូវតែ 0 ឬធំជាង',
    errDates: 'ថ្ងៃកំណត់ត្រូវតែនៅក្រោយថ្ងៃចាប់ផ្តើម',
    customerRequests: 'សំណើកម្ចីពីអតិថិជន',
    loanRequests: 'សំណើកម្ចីអតិថិជន',
    payoffRequests: 'សំណើបង់ផ្ដាច់ / ការប្រាក់',
    request: 'លេខសំណើ',
    tier: 'កម្រិត',
    term: 'រយៈពេល',
    requestDates: 'ថ្ងៃខ្ចី / ថ្ងៃសង',
    requestedDate: 'ថ្ងៃស្នើ',
    loanId: 'លេខកម្ចី',
    requestType: 'ប្រភេទសំណើ',
    reject: 'បដិសេធ',
    approve: 'អនុម័ត',
    currency: 'រូបិយប័ណ្ណ',
    loading: 'កំពុងផ្ទុក...',
    noCustomerRequests: 'មិនទាន់មានសំណើកម្ចីពីអតិថិជនទេ',
    noPayoffRequests: 'មិនមានសំណើបង់ផ្ដាច់ទេ',
    interestMethod: 'វិធីគណនា',
    note: 'កំណត់ចំណាំ',
    approveRequestConfirm: 'អនុម័តសំណើបង់ផ្ដាច់នេះ?',
    rejectReason: 'មូលហេតុបដិសេធ:',
    confirmPayoff: 'បញ្ជាក់ថាបានទទួលប្រាក់ និងកែប្រែស្ថានភាពកម្ចី?',
    review: 'ពិនិត្យ',
    autoAssign: 'កំណត់ដោយស្វ័យប្រវត្តិ',
    month: 'ខែ',
    months: 'ខែ',
    shortRef: 'លេខយោង',
    paymentSlip: 'បង្កាន់ដៃទូទាត់',
    co: 'មន្ត្រី CO',
    paymentDate: 'ថ្ងៃទូទាត់',
    requestSearchPlaceholder: 'ស្វែងរកលេខសំណើ ឈ្មោះ ឬលេខទូរស័ព្ទ...',
    requestStatusAll: 'ស្ថានភាពទាំងអស់',
    requestStatusPending: 'រង់ចាំ CO ពិនិត្យ',
    requestStatusApproved: 'គណនេយ្យករបានអនុម័ត',
    requestStatusDisbursed: 'បានបញ្ចេញប្រាក់',
    requestStatusRejected: 'បានបដិសេធ',
    requestSortNewest: 'ថ្មីបំផុត',
    requestSortOldest: 'ចាស់បំផុត',
    requestSortAmount: 'ចំនួនទឹកប្រាក់ខ្ពស់បំផុត',
    requestKpiTotal: 'សរុប',
    requestKpiPending: 'រង់ចាំ CO ពិនិត្យ',
    requestKpiApproved: 'បានអនុម័ត',
    requestKpiDisbursed: 'បានបញ្ចេញប្រាក់',
    requestCustomerColumn: 'លេខសំណើ & អតិថិជន',
    requestAmountTierColumn: 'ទឹកប្រាក់ & កម្រិត',
    requestTermDatesColumn: 'រយៈពេល & កាលបរិច្ឆេទ',
    requestPurposeCoColumn: 'គោលបំណង & មន្ត្រី CO',
    noMatchingCustomerRequests: 'រកមិនឃើញសំណើដែលត្រូវគ្នាទេ',
    requestPagination: 'បង្ហាញ {start}-{end} នៃ {total} សំណើ'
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
    meetingLocation: 'Meetup Location',
    openGoogleMaps: '📍 Open in Google Maps',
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
    errAmount: 'Minimum loan amount is $10.',
    borrowingEligibility: 'Active Loans: {active} / {max} • Available Credit: ${available} • Min: $10',
    minimumLoanError: 'Minimum loan amount is $10.',
    activeLoansError: 'You have reached the maximum limit of 5 active loans. Please pay off an existing loan first.',
    creditLimitError: 'This request exceeds your maximum credit limit of ${limit}.',
    overdueLoanError: 'You have an overdue loan. Please settle your overdue payment before borrowing again.',
    pendingLoanError: 'You already have a pending loan request waiting for approval.',
    eligibilityLoading: 'Checking borrowing eligibility...',
    eligibilityFailed: 'Unable to check borrowing eligibility. Please try again.',
    errRate: 'Interest rate must be 0 or more',
    errDates: 'Due date must be after start date',
    customerRequests: 'Customer Loan Requests',
    loanRequests: 'Customer Requests',
    payoffRequests: 'Payoff / Interest-Only Requests',
    request: 'Request ID',
    tier: 'Tier',
    term: 'Term',
    requestDates: 'Borrow / Repayment Date',
    requestedDate: 'Requested Date',
    loanId: 'Loan ID',
    requestType: 'Request Type',
    reject: 'Reject',
    approve: 'Approve',
    currency: 'Currency',
    loading: 'Loading...',
    noCustomerRequests: 'No customer loan requests yet',
    noPayoffRequests: 'No payoff requests',
    interestMethod: 'Method',
    note: 'Note',
    approveRequestConfirm: 'Approve this payoff request?',
    rejectReason: 'Rejection reason:',
    confirmPayoff: 'Confirm payment received and update the loan?',
    review: 'Review',
    autoAssign: 'Auto-assign',
    month: 'month',
    months: 'months',
    shortRef: 'Ref',
    paymentSlip: 'Payment slip',
    co: 'CO',
    paymentDate: 'Payment Date',
    requestSearchPlaceholder: 'Search request ID, customer, or phone...',
    requestStatusAll: 'All statuses',
    requestStatusPending: 'Pending CO Review',
    requestStatusApproved: 'Accountant Approved',
    requestStatusDisbursed: 'Disbursed',
    requestStatusRejected: 'Rejected',
    requestSortNewest: 'Newest',
    requestSortOldest: 'Oldest',
    requestSortAmount: 'Highest Amount',
    requestKpiTotal: 'Total',
    requestKpiPending: 'Pending',
    requestKpiApproved: 'Approved',
    requestKpiDisbursed: 'Disbursed',
    requestCustomerColumn: 'Request ID & Customer',
    requestAmountTierColumn: 'Amount & Tier',
    requestTermDatesColumn: 'Term & Dates',
    requestPurposeCoColumn: 'Purpose & CO',
    noMatchingCustomerRequests: 'No matching loan requests',
    requestPagination: 'Showing {start}-{end} of {total} requests'
  }
};

function lt(key) {
  const lang = localStorage.getItem('lt_lang') || 'km';
  return (LOAN_TEXT[lang] && LOAN_TEXT[lang][key]) || LOAN_TEXT.en[key] || key;
}

function loanGoogleMapsButton(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value.trim());
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    return `<a href="${escapeHtml(url.href)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;margin:.25rem .25rem 0 0;padding:.35rem .65rem;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-size:.78rem;font-weight:700;text-decoration:none;">${escapeHtml(lt('openGoogleMaps'))}</a>`;
  } catch {
    return '';
  }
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
  return Api.request(url, options);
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
    const body = document.getElementById('customerRequestsBody');
    if (!body) return;
    bindCustomerRequestReviewEvents(body);
    body.innerHTML = `<tr><td colspan="6" class="request-table-empty">${lt('loading')}</td></tr>`;
    try {
      const response = await apiFetch('/api/loan-requests');
      const requests = response.data || response.requests || (Array.isArray(response) ? response : []);
      const targetRequest = new URLSearchParams(window.location.hash.split('&').slice(1).join('&')).get('request');
      customerLoanRequests = requests;
      customerRequestPage = 1;
      if (targetRequest) {
        document.getElementById('customerRequestSearch').value = '';
        document.getElementById('customerRequestStatus').value = 'all';
        document.getElementById('customerRequestSort').value = 'newest';
      }
      document.getElementById('customerRequestsCount').textContent = `• ${requests.length}`;
      document.getElementById('customerRequestsHeaderCount').textContent = requests.length;
      updateCustomerRequestKpis();
      renderCustomerRequests();
      if (targetRequest) {
          const targetIndex = [...customerLoanRequests]
            .sort((a, b) => (new Date(b.created_at || 0).getTime() || 0) - (new Date(a.created_at || 0).getTime() || 0))
            .findIndex(request => String(request.id) === String(targetRequest));
          if (targetIndex >= 0) {
            customerRequestPage = Math.floor(targetIndex / customerRequestPageSize) + 1;
            renderCustomerRequests();
          }
          const row = body.querySelector(`[data-loan-request-id="${targetRequest}"]`);
          if (row) {
            row.scrollIntoView({ behavior: 'smooth', block: 'center' });
            openRequestApproval(targetRequest);
            const hashParts = window.location.hash.split('&');
            const hashParams = new URLSearchParams(hashParts.slice(1).join('&'));
            hashParams.delete('request');
            const remainingParams = hashParams.toString();
            window.history.replaceState(null, '', `${hashParts[0]}${remainingParams ? `&${remainingParams}` : ''}`);
          }
      }
    } catch (error) {
      body.innerHTML = `<tr><td colspan="6" class="request-table-empty request-table-error">${escapeHtml(error.message)}</td></tr>`;
      document.getElementById('customerRequestsPagination').textContent = '';
    }
  }

function getCustomerRequestStatusGroup(status) {
  const normalized = String(status || '').toLowerCase();
  if (['pending_co', 'pending_co_review', 'pending'].includes(normalized)) return 'pending_co';
  if (['pending_accountant', 'pending_accountant_review'].includes(normalized)) return 'pending_accountant';
  if (normalized === 'accountant_approved') return 'accountant_approved';
  if (['disbursed', 'approved'].includes(normalized)) return 'disbursed';
  if (normalized === 'rejected') return 'rejected';
  return normalized;
}

function updateCustomerRequestKpis() {
  const counts = {
    all: customerLoanRequests.length,
    pending_co: 0,
    accountant_approved: 0,
    disbursed: 0
  };
  customerLoanRequests.forEach(request => {
    const group = getCustomerRequestStatusGroup(request.status);
    if (Object.prototype.hasOwnProperty.call(counts, group)) counts[group] += 1;
  });
  document.getElementById('requestKpiTotal').textContent = counts.all;
  document.getElementById('requestKpiPending').textContent = counts.pending_co;
  document.getElementById('requestKpiApproved').textContent = counts.accountant_approved;
  document.getElementById('requestKpiDisbursed').textContent = counts.disbursed;
}

function setCustomerRequestFilter(status) {
  const select = document.getElementById('customerRequestStatus');
  if (!select) return;
  select.value = status;
  renderCustomerRequests(1);
}

function renderCustomerRequests(page) {
  const body = document.getElementById('customerRequestsBody');
  if (!body) return;
  if (Number.isFinite(page)) customerRequestPage = page;
  const query = (document.getElementById('customerRequestSearch')?.value || '').trim().toLowerCase();
  const status = document.getElementById('customerRequestStatus')?.value || 'all';
  const sort = document.getElementById('customerRequestSort')?.value || 'newest';
  const filtered = customerLoanRequests.filter(request => {
    const name = request.customer_name || request.full_name || '';
    const phone = request.customer_phone || request.phone_number || '';
    const matchesQuery = !query || [request.request_id, name, phone].some(value =>
      String(value || '').toLowerCase().includes(query)
    );
    return matchesQuery && (status === 'all' || getCustomerRequestStatusGroup(request.status) === status);
  });
  filtered.sort((a, b) => {
    if (sort === 'amount') return Number(b.amount || b.requested_amount || 0) - Number(a.amount || a.requested_amount || 0);
    const dateA = new Date(a.created_at || 0).getTime() || 0;
    const dateB = new Date(b.created_at || 0).getTime() || 0;
    return sort === 'oldest' ? dateA - dateB : dateB - dateA;
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / customerRequestPageSize));
  customerRequestPage = Math.min(Math.max(1, customerRequestPage), pageCount);
  const startIndex = (customerRequestPage - 1) * customerRequestPageSize;
  const pageRows = filtered.slice(startIndex, startIndex + customerRequestPageSize);

  document.querySelectorAll('.request-kpi-pill').forEach(pill => {
    const active = pill.dataset.requestFilter === status;
    pill.classList.toggle('is-active', active);
    pill.setAttribute('aria-pressed', String(active));
  });
  if (!pageRows.length) {
    const message = customerLoanRequests.length ? lt('noMatchingCustomerRequests') : lt('noCustomerRequests');
    body.innerHTML = `<tr><td colspan="6" class="request-table-empty">${escapeHtml(message)}</td></tr>`;
  } else {
    body.innerHTML = pageRows.map(request => {
      const requestId = escapeHtml(request.id);
      const statusGroup = getCustomerRequestStatusGroup(request.status);
      const requestStatusLabels = {
        pending_co: lt('requestStatusPending'),
        accountant_approved: lt('requestStatusApproved'),
        disbursed: lt('requestStatusDisbursed'),
        rejected: lt('requestStatusRejected')
      };
      const statusText = requestStatusLabels[statusGroup] || loanRequestStatusText(request.status);
      const coLabel = request.assigned_co_name
        ? `${request.assigned_co_name}${request.assigned_co_employee_id ? ` (${request.assigned_co_employee_id})` : ''}`
        : lt('autoAssign');
      const termMonths = Number(request.term_months);
      const termLabel = Number.isFinite(termMonths) && termMonths > 0
        ? `${termMonths} ${I18n.lang === 'km' ? lt('month') : termMonths === 1 ? lt('month') : lt('months')}`
        : '—';
      const borrowerName = request.customer_name || request.full_name || '-';
      const borrowerPhone = request.customer_phone || request.phone_number || '-';
      const purpose = request.reason || request.purpose || '-';
      const disbursed = statusGroup === 'disbursed';
      return `
        <tr class="request-review-row" data-loan-request-id="${requestId}" tabindex="0">
          <td class="request-cell-primary">
            <strong>${escapeHtml(request.request_id || '-')}</strong>
            <span class="request-cell-sub">${escapeHtml(borrowerName)} · ${escapeHtml(borrowerPhone)}</span>
          </td>
          <td class="request-cell-primary">
            <strong>${fmtMoney(request.amount || request.requested_amount, request.currency)} ${escapeHtml(request.currency || 'USD')}</strong>
            <span class="request-tier-pill">${escapeHtml(loanRequestTierLabel(request))}</span>
          </td>
          <td class="request-cell-primary">
            <strong>${escapeHtml(termLabel)}</strong>
            <span class="request-cell-sub">${escapeHtml(formatLoanRequestDate(request.borrow_date))} - ${escapeHtml(formatLoanRequestDate(request.repayment_date))}</span>
          </td>
          <td class="request-cell-primary">
            <strong class="request-purpose">${escapeHtml(purpose)}</strong>
            <span class="request-cell-sub">${escapeHtml(coLabel)}</span>
          </td>
          <td><span class="request-status-pill request-status-${escapeHtml(statusGroup)}">${escapeHtml(statusText)}</span></td>
          <td class="request-actions">
            <button type="button" class="btn btn-sm request-action-review">${lt('review')}</button>
            ${disbursed ? `<button type="button" class="btn btn-sm request-receipt-button" onclick="event.stopPropagation();DisbursementReceiptViewer.open('${esc(request.loan_id || requestId)}')">${I18n.lang === 'km' ? 'មើលវិក្កយបត្រ' : 'View Receipt'}</button>` : ''}
          </td>
        </tr>`;
    }).join('');
  }
  const pagination = document.getElementById('customerRequestsPagination');
  const start = filtered.length ? startIndex + 1 : 0;
  const end = Math.min(startIndex + customerRequestPageSize, filtered.length);
  const summary = lt('requestPagination').replace('{start}', start).replace('{end}', end).replace('{total}', filtered.length);
  pagination.innerHTML = `
    <span class="request-pagination-summary">${escapeHtml(summary)}</span>
    <div class="request-pagination-controls">
      <button type="button" class="btn btn-sm btn-secondary" onclick="renderCustomerRequests(${customerRequestPage - 1})" ${customerRequestPage <= 1 ? 'disabled' : ''}>${I18n.lang === 'km' ? 'មុន' : 'Previous'}</button>
      <span>${customerRequestPage} / ${pageCount}</span>
      <button type="button" class="btn btn-sm btn-secondary" onclick="renderCustomerRequests(${customerRequestPage + 1})" ${customerRequestPage >= pageCount ? 'disabled' : ''}>${I18n.lang === 'km' ? 'បន្ទាប់' : 'Next'}</button>
    </div>`;
}

function bindCustomerRequestReviewEvents(body) {
  if (body.dataset.reviewEventsBound) return;
  body.dataset.reviewEventsBound = 'true';
  body.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : null;
    const row = target?.closest('tr[data-loan-request-id]');
    if (!row || !body.contains(row)) return;
    if (target.closest('.request-action-review')) {
      event.preventDefault();
      openRequestApproval(row.dataset.loanRequestId);
      return;
    }
    if (!target.closest('button, a')) openRequestApproval(row.dataset.loanRequestId);
  });
  body.addEventListener('keydown', event => {
    const row = event.target;
    if (!(row instanceof HTMLTableRowElement) || !row.matches('tr[data-loan-request-id]')) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openRequestApproval(row.dataset.loanRequestId);
    }
  });
}

  function payoffRequestTypeLabel(type) {
    if (type === 'early_payoff') return I18n.lang === 'km' ? 'បង់ផ្ដាច់មុនកាលកំណត់' : 'Full Early Payoff';
    return I18n.lang === 'km' ? 'បង់តែការប្រាក់' : 'Interest-Only';
  }

  async function loadPayoffRequests() {
    const body = document.getElementById('payoffRequestsBody');
    if (!body) return;
    try {
      const response = await apiFetch('/api/loan-requests/payoff-requests');
      const requests = response.data || [];
      const pendingCount = requests.filter(request =>
        request.status === 'pending' || (request.status === 'approved' && request.payment_status === 'pending_verification')
      ).length;
      const badge = document.getElementById('payoffRequestsBadge');
      if (badge) {
        badge.textContent = pendingCount;
        badge.style.display = pendingCount ? '' : 'none';
      }
      const highlightedId = new URLSearchParams(window.location.hash.split('&').slice(1).join('&')).get('request');
      const isKm = (window.I18n && I18n.lang === 'km');
      body.innerHTML = requests.length
        ? requests.map(request => {
          const payStatus = request.payment_status || '';
          let statusBadge = '';
          let actions = '-';
          if (request.status === 'pending') {
            statusBadge = `<span class="badge-status st-due_soon">${isKm ? 'រង់ចាំ' : 'Pending'}</span>`;
            actions = `<div style="display:flex;gap:.4rem;flex-wrap:wrap;">
                <button type="button" class="btn btn-sm" onclick="approvePayoffRequest('${escapeHtml(request.id)}')">${isKm ? 'អនុម័ត' : 'Approve'}</button>
                <button type="button" class="btn btn-sm btn-danger" onclick="rejectPayoffRequest('${escapeHtml(request.id)}')">${isKm ? 'បដិសេធ' : 'Reject'}</button>
              </div>`;
          } else if (request.status === 'approved' && payStatus === 'pending_verification') {
            statusBadge = `<span class="badge-status st-due_soon">${isKm ? 'រង់ចាំផ្ទៀងផ្ទាត់បង្កាន់ដៃ' : 'Awaiting Verification'}</span>`;
            actions = `<div style="display:flex;gap:.4rem;flex-wrap:wrap;align-items:center;">
                ${request.payment_proof ? `<button type="button" class="btn btn-sm btn-secondary" onclick="viewPayoffSlip('${escapeHtml(request.id)}')">${isKm ? 'មើលបង្កាន់ដៃ' : 'View Slip'}</button>` : ''}
                <button type="button" class="btn btn-sm" style="background:#16a34a;color:#fff;border-color:#16a34a;" onclick="confirmPayoffPayment('${escapeHtml(request.id)}')">${isKm ? 'បញ្ជាក់បានទទួលប្រាក់' : 'Confirm Payment'}</button>
              </div>`;
          } else if (request.status === 'approved' && payStatus === 'confirmed') {
            statusBadge = `<span class="badge-status st-paid">${isKm ? 'បានទទួលប្រាក់' : 'Payment Confirmed'}</span>`;
            actions = request.payment_proof
              ? `<button type="button" class="btn btn-sm btn-secondary" onclick="viewPayoffSlip('${escapeHtml(request.id)}')">${isKm ? 'មើលបង្កាន់ដៃ' : 'View Slip'}</button>`
              : '-';
          } else if (request.status === 'approved') {
            statusBadge = `<span class="badge-status st-paid">${isKm ? 'បានអនុម័ត (រង់ចាំបង់)' : 'Approved (Unpaid)'}</span>`;
          } else {
            statusBadge = `<span class="badge-status st-overdue">${isKm ? 'បានបដិសេធ' : 'Rejected'}</span>`;
          }
          return `
          <tr${highlightedId === request.id ? ' class="payoff-request-highlight"' : ''} data-payoff-request-id="${escapeHtml(request.id)}">
            <td><strong>${escapeHtml(request.loan_code)}</strong></td>
            <td>${escapeHtml(request.borrower_name || request.customer_name)}</td>
            <td>${escapeHtml(payoffRequestTypeLabel(request.request_type))}</td>
            <td>${escapeHtml(formatLoanRequestDate(request.selected_date))}</td>
            <td>${escapeHtml(fmtMoney(request.calculated_amount, '$', 'USD'))}${request.transaction_ref ? `<div style="font-size:.75rem;color:var(--text-muted);">Ref: ${escapeHtml(request.transaction_ref)}</div>` : ''}</td>
            <td>${statusBadge}</td>
            <td>${actions}</td>
          </tr>`;
        }).join('')
        : `<tr><td colspan="7" style="text-align:center;padding:2rem;color:var(--text-muted);">${lt('noPayoffRequests')}</td></tr>`;
      if (highlightedId) {
        body.querySelector(`[data-payoff-request-id="${highlightedId}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      window.__payoffRequestsCache = requests;
    } catch (error) {
      body.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:2rem;color:#b91c1c;">${escapeHtml(error.message)}</td></tr>`;
    }
  }

  async function approvePayoffRequest(id) {
      if (!confirm(lt('approveRequestConfirm'))) return;
    try {
      await apiFetch(`/api/loan-requests/payoff-requests/${encodeURIComponent(id)}/approve`, { method: 'POST' });
      await loadPayoffRequests();
    } catch (error) {
      alert(error.message);
    }
  }

  async function rejectPayoffRequest(id) {
    const reason = prompt('មូលហេតុបដិសេធ / Rejection reason:', '');
    if (reason === null) return;
    try {
      await apiFetch(`/api/loan-requests/payoff-requests/${encodeURIComponent(id)}/reject`, {
        method: 'POST',
        body: JSON.stringify({ reason })
      });
      await loadPayoffRequests();
    } catch (error) {
      alert(error.message);
    }
  }

  function viewPayoffSlip(id) {
    const req = (window.__payoffRequestsCache || []).find(r => String(r.id) === String(id));
    if (!req || !req.payment_proof) return;
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:2000;display:flex;align-items:center;justify-content:center;padding:1rem;';
    overlay.innerHTML = `<div style="background:var(--card,#fff);color:var(--text,#0f172a);border-radius:14px;padding:1.25rem;max-width:480px;width:95%;max-height:90vh;overflow:auto;display:grid;gap:.75rem;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong>${escapeHtml(req.loan_code)} — ${escapeHtml(fmtMoney(req.calculated_amount, '$', 'USD'))}</strong>
        <button type="button" style="border:0;background:none;font-size:1.4rem;cursor:pointer;color:inherit;" aria-label="Close">&times;</button>
      </div>
      ${req.transaction_ref ? `<div style="font-size:.88rem;"><b>${lt('shortRef')}:</b> ${escapeHtml(req.transaction_ref)}</div>` : ''}
      ${req.payment_note ? `<div style="font-size:.88rem;"><b>${lt('note')}:</b> ${escapeHtml(req.payment_note)}</div>` : ''}
      <img src="${escapeHtml(req.payment_proof)}" alt="${lt('paymentSlip')}" style="width:100%;max-height:60vh;object-fit:contain;border-radius:10px;border:1px solid var(--border,#e2e8f0);">
    </div>`;
    overlay.onclick = e => {
      if (e.target === overlay || e.target.tagName === 'BUTTON') overlay.remove();
    };
    document.body.appendChild(overlay);
  }

  async function confirmPayoffPayment(id) {
    if (!confirm(lt('confirmPayoff'))) return;
    try {
      await apiFetch(`/api/loan-requests/payoff-requests/${encodeURIComponent(id)}/confirm-payment`, {
        method: 'POST'
      });
      await Promise.all([loadPayoffRequests(), loadLoans(1), loadSummary()]);
    } catch (error) {
      alert(error.message);
    }
  }

function loanRequestStatusText(status) {
  const labels = {
    pending_accountant: ['រង់ចាំអ្នកគណនេយ្យពិនិត្យ', 'Pending Accountant Review'],
    accountant_approved: ['អ្នកគណនេយ្យបានអនុម័ត - រង់ចាំទម្លាក់ប្រាក់', 'Accountant Approved - Ready to Disburse'],
    pending_co: ['រង់ចាំ CO ពិនិត្យ', 'Pending CO Review'],
    disbursed: ['បានបញ្ចេញប្រាក់', 'Funds disbursed'],
    rejected: ['បានបដិសេធ', 'Rejected'],
    cancelled: ['បានបោះបង់', 'Cancelled'],
    pending_accountant_review: ['រង់ចាំអ្នកគណនេយ្យពិនិត្យ', 'Pending Accountant Review'],
    pending_co_review: ['រង់ចាំ CO ពិនិត្យ', 'Pending CO Review'],
    pending: ['រង់ចាំ CO ពិនិត្យ', 'Pending CO Review'],
    approved: ['បានបញ្ចេញប្រាក់', 'Funds disbursed']
  };
  const label = labels[status];
  if (label) return label[I18n.lang === 'km' ? 0 : 1];
  return String(status || '').replace(/_/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
}

function loanRequestStatusStyle(status) {
  if (status === 'accountant_approved') {
    return 'background:#dbeafe;color:#1d4ed8';
  }
  if (status === 'pending_co' || status === 'pending_accountant') return 'background:#fef3c7;color:#b45309';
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

function requestDocumentMarkup(label, url, square = false) {
  const isKhmer = I18n.lang === 'km';
  if (!url) {
    return `<div class="${square ? 'disbursement-document-card' : ''}"><strong>${escapeHtml(label)}</strong><span>${isKhmer ? 'មិនទាន់បញ្ចូលឯកសារ' : 'No document uploaded'}</span></div>`;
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
    return square
      ? `<div class="disbursement-document-card"><strong>${escapeHtml(label)}</strong><a href="${safeUrl}" target="_blank" rel="noopener noreferrer"><img src="${safeUrl}" alt="${escapeHtml(label)}"></a></div>`
      : `<div><strong>${escapeHtml(label)}:</strong><br><a href="${safeUrl}" target="_blank" rel="noopener noreferrer"><img src="${safeUrl}" alt="${escapeHtml(label)}" style="max-width:220px;max-height:150px;object-fit:contain;border:1px solid #cbd5e1;border-radius:8px;margin-top:.35rem;background:#fff;"></a></div>`;
  }
  if (isPdf || isOpenableUrl) {
    return `<div class="${square ? 'disbursement-document-card' : ''}"><strong>${escapeHtml(label)}</strong><a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${isKhmer ? 'បើកមើលឯកសារ' : isPdf ? 'View PDF' : 'Open document'}</a></div>`;
  }
  return `<div class="${square ? 'disbursement-document-card' : ''}"><strong>${escapeHtml(label)}</strong><span>${isKhmer ? 'បានបញ្ចូលឯកសារ' : 'Document uploaded'}</span></div>`;
}

function clearDisbursementProofPreview() {
  if (disbursementProofObjectUrl) {
    URL.revokeObjectURL(disbursementProofObjectUrl);
    disbursementProofObjectUrl = null;
  }
  const preview = document.getElementById('disbursementTransferProofPreview');
  if (preview) {
    preview.hidden = true;
    preview.innerHTML = '';
  }
}

function updateDisbursementProofPreview(file) {
  const input = document.getElementById('disbursementTransferProof');
  clearDisbursementProofPreview();
  if (!file) return;
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    input.value = '';
    alert(I18n.lang === 'km' ? 'សូមប្រើរូបភាព PNG, JPG ឬ WebP។' : 'Choose a PNG, JPG, or WebP image.');
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    input.value = '';
    alert(I18n.lang === 'km' ? 'ឯកសារមិនអាចធំជាង 5 MB បានទេ។' : 'The image must be 5 MB or smaller.');
    return;
  }
  disbursementProofObjectUrl = URL.createObjectURL(file);
  const preview = document.getElementById('disbursementTransferProofPreview');
  preview.innerHTML = `<img src="${disbursementProofObjectUrl}" alt=""><span>${escapeHtml(file.name)}</span>`;
  preview.hidden = false;
}

function readDisbursementProof() {
  const file = document.getElementById('disbursementTransferProof').files[0];
  if (!file) return Promise.resolve(null);
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
    return Promise.reject(new Error(I18n.lang === 'km'
      ? 'សូមជ្រើសរើសរូបភាព PNG, JPG ឬ WebP ដែលមានទំហំមិនលើស 5 MB។'
      : 'Choose a PNG, JPG, or WebP image no larger than 5 MB.'));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(I18n.lang === 'km'
      ? 'មិនអាចអានឯកសារភស្តុតាងផ្ទេរប្រាក់បានទេ។'
      : 'Unable to read the transfer proof image.'));
    reader.readAsDataURL(file);
  });
}

function formatDisbursementDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleString(I18n.lang === 'km' ? 'km-KH' : 'en-US');
}

function officialDisbursementReceiptMarkup(receipt) {
  const isKhmer = I18n.lang === 'km';
  const currency = escapeHtml(receipt.currency || 'USD');
  const amount = Number(receipt.amount_disbursed || 0).toFixed(2);
  const tier = Number(receipt.tier_level) || (Number(amount) < 500 ? 1 : Number(amount) < 5000 ? 2 : 3);
  const term = Number(receipt.term_months);
  const termText = Number.isFinite(term) && term > 0
    ? `${term} ${isKhmer ? 'ខែ' : term === 1 ? 'Month' : 'Months'}`
    : '—';
  const method = receipt.receive_method === 'cash_handover'
    ? (isKhmer ? 'ជួបផ្ទាល់ / ប្រគល់សាច់ប្រាក់' : 'Cash Handover')
    : (isKhmer ? 'ឌីជីថល / QR' : 'Digital / QR');
  const documents = [
    requestDocumentMarkup(isKhmer ? 'រូបថតអ្នកខ្ចី' : 'Borrower Photo', receipt.borrower_photo_doc, true),
    requestDocumentMarkup(isKhmer ? 'អត្តសញ្ញាណប័ណ្ណអ្នកខ្ចី' : 'Borrower ID', receipt.id_card_doc, true),
    requestDocumentMarkup(isKhmer ? 'QR ធនាគារអ្នកខ្ចី' : 'Borrower Bank QR', receipt.borrower_bank_qr, true),
    requestDocumentMarkup(isKhmer ? 'ភស្តុតាងផ្ទេរប្រាក់' : 'Transfer Proof', receipt.transfer_proof_url, true)
  ].join('');
  return `
    <article class="official-disbursement-receipt">
      <header class="official-disbursement-receipt-header">
        <div><span class="receipt-brand">LOAN TRACKER</span><h2>${isKhmer ? 'វិក្កយបត្របញ្ចេញប្រាក់ផ្លូវការ' : 'Official Disbursement Receipt'}</h2></div>
        <span class="badge-status st-paid">${isKhmer ? 'បានបញ្ចេញប្រាក់' : 'DISBURSED'}</span>
      </header>
      <div class="official-disbursement-receipt-meta">
        <span>${isKhmer ? 'លេខវិក្កយបត្រ' : 'Receipt #'} <strong>${escapeHtml(receipt.receipt_number)}</strong></span>
        <span>${formatDisbursementDate(receipt.disbursed_at)}</span>
      </div>
      <div class="official-disbursement-receipt-grid">
        <div><strong>${isKhmer ? 'អ្នកខ្ចី' : 'Borrower'}</strong><span>${escapeHtml(receipt.borrower_name || receipt.customer_name || '—')}</span></div>
        <div><strong>${isKhmer ? 'លេខទូរសព្ទ' : 'Phone'}</strong><span>${escapeHtml(receipt.customer_phone || receipt.borrower_phone || '—')}</span></div>
        <div><strong>${isKhmer ? 'អ៊ីមែល' : 'Email'}</strong><span>${escapeHtml(receipt.customer_email || '—')}</span></div>
        <div><strong>${isKhmer ? 'ខេត្ត/ស្រុក' : 'Province / District'}</strong><span>${escapeHtml([receipt.customer_province, receipt.customer_district].filter(Boolean).join(' / ') || '—')}</span></div>
        <div><strong>${isKhmer ? 'កម្រិតកម្ចី' : 'Loan Tier'}</strong><span>${isKhmer ? ['កម្រិតទី ១', 'កម្រិតទី ២', 'កម្រិតទី ៣'][tier - 1] : `Tier ${tier}`}</span></div>
        <div><strong>${isKhmer ? 'លេខកម្ចី' : 'Loan ID'}</strong><span>${escapeHtml(receipt.loan_code || '—')}</span></div>
        <div><strong>${isKhmer ? 'ចំនួនប្រាក់បានបញ្ចេញ' : 'Amount Disbursed'}</strong><span>${currency} ${amount}</span></div>
        <div><strong>${isKhmer ? 'អត្រាការប្រាក់' : 'Interest Rate'}</strong><span>${Number(receipt.interest_rate || 0)}%</span></div>
        <div><strong>${isKhmer ? 'រយៈពេល' : 'Term'}</strong><span>${termText}</span></div>
        <div><strong>${isKhmer ? 'ថ្ងៃចាប់ផ្តើម' : 'Start Date'}</strong><span>${formatDisbursementDate(receipt.loan_start_date)}</span></div>
        <div><strong>${isKhmer ? 'ថ្ងៃត្រូវសង' : 'Due Date'}</strong><span>${formatDisbursementDate(receipt.due_date)}</span></div>
        <div><strong>${isKhmer ? 'វិធីទទួលប្រាក់' : 'Receive Method'}</strong><span>${method}</span></div>
        <div><strong>${isKhmer ? 'មូលហេតុនៃការខ្ចី' : 'Loan Reason'}</strong><span>${escapeHtml(receipt.loan_reason || '—')}</span></div>
        <div><strong>${isKhmer ? 'បានផ្ទៀងផ្ទាត់ដោយ' : 'Verified By'}</strong><span>${escapeHtml(receipt.disbursed_by_name || '—')}</span></div>
        <div><strong>${isKhmer ? 'សាខា' : 'Branch'}</strong><span>${escapeHtml(receipt.branch_name || '—')}</span></div>
      </div>
      <div class="disbursement-docs-grid">${documents}</div>
    </article>`;
}

function printActiveDisbursementReceipt() {
  if (!activeDisbursementReceipt) return;
  const isKhmer = I18n.lang === 'km';
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert(isKhmer ? 'សូមអនុញ្ញាតការបើកបង្អួចថ្មី ដើម្បីបោះពុម្ពវិក្កយបត្រ។' : 'Allow pop-ups to print the receipt.');
    return;
  }
  printWindow.document.write(`<!doctype html>
    <html lang="${isKhmer ? 'km' : 'en'}">
      <head>
        <meta charset="utf-8">
        <title>${isKhmer ? 'វិក្កយបត្របញ្ចេញប្រាក់' : 'Disbursement Receipt'}</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Khmer:wght@400;500;600;700;800&display=swap" rel="stylesheet">
        <style>
          @page{size:A4;margin:14mm}
          body{font-family:"Noto Sans Khmer",Arial,sans-serif;font-variant-numeric:tabular-nums;color:#0f172a;margin:0;padding:24px}
          .official-disbursement-receipt{max-width:780px;margin:0 auto;border:1px solid #cbd5e1;border-radius:16px;padding:28px}
          .official-disbursement-receipt-header,.official-disbursement-receipt-meta{display:flex;justify-content:space-between;gap:16px;align-items:center}
          .receipt-brand{font-size:12px;letter-spacing:.14em;color:#0369a1;font-weight:800}
          .official-disbursement-receipt h2{margin:8px 0 0}
          .official-disbursement-receipt-meta{padding:16px 0;border-bottom:1px solid #e2e8f0}
          .official-disbursement-receipt-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;padding-top:20px}
          .official-disbursement-receipt-grid div{display:grid;gap:5px}
          .official-disbursement-receipt-grid strong{font-size:12px;color:#64748b}
          .official-disbursement-receipt-grid span{overflow-wrap:anywhere}
          .badge-status{padding:6px 12px;border-radius:999px;background:#d1fae5;color:#047857;font-weight:800}
          .disbursement-docs-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:20px}
          .disbursement-document-card{aspect-ratio:1/1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:10px;border:1px solid #cbd5e1;border-radius:12px;text-align:center;overflow:hidden}
          .disbursement-document-card strong{font-size:11px}
          .disbursement-document-card a{display:block;width:100%;height:100%;min-height:0}
          .disbursement-document-card img{width:100%;height:100%;object-fit:cover;border-radius:8px}
          @media print{body{padding:0}.official-disbursement-receipt{border:0;padding:0}}
        </style>
      </head>
      <body>${officialDisbursementReceiptMarkup(activeDisbursementReceipt)}</body>
    </html>`);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}

function showDisbursementReceipt(receipt) {
  activeDisbursementReceipt = receipt;
  document.getElementById('requestApprovalTitle').textContent =
    I18n.lang === 'km' ? 'វិក្កយបត្របញ្ចេញប្រាក់ផ្លូវការ' : 'Official Disbursement Receipt';
  document.getElementById('approvalRequestDetails').hidden = true;
  document.getElementById('disbursementTerms').hidden = true;
  const preview = document.getElementById('disbursementReceiptPreview');
  preview.innerHTML = officialDisbursementReceiptMarkup(receipt);
  preview.hidden = false;
  const loanIdTag = document.getElementById('requestApprovalLoanId');
  if (loanIdTag) {
    if (receipt?.loan_id || receipt?.loan_code) {
      loanIdTag.textContent = `#${receipt.loan_code || receipt.loan_id}`;
      loanIdTag.hidden = false;
    } else {
      loanIdTag.hidden = true;
    }
  }
  document.getElementById('requestApprovalCancelButton').hidden = true;
  document.getElementById('requestRejectButton').hidden = true;
  document.getElementById('requestApprovalSubmitLabel').hidden = true;
  document.getElementById('printDisbursementReceiptButton').hidden = false;
  document.getElementById('doneDisbursementReceiptButton').hidden = false;
}

function coDocCardMarkup(label, url, options = {}) {
  const isKhmer = I18n.lang === 'km';
  const isQr = Boolean(options.isQr);
  const fallbackText = options.fallbackText || '';
  const rawUrl = String(url || '').trim();
  const safeUrl = escapeHtml(rawUrl);

  if (!rawUrl) {
    return `<article class="co-doc-card">
      <div class="co-doc-thumb">
        <div class="co-doc-thumb-empty">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          <span>${isKhmer ? 'មិនទាន់មានឯកសារ' : 'No file'}</span>
        </div>
      </div>
      <div class="co-doc-body">
        <div class="co-doc-title">${escapeHtml(label)}</div>
        ${fallbackText ? `<div class="co-doc-filename">${escapeHtml(fallbackText)}</div>` : `<div class="co-doc-filename">—</div>`}
        <div class="co-doc-foot">
          <span class="co-doc-badge missing">${isKhmer ? 'មិនទាន់បញ្ចូល' : 'Missing'}</span>
        </div>
      </div>
    </article>`;
  }

  const isImage = /^data:image\/(?:png|jpe?g|webp);base64,/i.test(rawUrl)
    || (/^(https?:\/\/|\/|\.\/|\.\.\/)[^\s]*$/i.test(rawUrl) && /\.(?:png|jpe?g|webp)(?:[?#].*)?$/i.test(rawUrl));
  const isPdf = /^data:application\/pdf;base64,/i.test(rawUrl)
    || (/^(https?:\/\/|\/|\.\/|\.\.\/)[^\s]*$/i.test(rawUrl) && /\.pdf(?:[?#].*)?$/i.test(rawUrl));
  const fileLabel = rawUrl.startsWith('data:')
    ? (isPdf ? 'document.pdf' : (options.fileHint || (isQr ? 'bank-qr.png' : 'attachment.jpg')))
    : (rawUrl.split('/').pop().split('?')[0] || 'attachment');

  const thumbInner = isImage
    ? `<img src="${safeUrl}" alt="${escapeHtml(label)}">`
    : `<div class="co-doc-thumb-empty">
         <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
         <span style="color:#2563eb;">${isPdf ? 'PDF' : (isKhmer ? 'ឯកសារ' : 'FILE')}</span>
       </div>`;

  const isDataImg = /^data:image\/(?:png|jpe?g|webp);base64,/i.test(rawUrl);
  const viewAttrs = isDataImg
    ? `href="#" onclick="openCoDocLightbox('${escapeHtml(label).replace(/'/g, '&#39;')}', this.closest('.co-doc-card').querySelector('img')?.src); return false;"`
    : `href="${safeUrl}" target="_blank" rel="noopener noreferrer"`;

  return `<article class="co-doc-card">
    <a ${viewAttrs} class="co-doc-thumb ${isQr ? 'is-qr' : ''}" title="${escapeHtml(label)}">${thumbInner}</a>
    <div class="co-doc-body">
      <div class="co-doc-title">${escapeHtml(label)}</div>
      <div class="co-doc-filename" title="${escapeHtml(fileLabel)}">${escapeHtml(fileLabel)}</div>
      <div class="co-doc-foot">
        <span class="co-doc-badge verified">✓ ${isKhmer ? 'បានពិនិត្យ' : 'Verified'}</span>
        <a ${viewAttrs} class="co-doc-view-btn">
          ${isKhmer ? 'មើលលម្អិត' : 'View'}
        </a>
      </div>
    </div>
  </article>`;
}

function openCoDocLightbox(title, src) {
  if (!src) return;
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(2,6,23,.78);backdrop-filter:blur(6px);z-index:2500;display:flex;align-items:center;justify-content:center;padding:1.25rem;';
  overlay.innerHTML = `<div style="background:var(--card,#fff);color:var(--text,#0f172a);border-radius:16px;padding:1rem 1.25rem;max-width:680px;width:96%;max-height:92vh;overflow:auto;display:grid;gap:.75rem;box-shadow:0 24px 60px rgba(0,0,0,.45);">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
      <strong style="font-size:.98rem;">${escapeHtml(title || '')}</strong>
      <button type="button" style="width:32px;height:32px;border-radius:999px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font-size:1.25rem;line-height:1;cursor:pointer;" aria-label="Close">&times;</button>
    </div>
    <img src="${escapeHtml(src)}" alt="${escapeHtml(title || '')}" style="width:100%;max-height:74vh;object-fit:contain;border-radius:12px;border:1px solid #e2e8f0;background:#f8fafc;">
  </div>`;
  overlay.onclick = e => {
    if (e.target === overlay || e.target.tagName === 'BUTTON') overlay.remove();
  };
  document.body.appendChild(overlay);
}
window.openCoDocLightbox = openCoDocLightbox;

async function openRequestApprovalLegacy(id, termMonths) {
    activeRequestModalId = id;
    activeRequestAction = '';
    activeDisbursementReceipt = null;
    clearDisbursementProofPreview();
    document.getElementById('disbursementTransferProof').value = '';
    document.getElementById('approvalRequestDetails').hidden = false;
    document.getElementById('disbursementReceiptPreview').hidden = true;
    document.getElementById('disbursementReceiptPreview').innerHTML = '';
    document.getElementById('requestApprovalCancelButton').hidden = false;
    document.getElementById('printDisbursementReceiptButton').hidden = true;
    document.getElementById('doneDisbursementReceiptButton').hidden = true;
    document.getElementById('requestApprovalSubmitLabel').disabled = true;
    document.getElementById('requestApprovalSubmitLabel').hidden = true;
    document.getElementById('requestRejectButton').hidden = true;
    document.getElementById('disbursementTerms').hidden = true;
    document.getElementById('approvalRequestId').value = id;
    document.getElementById('approvalInterestRate').value = '3';
    const details = document.getElementById('approvalRequestDetails');
    details.innerHTML = `<p>${lt('loading')}</p>`;
    document.getElementById('approvalStartDate').value = '';
    document.getElementById('approvalDueDate').value = '';
    const loanIdTagInit = document.getElementById('requestApprovalLoanId');
    if (loanIdTagInit) { loanIdTagInit.textContent = ''; loanIdTagInit.hidden = true; }
    document.getElementById('requestApprovalModal').style.display = 'flex';

    try {
      const response = await apiFetch(`/api/loan-requests/${encodeURIComponent(id)}`);
      const request = response.data;
      const role = String(Api.user?.role || '').toLowerCase();
      const isCO = ['co', 'staff', 'credit_officer'].includes(role);
      const isAccountant = role === 'accountant';
      const isAssignedCO = request.assigned_co_id === Api.user?.id || request.assigned_to === Api.user?.id;
      const isAssignedAccountant = request.assigned_accountant_id === Api.user?.id;
      let canReject = false;
      if (isCO && request.status === 'pending_co'
          && ((!request.assigned_co_id && !request.assigned_to) || isAssignedCO)) {
        activeRequestAction = 'forward';
        canReject = true;
      } else if (isAccountant && request.status === 'pending_accountant' && isAssignedAccountant) {
        activeRequestAction = 'accountant_approve';
        canReject = true;
      } else if (isCO && request.status === 'accountant_approved' && isAssignedCO) {
        activeRequestAction = 'disburse';
      }
      const approvalButton = document.getElementById('requestApprovalSubmitLabel');
      const approvalButtonText = document.getElementById('requestApprovalSubmitText');
      const rejectButton = document.getElementById('requestRejectButton');
      const rejectButtonText = document.getElementById('requestRejectButtonText');
      approvalButton.hidden = !activeRequestAction;
      approvalButton.disabled = !activeRequestAction;
      rejectButton.hidden = !canReject;
      if (rejectButtonText) rejectButtonText.textContent = lt('reject');
      else rejectButton.textContent = lt('reject');
      const needsDisbursementTerms = activeRequestAction === 'disburse';
      document.getElementById('disbursementTerms').hidden = !needsDisbursementTerms;
      const loanIdTag = document.getElementById('requestApprovalLoanId');
      if (loanIdTag) {
        const displayCode = request.request_id || request.loan_code || (request.id ? String(request.id).slice(0, 8).toUpperCase() : '');
        if (displayCode) {
          loanIdTag.textContent = `#${displayCode}`;
          loanIdTag.hidden = false;
        } else {
          loanIdTag.hidden = true;
        }
      }
      const requestTitle = activeRequestAction === 'forward'
        ? (I18n.lang === 'km' ? 'CO ពិនិត្យឯកសារ' : 'CO Document Review')
        : activeRequestAction === 'accountant_approve'
          ? (I18n.lang === 'km' ? 'គណនេយ្យពិនិត្យសំណើកម្ចី' : 'Accountant Loan Review')
          : activeRequestAction === 'disburse'
            ? (I18n.lang === 'km' ? 'បញ្ចេញប្រាក់ជូនអតិថិជន' : 'Disburse Loan')
            : (I18n.lang === 'km' ? 'ព័ត៌មានលម្អិតសំណើកម្ចី' : 'Loan Request Review');
      document.getElementById('requestApprovalTitle').textContent = requestTitle;
      const submitLabelText = activeRequestAction === 'forward'
        ? (I18n.lang === 'km' ? 'បញ្ជូនទៅគណនេយ្យ' : 'Forward to Accountant')
        : activeRequestAction === 'accountant_approve'
          ? (I18n.lang === 'km' ? 'អនុម័ត' : 'Approve')
          : (I18n.lang === 'km' ? 'បញ្ចេញប្រាក់' : 'Disburse');
      if (approvalButtonText) approvalButtonText.textContent = submitLabelText;
      else approvalButton.textContent = submitLabelText;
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
            borrowerPhoto: 'រូបថតអ្នកខ្ចី',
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
            borrowerPhoto: 'Borrower Photo',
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
      const hasValue = value => value !== null && value !== undefined
        && String(value).trim() !== '' && String(value).trim() !== '—';
      const borrowerName = String(request.full_name || request.customer_name || labels.noValue);
      const borrowerPhone = String(request.phone_number || request.customer_phone || '');
      const borrowerEmail = String(request.customer_email || request.email || '');
      const currencyCode = String(request.currency || 'USD').toUpperCase();
      const rawAmount = Number(request.amount ?? request.requested_amount ?? 0);
      const amountFormatted = currencyCode === 'KHR'
        ? `៛${Math.round(rawAmount).toLocaleString('en-US')} KHR`
        : `$${rawAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currencyCode}`;
      const initialsText = borrowerName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part[0].toUpperCase())
        .join('') || 'U';
      const photoUrl = String(request.borrower_photo_doc || '').trim();
      const isPhotoImg = /^data:image\/(?:png|jpe?g|webp);base64,/i.test(photoUrl)
        || (/^(https?:\/\/|\/|\.\/|\.\.\/)[^\s]*$/i.test(photoUrl) && /\.(?:png|jpe?g|webp)(?:[?#].*)?$/i.test(photoUrl));
      const avatarHtml = isPhotoImg
        ? `<img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(borrowerName)}">`
        : escapeHtml(initialsText);

      const statusKey = String(request.status || '').toLowerCase();
      const statusClass = ['rejected', 'cancelled'].includes(statusKey)
        ? 'rejected'
        : ['disbursed', 'approved'].includes(statusKey)
          ? 'disbursed'
          : statusKey === 'accountant_approved'
            ? 'approved'
            : 'pending';
      const statusEmoji = statusClass === 'pending' ? '⏳' : statusClass === 'disbursed' ? '✓' : statusClass === 'rejected' ? '!' : '•';

      const ic = {
        badge: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m17 11 2 2 4-4"/></svg>',
        dollar: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
        clock: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
        calendar: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
        due: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="12" y1="14" x2="12" y2="17"/><circle cx="12" cy="19.2" r=".5" fill="currentColor"/></svg>',
        bank: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
        pin: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
        note: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>'
      };

      const infoCard = (iconSvg, colorClass, label, value, opts = {}) => `
        <div class="co-info-card ${opts.span2 ? 'span-2' : ''}">
          <span class="co-info-icon ${colorClass}" aria-hidden="true">${iconSvg}</span>
          <div class="co-info-copy">
            <span class="co-info-label">${escapeHtml(label)}</span>
            <div class="co-info-value ${opts.valueClass || ''}">${opts.rawHtml ? value : escapeHtml(String(value || labels.noValue))}</div>
            ${opts.extraHtml || ''}
          </div>
        </div>`;

      const purposeText = String(request.reason || request.purpose || labels.noValue);
      const purposeExtra = `<div class="co-purpose-tags"><span class="co-purpose-tag">${isKhmer ? 'តម្រូវការផ្ទាល់ខ្លួន / Personal Need' : 'Personal Need'}</span></div>`;
      const addressHtml = `${escapeHtml(String(provinceAddress || labels.noValue))}${request.google_maps_link ? ` ${loanGoogleMapsButton(request.google_maps_link)}` : ''}`;

      const docCards = [
        coDocCardMarkup(isKhmer ? 'អត្តសញ្ញាណប័ណ្ណសញ្ជាតិខ្មែរ' : 'National ID Card', request.id_card_doc, { fileHint: 'national-id.jpg' }),
        coDocCardMarkup(isKhmer ? 'រូបថតផ្ទាល់ខ្លួនអ្នកខ្ចី' : 'Borrower Photo', request.borrower_photo_doc, { fileHint: 'borrower-photo.jpg' })
      ];
      if (tier >= 2) {
        docCards.push(
          coDocCardMarkup(labels.birthCertificate, request.birth_certificate_doc, { fileHint: 'birth-certificate.jpg' }),
          coDocCardMarkup(labels.collateral, request.collateral_doc, { fileHint: 'collateral-title.jpg' })
        );
      }
      if (tier >= 3) {
        docCards.push(coDocCardMarkup(labels.guarantorIdDoc, request.guarantor_id_card_doc, { fileHint: 'guarantor-id.jpg' }));
      }
      docCards.push(
        coDocCardMarkup(
          isKhmer ? 'QR កូដធនាគារ' : 'Bank Account / QR',
          request.borrower_bank_qr,
          { isQr: true, fileHint: 'bank-qr.png', fallbackText: request.borrower_bank_account || methodText }
        )
      );

      const disbursementDocGrid = needsDisbursementTerms
        ? `<div class="co-docs-section"><div class="co-docs-heading"><h4>${isKhmer ? 'ឯកសារភ្ជាប់ និងការផ្ទៀងផ្ទាត់' : 'Attached Documents & Verification'}</h4></div><div class="co-docs-grid">${docCards.join('')}</div></div>`
        : `<div class="co-docs-section"><div class="co-docs-heading"><h4><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>${isKhmer ? 'ឯកសារភ្ជាប់ និងការផ្ទៀងផ្ទាត់' : 'Attached Documents & Verification'}</h4></div><div class="co-docs-grid">${docCards.join('')}</div></div>`;

      details.innerHTML = `
        <div class="co-sub-banner">
          <h4 class="co-sub-banner-title">
            ${isKhmer ? 'សំណើកម្ចី • ព័ត៌មាន និងឯកសារ' : 'Loan Request • Details & Documents'}
          </h4>
          <span class="co-status-pill ${statusClass}">${statusEmoji} ${escapeHtml(loanRequestStatusText(request.status))}</span>
        </div>

        <section class="co-borrower-summary">
          <div class="co-borrower-left">
            <div class="co-borrower-avatar">${avatarHtml}</div>
            <div class="co-borrower-meta">
              <div class="co-borrower-name-row">
                <span class="co-borrower-name">${escapeHtml(borrowerName)}</span>
                <span class="co-verified-check" title="${isKhmer ? 'បានផ្ទៀងផ្ទាត់' : 'Verified'}">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                </span>
                <span class="co-tier-badge">${escapeHtml(loanRequestTierLabel(request))}</span>
              </div>
              <div class="co-borrower-contact">
                ${borrowerPhone ? `<span class="co-borrower-contact-item">${escapeHtml(borrowerPhone)}</span>` : ''}
                ${borrowerPhone && borrowerEmail ? '<span>|</span>' : ''}
                ${borrowerEmail ? `<span class="co-borrower-contact-item">${escapeHtml(borrowerEmail)}</span>` : ''}
              </div>
            </div>
          </div>
          <div class="co-borrower-right">
            <div class="co-amount-row">
              <span class="co-amount-figure">${escapeHtml(amountFormatted)}</span>
              <span class="co-request-tag">Request</span>
            </div>
            <div class="co-summary-sub">⏱ ${isKhmer ? 'រយៈពេលខ្ចី' : 'Loan Term'}: ${escapeHtml(termText)}</div>
            <div class="co-summary-sub">🏦 ${escapeHtml(methodText)}</div>
          </div>
        </section>

        <div class="co-info-grid">
          ${infoCard(ic.badge, 'blue', isKhmer ? 'កម្រិតកម្ចី / Loan Tier' : 'Loan Tier', loanRequestTierLabel(request))}
          ${infoCard(ic.dollar, 'green', isKhmer ? 'ចំនួនទឹកប្រាក់ស្នើសុំ / Requested Amount' : 'Requested Amount', amountFormatted, { valueClass: 'amount-green' })}
          ${infoCard(ic.clock, 'amber', isKhmer ? 'រយៈពេលខ្ចី / Loan Term' : 'Loan Term', termText)}
          ${infoCard(ic.calendar, 'blue', isKhmer ? 'កាលបរិច្ឆេទខ្ចី / Loan Date' : 'Loan Date', fmtDate(request.borrow_date))}
          ${infoCard(ic.due, 'rose', isKhmer ? 'កាលបរិច្ឆេទត្រូវសង / Due Date' : 'Due Date', fmtDate(request.repayment_date))}
          ${infoCard(ic.bank, 'purple', isKhmer ? 'វិធីទទួលប្រាក់ / Disbursement' : 'Disbursement Method', methodText)}
          ${infoCard(ic.pin, 'blue', isKhmer ? 'អាសយដ្ឋាន / Address' : 'Address', addressHtml, { rawHtml: true })}
          ${infoCard(ic.note, 'amber', isKhmer ? 'មូលហេតុនៃការខ្ចី / Purpose' : 'Loan Purpose', purposeText, { span2: true, extraHtml: purposeExtra })}
          ${hasValue(request.id_card_number) ? infoCard(ic.badge, 'blue', labels.idNumber, request.id_card_number) : ''}
          ${tier >= 2 && hasValue(request.collateral_type) ? infoCard(ic.note, 'purple', labels.collateralType, request.collateral_type) : ''}
          ${tier >= 3 && hasValue(request.guarantor_name) ? infoCard(ic.badge, 'blue', labels.guarantorName, request.guarantor_name) : ''}
          ${tier >= 3 && hasValue(request.guarantor_phone) ? infoCard(ic.badge, 'green', labels.guarantorPhone, request.guarantor_phone) : ''}
          ${tier >= 3 && hasValue(request.guarantor_id_card_number) ? infoCard(ic.badge, 'blue', labels.guarantorId, request.guarantor_id_card_number) : ''}
          ${request.disbursement_method === 'digital_qr' && hasValue(request.borrower_bank_account) ? infoCard(ic.bank, 'green', isKhmer ? 'គណនីធនាគារអ្នកខ្ចី' : 'Borrower Bank Account', request.borrower_bank_account) : ''}
          ${request.disbursement_method === 'in_person' && hasValue(request.meeting_note) ? infoCard(ic.note, 'amber', isKhmer ? 'កំណត់ចំណាំជួប' : 'Meeting Note', request.meeting_note) : ''}
        </div>

        ${disbursementDocGrid}
      `;
    } catch (error) {
      activeRequestAction = '';
      document.getElementById('requestApprovalSubmitLabel').disabled = true;
      details.innerHTML = `<p style="color:#b91c1c;">${escapeHtml(error.message || 'Unable to load request details.')}</p>`;
    }
  }

function reportLoanReviewError(message, error) {
  console.error('Loan request review error:', error || new Error(message));
  if (document.getElementById('toastContainer')) toast(message, 'error');
  else window.alert(message);
}

async function openRequestApproval(id, termMonths) {
  const isKhmer = I18n.lang === 'km';
  if (id === null || id === undefined || String(id).trim() === '') {
    reportLoanReviewError(
      isKhmer ? 'មិនមានលេខសម្គាល់សំណើកម្ចីទេ។' : 'This loan request has no ID.',
      new Error('Loan request ID is missing.')
    );
    return;
  }

  const modal = document.getElementById('requestApprovalModal');
  if (!modal) {
    reportLoanReviewError(
      isKhmer ? 'រកមិនឃើញផ្ទាំងពិនិត្យសំណើកម្ចីទេ។' : 'The loan review modal could not be found.',
      new Error('Loan review modal element "requestApprovalModal" was not found.')
    );
    return;
  }

  const currentRole = String(Api.user?.role || '').toLowerCase();
  const role = currentRole === 'accountant' ? 'accountant' : 'co';
  activeRequestModalId = id;
  activeRequestAction = '';
  activeDisbursementReceipt = null;

  try {
    if (!window.LoanReviewModal || typeof window.LoanReviewModal.mount !== 'function') {
      throw new Error('Loan review modal component is unavailable.');
    }
    LoanReviewModal.mount('requestApprovalModal', {
      role,
      workflow: 'loans',
      request: {},
      primaryVisible: false,
      rejectVisible: false,
      primaryDisabled: true
    });
    clearDisbursementProofPreview();
    modal.style.display = 'flex';
    const details = document.getElementById('approvalRequestDetails');
    if (!details) throw new Error('Loan review details panel was not created.');
    details.innerHTML = `<p>${lt('loading')}</p>`;

    const response = await apiFetch(`/api/loan-requests/${encodeURIComponent(id)}`);
    const request = response?.data;
    if (!request) throw new Error('The server returned no loan request details.');
    const isCO = ['co', 'staff', 'credit_officer'].includes(currentRole);
    const isAccountant = currentRole === 'accountant';
    const isAssignedCO = request.assigned_co_id === Api.user?.id || request.assigned_to === Api.user?.id;
    const isAssignedAccountant = request.assigned_accountant_id === Api.user?.id;
    const status = String(request.status || '').toLowerCase();
    let canReject = false;
    if (isCO && ['pending_co', 'pending_co_review', 'pending'].includes(status)
        && ((!request.assigned_co_id && !request.assigned_to) || isAssignedCO)) {
      activeRequestAction = 'forward';
      canReject = true;
    } else if (isAccountant && ['pending_accountant', 'pending_accountant_review'].includes(status) && isAssignedAccountant) {
      activeRequestAction = 'accountant_approve';
      canReject = true;
    } else if (isCO && status === 'accountant_approved' && isAssignedCO) {
      activeRequestAction = 'disburse';
    }

    const needsDisbursement = activeRequestAction === 'disburse';
    let primaryText = activeRequestAction === 'forward'
      ? 'បញ្ជូនទៅគណនេយ្យ'
      : isAccountant
        ? 'អនុម័ត និងបញ្ចេញប្រាក់'
        : 'បញ្ចេញប្រាក់';
    if (!isKhmer) {
      primaryText = activeRequestAction === 'forward'
        ? 'Send to Accountant'
        : isAccountant
          ? 'Approve and Disburse'
          : 'Disburse Loan';
    }
    const extraInfo = [];
    const hasValue = value => value !== null && value !== undefined
      && String(value).trim() !== '' && String(value).trim() !== '—';
    const tier = getLoanRequestTier(request) || 1;
    if (hasValue(request.id_card_number)) {
      extraInfo.push({ label: isKhmer ? 'លេខអត្តសញ្ញាណប័ណ្ណអ្នកខ្ចី' : 'Borrower ID Number', value: request.id_card_number });
    }
    if (tier >= 2 && hasValue(request.collateral_type)) {
      extraInfo.push({ label: isKhmer ? 'ប្រភេទទ្រព្យបញ្ចាំ' : 'Collateral Type', value: request.collateral_type });
    }
    if (tier >= 3) {
      const guarantorLabels = {
        guarantor_name: isKhmer ? 'ឈ្មោះអ្នកធានា' : 'Guarantor Name',
        guarantor_phone: isKhmer ? 'លេខទូរសព្ទអ្នកធានា' : 'Guarantor Phone',
        guarantor_id_card_number: isKhmer ? 'លេខអត្តសញ្ញាណប័ណ្ណអ្នកធានា' : 'Guarantor ID Number'
      };
      Object.entries(guarantorLabels).forEach(([key, label]) => {
        if (hasValue(request[key])) extraInfo.push({ label, value: request[key] });
      });
    }
    if (request.disbursement_method === 'digital_qr' && hasValue(request.borrower_bank_account)) {
      extraInfo.push({ label: isKhmer ? 'គណនីធនាគារអ្នកខ្ចី' : 'Borrower Bank Account', value: request.borrower_bank_account });
    }
    if (request.disbursement_method === 'in_person' && hasValue(request.meeting_note)) {
      extraInfo.push({ label: isKhmer ? 'កំណត់ចំណាំជួប' : 'Meeting Note', value: request.meeting_note });
    }
    if (request.request_type === 'interest_only' || request.interest_months !== null && request.interest_months !== undefined) {
      const months = Number(request.interest_months || 0);
      extraInfo.push({
        label: isKhmer ? 'ប្រភេទសំណើ' : 'Request Type',
        value: `${isKhmer ? 'បង់តែការប្រាក់' : 'Interest Only'}${months ? ` · ${months} ${isKhmer ? 'ខែ' : months === 1 ? 'month' : 'months'}` : ''}`
      });
    }
    const extraDocuments = [];
    if (tier >= 2) {
      extraDocuments.push(
        { title: isKhmer ? 'សំបុត្រកំណើត' : 'Birth Certificate', fileName: 'birth-certificate.jpg', url: request.birth_certificate_doc },
        { title: isKhmer ? 'ឯកសារទ្រព្យបញ្ចាំ' : 'Collateral Document', fileName: 'collateral-title.jpg', url: request.collateral_doc }
      );
    }
    if (tier >= 3) {
      extraDocuments.push({ title: isKhmer ? 'អត្តសញ្ញាណប័ណ្ណអ្នកធានា' : 'Guarantor ID', fileName: 'guarantor-id.jpg', url: request.guarantor_id_card_doc });
    }
    const meetingDetails = request.meeting_location || request.google_maps_link
      ? `<section class="loan-review-meeting"><strong>${isKhmer ? 'ទីតាំងជួបប្រគល់សាច់ប្រាក់' : 'Meetup Location'}</strong><div>${escapeHtml(request.meeting_location || '—')} ${request.google_maps_link ? loanGoogleMapsButton(request.google_maps_link) : ''}</div></section>`
      : '';
    LoanReviewModal.mount('requestApprovalModal', {
      role,
      workflow: 'loans',
      request,
      rejectVisible: canReject,
      primaryVisible: Boolean(activeRequestAction),
      primaryDisabled: !activeRequestAction,
      primaryText,
      rejectText: isKhmer ? 'បដិសេធ' : 'Reject',
      extraInfo,
      extraDocuments,
      meetingDetails
    });

    const startDate = String(request.borrow_date || '').slice(0, 10) || new Date().toISOString().slice(0, 10);
    const dueDate = String(request.repayment_date || '').slice(0, 10) || (() => {
      const due = new Date(`${startDate}T00:00:00`);
      due.setMonth(due.getMonth() + Number(request.term_months || termMonths || 1));
      return due.toISOString().slice(0, 10);
    })();
    document.getElementById('approvalStartDate').value = startDate;
    document.getElementById('approvalDueDate').value = dueDate;
    document.getElementById('disbursementTerms').hidden = !needsDisbursement;
    document.getElementById('requestApprovalSubmitLabel').disabled = !activeRequestAction;
  } catch (error) {
    activeRequestAction = '';
    const submitButton = document.getElementById('requestApprovalSubmitLabel');
    if (submitButton) submitButton.disabled = true;
    const details = document.getElementById('approvalRequestDetails');
    if (details) {
      details.innerHTML = `<p style="color:#b91c1c;">${escapeHtml(error.message || 'Unable to load request details.')}</p>`;
    }
    reportLoanReviewError(
      isKhmer ? 'មិនអាចបើកព័ត៌មានសំណើកម្ចីបានទេ។ សូមព្យាយាមម្ដងទៀត។' : 'Unable to open this loan request. Please try again.',
      error
    );
  }
}

function closeRequestApprovalModal() {
    document.getElementById('requestApprovalModal').style.display = 'none';
    document.getElementById('requestApprovalSubmitLabel').hidden = true;
    document.getElementById('requestApprovalSubmitLabel').disabled = true;
    document.getElementById('requestRejectButton').hidden = true;
    activeRequestAction = '';
    activeRequestModalId = null;
    activeDisbursementReceipt = null;
    clearDisbursementProofPreview();
    document.getElementById('disbursementTransferProof').value = '';
  }

async function submitRequestApproval() {
    const action = activeRequestAction;
    if (!['accountant_approve', 'forward', 'disburse'].includes(action)) {
      reportLoanReviewError(
        I18n.lang === 'km' ? 'មិនអាចកំណត់សកម្មភាពអនុម័តសំណើបានទេ។' : 'Unable to determine the loan request action.',
        new Error(`Invalid loan request action: ${action || 'none'}`)
      );
      return;
    }
    const id = document.getElementById('approvalRequestId')?.value;
    if (!id) {
      reportLoanReviewError(
        I18n.lang === 'km' ? 'មិនមានលេខសម្គាល់សំណើកម្ចីទេ។' : 'This loan request has no ID.',
        new Error('Loan request ID is missing.')
      );
      return;
    }
    const payload = {
      interest_rate: Number(document.getElementById('approvalInterestRate').value),
      start_date: document.getElementById('approvalStartDate').value,
      due_date: document.getElementById('approvalDueDate').value
    };
    if (action === 'disburse') {
      const invalidInput = Array.from(document.querySelectorAll('#disbursementTerms [required]'))
        .find(input => !input.checkValidity());
      if (invalidInput) {
        const label = invalidInput.closest('.form-group')?.querySelector('label')?.textContent.trim();
        reportLoanReviewError(
          I18n.lang === 'km'
            ? `សូមបំពេញ ឬពិនិត្យ «${label || invalidInput.id}»។`
            : `Please complete or check "${label || invalidInput.id}".`,
          new Error(`Invalid required disbursement field: ${invalidInput.id}`)
        );
        invalidInput.focus();
        return;
      }
      if (payload.due_date <= payload.start_date) {
        const dueDateInput = document.getElementById('approvalDueDate');
        reportLoanReviewError(
          I18n.lang === 'km' ? 'ថ្ងៃដល់កំណត់ត្រូវតែនៅក្រោយថ្ងៃចាប់ផ្តើម។' : 'The due date must be after the start date.',
          new Error('Disbursement due date must be after the start date.')
        );
        dueDateInput.focus();
        return;
      }
    }

    const submitButton = document.getElementById('requestApprovalSubmitLabel');
    const wasDisabled = submitButton?.disabled;
    const originalMarkup = submitButton?.innerHTML;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.setAttribute('aria-busy', 'true');
      const buttonText = document.getElementById('requestApprovalSubmitText');
      if (buttonText) buttonText.textContent = lt('loading');
    }
    try {
      if (action === 'accountant_approve') {
        await apiFetch(`/api/accountant/loan-requests/${encodeURIComponent(id)}/approve`, {
          method: 'POST',
          body: JSON.stringify({})
        });
        closeRequestApprovalModal();
        await Promise.all([loadCustomerRequests(), loadLoans(currentPage), loadSummary()]);
        return;
      }
      const requestAction = {
        forward: { path: 'forward', method: 'POST' },
        disburse: { path: 'disburse', method: 'POST' }
      }[action];
      if (action === 'disburse') {
        payload.transfer_proof_url = await readDisbursementProof();
      }
      const result = await apiFetch(`/api/loan-requests/${encodeURIComponent(id)}/${requestAction.path}`, {
        method: requestAction.method,
        body: JSON.stringify(action === 'disburse' ? payload : {})
      });
      if (action === 'disburse') {
        showDisbursementReceipt(result.receipt);
      } else {
        closeRequestApprovalModal();
      }
      await Promise.all([loadCustomerRequests(), loadLoans(currentPage), loadSummary()]);
    } catch (error) {
      reportLoanReviewError(
        error.message || (I18n.lang === 'km' ? 'មិនអាចបញ្ជូនសំណើបានទេ។' : 'Unable to submit the loan request action.'),
        error
      );
    } finally {
      if (submitButton) {
        submitButton.removeAttribute('aria-busy');
        if (!submitButton.hidden) {
          submitButton.disabled = wasDisabled;
          submitButton.innerHTML = originalMarkup;
        }
      }
    }
  }

async function rejectCustomerRequest(id) {
    const requestId = id || document.getElementById('approvalRequestId').value;
    if (!requestId) return;
    const reason = prompt('ហេតុផលបដិសេធ (Reject reason):', '');
    if (reason === null) return;
    try {
      const rejectionUrl = activeRequestAction === 'accountant_approve'
        ? `/api/accountant/loan-requests/${encodeURIComponent(requestId)}/reject`
        : `/api/loan-requests/${encodeURIComponent(requestId)}/reject`;
      await apiFetch(rejectionUrl, {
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
window.printActiveDisbursementReceipt = printActiveDisbursementReceipt;
window.submitRequestApproval = submitRequestApproval;
window.rejectCustomerRequest = rejectCustomerRequest;
window.approvePayoffRequest = approvePayoffRequest;
window.rejectPayoffRequest = rejectPayoffRequest;
window.viewPayoffSlip = viewPayoffSlip;
window.confirmPayoffPayment = confirmPayoffPayment;

function showCustomerRequests() {
  const panel = document.getElementById('customerRequestsSection');
  if (!panel) return;
  panel.classList.add('highlighted');
  panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const params = window.location.hash.split('&').slice(1).join('&');
  window.history.replaceState(null, '', `#requests${params ? `&${params}` : ''}`);
  setTimeout(() => panel.classList.remove('highlighted'), 1400);
}

window.showCustomerRequests = showCustomerRequests;

function showLoanRequestsPanel() {
  document.getElementById('loanRequestsPanel').hidden = false;
  document.getElementById('payoffRequestsPanel').hidden = true;
  document.getElementById('loanRequestsTab').className = 'btn btn-sm';
  document.getElementById('payoffRequestsTab').className = 'btn btn-sm btn-secondary';
}

function showPayoffRequestsPanel() {
  document.getElementById('loanRequestsPanel').hidden = true;
  document.getElementById('payoffRequestsPanel').hidden = false;
  document.getElementById('loanRequestsTab').className = 'btn btn-sm btn-secondary';
  document.getElementById('payoffRequestsTab').className = 'btn btn-sm';
  loadPayoffRequests();
}

function showPayoffRequests() {
  showPayoffRequestsPanel();
  const panel = document.getElementById('customerRequestsSection');
  panel.classList.add('highlighted');
  panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  setTimeout(() => panel.classList.remove('highlighted'), 1400);
}

window.showLoanRequestsPanel = showLoanRequestsPanel;
window.showPayoffRequestsPanel = showPayoffRequestsPanel;
window.showPayoffRequests = showPayoffRequests;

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
        <td data-label="លេខប្រាក់កម្ចី"><strong>${escapeHtml(l.loan_code)}</strong></td>
        <td data-label="អ្នកខ្ចី">${escapeHtml(l.borrower_name)}</td>
        <td data-label="ដើមប្រាក់">${fmtMoney(l.principal, l.currency)}</td>
        <td data-label="អត្រា">${l.interest_rate}% / ${l.rate_period === 'year' ? 'yr' : 'mo'}</td>
        <td data-label="សរុប">${fmtMoney(l.total_to_repay, l.currency)}</td>
        <td data-label="បានបង់">
          <div>${fmtMoney(l.totalPaid, l.currency)} (${pct}%)</div>
          <div style="width:100%;height:6px;background:var(--border,#e5e7eb);border-radius:4px;overflow:hidden;margin-top:4px;">
            <div style="width:${pct}%;height:100%;background:${pct >= 100 ? '#16a34a' : '#2563eb'};"></div>
          </div>
        </td>
        <td data-label="នៅសល់"><strong>${fmtMoney(l.remaining, l.currency)}</strong></td>
        <td data-label="កាលបរិច្ឆេទ">${fmtDate(l.due_date)}</td>
        <td data-label="ស្ថានភាព"><span style="padding:3px 10px;border-radius:999px;font-size:.78rem;font-weight:600;${badgeColors[l.status] || ''}">${lt(l.status)}</span></td>
        <td data-label="សកម្មភាព" style="white-space:nowrap;">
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

function renderLoanEligibility(eligibility) {
  const info = document.getElementById('loanBorrowingEligibility');
  const reasonBox = document.getElementById('loanEligibilityReason');
  const submitButton = document.querySelector('#loanForm button[type="submit"]');
  if (!info || !reasonBox) return;
  if (!eligibility) {
    info.style.display = 'none';
    reasonBox.style.display = 'none';
    if (submitButton) submitButton.disabled = true;
    return;
  }

  info.textContent = lt('borrowingEligibility')
    .replace('{active}', eligibility.activeLoansCount)
    .replace('{max}', eligibility.maxActiveLoans)
    .replace('{available}', Number(eligibility.availableCredit || 0).toFixed(2));
  info.style.display = 'block';

  const reasonKeys = {
    minimum_amount: 'minimumLoanError',
    maximum_active_loans: 'activeLoansError',
    credit_limit: 'creditLimitError',
    overdue: 'overdueLoanError',
    pending_request: 'pendingLoanError'
  };
  const reasonKey = reasonKeys[eligibility.reasonCode];
  reasonBox.textContent = reasonKey
    ? lt(reasonKey).replace('{limit}', Number(eligibility.maxCreditLimit || 500).toFixed(0))
    : (eligibility.reason || '');
  reasonBox.style.display = reasonBox.textContent ? 'block' : 'none';
  if (submitButton) submitButton.disabled = !eligibility.canBorrow;
}

async function loadLoanEligibility() {
  const borrowerId = document.getElementById('loanBorrower').value;
  const info = document.getElementById('loanBorrowingEligibility');
  const reasonBox = document.getElementById('loanEligibilityReason');
  const submitButton = document.querySelector('#loanForm button[type="submit"]');
  loanEligibility = null;
  if (!borrowerId || editingLoan) {
    if (info) info.style.display = 'none';
    if (reasonBox) reasonBox.style.display = 'none';
    if (submitButton) submitButton.disabled = Boolean(!borrowerId && !editingLoan);
    return;
  }

  if (info) {
    info.textContent = lt('eligibilityLoading');
    info.style.display = 'block';
  }
  if (submitButton) submitButton.disabled = true;
  try {
    const response = await apiFetch(`/api/borrowers/${encodeURIComponent(borrowerId)}/eligibility`);
    loanEligibility = response.data;
    renderLoanEligibility(loanEligibility);
  } catch (error) {
    if (reasonBox) {
      reasonBox.textContent = error.message || lt('eligibilityFailed');
      reasonBox.style.display = 'block';
    }
    if (submitButton) submitButton.disabled = true;
  }
}

async function openLoanModal(loanId = null) {
  editingLoan = null;
  document.getElementById('loanFormError').style.display = 'none';
  document.getElementById('loanLockNotice').style.display = 'none';
  document.getElementById('loanForm').reset();
  document.getElementById('loanAmount').min = '10';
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
    document.getElementById('loanAmount').min = Number(editingLoan.principal) < 10 ? '' : '10';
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
  await loadLoanEligibility();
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
  if (!editingLoan && (!Number.isFinite(payload.amount) || payload.amount < 10)) { errBox.textContent = lt('errAmount'); errBox.style.display = 'block'; return; }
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
    const backendReasonKeys = {
      minimum_amount: 'minimumLoanError',
      maximum_active_loans: 'activeLoansError',
      credit_limit: 'creditLimitError',
      overdue: 'overdueLoanError',
      pending_request: 'pendingLoanError'
    };
    const reasonKey = backendReasonKeys[err.data?.code];
    errBox.textContent = reasonKey
      ? lt(reasonKey).replace('{limit}', Number(loanEligibility?.maxCreditLimit || 500).toFixed(0))
      : (err.data?.message_km && localStorage.getItem('lt_lang') === 'km' ? err.data.message_km : err.message);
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
    activeLoanDetailId = id;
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
        ${(l.meeting_location || l.google_maps_link) ? `<div><strong>${lt('meetingLocation')}:</strong> ${escapeHtml(l.meeting_location || '-')} ${loanGoogleMapsButton(l.google_maps_link)}</div>` : ''}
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
        <thead><tr><th style="text-align:left;padding:6px;border-bottom:1px solid var(--border);">${lt('paymentDate')}</th><th style="text-align:left;padding:6px;border-bottom:1px solid var(--border);">${lt('amount')}</th><th style="text-align:left;padding:6px;border-bottom:1px solid var(--border);">${lt('interestMethod')}</th><th style="text-align:left;padding:6px;border-bottom:1px solid var(--border);">${lt('note')}</th></tr></thead>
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
  const isKhmer = I18n.lang === 'km';
  document.getElementById('disbursementTransferProofLabel').textContent =
    isKhmer ? 'ភស្តុតាងផ្ទេរប្រាក់ / បង្កាន់ដៃ (ជាជម្រើស)' : 'Transfer Proof / Slip (Optional)';
  document.getElementById('disbursementTransferProofHint').textContent =
    isKhmer ? 'PNG, JPG ឬ WebP មិនលើស 5 MB' : 'PNG, JPG, or WebP up to 5 MB';
  document.getElementById('printDisbursementReceiptButton').textContent =
    isKhmer ? 'បោះពុម្ពវិក្កយបត្រ' : 'Print Receipt';
  document.getElementById('doneDisbursementReceiptButton').textContent =
    isKhmer ? 'បិទ' : 'Close';
}

window.onLanguageChanged = async () => {
  if (!document.getElementById('loansTableBody')) return;
  applyLoanLabels();
  const loanModalTitle = document.getElementById('loanModalTitle');
  if (loanModalTitle && document.getElementById('loanModal').style.display === 'flex') {
    loanModalTitle.textContent = editingLoan
      ? `${lt('editLoan')} (${editingLoan.loan_code})`
      : lt('newLoan');
  }
  const updates = [
    loadSummary(),
    loadLoans(currentPage),
    loadCustomerRequests(),
    loadPayoffRequests()
  ];
  if (activeRequestModalId && document.getElementById('requestApprovalModal').style.display === 'flex') {
    updates.push(openRequestApproval(activeRequestModalId));
  }
  if (activeLoanDetailId && document.getElementById('loanDetailModal').style.display === 'flex') {
    updates.push(viewLoan(activeLoanDetailId));
  }
  await Promise.all(updates);
};

document.addEventListener('DOMContentLoaded', async () => {
  const role = String((Api.user || {}).role || '').toLowerCase();
  if (['owner', 'admin'].includes(role)) {
    location.href = 'dashboard.html';
    return;
  }
  LoanReviewModal.mount('requestApprovalModal', {
    role: role === 'accountant' ? 'accountant' : 'co',
    workflow: 'loans',
    request: {},
    primaryVisible: false,
    rejectVisible: false,
    primaryDisabled: true
  });
  applyLoanLabels();
  await Promise.all([loadBorrowersList(), loadSummary(), loadLoans(1), loadCustomerRequests(), loadPayoffRequests()]);

  document.getElementById('requestApprovalModal').addEventListener('change', event => {
    if (event.target.id === 'disbursementTransferProof') {
      updateDisbursementProofPreview(event.target.files[0]);
    }
  });

  ['loanAmount', 'loanCurrency', 'loanRate', 'loanRatePeriod', 'loanStartDate', 'loanDueDate'].forEach(id => {
    document.getElementById(id).addEventListener('input', updateLivePreview);
    document.getElementById(id).addEventListener('change', updateLivePreview);
  });

  document.getElementById('loanForm').addEventListener('submit', handleLoanSubmit);
  document.getElementById('loanBorrower').addEventListener('change', loadLoanEligibility);

  const params = new URLSearchParams(window.location.search);
  if (params.get('action') === 'new') {
    openLoanModal();
  }
  if (window.location.hash.startsWith('#payoff-requests')) {
    showPayoffRequests();
  } else if (window.location.hash.split('&')[0] === '#requests') {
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
      const json = await Api.get(`/api/loans/public/${encodeURIComponent(codeText)}`);
      if (!json.data) return;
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
