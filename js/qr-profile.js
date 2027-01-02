function qrProfileText(key) {
  const isKhmer = (window.I18n && I18n.lang === 'km') || document.documentElement.lang === 'km';
  const strings = {
    save: isKhmer ? 'រក្សាទុក QR / កាត' : 'Download QR / Save Card',
    regenerate: isKhmer ? 'បង្កើត QR ថ្មី' : 'Regenerate QR',
    confirm: isKhmer ? 'ការបង្កើត QR ថ្មីនឹងធ្វើឱ្យកាត QR ចាស់មិនអាចប្រើបាន។ បន្តទេ?' : 'Regenerating will invalidate your old QR card. Continue?',
    scan: isKhmer ? 'ស្កេនដើម្បីចូលគណនីភ្លាមៗ' : 'Scan to Sign In',
    role: isKhmer ? 'តួនាទី' : 'Role',
    id: isKhmer ? 'លេខសម្គាល់' : 'ID',
    branch: isKhmer ? 'សាខា' : 'Branch',
    staff: 'OFFICIAL STAFF ID',
    customer: 'CUSTOMER ID',
    unavailable: isKhmer ? 'មិនអាចបង្ហាញ QR បានទេ' : 'Unable to display QR code'
  };
  return strings[key];
}

function isUuidLike(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value || '').trim());
}

function formatShortDisplayId(user) {
  if (!user || typeof user !== 'object') return '-';
  const role = String(user.role || '').toLowerCase().replace(/[\s-]+/g, '_');
  const isCustomer = role === 'customer' || role === 'borrower' || !role;
  const candidates = [user.customer_code, user.employee_id, user.username];
  for (const raw of candidates) {
    const val = String(raw || '').trim();
    if (!val || isUuidLike(val)) continue;
    if (val.includes('@')) continue;
    return val;
  }
  const rawId = String(user.id || '').replace(/-/g, '').trim();
  if (rawId) {
    const short = rawId.slice(0, 6).toUpperCase();
    return isCustomer ? `CUS-${short}` : short;
  }
  return '-';
}

function qrProfileRole(user) {
  const isKhmer = (window.I18n && I18n.lang === 'km') || document.documentElement.lang === 'km';
  const role = String(user.role || '').toLowerCase().replace(/[\s-]+/g, '_');
  const roles = {
    owner: 'Owner', admin: 'Owner', accountant: 'Accountant',
    co: 'Credit Officer (CO)', credit_officer: 'Credit Officer (CO)', staff: 'Credit Officer (CO)',
    ceo: 'CEO',
    customer: isKhmer ? 'អតិថិជន' : 'Customer',
    borrower: isKhmer ? 'អតិថិជន' : 'Customer'
  };
  return roles[role] || (isKhmer ? 'អតិថិជន' : 'Customer');
}

function qrProfileIsCustomer(user) {
  const role = String(user.role || '').toLowerCase().replace(/[\s-]+/g, '_');
  return !role || role === 'customer' || role === 'borrower';
}

function qrProfileInitials(name) {
  return String(name || 'User').trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0] || '').join('').toUpperCase();
}

function updateQrProfileAvatar(photoUrl, name) {
  const avatar = document.querySelector('#genericMyProfileQrCard .qr-profile-avatar');
  if (!avatar) return;
  const image = avatar.querySelector('img');
  const initial = avatar.querySelector('span');
  if (!image || !initial) return;
  image.alt = name || '';
  image.onerror = () => {
    image.hidden = true;
    initial.hidden = false;
  };
  initial.textContent = qrProfileInitials(name);
  if (photoUrl) {
    image.src = photoUrl;
    image.hidden = false;
    initial.hidden = true;
  } else {
    image.removeAttribute('src');
    image.hidden = true;
    initial.hidden = false;
  }
}

function qrProfileCanvasText(context, text, x, y, maxWidth, font) {
  context.font = font;
  context.textAlign = 'center';
  context.fillText(String(text || ''), x, y, maxWidth);
}

