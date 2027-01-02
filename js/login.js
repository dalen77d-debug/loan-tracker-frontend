const i18n = {
  en: {
    showLogin: 'Show Login',
    heroTitle: 'Track Your Loans<br />Smarter &amp; Easier',
    heroDesc: 'Manage, monitor, and analyze your loan information in one powerful platform across all 25 provinces.',
    feat1: 'Track Loan Status',
    feat2: 'View Analytics',
    feat3: 'Manage Your Account',
    feat4: 'Secure & Reliable',
    welcomeTitle: 'Welcome Back!',
    welcomeSub: 'Sign in to your Loan Tracker account',
    emailPh: 'Enter your email',
    pwPh: 'Enter your password',
    rememberMe: 'Remember me',
    forgotPw: 'Forgot password?',
    signInBtn: 'Login',
    quickDemo: 'or quick demo login',
    customerSignup: '👤 Customer Sign Up',
    noAccount: "Don't have an account?",
    contactAdmin: 'Register or Contact Admin'
  },
  km: {
    showLogin: 'បង្ហាញផ្ទាំងចូល',
    heroTitle: 'តាមដានកម្ចីរបស់អ្នក<br />កាន់តែឆ្លាតវៃ និងងាយស្រួល',
    heroDesc: 'គ្រប់គ្រង តាមដាន និងវិភាគទិន្នន័យកម្ចីរបស់អ្នកក្នុងប្រព័ន្ធតែមួយទូទាំង ២៥ រាជធានី-ខេត្ត។',
    feat1: 'តាមដានស្ថានភាពកម្ចី',
    feat2: 'មើលរបាយការណ៍វិភាគ',
    feat3: 'គ្រប់គ្រងគណនីរបស់អ្នក',
    feat4: 'សុវត្ថិភាព និងទំនុកចិត្តខ្ពស់',
    welcomeTitle: 'សូមស្វាគមន៍ត្រឡប់មកវិញ!',
    welcomeSub: 'ចូលប្រើប្រាស់គណនី Loan Tracker របស់អ្នក',
    emailPh: 'អ៊ីមែល Gmail',
    pwPh: 'ពាក្យសម្ងាត់',
    rememberMe: 'ចងចាំខ្ញុំ',
    forgotPw: 'ភ្លេចពាក្យសម្ងាត់?',
    signInBtn: 'ចូលប្រព័ន្ធ',
    quickDemo: 'ឬ ចូលសាកល្បងរហ័ស',
    customerSignup: '👤 ចុះឈ្មោះគណនីអតិថិជន (Customer Sign Up)',
    noAccount: 'មិនទាន់មានគណនីមែនទេ?',
    contactAdmin: 'ចុះឈ្មោះ ឬទាក់ទង Admin'
  }
};

function setLang(lang) {
  localStorage.setItem('lt_lang', lang);
  document.getElementById('btnEn')?.classList.toggle('active', lang === 'en');
  document.getElementById('btnKm')?.classList.toggle('active', lang === 'km');
  const dict = i18n[lang] || i18n.en;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.innerHTML = dict[key];
  });
  const emailEl = document.getElementById('email');
  const pwEl = document.getElementById('password');
  if (emailEl) emailEl.placeholder = dict.emailPh;
  if (pwEl) pwEl.placeholder = dict.pwPh;
}

function toggleLoginCard(show) {
  const card = document.getElementById('loginCard');
  const showBtn = document.getElementById('showLoginBtn');
  if (!card || !showBtn) return;

  if (show) {
    card.classList.add('is-visible');
    showBtn.classList.add('is-hidden');
    setTimeout(() => document.getElementById('email')?.focus(), 260);
  } else {
    card.classList.remove('is-visible');
    showBtn.classList.remove('is-hidden');
  }
}

function showAlert(msg) {
  const box = document.getElementById('errorBox');
  const card = document.getElementById('loginCard');
  if (!box) return;
  box.textContent = msg;
  box.classList.add('show');
  if (card) {
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
  }
}

