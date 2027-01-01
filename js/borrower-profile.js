(function () {
  let activeProfileId = null;
  let escapeHandler = null;
  const text = (km, en) => (window.I18n && I18n.lang === 'km' ? km : en);
  const bilingual = (km, en) => `${km} · ${en}`;
  const countUnit = (count, km, singular, plural) => `${count} ${text(km, Number(count) === 1 ? singular : plural)}`;
  const money = (value, symbol, code) => `${symbol || '$'}${Number(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}${code ? ` ${code}` : ''}`;
  const date = value => value ? new Date(value).toLocaleDateString(window.I18n?.lang === 'km' ? 'km-KH' : 'en-GB') : '—';

  function currentRole() {
    try {
      const token = Api.token;
      if (token) {
        const encodedClaims = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const claims = JSON.parse(atob(encodedClaims.padEnd(Math.ceil(encodedClaims.length / 4) * 4, '=')));
        if (claims.role) return String(claims.role).toLowerCase();
      }
    } catch (error) {
      console.warn('Unable to read role from the current token; using the saved user role.', error);
    }
    return String((Api.user || {}).role || '').toLowerCase();
  }

  function permissions() {
    const role = currentRole();
    const owner = ['owner', 'admin', 'super_admin'].includes(role);
    const co = ['co', 'staff', 'credit_officer'].includes(role);
    const accountant = role === 'accountant';
    return {
      edit: owner || co,
      fullEdit: owner,
      export: owner || accountant,
      record: owner || accountant || co,
      verify: owner || accountant,
      approve: co
    };
  }

  function statusLabel(value) {
    const status = String(value || 'new').toLowerCase();
    const map = {
      good: text('ល្អ / បង់ទាន់ពេល', 'Good / On time'),
      on_time: text('ល្អ / បង់ទាន់ពេល', 'Good / On time'),
      late: text('យឺត / ហួសកាលកំណត់', 'Late / Overdue'),
      overdue: text('ហួសកាលកំណត់', 'Overdue'),
      new: text('មិនទាន់មានប្រវត្តិ', 'No history'),
      none: text('មិនទាន់មានប្រវត្តិ', 'No history'),
      active: text('សកម្ម · Active', 'សកម្ម · Active'),
      disbursed: text('សកម្ម · Active', 'សកម្ម · Active'),
      paid: text('បានបង់រួច · Paid', 'បានបង់រួច · Paid'),
      pending_owner_verification: text('រង់ចាំផ្ទៀងផ្ទាត់', 'Awaiting verification'),
      pending_verification: text('រង់ចាំផ្ទៀងផ្ទាត់', 'Awaiting verification'),
      owner_verified: text('បានផ្ទៀងផ្ទាត់ · រង់ចាំ CO', 'Verified · Awaiting CO'),
      rejected: text('បានបដិសេធ', 'Rejected')
    };
    return map[status] || status.replace(/_/g, ' ');
  }

  function currencyTotals(rows, amountForRow) {
    const totals = new Map();
    rows.forEach(row => {
      const code = String(row.currency_code || 'USD').toUpperCase();
      const currency = totals.get(code) || { code, symbol: row.currency_symbol || (code === 'KHR' ? '៛' : '$'), amount: 0 };
      currency.amount += Number(amountForRow(row) || 0);
      totals.set(code, currency);
    });
    return [...totals.values()]
      .map(currency => `${currency.symbol}${Number(currency.amount).toLocaleString('en-US', { minimumFractionDigits: currency.code === 'KHR' ? 0 : 2, maximumFractionDigits: currency.code === 'KHR' ? 0 : 2 })} ${currency.code}`)
      .join(' · ') || '$0.00 USD';
  }

  function profileIcon(name) {
    const paths = {
      phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
      mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
      pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
      shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
      calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
      repayment: '<rect x="3" y="4" width="15" height="16" rx="3"/><path d="M7 9h7M7 13h4M19 11v9m-2-2 2 2 2-2"/>',
      edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
      export: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>'
    };
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`;
  }

  function profileMarkup(data) {
    const b = data.borrower || {};
    const summary = data.summary || {};
    const loans = Array.isArray(data.loans) ? data.loans : [];
    const repayments = Array.isArray(data.repayments) ? data.repayments : [];
    const access = permissions();
    const noPermission = text('អ្នកមិនមានសិទ្ធិធ្វើសកម្មភាពនេះទេ', 'You do not have permission for this action');
    const completedRepayments = repayments.filter(payment =>
      ['approved', 'confirmed', 'verified'].includes(String(payment.status || 'approved').toLowerCase())
    );
    const activeLoans = loans.filter(loan =>
      ['active', 'disbursed', 'overdue'].includes(String(loan.status || '').toLowerCase())
    );
    const activeBalance = loan => Number(loan.balance || 0);
    const loanRows = loans.length ? loans.map(loan => `<tr>
      <td><span class="borrower-profile-loan-id">${esc(loan.loan_code || '—')}</span></td>
      <td>${money(loan.principal_amount, loan.currency_symbol, loan.currency_code)}</td>
      <td>${money(loan.total_paid, loan.currency_symbol, loan.currency_code)}</td>
      <td>${money(loan.balance, loan.currency_symbol, loan.currency_code)}</td>
      <td><span class="borrower-profile-loan-status ${esc(String(loan.status || '').toLowerCase())}">${esc(statusLabel(loan.status))}</span></td>
      <td><span class="borrower-profile-due-date">${profileIcon('calendar')}<span>${date(loan.due_date)}</span></span></td>
    </tr>`).join('') : `<tr><td colspan="6" class="borrower-profile-empty">${text('មិនមានកម្ចី', 'No loans')}</td></tr>`;
    const repaymentRows = repayments.length ? repayments.map(payment => {
      const state = String(payment.status || 'approved').toLowerCase();
      let action = '';
      if (access.verify && state === 'pending_owner_verification') {
        action = `<button type="button" class="borrower-profile-inline-action" data-profile-action="verify" data-payment-id="${esc(payment.id)}">${text('ផ្ទៀងផ្ទាត់', 'Verify')}</button>`;
      } else if (access.approve && state === 'owner_verified') {
        action = `<button type="button" class="borrower-profile-inline-action" data-profile-action="approve" data-payment-id="${esc(payment.id)}">${text('អនុម័ត', 'Approve')}</button>`;
      }
      return `<tr><td>${date(payment.payment_date)}</td><td>${esc(payment.loan_code || '—')}</td>
        <td>${money(payment.amount, payment.currency_symbol, payment.currency_code)}</td>
        <td>${esc(payment.payment_method || '—')}</td><td>${esc(statusLabel(state))}</td><td>${action}</td></tr>`;
    }).join('') : '';

    return `<div class="borrower-profile-head">
      <div class="borrower-profile-avatar">${esc((b.full_name || '?').trim().charAt(0).toUpperCase())}</div>
      <div class="borrower-profile-person">
        <h2>${esc(b.full_name || text('អ្នកខ្ចី', 'Borrower'))}</h2>
        <p><span>${profileIcon('phone')}${esc(b.phone_number || '—')}</span><span>${profileIcon('mail')}${esc(b.email || '—')}</span></p>
      </div>
      <div class="borrower-profile-head-meta">
        <span class="borrower-profile-status">${esc(statusLabel(b.reliability_status))}</span>
        ${b.province ? `<span class="borrower-profile-location">${profileIcon('pin')}${esc(b.province)}</span>` : ''}
      </div>
    </div>
    <div class="borrower-profile-actions">
      <button type="button" class="borrower-profile-action" data-profile-action="edit" ${access.edit ? '' : `disabled title="${noPermission}"`}>${profileIcon('edit')}${bilingual('កែព័ត៌មានអតិថិជន', 'Edit Info')}</button>
      <button type="button" class="borrower-profile-action" data-profile-action="export" ${access.export ? '' : `disabled title="${noPermission}"`}>${profileIcon('export')}${bilingual('នាំចេញរបាយការណ៍', 'Export Report')}</button>
    </div>
    <div class="borrower-profile-facts">
      <article><span class="borrower-profile-fact-icon">${profileIcon('phone')}</span><div><div><small>${bilingual('លេខទូរស័ព្ទ', 'Phone')}</small><strong>${esc(b.phone_number || '—')}</strong></div><div><small>${bilingual('អ៊ីមែល', 'Email')}</small><strong>${esc(b.email || '—')}</strong></div></div></article>
      <article><span class="borrower-profile-fact-icon">${profileIcon('pin')}</span><div><div><small>${bilingual('ខេត្ត/ក្រុង', 'Location')}</small><strong>${esc(b.province || '—')}</strong></div><div><small>${bilingual('អាសយដ្ឋាន', 'Address')}</small><strong>${esc(b.address || '—')}</strong></div></div></article>
      <article><span class="borrower-profile-fact-icon">${profileIcon('shield')}</span><div><div><small>${bilingual('មន្ត្រីទទួលបន្ទុក', 'Assigned CO')}</small><strong>${esc(b.co_name || '—')}</strong></div><div><small>${bilingual('គណនេយ្យករ', 'Accountant')}</small><strong>${esc(b.accountant_name || '—')}</strong></div></div></article>
    </div>
    <div class="borrower-profile-stats">
      <article class="borrower-profile-stat-total"><small>${bilingual('កម្ចីសរុប', 'Total Loans')}</small><strong>${countUnit(loans.length, 'កម្ចី', 'loan', 'loans')} · ${currencyTotals(loans, loan => Number(loan.principal_amount || 0))}</strong><span>${text('ប្រាក់ដើមសរុប', 'Combined principal amount')}</span></article>
      <article class="borrower-profile-stat-active"><small>${bilingual('កម្ចីសកម្ម', 'Active Loans')}</small><strong>${countUnit(activeLoans.length, 'កម្ចី', 'loan', 'loans')} · ${currencyTotals(activeLoans, activeBalance)}</strong><span>${text('សមតុល្យនៅសល់', 'Outstanding balance')}</span></article>
      <article class="borrower-profile-stat-repayments"><small>${bilingual('ការសងប្រាក់', 'Repayments')}</small><strong>${countUnit(completedRepayments.length, 'ដង', 'payment', 'payments')} · ${currencyTotals(completedRepayments, payment => Number(payment.amount || 0))}</strong><span>${text('ការបង់ប្រាក់ដែលបានបញ្ជាក់', 'Confirmed repayments')}</span></article>
    </div>
    <section class="borrower-profile-section">
      <h3>${bilingual('បញ្ជីកម្ចី', 'Loans')} (${loans.length})</h3>
      <div class="borrower-profile-table-wrap"><table><thead><tr>
        <th>${bilingual('លេខកម្ចី', 'Loan ID')}</th><th>${bilingual('ប្រាក់ដើម', 'Principal')}</th>
        <th>${bilingual('បានបង់', 'Paid')}</th><th>${bilingual('នៅសល់', 'Balance')}</th>
        <th>${bilingual('ស្ថានភាព', 'Status')}</th><th>${bilingual('ថ្ងៃកំណត់', 'Due Date')}</th>
      </tr></thead><tbody>${loanRows}</tbody></table></div>
    </section>
    <section class="borrower-profile-section">
      <div class="borrower-profile-section-heading"><h3>${bilingual('ប្រវត្តិសងប្រាក់', 'Repayment History')}</h3>
        ${repayments.length ? `<button type="button" class="borrower-profile-action borrower-profile-record-button" data-profile-action="record" ${access.record ? '' : `disabled title="${noPermission}"`}>+ ${bilingual('កត់ត្រាការសងប្រាក់', 'Record Repayment')}</button>` : ''}
      </div>
      ${repayments.length ? `<div class="borrower-profile-table-wrap"><table><thead><tr>
        <th>${bilingual('ថ្ងៃបង់', 'Date')}</th><th>${bilingual('លេខកម្ចី', 'Loan ID')}</th>
        <th>${bilingual('ចំនួនទឹកប្រាក់', 'Amount')}</th><th>${bilingual('វិធីបង់', 'Method')}</th>
        <th>${bilingual('ស្ថានភាព', 'Status')}</th><th>${bilingual('សកម្មភាព', 'Actions')}</th>
      </tr></thead><tbody>${repaymentRows}</tbody></table></div>` :
        `<div class="borrower-profile-empty-card"><span class="borrower-profile-empty-icon">${profileIcon('repayment')}</span><div><strong>${bilingual('មិនទាន់មានប្រវត្តិសងប្រាក់ទេ', 'No repayment history yet')}</strong><span>${text('ការសងប្រាក់លើកដំបូងនឹងបង្ហាញនៅទីនេះ។', 'The first repayment will appear here once submitted.')}</span>
          <button type="button" class="borrower-profile-action borrower-profile-record-button" data-profile-action="record" ${access.record ? '' : `disabled title="${noPermission}"`}>+ ${bilingual('កត់ត្រាការសងប្រាក់', 'Record Repayment')}</button></div></div>`}
    </section>
    <div class="borrower-profile-form-host" aria-live="polite"></div>`;
  }

  async function loadInto(container, id) {
    container.innerHTML = `<p class="borrower-profile-loading">${text('កំពុងផ្ទុក...', 'Loading profile…')}</p>`;
    try {
      const result = await Api.getBorrowerProfile(id);
      const data = result.data || {};
      container._borrowerProfileData = data;
      container.innerHTML = profileMarkup(data);
    } catch (error) {
      container.innerHTML = `<div class="borrower-profile-error" role="alert">${esc(error.message || text('មិនអាចផ្ទុកប្រវត្តិរូបបាន', 'Unable to load borrower profile'))}</div>`;
    }
  }

  function close() { document.getElementById('borrowerProfileOverlay')?.remove(); }

  function openForm(container, action) {
    const data = container._borrowerProfileData || {};
    const borrower = data.borrower || {};
    const canEditAll = permissions().fullEdit;
    if (action === 'edit') {
      container.querySelector('.borrower-profile-form-host').innerHTML = `<form class="borrower-profile-form" data-profile-form="edit">
        <h3>${text('កែព័ត៌មានអតិថិជន', 'Edit Customer Info')}</h3>
        ${canEditAll ? `<label>${text('ឈ្មោះពេញ', 'Full Name')}<input name="full_name" value="${esc(borrower.full_name || '')}" required></label>` : ''}
        <label>${text('ទូរស័ព្ទ', 'Phone')}<input name="phone_number" value="${esc(borrower.phone_number || '')}" required></label>
        <label>${text('អ៊ីមែល', 'Email')}<input type="email" name="email" value="${esc(borrower.email || '')}"></label>
        <label>${text('អាសយដ្ឋាន', 'Address')}<textarea name="address" rows="2">${esc(borrower.address || '')}</textarea></label>
        ${canEditAll ? `<label>${text('អត្តសញ្ញាណប័ណ្ណ', 'National ID')}<input name="national_id" value="${esc(borrower.national_id || '')}"></label>` : ''}
        ${canEditAll ? `<label>${text('កំណត់ចំណាំ', 'Notes')}<textarea name="notes" rows="2">${esc(borrower.notes || '')}</textarea></label>` : ''}
        <div class="borrower-profile-form-actions"><button type="button" class="btn btn-secondary" data-profile-action="cancel-form">${text('បោះបង់', 'Cancel')}</button><button type="submit" class="btn btn-primary">${text('រក្សាទុក', 'Save')}</button></div>
        <p class="borrower-profile-form-message" role="alert"></p>
      </form>`;
      container.querySelector('[name="phone_number"]')?.focus();
      return;
    }
    if (action === 'record') {
      const loans = (data.loans || []).filter(loan =>
        ['active', 'disbursed', 'overdue'].includes(String(loan.status || '').toLowerCase())
      );
      if (!loans.length) {
        toast(text('មិនមានកម្ចីសកម្មសម្រាប់ទទួលការសងប្រាក់ទេ', 'There are no active loans to record a repayment against'), 'warning');
        return;
      }
      container.querySelector('.borrower-profile-form-host').innerHTML = `<form class="borrower-profile-form" data-profile-form="record">
        <h3>${text('កត់ត្រាការសងប្រាក់', 'Record Repayment')}</h3>
        <label>${text('កម្ចី', 'Loan')}<select name="loan_id" required>${loans.map(loan => `<option value="${esc(loan.id)}" data-currency-code="${esc(loan.currency_code)}">${esc(loan.loan_code || '—')} · ${money(loan.balance, loan.currency_symbol, loan.currency_code)}</option>`).join('')}</select></label>
        <label>${text('ចំនួនទឹកប្រាក់', 'Amount')}<input name="amount" type="number" step="0.01" min="0.01" required></label>
        <label>${text('រូបិយប័ណ្ណ', 'Currency')}<select name="currency_id" data-profile-currency required><option value="">${text('កំពុងផ្ទុក...', 'Loading…')}</option></select></label>
        <label>${text('ថ្ងៃបង់', 'Payment Date')}<input name="payment_date" type="date" value="${new Date().toISOString().slice(0, 10)}" required></label>
        <label>${text('វិធីបង់', 'Payment Method')}<select name="payment_method" required><option value="cash">Cash</option><option value="bank_transfer">Bank transfer</option><option value="aba">ABA</option><option value="acleda">ACLEDA</option><option value="other">Other</option></select></label>
        <label>${text('លេខយោង', 'Reference')}<input name="reference_number"></label>
        <label>${text('បង្កាន់ដៃ', 'Receipt')}<input name="proof_image_file" type="file" accept="image/png,image/jpeg,image/webp" required></label>
        <label>${text('កំណត់ចំណាំ', 'Notes')}<textarea name="notes" rows="2"></textarea></label>
        <div class="borrower-profile-form-actions"><button type="button" class="btn btn-secondary" data-profile-action="cancel-form">${text('បោះបង់', 'Cancel')}</button><button type="submit" class="btn btn-primary">${text('បញ្ជូន', 'Submit')}</button></div>
        <p class="borrower-profile-form-message" role="alert">${text('ការទូទាត់នឹងរង់ចាំការផ្ទៀងផ្ទាត់ មុនពេលធ្វើបច្ចុប្បន្នភាពសមតុល្យ។', 'The repayment will await verification before it updates the balance.')}</p>
      </form>`;
      Api.get('/api/settings/currencies').then(response => {
        const select = container.querySelector('[data-profile-currency]');
        if (!select) return;
        select.innerHTML = (response.data || []).map(currency =>
          `<option value="${esc(currency.id)}">${esc(currency.code)} (${esc(currency.symbol || '')})</option>`
        ).join('');
        const loan = loans.find(item => item.id === container.querySelector('[data-profile-form="record"] [name="loan_id"]')?.value);
        const selected = (response.data || []).find(currency => currency.code === loan?.currency_code);
        if (selected) select.value = selected.id;
        const loanSelect = container.querySelector('[data-profile-form="record"] [name="loan_id"]');
        loanSelect?.addEventListener('change', () => {
          const loanCurrency = loanSelect.selectedOptions[0]?.dataset.currencyCode;
          const currency = (response.data || []).find(item => item.code === loanCurrency);
          if (currency) select.value = currency.id;
        });
      }).catch(error => {
        const message = container.querySelector('.borrower-profile-form-message');
        if (message) message.textContent = error.message || text('មិនអាចផ្ទុករូបិយប័ណ្ណបាន', 'Unable to load currencies');
      });
    }
  }

  async function submitForm(container, form) {
    const message = form.querySelector('.borrower-profile-form-message');
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      if (form.dataset.profileForm === 'edit') {
        const values = Object.fromEntries(new FormData(form).entries());
        await Api.put(`/api/borrowers/${encodeURIComponent(activeProfileId || container._borrowerProfileData.borrower.id)}`, values);
      } else {
        const values = Object.fromEntries(new FormData(form).entries());
        const file = form.elements.namedItem('proof_image_file').files[0];
        if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 7 * 1024 * 1024) {
          throw new Error(text('ត្រូវការរូបភាពបង្កាន់ដៃ PNG, JPEG ឬ WebP ក្រោម 7 MB', 'A PNG, JPEG, or WebP receipt under 7 MB is required'));
        }
        values.proof_image = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error('Unable to read receipt image'));
          reader.readAsDataURL(file);
        });
        delete values.proof_image_file;
        await Api.post('/api/repayments', values);
        toast(text('បានកត់ត្រាការសងប្រាក់ និងរង់ចាំការផ្ទៀងផ្ទាត់', 'Repayment recorded and awaiting verification'));
      }
      await loadInto(container, activeProfileId || container._borrowerProfileData.borrower.id);
    } catch (error) {
      if (message) message.textContent = error.message || text('មិនអាចរក្សាទុកបាន', 'Unable to save changes');
      else toast(error.message, 'error');
    } finally {
      submit.disabled = false;
    }
  }

  async function exportProfile(id) {
    const blob = await Api.download(`/api/borrowers/${encodeURIComponent(id)}/export`);
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = `borrower-profile-${id}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  async function handleProfileAction(container, actionElement) {
    const action = actionElement.dataset.profileAction;
    const profileId = activeProfileId || container._borrowerProfileData?.borrower?.id;
    if (action === 'edit' || action === 'record') return openForm(container, action);
    if (action === 'cancel-form') {
      container.querySelector('.borrower-profile-form-host').innerHTML = '';
      return;
    }
    if (action === 'export') {
      try { await exportProfile(profileId); } catch (error) { toast(error.message, 'error'); }
      return;
    }
    if (action === 'verify' || action === 'approve') {
      try {
        const verb = action === 'verify' ? 'verify' : 'approve';
        await Api.request(`/api/payments/${encodeURIComponent(actionElement.dataset.paymentId)}/${verb}`, { method: 'PATCH' });
        toast(text('បានធ្វើបច្ចុប្បន្នភាពការទូទាត់', 'Repayment status updated'));
        await loadInto(container, profileId);
      } catch (error) { toast(error.message, 'error'); }
    }
  }

  function bindProfileActions(container) {
    if (!container || container.dataset.actionsBound === 'true') return;
    container.dataset.actionsBound = 'true';
    container.addEventListener('click', event => {
      const action = event.target.closest('[data-profile-action]');
      if (action) handleProfileAction(container, action);
    });
    container.addEventListener('submit', event => {
      const form = event.target.closest('[data-profile-form]');
      if (!form) return;
      event.preventDefault();
      submitForm(container, form);
    });
  }

  function close() {
    if (escapeHandler) document.removeEventListener('keydown', escapeHandler);
    escapeHandler = null;
    document.getElementById('borrowerProfileOverlay')?.remove();
  }
  window.openBorrowerProfile = function (id) {
    activeProfileId = id;
    close();
    const overlay = document.createElement('div');
    overlay.id = 'borrowerProfileOverlay';
    overlay.className = 'borrower-profile-overlay';
    overlay.innerHTML = `<section class="borrower-profile-drawer" role="dialog" aria-modal="true" aria-label="${text('ព័ត៌មានលម្អិតអតិថិជន', 'Customer Profile')}">
      <header><div class="borrower-profile-brand"><h2>ព័ត៌មានលម្អិតអតិថិជន · Customer Profile</h2></div>
      <button type="button" class="borrower-profile-close" aria-label="Close">×</button></header>
      <div class="borrower-profile-content" id="borrowerProfileDrawerContent"></div></section>`;
    overlay.addEventListener('click', event => {
      if (event.target === overlay || event.target.closest('.borrower-profile-close')) close();
    });
    escapeHandler = event => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', escapeHandler);
    document.body.appendChild(overlay);
    const drawer = document.getElementById('borrowerProfileDrawerContent');
    bindProfileActions(drawer);
    loadInto(drawer, id);
  };

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.getElementById('borrowerProfilePageContent');
    if (!page) return;
    page.dataset.page = 'true';
    bindProfileActions(page);
    initTheme();
    if (!requireAuth()) return;
    const id = new URLSearchParams(location.search).get('id');
    if (id) loadInto(page, id);
    else page.innerHTML = `<div class="borrower-profile-error" role="alert">${text('ខ្វះលេខសម្គាល់អតិថិជន', 'Borrower ID is missing')}</div>`;
    document.getElementById('borrowerProfileTheme')?.addEventListener('click', toggleTheme);
  });

  if (window.I18n && typeof I18n.onChange === 'function') {
    I18n.onChange(() => {
      const page = document.getElementById('borrowerProfilePageContent');
      const drawer = document.getElementById('borrowerProfileDrawerContent');
      if (page && new URLSearchParams(location.search).get('id')) loadInto(page, new URLSearchParams(location.search).get('id'));
      if (drawer && activeProfileId) loadInto(drawer, activeProfileId);
    });
  }
})();