async function downloadDigitalIdCard(container, user) {
  const qrImage = container.querySelector('.qr-profile-code img');
  if (!qrImage) throw new Error('QR code image is not ready yet');
  if (!qrImage.complete) await qrImage.decode();

  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 1280;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('PNG export is not supported by this browser');
  const name = user.full_name || user.name || user.username || user.email || 'Loan Tracker User';
  const role = qrProfileRole(user);
  const isCustomer = qrProfileIsCustomer(user);
  const cardId = formatShortDisplayId(user);
  const rawBranch = String(user.branch_code || user.branch?.code || user.branch?.branch_code || '').trim();
  const branch = rawBranch && rawBranch !== '-' ? rawBranch : '';

  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, 960, 1280);
  context.fillStyle = '#0F172A';
  context.fillRect(0, 0, 960, 300);
  context.fillStyle = '#2563EB';
  context.beginPath();
  context.moveTo(0, 255);
  context.bezierCurveTo(220, 335, 730, 210, 960, 275);
  context.lineTo(960, 330);
  context.lineTo(0, 330);
  context.closePath();
  context.fill();
  context.fillStyle = '#94A3B8';
  context.beginPath(); context.roundRect(420, 24, 120, 24, 12); context.fill();
  context.strokeStyle = 'rgba(255,255,255,.32)'; context.lineWidth = 3;
  context.beginPath(); context.roundRect(420, 24, 120, 24, 12); context.stroke();
  context.fillStyle = '#ffffff';
  qrProfileCanvasText(context, 'LOAN TRACKER', 480, 170, 800, '800 48px Inter, Arial, sans-serif');

  // Photo drawing is optional: cross-origin or unavailable images fall back to initials.
  const avatarX = 480, avatarY = 390, avatarR = 92;
  context.fillStyle = '#2563EB'; context.beginPath(); context.arc(avatarX, avatarY, avatarR + 8, 0, Math.PI * 2); context.fill();
  context.fillStyle = '#EFF6FF'; context.beginPath(); context.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2); context.fill();
  const photoUrl = user.profile_picture || user.avatar_url || '';
  if (photoUrl) {
    try {
      const photo = new Image();
      photo.crossOrigin = 'anonymous';
      photo.src = photoUrl;
      await photo.decode();
      context.save(); context.beginPath(); context.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2); context.clip();
      context.drawImage(photo, avatarX - avatarR, avatarY - avatarR, avatarR * 2, avatarR * 2); context.restore();
    } catch (_) {
      context.fillStyle = '#1D4ED8';
      qrProfileCanvasText(context, qrProfileInitials(name), avatarX, avatarY + 20, 150, '800 58px Inter, Arial, sans-serif');
    }
  } else {
    context.fillStyle = '#1D4ED8';
    qrProfileCanvasText(context, qrProfileInitials(name), avatarX, avatarY + 20, 150, '800 58px Inter, Arial, sans-serif');
  }

  context.fillStyle = '#0F172A';
  qrProfileCanvasText(context, name, 480, 545, 820, '800 42px Inter, Arial, sans-serif');
  context.fillStyle = '#2563EB'; context.beginPath(); context.roundRect(280, 578, 400, 58, 29); context.fill();
  context.fillStyle = '#ffffff'; qrProfileCanvasText(context, role, 480, 617, 360, '700 25px Inter, Arial, sans-serif');
  context.fillStyle = '#475569';
  qrProfileCanvasText(context, `${qrProfileText('id')}: ${cardId}`, 480, 680, 820, '600 22px Inter, Arial, sans-serif');
  if (branch) {
    qrProfileCanvasText(context, `${qrProfileText('branch')}: ${branch}`, 480, 716, 820, '600 22px Inter, Arial, sans-serif');
  }

  context.fillStyle = '#F8FAFC'; context.strokeStyle = '#CBD5E1'; context.lineWidth = 3;
  context.beginPath(); context.roundRect(275, 750, 410, 410, 28); context.fill(); context.stroke();
  context.strokeStyle = '#2563EB'; context.lineWidth = 7;
  [[300,775,1,1],[660,775,-1,1],[300,1135,1,-1],[660,1135,-1,-1]].forEach(([x,y,sx,sy]) => {
    context.beginPath(); context.moveTo(x, y + sy * 36); context.lineTo(x, y); context.lineTo(x + sx * 36, y); context.stroke();
  });
  context.fillStyle = '#ffffff'; context.fillRect(315, 790, 330, 330);
  context.imageSmoothingEnabled = false;
  context.drawImage(qrImage, 327, 802, 306, 306);
  context.imageSmoothingEnabled = true;
  context.fillStyle = '#475569';
  qrProfileCanvasText(context, qrProfileText('scan'), 480, 1198, 850, '600 21px Inter, Arial, sans-serif');
  context.fillStyle = '#2563EB'; context.fillRect(0, 1220, 960, 60);
  context.fillStyle = '#ffffff';
  qrProfileCanvasText(context, isCustomer ? qrProfileText('customer') : qrProfileText('staff'), 480, 1260, 850, '800 22px Inter, Arial, sans-serif');

  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Unable to create PNG image');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `loan-tracker-id-${String(user.id || 'card').slice(0, 8)}.png`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