async function performLogin(email, password) {
  const btn = document.getElementById('submitBtn');
  const box = document.getElementById('errorBox');
  box?.classList.remove('show');
  if (btn) btn.disabled = true;

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password })
    });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || data.message || 'Invalid email or password');
    }

    const payload = data.data || data;
    const token = payload.token || payload.accessToken || data.token || data.accessToken;
    const refresh = payload.refreshToken || data.refreshToken || '';
    const user = payload.user || data.user || {};
    if (!token) throw new Error('Login succeeded but no authentication token was returned.');
    const displayName = user.full_name || user.fullName || user.name || user.username || user.email || 'User';
    const normalizedUser = { ...user, full_name: displayName, name: displayName };

    localStorage.setItem('lt_token', token);
    localStorage.setItem('token', token);
    localStorage.setItem('authToken', token);
    localStorage.setItem('accessToken', token);
    if (refresh) {
      localStorage.setItem('lt_refresh', refresh);
      localStorage.setItem('refreshToken', refresh);
    } else {
      localStorage.removeItem('lt_refresh');
      localStorage.removeItem('refreshToken');
    }
    localStorage.setItem('lt_user', JSON.stringify(normalizedUser));
    localStorage.setItem('user', JSON.stringify(normalizedUser));

    const role = String(normalizedUser.role || '').toLowerCase();
    if (role === 'accountant') {
      window.location.href = './accountant-dashboard.html';
    } else if (role === 'customer' || role === 'borrower') {
      window.location.href = './customer-portal.html';
    } else {
      window.location.href = './dashboard.html';
    }
  } catch (err) {
    showAlert(err.message);
  } finally {
    if (btn) btn.disabled = false;
  }
}

function quickLogin(email, password) {
  const emailEl = document.getElementById('email');
  const pwEl = document.getElementById('password');
  if (emailEl) emailEl.value = email;
  if (pwEl) pwEl.value = password;
  performLogin(email, password);
}

document.addEventListener('DOMContentLoaded', () => {
  setLang(localStorage.getItem('lt_lang') || 'en');

  // Auto sign-in when opening a personal QR login link (/login.html?qr=<token>)
  const qrParam = new URLSearchParams(window.location.search).get('qr');
  if (qrParam) {
    (async () => {
      try {
        const res = await fetch('/api/auth/qr-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ qr_token: qrParam.trim() })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Invalid or revoked QR code');
        const payload = data.data || data;
        const token = payload.token || data.token;
        const refresh = payload.refreshToken || data.refreshToken || '';
        const user = payload.user || data.user || {};
        if (!token) throw new Error('No authentication token returned');
        const displayName = user.full_name || user.name || user.username || user.email || 'User';
        const normalizedUser = { ...user, full_name: displayName, name: displayName };
        localStorage.setItem('lt_token', token);
        localStorage.setItem('token', token);
        localStorage.setItem('authToken', token);
        localStorage.setItem('accessToken', token);
        if (refresh) {
          localStorage.setItem('lt_refresh', refresh);
          localStorage.setItem('refreshToken', refresh);
        }
        localStorage.setItem('lt_user', JSON.stringify(normalizedUser));
        localStorage.setItem('user', JSON.stringify(normalizedUser));
        const role = String(normalizedUser.role || '').toLowerCase();
        window.location.href = role === 'accountant'
          ? './accountant-dashboard.html'
          : (role === 'customer' || role === 'borrower')
            ? './customer-portal.html'
            : './dashboard.html';
      } catch (err) {
        showAlert(err.message || 'Invalid or revoked QR code');
      }
    })();
  }

  document.getElementById('togglePw')?.addEventListener('click', () => {
    const pwInput = document.getElementById('password');
    const eyeIcon = document.getElementById('eyeIcon');
    if (!pwInput || !eyeIcon) return;
    const isHidden = pwInput.type === 'password';
    pwInput.type = isHidden ? 'text' : 'password';
    eyeIcon.innerHTML = isHidden
      ? '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'
      : '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>';
  });

  document.getElementById('loginForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    performLogin(
      document.getElementById('email').value,
      document.getElementById('password').value
    );
  });
});
