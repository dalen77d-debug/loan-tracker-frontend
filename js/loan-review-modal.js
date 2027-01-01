/* Shared CO and Accountant loan-review modal presentation. */
(() => {
  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[character]));

  const icons = {
    document: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h8"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m17 11 2 2 4-4"/></svg>',
    dollar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    due: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M12 14v3m0 2h.01"/></svg>',
    bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m20 6-11 11-5-5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    reject: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6m0-6 6 6"/></svg>'
  };

  function safeDocumentUrl(value) {
    const raw = String(value || '').trim();
    if (/^data:(?:image\/(?:png|jpe?g|webp)|application\/pdf);base64,/i.test(raw)) return raw;
    if (!/^(https?:\/\/|\/|\.\.?\/)[^\s]*$/i.test(raw)) return '';
    try {
      const url = new URL(raw, window.location.origin);
      return ['http:', 'https:'].includes(url.protocol) ? raw : '';
    } catch (error) {
      return '';
    }
  }

  function fileName(url, fallback) {
    if (!url || /^data:/i.test(url)) return fallback;
    const name = url.split(/[?#]/)[0].split('/').pop();
    if (!name) return fallback;
    try {
      return decodeURIComponent(name);
    } catch (error) {
      return name;
    }
  }

  function documentCard(document, role) {
    const url = safeDocumentUrl(document.url);
    const isImage = Boolean(url) && (/^data:image\//i.test(url) || /\.(?:png|jpe?g|webp)(?:[?#].*)?$/i.test(url));
    const imageMarkup = isImage
      ? `<img src="${escape(url)}" alt="${escape(document.title)}">`
      : `<div class="co-doc-thumb-empty">${icons.document}<span>${escape(document.emptyText || 'FILE')}</span></div>`;
    const displayName = fileName(url, document.fileName);
    const dataImage = role === 'co' && /^data:image\//i.test(url);
    const viewAttributes = !url
      ? 'href="#" onclick="return false;"'
      : dataImage
        ? `href="#" onclick="openCoDocLightbox('${escape(document.title).replace(/&#39;/g, '\\&#39;')}', this.closest('.co-doc-card').querySelector('img')?.src); return false;"`
        : `href="${escape(url)}" target="_blank" rel="noopener noreferrer"`;
    const view = `<a ${viewAttributes} class="co-doc-view-btn${url ? '' : ' co-doc-view-disabled'}">${icons.eye} មើលលម្អិត</a>`;
    const ready = Boolean(document.ready && url);
    const thumbAttributes = !url
      ? 'href="#" onclick="return false;"'
      : dataImage
        ? `href="#" onclick="openCoDocLightbox('${escape(document.title).replace(/&#39;/g, '\\&#39;')}', this.closest('.co-doc-card').querySelector('img')?.src); return false;"`
        : `href="${escape(url)}" target="_blank" rel="noopener noreferrer"`;
    return `<article class="co-doc-card">
      <a ${thumbAttributes} class="co-doc-thumb ${document.isQr ? 'is-qr' : ''}" title="${escape(document.title)}">${imageMarkup}</a>
      <div class="co-doc-body">
        <div class="co-doc-title">${escape(document.title)}</div>
        <div class="co-doc-filename" title="${escape(displayName)}">${escape(displayName)}</div>
        <div class="co-doc-foot">
          <span class="co-doc-badge ${ready ? 'verified' : url ? 'verified' : 'missing'}">${ready ? '🏦 ត្រៀមផ្ទេរ (Ready to Pay)' : url ? '✓ ឯកសារត្រឹមត្រូវ (Verified)' : 'មិនទាន់បញ្ចូល'}</span>
          ${view}
        </div>
      </div>
    </article>`;
  }

  function dateLabel(value) {
    if (!value) return '—';
    const source = String(value).slice(0, 10);
    const parts = source.split('-').map(Number);
    if (parts.length !== 3 || parts.some(part => !Number.isFinite(part))) return '—';
    const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(date);
  }

  function renderDetails(request, role, options = {}) {
    const isAccountant = role === 'accountant';
    const amountValue = Number(request.amount ?? request.requested_amount ?? 0);
    const currency = String(request.currency || 'USD').toUpperCase();
    const amount = currency === 'KHR'
      ? `៛${Math.round(amountValue).toLocaleString('en-US')} KHR`
      : `$${amountValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
    const termMonths = Number(request.term_months || 0);
    const term = termMonths ? `${termMonths} ខែ` : '—';
    const tier = Number(request.tier_level || request.tier || 1);
    const tierLabel = tier ? `កម្រិតទី ${tier}` : '—';
    const borrower = String(request.full_name || request.customer_name || '—');
    const phone = request.phone_number || request.customer_phone || '—';
    const email = request.customer_email || request.email || '—';
    const method = request.disbursement_method === 'in_person'
      ? 'ជួបផ្ទាល់ / ប្រគល់សាច់ប្រាក់'
      : request.disbursement_method === 'digital_qr'
        ? 'ឌីជីថល / ផ្ទេរតាម QR'
        : '—';
    const address = [request.customer_province || request.province, request.customer_district || request.address]
      .filter(Boolean).join(' / ') || '—';
    const photo = safeDocumentUrl(request.borrower_photo_doc);
    const initials = borrower.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
    const borrowerAvatar = photo && (/^data:image\//i.test(photo) || /\.(?:png|jpe?g|webp)(?:[?#].*)?$/i.test(photo))
      ? `<img src="${escape(photo)}" alt="${escape(borrower)}">`
      : escape(initials || 'U');
    const card = (iconName, color, label, value, extra = '') => `
      <div class="co-info-card">
        <span class="co-info-icon ${color}" aria-hidden="true">${icons[iconName]}</span>
        <div class="co-info-copy">
          <span class="co-info-label">${escape(label)}</span>
          <div class="co-info-value">${escape(String(value || '—'))}</div>
          ${extra}
        </div>
      </div>`;
    const purpose = String(request.reason || request.purpose || '—');
    const purposeTag = '<div class="co-purpose-tags"><span class="co-purpose-tag">តម្រូវការផ្ទាល់ខ្លួន / Personal Need</span></div>';
    const documents = [
      { title: 'National ID', fileName: 'National_ID_MengHong.jpg', url: request.id_card_doc },
      { title: 'Borrower Photo', fileName: 'MengHong_Photo.jpg', url: request.borrower_photo_doc },
      { title: 'KHQR Account', fileName: 'KHQR_Bakong_MengHong.jpg', url: request.borrower_bank_qr, ready: true, isQr: true }
    ];
    const extraDocuments = Array.isArray(options.extraDocuments) ? options.extraDocuments : [];
    const extraInfo = Array.isArray(options.extraInfo) ? options.extraInfo : [];
    const docsTitle = 'ឯកសារភ្ជាប់ និងការផ្ទៀងផ្ទាត់';
    const dateStart = request.borrow_date || request.created_at;
    const dateDue = request.repayment_date;
    const displayRequestId = request.request_id || request.loan_code || (request.id ? String(request.id).slice(0, 8).toUpperCase() : '—');
    const primaryText = options.primaryText || (isAccountant ? 'អនុម័ត និងបញ្ចេញប្រាក់' : 'បញ្ជូនទៅគណនេយ្យ');
    const rejectText = options.rejectText || (isAccountant ? 'បដិសេធសំណើ' : 'បដិសេធ');
    const subTitle = isAccountant
      ? 'សំណើកម្ចី • ពិនិត្យ និងបញ្ចេញប្រាក់'
      : 'សំណើកម្ចី • ព័ត៌មាន និងឯកសារ';
    const statusTags = isAccountant
      ? `<span class="co-status-pill pending">⏳ រង់ចាំគណនេយ្យករពិនិត្យ</span><span class="co-status-pill disbursed">✓ CO បានពិនិត្យរួចរាល់</span>`
      : request.status === 'accountant_approved'
        ? '<span class="co-status-pill approved">✓ បានអនុម័ត • រង់ចាំបញ្ចេញប្រាក់</span>'
        : request.status === 'disbursed' || request.status === 'approved'
          ? '<span class="co-status-pill disbursed">✓ បានបញ្ចេញប្រាក់រួចរាល់</span>'
          : request.status === 'rejected' || request.status === 'cancelled'
            ? `<span class="co-status-pill rejected">✕ ${escape(request.status)}</span>`
            : '<span class="co-status-pill pending">⏳ រង់ចាំ CO ពិនិត្យ</span>';
    const canReject = options.rejectVisible !== false;
    const canSubmit = options.primaryVisible !== false;
    const usesLoanWorkflow = !isAccountant || options.workflow === 'loans';
    const title = isAccountant
      ? 'គណនេយ្យករពិនិត្យឯកសារ និងបញ្ចេញប្រាក់'
      : 'CO ពិនិត្យឯកសារ';
    const addressValue = request.google_maps_link
      ? `${escape(address)} ${typeof window.loanGoogleMapsButton === 'function' ? window.loanGoogleMapsButton(request.google_maps_link) : ''}`
      : escape(address);
    const extraInfoMarkup = extraInfo.length
      ? `<section class="loan-review-extra-details">${extraInfo.map(item => `<div><strong>${escape(item.label)}</strong><span>${escape(item.value)}</span></div>`).join('')}</section>`
      : '';
    const extraDocumentsMarkup = extraDocuments.map(document => documentCard(document, role)).join('');

    return `<div class="loan-review-component" data-role="${role}">
      <div class="modal-header co-review-header">
        <div class="co-review-header-left">
          <div class="co-review-header-icon" aria-hidden="true">${icons.document}</div>
          <div class="co-review-header-titles">
            <h3 id="${usesLoanWorkflow ? 'requestApprovalTitle' : 'accountantLoanReviewTitle'}">${title}</h3>
            <span id="${usesLoanWorkflow ? 'requestApprovalLoanId' : 'accountantLoanReviewNumber'}" class="co-loan-id-tag">#${escape(displayRequestId)}</span>
          </div>
        </div>
        <button type="button" class="co-review-close-btn" onclick="${usesLoanWorkflow ? 'closeRequestApprovalModal()' : "closeModal('accountantLoanReviewModal')"}" aria-label="Close">✕</button>
      </div>
      <div class="modal-body request-review-modal-body">
        <input type="hidden" id="${usesLoanWorkflow ? 'approvalRequestId' : 'accountantLoanReviewId'}" value="${escape(request.id || '')}">
        <div class="loan-review-details" id="${usesLoanWorkflow ? 'approvalRequestDetails' : 'accountantLoanReviewDetails'}">
          <div class="co-sub-banner">
            <h4 class="co-sub-banner-title">${subTitle}</h4>
            <div class="loan-review-status-tags">${statusTags}</div>
          </div>
          <section class="co-borrower-summary">
            <div class="co-borrower-left">
              <div class="co-borrower-avatar">${borrowerAvatar}<span class="co-verified-check" title="Verified">✓</span></div>
              <div class="co-borrower-meta">
                <div class="co-borrower-name-row">
                  <span class="co-borrower-name">${escape(borrower)}</span>
                  <span class="co-tier-badge">${escape(tierLabel)}</span>
                </div>
                <div class="co-borrower-contact"><span>${escape(phone)}</span><span>|</span><span>${escape(email)}</span></div>
              </div>
            </div>
            <div class="co-borrower-right">
              <div class="co-amount-row"><span class="co-amount-figure">${escape(amount)}</span><span class="co-request-tag">Request</span></div>
              <div class="co-summary-sub">⏱ រយៈពេលខ្ចី: ${escape(term)}</div>
              <div class="co-summary-sub">🏦 ${escape(method)}</div>
            </div>
          </section>
          <div class="co-info-grid">
            ${card('user', 'blue', 'កម្រិតកម្ចី / Loan Tier', tierLabel)}
            ${card('dollar', 'green', 'ចំនួនទឹកប្រាក់ស្នើសុំ / Requested Amount', amount)}
            ${card('clock', 'amber', 'រយៈពេលខ្ចី / Loan Term', term)}
            ${card('calendar', 'blue', 'កាលបរិច្ឆេទខ្ចី / Loan Date', dateLabel(dateStart))}
            ${card('due', 'rose', 'កាលបរិច្ឆេទត្រូវសង / Due Date', dateLabel(dateDue))}
            ${card('bank', 'purple', 'វិធីទទួលប្រាក់ / Disbursement', method)}
            <div class="co-info-card">
              <span class="co-info-icon blue" aria-hidden="true">${icons.pin}</span>
              <div class="co-info-copy"><span class="co-info-label">អាសយដ្ឋាន / Address</span><div class="co-info-value">${addressValue}</div></div>
            </div>
            ${card('document', 'amber', 'មូលហេតុនៃការខ្ចី / Purpose', purpose, purposeTag)}
          </div>
          ${extraInfoMarkup}
          <section class="co-docs-section">
            <div class="co-docs-heading"><h4>${icons.document}${docsTitle}</h4></div>
            <div class="co-docs-grid">${documents.map(document => documentCard(document, role)).join('')}${extraDocumentsMarkup}</div>
          </section>
          ${options.meetingDetails || ''}
        </div>
        ${usesLoanWorkflow ? `<div id="disbursementTerms" hidden>
          <div class="form-group" style="margin-bottom:.75rem;"><label>អត្រាការប្រាក់ (%)</label><input id="approvalInterestRate" type="number" min="0" step="0.01" value="3" class="form-control" required></div>
          <div class="loan-review-date-fields">
            <div class="form-group"><label>ថ្ងៃចាប់ផ្តើម</label><input id="approvalStartDate" type="date" class="form-control" required></div>
            <div class="form-group"><label>ថ្ងៃដល់កំណត់</label><input id="approvalDueDate" type="date" class="form-control" required></div>
          </div>
          <div class="form-group disbursement-proof-upload">
            <label for="disbursementTransferProof" id="disbursementTransferProofLabel">Transfer Proof / Slip (Optional)</label>
            <input id="disbursementTransferProof" type="file" class="form-control" accept="image/png,image/jpeg,image/webp">
            <small id="disbursementTransferProofHint">PNG, JPG, or WebP up to 5 MB</small>
            <div id="disbursementTransferProofPreview" class="disbursement-proof-preview" hidden></div>
          </div>
        </div><div id="disbursementReceiptPreview" class="disbursement-receipt-preview" hidden></div>` : ''}
      </div>
      <div class="modal-footer co-review-footer">
        <button type="button" class="btn co-btn-cancel" id="${usesLoanWorkflow ? 'requestApprovalCancelButton' : 'accountantLoanReviewCancel'}" onclick="${usesLoanWorkflow ? 'closeRequestApprovalModal()' : "closeModal('accountantLoanReviewModal')"}">បោះបង់</button>
        <div class="co-review-footer-right">
          <button type="button" class="btn co-btn-reject" id="${usesLoanWorkflow ? 'requestRejectButton' : 'accountantLoanReviewReject'}"
            onclick="${usesLoanWorkflow ? 'rejectCustomerRequest()' : "openAccountantLoanRejectModal(document.getElementById('accountantLoanReviewId').value)"}" ${canReject ? '' : 'hidden'}>
            ${icons.reject}<span id="${usesLoanWorkflow ? 'requestRejectButtonText' : 'accountantLoanReviewRejectText'}">✕ ${rejectText}</span>
          </button>
          <button type="button" class="btn ${isAccountant ? 'loan-review-accountant-primary' : 'co-btn-primary'}"
            id="${usesLoanWorkflow ? 'requestApprovalSubmitLabel' : 'accountantLoanReviewApprove'}"
            onclick="${usesLoanWorkflow ? 'submitRequestApproval()' : "approveAccountantLoanRequest(document.getElementById('accountantLoanReviewId').value, this)"}" ${canSubmit ? '' : 'hidden'} ${usesLoanWorkflow && options.primaryDisabled ? 'disabled' : ''}>
            ${icons.check}<span id="${usesLoanWorkflow ? 'requestApprovalSubmitText' : 'accountantLoanReviewApproveText'}">${escape(primaryText)}</span>${icons.arrow}
          </button>
          ${request.status === 'disbursed' ? `<button type="button" class="btn btn-secondary" onclick="DisbursementReceiptViewer.open('${escape(request.loan_id || request.id)}')">${I18n.lang === 'km' ? 'មើលវិក្កយបត្រ' : 'View Receipt'}</button>` : ''}
          ${usesLoanWorkflow ? `<button type="button" class="btn btn-secondary" id="printDisbursementReceiptButton" onclick="printActiveDisbursementReceipt()" hidden>Print Receipt</button><button type="button" class="btn btn-primary" id="doneDisbursementReceiptButton" onclick="closeRequestApprovalModal()" hidden>Close</button>` : ''}
        </div>
      </div>
    </div>`;
  }

  function mount(containerId, options) {
    const container = document.getElementById(containerId);
    if (!container) throw new Error(`Loan review modal container "${containerId}" was not found.`);
    const role = options.role === 'accountant' ? 'accountant' : 'co';
    container.innerHTML = renderDetails(options.request || {}, role, options);
    return container;
  }

  window.LoanReviewModal = { mount };
})();
