(() => {
  const isCustomerPage = location.pathname.endsWith('customer-login.html');
  const button = document.getElementById(isCustomerPage ? 'customerQrButton' : 'qrButton');
  if (!button) return;

  const translations = {
    km: {
      title: 'ចូលដោយស្កេន QR',
      description: 'ស្កេន QR ពីកាតសម្គាល់របស់អ្នក ឬផ្ទុករូបភាព QR។',
      camera: 'ចាប់ផ្តើមកាមេរ៉ា',
      upload: 'ផ្ទុករូបភាព QR',
      close: 'បិទ',
      idle: 'ដាក់ QR នៅក្នុងស៊ុមកាមេរ៉ា ឬជ្រើសរើសរូបភាព។',
      cameraError: 'មិនអាចប្រើកាមេរ៉ាបានទេ។ សូមផ្ទុករូបភាព QR។',
      invalid: 'QR មិនត្រឹមត្រូវ ឬត្រូវបានបិទ។',
      inactive: 'គណនីត្រូវបានបិទ។ សូមទាក់ទងអ្នកគ្រប់គ្រង។',
      scanning: 'កំពុងផ្ទៀងផ្ទាត់ QR…'
    },
    en: {
      title: 'Sign in with QR',
      description: 'Scan your digital ID card or upload a QR image.',
      camera: 'Start camera',
      upload: 'Upload QR image',
      close: 'Close',
      idle: 'Place your QR code inside the camera frame or choose an image.',
      cameraError: 'Camera unavailable. You can upload a QR image instead.',
      invalid: 'This QR code is invalid or has been revoked.',
      inactive: 'This account is deactivated. Contact your administrator.',
      scanning: 'Verifying QR…'
    }
  };
  let copy = translations[document.documentElement.lang === 'km' ? 'km' : 'en'];

  document.body.insertAdjacentHTML('beforeend', `
    <div class="qr-login-backdrop" id="qrLoginBackdrop">
      <section class="qr-login-dialog" role="dialog" aria-modal="true" aria-labelledby="qrLoginTitle">
        <header class="qr-login-header">
          <div><h2 id="qrLoginTitle">${copy.title}</h2><p>${copy.description}</p></div>
          <button type="button" class="qr-login-close" id="qrLoginClose" aria-label="${copy.close}">&times;</button>
        </header>
        <div class="qr-login-reader" id="qrLoginReader"></div>
        <p class="qr-login-message" id="qrLoginMessage" aria-live="polite">${copy.idle}</p>
        <div class="qr-login-controls">
          <button type="button" id="qrLoginCamera">${copy.camera}</button>
          <label class="qr-login-upload-label" for="qrLoginFile">${copy.upload}</label>
          <input class="qr-login-file" id="qrLoginFile" type="file" accept="image/*">
        </div>
      </section>
    </div>`);

  const backdrop = document.getElementById('qrLoginBackdrop');
  const message = document.getElementById('qrLoginMessage');
  const cameraButton = document.getElementById('qrLoginCamera');
  let scanner = null;
  let authenticating = false;

  function showMessage(value, isError = false) {
    message.textContent = value;
    message.classList.toggle('error', isError);
  }

  async function stopCamera() {
    if (scanner && scanner.isScanning) {
      try {
        await scanner.stop();
      } catch (error) {
        console.warn('Unable to stop QR camera cleanly:', error);
      }
    }
  }

  function navigateForRole(user) {
    const role = String(user.role || '').toLowerCase();
    if (['customer', 'borrower'].includes(role)) {
      location.assign('./customer-portal.html');
    } else if (role === 'accountant') {
      location.assign('./accountant-dashboard.html');
    } else {
      location.assign('./dashboard.html');
    }
  }

  async function authenticateQr(payload) {
    if (authenticating) return;
    authenticating = true;
    cameraButton.disabled = true;
    showMessage(copy.scanning);
    await stopCamera();
    try {
      const response = await fetch('/api/auth/qr-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qr_login_token: String(payload || '').trim() })
      });
      const body = await response.json();
      if (!response.ok) {
        const error = new Error(body.message || copy.invalid);
        error.status = response.status;
        throw error;
      }
      const session = body.data || body;
      const user = session.user || body.user || {};
      if (!session.token || !user.id) throw new Error('The server returned an incomplete login response');
      if (isCustomerPage) {
        localStorage.setItem('loan_tracker_token', session.token);
        localStorage.setItem('loan_tracker_customer', JSON.stringify(user));
      } else {
        const remember = document.getElementById('remember')?.checked !== false;
        localStorage.setItem('lt_remember', remember ? 'true' : 'false');
        Api.token = session.token;
        Api.refreshToken = session.refreshToken || null;
        Api.user = user;
      }
      Api.token = session.token;
      Api.user = user;
      if (session.refreshToken) Api.refreshToken = session.refreshToken;
      navigateForRole(user);
    } catch (error) {
      showMessage(error.status === 403 ? copy.inactive : error.message || copy.invalid, true);
    } finally {
      authenticating = false;
      cameraButton.disabled = false;
    }
  }

  async function startCamera() {
    if (scanner && scanner.isScanning) return;
    if (!window.Html5Qrcode) {
      showMessage(copy.cameraError, true);
      return;
    }
    cameraButton.disabled = true;
    try {
      if (!scanner) scanner = new Html5Qrcode('qrLoginReader');
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        authenticateQr,
        () => {}
      );
      showMessage(copy.idle);
    } catch (error) {
      console.warn('Unable to start QR camera:', error);
      showMessage(copy.cameraError, true);
    } finally {
      cameraButton.disabled = false;
    }
  }

  button.addEventListener('click', () => {
    if (isCustomerPage && document.getElementById('customerLoginForm').classList.contains('hidden')) return;
    copy = translations[document.documentElement.lang === 'km' ? 'km' : 'en'];
    document.getElementById('qrLoginTitle').textContent = copy.title;
    document.querySelector('.qr-login-header p').textContent = copy.description;
    document.getElementById('qrLoginCamera').textContent = copy.camera;
    document.querySelector('.qr-login-upload-label').textContent = copy.upload;
    document.getElementById('qrLoginClose').setAttribute('aria-label', copy.close);
    backdrop.classList.add('is-open');
    showMessage(copy.idle);
    startCamera();
  });
  document.getElementById('qrLoginClose').addEventListener('click', async () => {
    await stopCamera();
    backdrop.classList.remove('is-open');
  });
  backdrop.addEventListener('click', event => {
    if (event.target === backdrop) document.getElementById('qrLoginClose').click();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && backdrop.classList.contains('is-open')) {
      document.getElementById('qrLoginClose').click();
    }
  });
  document.getElementById('qrLoginFile').addEventListener('change', async event => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (!window.Html5Qrcode) {
      showMessage(copy.cameraError, true);
      return;
    }
    try {
      await stopCamera();
      if (!scanner) scanner = new Html5Qrcode('qrLoginReader');
      const decoded = await scanner.scanFile(file, true);
      await authenticateQr(decoded);
    } catch (error) {
      showMessage(copy.invalid, true);
    } finally {
      event.target.value = '';
    }
  });
})();
