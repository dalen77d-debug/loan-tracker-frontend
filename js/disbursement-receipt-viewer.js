(() => {
  const cache = new Map();
  const modalId = 'staffDisbursementReceiptModal';

  function escape(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[character]));
  }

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

  function receiptMarkup(receipt) {
    const isKhmer = I18n.lang === 'km';
    const tier = Number(receipt.tier_level) || 0;
    const term = Number(receipt.term_months);
    const disbursedAt = new Date(receipt.disbursed_at);
    const dateText = Number.isNaN(disbursedAt.getTime())
      ? '—'
      : disbursedAt.toLocaleString(isKhmer ? 'km-KH' : 'en-US');
    const loanDate = value => {
      if (!value) return '—';
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString(isKhmer ? 'km-KH' : 'en-US');
    };
    const method = receipt.receive_method === 'cash_handover'
      ? (isKhmer ? 'ជួបផ្ទាល់ / ប្រគល់សាច់ប្រាក់' : 'Cash Handover')
      : (isKhmer ? 'ឌីជីថល / QR' : 'Digital / QR');
    const details = [
      [isKhmer ? 'អ្នកខ្ចី' : 'Borrower', receipt.borrower_name || receipt.customer_name],
      [isKhmer ? 'លេខទូរសព្ទ' : 'Phone', receipt.customer_phone || receipt.borrower_phone],
      [isKhmer ? 'អ៊ីមែល' : 'Email', receipt.customer_email],
      [isKhmer ? 'ខេត្ត/ស្រុក' : 'Province / District', [receipt.customer_province, receipt.customer_district].filter(Boolean).join(' / ')],
      [isKhmer ? 'កម្រិតកម្ចី' : 'Loan Tier', tier >= 1 && tier <= 3 ? (isKhmer ? `កម្រិតទី ${tier}` : `Tier ${tier}`) : '—'],
      [isKhmer ? 'លេខកម្ចី' : 'Loan ID', receipt.loan_code || receipt.loan_id],
      [isKhmer ? 'ចំនួនប្រាក់បានបញ្ចេញ' : 'Amount Disbursed', `${receipt.currency || 'USD'} ${Number(receipt.amount_disbursed || 0).toFixed(2)}`],
      [isKhmer ? 'អត្រាការប្រាក់' : 'Interest Rate', `${Number(receipt.interest_rate || 0)}%`],
      [isKhmer ? 'រយៈពេល' : 'Term', Number.isFinite(term) && term > 0 ? `${term} ${isKhmer ? 'ខែ' : term === 1 ? 'Month' : 'Months'}` : '—'],
      [isKhmer ? 'ថ្ងៃចាប់ផ្តើម' : 'Start Date', loanDate(receipt.loan_start_date)],
      [isKhmer ? 'ថ្ងៃត្រូវសង' : 'Due Date', loanDate(receipt.due_date)],
      [isKhmer ? 'វិធីទទួលប្រាក់' : 'Receive Method', method],
      [isKhmer ? 'មូលហេតុនៃការខ្ចី' : 'Loan Reason', receipt.loan_reason],
      [isKhmer ? 'បានផ្ទៀងផ្ទាត់ដោយ' : 'Verified By', receipt.disbursed_by_name],
      [isKhmer ? 'សាខា' : 'Branch', receipt.branch_name]
    ];
    const documents = [
      [isKhmer ? 'រូបថតអ្នកខ្ចី' : 'Borrower Photo', receipt.borrower_photo_doc],
      [isKhmer ? 'អត្តសញ្ញាណប័ណ្ណអ្នកខ្ចី' : 'Borrower ID', receipt.id_card_doc],
      [isKhmer ? 'QR ធនាគារអ្នកខ្ចី' : 'Borrower Bank QR', receipt.borrower_bank_qr],
      [isKhmer ? 'ភស្តុតាងផ្ទេរប្រាក់' : 'Transfer Proof', receipt.transfer_proof_url]
    ].map(([label, raw]) => {
      const url = safeDocumentUrl(raw);
      if (!url) return `<div class="disbursement-document-card"><strong>${escape(label)}</strong><span>—</span></div>`;
      const isImage = /^data:image\//i.test(url) || /\.(?:png|jpe?g|webp)(?:[?#].*)?$/i.test(url);
      return `<div class="disbursement-document-card"><strong>${escape(label)}</strong>${isImage
        ? `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer"><img src="${escape(url)}" alt="${escape(label)}"></a>`
        : `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${isKhmer ? 'បើកឯកសារ' : 'Open document'}</a>`}</div>`;
    }).join('');

    return `<article class="official-disbursement-receipt">
      <header class="official-disbursement-receipt-header">
        <div><span class="receipt-brand">LOAN TRACKER</span><h2>${isKhmer ? 'វិក្កយបត្របញ្ចេញប្រាក់ផ្លូវការ' : 'Official Disbursement Receipt'}</h2></div>
        <span class="badge-status st-paid">${isKhmer ? 'បានបញ្ចេញប្រាក់' : 'DISBURSED'}</span>
      </header>
      <div class="official-disbursement-receipt-meta">
        <span>${isKhmer ? 'លេខវិក្កយបត្រ' : 'Receipt #'} <strong>${escape(receipt.receipt_number)}</strong></span>
        <span>${escape(dateText)}</span>
      </div>
      <div class="official-disbursement-receipt-grid">${details.map(([label, value]) =>
        `<div><strong>${escape(label)}</strong><span>${escape(value || '—')}</span></div>`
      ).join('')}</div>
      <div class="disbursement-docs-grid">${documents}</div>
    </article>`;
  }

  function ensureModal() {
    let modal = document.getElementById(modalId);
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = modalId;
    modal.className = 'modal-backdrop';
    modal.style.cssText = 'display:flex;position:fixed;inset:0;z-index:2100;align-items:center;justify-content:center;padding:1rem;background:rgba(15,23,42,.65);';
    modal.innerHTML = `<div class="modal customer-disbursement-modal" style="display:flex;flex-direction:column;width:min(900px,96vw);max-height:92vh;">
      <div class="modal-header"><h3 id="${modalId}Title"></h3><button class="icon-btn" type="button" aria-label="Close" onclick="DisbursementReceiptViewer.close()">&times;</button></div>
      <div class="modal-body" id="${modalId}Content" style="overflow:auto;"></div>
      <div class="modal-footer"><button class="btn btn-secondary" type="button" onclick="DisbursementReceiptViewer.close()">${I18n.lang === 'km' ? 'បិទ' : 'Close'}</button>
      <button class="btn btn-primary" type="button" onclick="DisbursementReceiptViewer.print()">${I18n.lang === 'km' ? 'បោះពុម្ពវិក្កយបត្រ' : 'Print Receipt'}</button></div>
    </div>`;
    modal.addEventListener('click', event => {
      if (event.target === modal) modal.remove();
    });
    document.body.appendChild(modal);
    return modal;
  }

  async function open(id) {
    const modal = ensureModal();
    const title = I18n.lang === 'km' ? 'វិក្កយបត្របញ្ចេញប្រាក់ផ្លូវការ' : 'Official Disbursement Receipt';
    document.getElementById(`${modalId}Title`).textContent = title;
    document.getElementById(`${modalId}Content`).innerHTML = `<p>${I18n.lang === 'km' ? 'កំពុងផ្ទុក...' : 'Loading receipt...'}</p>`;
    try {
      const key = String(id);
      if (!cache.has(key)) {
        const result = await Api.get(`/api/loans/${encodeURIComponent(key)}/disbursement-receipt`);
        cache.set(key, result.data);
      }
      const content = document.getElementById(`${modalId}Content`);
      if (content) content.innerHTML = receiptMarkup(cache.get(key));
    } catch (error) {
      close();
      toast(error.message || (I18n.lang === 'km' ? 'មិនអាចផ្ទុកវិក្កយបត្របញ្ចេញប្រាក់បានទេ។' : 'Unable to load the disbursement receipt.'), 'error');
    }
  }

  function close() {
    document.getElementById(modalId)?.remove();
  }

  function print() {
    const receipt = document.querySelector(`#${modalId} .official-disbursement-receipt`);
    if (!receipt) return;
    const isKhmer = I18n.lang === 'km';
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast(isKhmer ? 'សូមអនុញ្ញាតការបើកបង្អួចថ្មី ដើម្បីបោះពុម្ពវិក្កយបត្រ។' : 'Allow pop-ups to print the receipt.', 'error');
      return;
    }
    printWindow.document.write(`<!doctype html><html lang="${isKhmer ? 'km' : 'en'}"><head><meta charset="utf-8">
      <title>${isKhmer ? 'វិក្កយបត្របញ្ចេញប្រាក់' : 'Disbursement Receipt'}</title>
      <link rel="stylesheet" href="css/loan-modal-upgrade.css">
      <style>@page{size:A4;margin:14mm}body{font-family:Arial,sans-serif;color:#0f172a;padding:20px}
      .official-disbursement-receipt{max-width:780px;margin:0 auto;border:1px solid #cbd5e1;border-radius:16px;padding:28px}
      .disbursement-docs-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:20px}
      .disbursement-document-card{min-width:0;padding:10px;border:1px solid #cbd5e1;border-radius:12px;text-align:center;overflow:hidden}
      .disbursement-document-card img{width:100%;max-height:120px;object-fit:contain}
      @media print{body{padding:0}.official-disbursement-receipt{border:0;padding:0}}</style></head>
      <body>${receipt.outerHTML}</body></html>`);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }

  window.DisbursementReceiptViewer = { open, close, print };
})();
