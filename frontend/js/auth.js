/* ============================================
   AUTH.JS — Login / Signup Logic
   ============================================ */

// ── Redirect if already logged in ──
if (isLoggedIn()) {
  window.location.href = '/frontend/index.html';
}

// ── Tab Switching ──
let currentTab = 'login';

function switchTab(tab) {
  if (tab === currentTab) return;

  const loginTab = document.getElementById('loginTab');
  const signupTab = document.getElementById('signupTab');
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const indicator = document.getElementById('tabIndicator');

  // Clear errors
  clearErrors();

  if (tab === 'signup') {
    loginTab.classList.remove('active');
    signupTab.classList.add('active');
    indicator.classList.add('signup');

    loginForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
    signupForm.classList.add('slide-in-right');
    setTimeout(() => signupForm.classList.remove('slide-in-right'), 300);

    // Reset password strength
    document.querySelectorAll('#passwordStrength .password-strength-bar').forEach(bar => {
      bar.className = 'password-strength-bar';
    });
  } else {
    signupTab.classList.remove('active');
    loginTab.classList.add('active');
    indicator.classList.remove('signup');

    signupForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
    loginForm.classList.add('slide-in-right');
    setTimeout(() => loginForm.classList.remove('slide-in-right'), 300);
  }

  currentTab = tab;
}

// ── Form Validation ──
function clearErrors() {
  document.querySelectorAll('.form-error').forEach(el => el.textContent = '');
  document.querySelectorAll('.form-input.error').forEach(el => el.classList.remove('error'));
}

function showFieldError(inputId, errorId, message) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);
  if (input) input.classList.add('error');
  if (error) error.textContent = message;
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ── Password Strength ──
document.getElementById('signupPassword').addEventListener('input', (e) => {
  updatePasswordStrength(e.target.value);
});

function updatePasswordStrength(password) {
  const bars = document.querySelectorAll('#passwordStrength .password-strength-bar');
  let strength = 0;

  if (password.length >= 6) strength++;
  if (password.length >= 8) strength++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) strength++;
  if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) strength++;

  const strengthClass = strength <= 1 ? 'weak' : strength <= 2 ? 'medium' : 'strong';

  bars.forEach((bar, i) => {
    bar.className = 'password-strength-bar';
    if (i < strength) {
      bar.classList.add('active', strengthClass);
    }
  });
}

// ── Login Handler ──
async function handleLogin(e) {
  e.preventDefault();
  clearErrors();

  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  // Validate
  let valid = true;
  if (!email) {
    showFieldError('loginEmail', 'loginEmailError', 'Email is required');
    valid = false;
  } else if (!validateEmail(email)) {
    showFieldError('loginEmail', 'loginEmailError', 'Please enter a valid email');
    valid = false;
  }

  if (!password) {
    showFieldError('loginPassword', 'loginPasswordError', 'Password is required');
    valid = false;
  }

  if (!valid) return;

  // Submit
  const submitBtn = document.getElementById('loginSubmit');
  setButtonLoading(submitBtn, true);

  try {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    setToken(data.token);
    setUser(data.user);
    showToast('Welcome back!', 'success');

    setTimeout(() => {
      window.location.href = '/frontend/index.html';
    }, 500);
  } catch (error) {
    showToast(error.message, 'error');
    if (error.message.toLowerCase().includes('password')) {
      showFieldError('loginPassword', 'loginPasswordError', error.message);
    } else if (error.message.toLowerCase().includes('email') || error.message.toLowerCase().includes('user')) {
      showFieldError('loginEmail', 'loginEmailError', error.message);
    }
  } finally {
    setButtonLoading(submitBtn, false);
  }
}

// ── Signup Handler ──
async function handleSignup(e) {
  e.preventDefault();
  clearErrors();

  const username = document.getElementById('signupUsername').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;
  const confirmPassword = document.getElementById('signupConfirmPassword').value;

  // Validate
  let valid = true;

  if (!username) {
    showFieldError('signupUsername', 'signupUsernameError', 'Username is required');
    valid = false;
  } else if (username.length < 3) {
    showFieldError('signupUsername', 'signupUsernameError', 'Username must be at least 3 characters');
    valid = false;
  }

  if (!email) {
    showFieldError('signupEmail', 'signupEmailError', 'Email is required');
    valid = false;
  } else if (!validateEmail(email)) {
    showFieldError('signupEmail', 'signupEmailError', 'Please enter a valid email');
    valid = false;
  }

  if (!password) {
    showFieldError('signupPassword', 'signupPasswordError', 'Password is required');
    valid = false;
  } else if (password.length < 6) {
    showFieldError('signupPassword', 'signupPasswordError', 'Password must be at least 6 characters');
    valid = false;
  }

  if (password !== confirmPassword) {
    showFieldError('signupConfirmPassword', 'signupConfirmPasswordError', 'Passwords do not match');
    valid = false;
  }

  if (!valid) return;

  // Submit
  const submitBtn = document.getElementById('signupSubmit');
  setButtonLoading(submitBtn, true);

  try {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password })
    });

    setToken(data.token);
    setUser(data.user);
    showToast('Account created! Welcome to Vibe', 'success');

    setTimeout(() => {
      window.location.href = '/frontend/index.html';
    }, 600);
  } catch (error) {
    showToast(error.message, 'error');
    if (error.message.toLowerCase().includes('username')) {
      showFieldError('signupUsername', 'signupUsernameError', error.message);
    } else if (error.message.toLowerCase().includes('email')) {
      showFieldError('signupEmail', 'signupEmailError', error.message);
    }
  } finally {
    setButtonLoading(submitBtn, false);
  }
}

// ── Button Loading State ──
function setButtonLoading(btn, loading) {
  if (loading) {
    btn.disabled = true;
    btn.dataset.originalText = btn.innerHTML;
    btn.innerHTML = `<div class="spinner" style="width:18px;height:18px;border-width:2px;border-color:rgba(255,255,255,0.3);border-top-color:white;"></div>`;
  } else {
    btn.disabled = false;
    btn.innerHTML = btn.dataset.originalText || btn.innerHTML;
  }
}
