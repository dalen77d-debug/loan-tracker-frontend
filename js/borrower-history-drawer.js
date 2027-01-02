(function () {
  let requestToken = 0;
  let activeBorrowerId = null;
  let activeEndpoint = null;
  let closeHandler = null;
  let restoreFocus = null;
  let previousBodyOverflow = '';

  function isKm() {
    return window.I18n && I18n.lang === 'km';
  }

  function label(km, en) {
    return isKm() ? km : en;
  }

  function ensureDrawer() {
    let modal = document.getElementById('abHistoryModal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.className = 'ab-modal-backdrop';
    modal.id = 'abHistoryModal';
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML = `
      <aside class="ab-modal" role="dialog" aria-modal="true" aria-labelledby="abDrawerLabel">
        <header class="ab-drawer-header">
          <div class="ab-drawer-headline">
            <h2 class="ab-drawer-title" id="abDrawerLabel">${label('ប្រវត្តិកម្ចីអ្នកខ្ចី', 'Borrower Loan History')}</h2>
            <button type="button" class="ab-drawer-close" id="abModalClose" aria-label="Close borrower history">×</button>
          </div>
          <div class="ab-drawer-identity">
            <span class="ab-drawer-avatar" id="abModalAvatar" aria-hidden="true">—</span>
            <div class="ab-drawer-person">
              <h3 id="abModalTitle"></h3>
              <p id="abModalSub" class="ab-drawer-contact"></p>
              <div class="ab-drawer-badges" id="abModalBadges"></div>
            </div>
          </div>
        </header>
        <div class="ab-modal-body" id="abModalBody" aria-live="polite"></div>
      </aside>`;
    document.body.appendChild(modal);

    modal.querySelector('#abModalClose').addEventListener('click', close);
    modal.addEventListener('click', event => {
      if (event.target === modal) close();
      if (event.target.closest('.ab-drawer-retry')) {
        open(activeBorrowerId, activeEndpoint, closeHandler);
      }
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && modal.classList.contains('open')) close();
    });
    return modal;
  }

  function initials(name) {
    return String(name || '?').trim().split(/\s+/).slice(0, 2)
      .map(part => part[0] || '').join('').toUpperCase() || '?';
  }

  function formatDate(value) {
    if (!value) return '—';
    const raw = String(value).slice(0, 10);
    const date = new Date(`${raw}T00:00:00`);
    return Number.isNaN(date.getTime()) ? raw : new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  }

  function formatMoney(value, currency) {
    const code = String(currency || 'USD').toUpperCase();
    const number = Number(value || 0);
    const formatted = number.toLocaleString('en-US', {
      minimumFractionDigits: code === 'KHR' ? 0 : 2,
      maximumFractionDigits: code === 'KHR' ? 0 : 2
    });
    if (code === 'USD') return `$${formatted} USD`;
    if (code === 'KHR') return `៛${formatted} KHR`;
    return `${formatted} ${esc(code)}`;
  }

  function reliabilityBadge(status) {
    const value = String(status || 'new').toLowerCase();
    if (['late', 'risk', 'warning'].includes(value)) {
      return `<span class="ab-reliability-badge late">${label('យឺត / មានហានិភ័យ', 'Late / At risk')}</span>`;
    }
    if (['good', 'on_time'].includes(value)) {
      return `<span class="ab-reliability-badge good">${label('ទៀងទាត់', 'On time')}</span>`;
    }
    return `<span class="ab-reliability-badge new">${label('មិនទាន់មានប្រវត្តិ', 'No history')}</span>`;
  }

  function loanStatusLabel(status, done) {
    if (done) return label('បង់រួច', 'Paid');
    if (['active', 'disbursed', 'approved', 'overdue'].includes(status)) {
      return label('កំពុងខ្ចី', 'Active');
    }
    return status ? esc(status) : '—';
  }

  function renderHistory(summary, loans) {
    const totalLoans = Number(summary.total_loans ?? loans.length) || 0;
    const totalRepayments = Number(summary.total_repayments || 0);
    const onTime = Number(summary.on_time_payments ?? summary.on_time_count ?? summary.on_time_payments_count ?? 0);
    const late = Number(summary.late_payments ?? summary.late_count ?? summary.late_payments_count ?? 0);
    const outstanding = Array.isArray(summary.outstanding_by_currency)
      ? summary.outstanding_by_currency.filter(item => Number(item.amount || 0) > 0)
      : [];
    const debtAmount = Number(summary.total_outstanding_amount ?? summary.active_debt ?? summary.outstanding_amount ?? 0);
    const debtText = outstanding.length
      ? outstanding.map(item => formatMoney(item.amount, item.currency_code)).join(' + ')
      : formatMoney(debtAmount, 'USD');
    const owing = summary.is_currently_owing == null
      ? debtAmount > 0
      : Boolean(summary.is_currently_owing);
    const reliability = summary.reliability_status || summary.status || 'new';
    const loanCards = loans.map(loan => {
      const rawStatus = String(loan.status || '').toLowerCase();
      const paid = Number(loan.paid_count ?? loan.payment_summary?.paid_count ?? 0);
      const installments = Number(loan.total_installments ?? loan.payment_summary?.total_installments ?? 0);
      const done = ['paid', 'completed', 'closed', 'fully_paid'].includes(rawStatus)
        || (installments > 0 && paid >= installments);
      const progress = installments ? Math.min(100, Math.round((paid / installments) * 100)) : 0;
      const term = loan.term_months != null
        ? `${Number(loan.term_months)} ${label('ខែ', 'months')}`
        : loan.loan_duration ? `${Number(loan.loan_duration)} ${label('ថ្ងៃ', 'days')}` : '—';
      const loanId = loan.request_id || loan.loan_code || loan.loan_id || loan.id || '—';
      const amount = loan.amount ?? loan.principal_amount ?? 0;
      const currency = loan.currency || loan.currency_code || 'USD';
      return `<article class="ab-loan-card">
        <div class="ab-loan-card-top"><strong class="ab-loan-id">${esc(loanId)}</strong><span class="ab-loan-state ${done ? 'done' : ''}">${loanStatusLabel(rawStatus, done)}</span></div>
        <div class="ab-loan-amount">${formatMoney(amount, currency)}</div>
        <div class="ab-loan-meta">
          <span><b>${label('រយៈពេល:', 'Term:')}</b> ${esc(term)}</span>
          <span><b>${label('ថ្ងៃខ្ចី:', 'Borrowed:')}</b> ${esc(formatDate(loan.borrow_date || loan.loan_start_date))}</span>
          <span><b>${label('ថ្ងៃកំណត់:', 'Due:')}</b> ${esc(formatDate(loan.due_date))}</span>
          <span><b>${label('ស្ថានភាព:', 'Status:')}</b> ${loanStatusLabel(rawStatus, done)}</span>
        </div>
        ${loan.purpose ? `<p class="ab-loan-purpose"><b>${label('គោលបំណង:', 'Purpose:')}</b> ${esc(loan.purpose)}</p>` : ''}
        <div class="ab-loan-progress" role="progressbar" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100"><span style="width:${progress}%"></span></div>
        <div class="ab-loan-progress-copy">${paid} / ${installments} ${label('ការសងប្រាក់', 'repayments')}</div>
      </article>`;
    }).join('');

    return `<section class="ab-summary-grid" aria-label="${label('សេចក្តីសង្ខេបអ្នកខ្ចី', 'Borrower summary')}">
        <article class="ab-summary-card"><span class="ab-summary-label">${label('កម្ចីសរុប', 'Total Loans')}</span><strong class="ab-summary-value">${totalLoans} ${label('ដង', totalLoans === 1 ? 'time' : 'times')}</strong></article>
        <article class="ab-summary-card"><span class="ab-summary-label">${label('ការសងសរុប', 'Repayments')}</span><strong class="ab-summary-value">${totalRepayments} ${label('ដង', totalRepayments === 1 ? 'time' : 'times')}</strong><span class="ab-summary-note">${label('ទៀងទាត់', 'On time')} ${onTime} · ${label('យឺត', 'Late')} ${late}</span></article>
        <article class="ab-summary-card"><span class="ab-summary-label">${label('បំណុលសកម្ម', 'Active Debt')}</span><strong class="ab-summary-value">${debtText}</strong><span class="ab-debt-badge ${owing ? 'owing' : 'clear'}">${owing ? label('កំពុងជំពាក់', 'Owing') : label('គ្មានជំពាក់', 'No debt')}</span></article>
        <article class="ab-summary-card"><span class="ab-summary-label">${label('ភាពទៀងទាត់', 'Reliability')}</span>${reliabilityBadge(reliability)}<span class="ab-summary-note">${label('ទៀងទាត់', 'On time')} ${onTime} · ${label('យឺត', 'Late')} ${late}</span></article>
      </section>
      <h4 class="ab-loan-history-title">${label('ប្រវត្តិកម្ចី', 'Loan History')}</h4>
      ${loans.length ? `<div class="ab-loan-list">${loanCards}</div>` : `<div class="ab-drawer-empty">${label('មិនទាន់មានប្រវត្តិខ្ចីប្រាក់ទេ', 'No loan history yet')}</div>`}`;
  }

  function close() {
    const modal = document.getElementById('abHistoryModal');
    if (!modal || !modal.classList.contains('open')) return;
    requestToken += 1;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = previousBodyOverflow;
    activeBorrowerId = null;
    activeEndpoint = null;
    restoreFocus?.focus?.();
    restoreFocus = null;
    const handler = closeHandler;
    closeHandler = null;
    handler?.();
  }

  async function open(id, endpoint, onClose) {
    if (!id || !endpoint) {
      console.error(new Error('Borrower history requires a borrower ID and endpoint.'));
      return;
    }
    const modal = ensureDrawer();
    const body = modal.querySelector('#abModalBody');
    const requestId = ++requestToken;
    if (!modal.classList.contains('open')) {
      previousBodyOverflow = document.body.style.overflow;
      restoreFocus = document.activeElement;
    }
    activeBorrowerId = String(id);
    activeEndpoint = endpoint;
    closeHandler = onClose || null;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modal.querySelector('#abModalAvatar').textContent = '…';
    modal.querySelector('#abModalTitle').textContent = label('កំពុងផ្ទុកប្រវត្តិ…', 'Loading borrower…');
    modal.querySelector('#abModalSub').textContent = '';
    modal.querySelector('#abModalBadges').innerHTML = '';
    body.innerHTML = `<div class="ab-drawer-loading"><span class="ab-drawer-spinner" aria-hidden="true"></span><span>${label('កំពុងផ្ទុកប្រវត្តិកម្ចី…', 'Loading loan history…')}</span></div>`;
    modal.querySelector('#abModalClose').focus();

    try {
      const response = await Api.get(endpoint);
      if (requestId !== requestToken) return;
      const payload = response.data && (response.data.borrower || response.data.profile)
        ? response.data
        : response;
      const profile = payload.profile || payload.borrower || {};
      const summary = payload.summary || {};
      const loans = Array.isArray(payload.loans) ? payload.loans : [];
      const name = profile.full_name || label('អ្នកខ្ចី', 'Borrower');
      const phone = profile.phone || profile.phone_number;
      const contact = [phone, profile.email].filter(Boolean).join(' · ');
      const co = [profile.co_name, profile.co_code ? `(${profile.co_code})` : ''].filter(Boolean).join(' ');
      const badges = [];
      if (profile.co_name) badges.push(`<span class="ab-assignment-badge">មន្ត្រី CO: ${esc(co)}</span>`);
      if (profile.accountant_name) badges.push(`<span class="ab-assignment-badge accountant">គណនេយ្យករ: ${esc(profile.accountant_name)}</span>`);
      modal.querySelector('#abModalAvatar').textContent = initials(name);
      modal.querySelector('#abModalTitle').textContent = name;
      modal.querySelector('#abModalSub').textContent = contact;
      modal.querySelector('#abModalBadges').innerHTML = badges.join('');
      body.innerHTML = renderHistory(summary, loans);
    } catch (error) {
      if (requestId !== requestToken) return;
      console.error('Unable to load borrower history:', error);
      modal.querySelector('#abModalAvatar').textContent = '?';
      modal.querySelector('#abModalTitle').textContent = label('អ្នកខ្ចី', 'Borrower');
      modal.querySelector('#abModalSub').textContent = '';
      modal.querySelector('#abModalBadges').innerHTML = '';
      body.innerHTML = `<div class="ab-drawer-error"><strong>${label('មិនអាចផ្ទុកប្រវត្តិបានទេ', 'Unable to load borrower history.')}</strong><p>${esc(error.message || label('សូមព្យាយាមម្ដងទៀត។', 'Please try again.'))}</p><button type="button" class="ab-drawer-retry">${label('ព្យាយាមម្ដងទៀត', 'Retry')}</button></div>`;
    }
  }

  window.BorrowerHistoryDrawer = { open, close };
  ensureDrawer();
  I18n.onChange(() => {
    const modal = document.getElementById('abHistoryModal');
    if (!modal) return;
    modal.querySelector('#abDrawerLabel').textContent = label('ប្រវត្តិកម្ចីអ្នកខ្ចី', 'Borrower Loan History');
    modal.querySelector('#abModalClose').setAttribute('aria-label', label('បិទប្រវត្តិអ្នកខ្ចី', 'Close borrower history'));
    if (modal.classList.contains('open') && activeBorrowerId && activeEndpoint) {
      open(activeBorrowerId, activeEndpoint, closeHandler);
    }
  });
})();