async function renderQrProfileCard(target, user) {
  if (!target) return;
  target.innerHTML = '<div class="qr-profile-loading" aria-live="polite">Loading QR…</div>';
  try {
    const response = await Api.get('/api/profile/qr');
    let qrDataUrl = response.data && (response.data.qr_image || response.data.qrDataUrl || response.data.qr_data_url);
    if (!qrDataUrl) throw new Error(response.message || 'QR image is unavailable');
    const name = user.full_name || user.name || user.username || user.email || 'Loan Tracker User';
    const role = qrProfileRole(user);
    const isCustomer = qrProfileIsCustomer(user);
    const photo = user.profile_picture || user.avatar_url || '';
    const rawBranch = String(user.branch_code || user.branch?.code || user.branch?.branch_code || '').trim();
    const branch = rawBranch && rawBranch !== '-' ? rawBranch : '';
    const cardId = formatShortDisplayId(user);
    const metaHtml = branch
      ? `<div class="qr-profile-meta">
              <span><b>${esc(qrProfileText('id'))}</b><strong>${esc(cardId)}</strong></span>
              <span><b>${esc(qrProfileText('branch'))}</b><strong>${esc(branch)}</strong></span>
            </div>`
      : `<div class="qr-profile-meta single-col">
              <span><b>${esc(qrProfileText('id'))}</b><strong>${esc(cardId)}</strong></span>
            </div>`;
    target.innerHTML = `
      <div class="qr-profile-wrap">
        <article class="qr-profile-card" aria-label="${isCustomer ? 'Customer' : 'Staff'} ID card">
          <header class="qr-profile-heading">
            <span class="qr-profile-punch" aria-hidden="true"></span>
            <strong>LOAN TRACKER</strong>
          </header>
          <div class="qr-profile-body">
            <div class="qr-profile-avatar">
              <img src="${esc(photo)}" alt="${esc(name)}" ${photo ? '' : 'hidden'} onerror="this.hidden=true;this.nextElementSibling.hidden=false">
              <span${photo ? ' hidden' : ''}>${esc(qrProfileInitials(name))}</span>
            </div>
            <h3>${esc(name)}</h3>
            <span class="qr-profile-role">${esc(role)}</span>
            ${metaHtml}
            <div class="qr-profile-code"><i class="qr-corner top-left"></i><i class="qr-corner top-right"></i><i class="qr-corner bottom-left"></i><i class="qr-corner bottom-right"></i><img src="${esc(qrDataUrl)}" alt="Personal QR login code" width="224" height="224"></div>
            <p class="qr-profile-helper">${qrProfileText('scan')}</p>
          </div>
          <footer class="qr-profile-footer">${isCustomer ? qrProfileText('customer') : qrProfileText('staff')}</footer>
        </article>
        <div class="qr-profile-actions">
          <button type="button" class="btn qr-profile-download">${qrProfileText('save')}</button>
          <button type="button" class="btn btn-secondary qr-profile-regenerate">${qrProfileText('regenerate')}</button>
        </div>
      </div>`;
    const code = target.querySelector('.qr-profile-code');
    target.querySelector('.qr-profile-download').addEventListener('click', async event => {
      const button = event.currentTarget;
      button.disabled = true;
      try { await downloadDigitalIdCard(target, user); }
      catch (error) { if (typeof toast === 'function') toast(error.message, 'error'); else console.error(error); }
      finally { button.disabled = false; }
    });
    target.querySelector('.qr-profile-regenerate').addEventListener('click', async event => {
      const button = event.currentTarget;
      if (!window.confirm(qrProfileText('confirm'))) return;
      button.disabled = true;
      try {
        const renewed = await Api.post('/api/profile/qr/regenerate', {});
        qrDataUrl = renewed.data && (renewed.data.qr_image || renewed.data.qrDataUrl || renewed.data.qr_data_url);
        if (!qrDataUrl) throw new Error(renewed.message || 'QR image is unavailable');
        code.querySelector('img').src = qrDataUrl;
        if (typeof toast === 'function') toast(qrProfileText('regenerate'), 'success');
      } catch (error) { if (typeof toast === 'function') toast(error.message, 'error'); else console.error(error); }
      finally { button.disabled = false; }
    });
  } catch (error) {
    target.innerHTML = `<p class="qr-profile-error">${esc(qrProfileText('unavailable'))}</p>`;
    if (typeof toast === 'function') toast(error.message, 'error'); else console.error(error);
  }
}

window.renderQrProfileCard = renderQrProfileCard;
window.updateQrProfileAvatar = updateQrProfileAvatar;
window.formatShortDisplayId = formatShortDisplayId;
