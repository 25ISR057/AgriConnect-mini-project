// ─── AgriConnect Shared JS ───────────────────────────────────────

// Mark active nav link
document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
});

// ─── Regex Patterns ──────────────────────────────────────────────
const REGEX = {
  email: /^[^ ]+@[^ ]+\.[a-z]{2,3}$/i,
  password: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,}$/,
  username: /^[a-zA-Z0-9_]{3,20}$/,
  name: /^[a-zA-Z\s]{2,50}$/,
  phone: /^[0-9\s\-\+]{7,15}$/,
};

// ─── Validation helpers ──────────────────────────────────────────
function setValid(input) {
  input.classList.remove('is-invalid');
  input.classList.add('is-valid');
}

function setInvalid(input, msg) {
  input.classList.remove('is-valid');
  input.classList.add('is-invalid');
  const fb = input.parentElement.querySelector('.invalid-feedback');
  if (fb) fb.textContent = msg;
  const wrap = input.closest('.password-wrap');
  if (wrap) {
    const fb2 = wrap.parentElement.querySelector('.invalid-feedback');
    if (fb2) fb2.textContent = msg;
  }
}

function clearValidation(input) {
  input.classList.remove('is-valid', 'is-invalid');
}

// ─── Contact Form ────────────────────────────────────────────────
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const fields = {
    name: { regex: REGEX.name, msg: 'Please enter a valid full name (letters only, 2–50 chars).' },
    email: { regex: REGEX.email, msg: 'Please enter a valid email address.' },
    message: { custom: v => v.trim().length >= 10, msg: 'Message must be at least 10 characters.' },
  };

  Object.entries(fields).forEach(([id, rule]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      const val = el.value.trim();
      const ok = rule.regex ? rule.regex.test(val) : rule.custom(val);
      ok ? setValid(el) : setInvalid(el, rule.msg);
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    Object.entries(fields).forEach(([id, rule]) => {
      const el = document.getElementById(id);
      if (!el) return;
      const val = el.value.trim();
      const ok = rule.regex ? rule.regex.test(val) : rule.custom(val);
      if (!ok) { setInvalid(el, rule.msg); valid = false; }
      else setValid(el);
    });

    if (valid) {
      const success = document.getElementById('contactSuccess');
      if (success) { success.style.display = 'block'; form.reset(); }
      setTimeout(() => Object.values(fields).forEach(({ }) => {}), 100);
      form.querySelectorAll('.is-valid').forEach(el => clearValidation(el));
    }
  });
}

// ─── Login Form ──────────────────────────────────────────────────
function initLoginForm() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  const usernameEl = document.getElementById('username');
  const emailEl    = document.getElementById('email');
  const passwordEl = document.getElementById('password');
  const strengthBar  = document.getElementById('strengthBar');
  const strengthLabel = document.getElementById('strengthLabel');
  const toggleBtn  = document.getElementById('togglePw');

  // Toggle password visibility
  if (toggleBtn && passwordEl) {
    toggleBtn.addEventListener('click', () => {
      const isText = passwordEl.type === 'text';
      passwordEl.type = isText ? 'password' : 'text';
      toggleBtn.textContent = isText ? '👁' : '🙈';
    });
  }

  // Password strength
  function evalStrength(pw) {
    if (!pw) return { level: '', label: '' };
    const hasLetter = /[A-Za-z]/.test(pw);
    const hasDigit  = /\d/.test(pw);
    const hasSpec   = /[@$!%*?&]/.test(pw);
    const long = pw.length >= 10;
    const score = [hasLetter, hasDigit, hasSpec, long].filter(Boolean).length;
    if (score <= 1) return { level: 'strength-weak',   label: 'Weak' };
    if (score <= 2) return { level: 'strength-medium', label: 'Medium' };
    return              { level: 'strength-strong', label: 'Strong' };
  }

  if (passwordEl && strengthBar) {
    passwordEl.addEventListener('input', () => {
      const { level, label } = evalStrength(passwordEl.value);
      strengthBar.className = 'strength-bar ' + level;
      if (strengthLabel) strengthLabel.textContent = label ? `Strength: ${label}` : '';
    });
  }

  // Live validation
  if (usernameEl) {
    usernameEl.addEventListener('input', () => {
      REGEX.username.test(usernameEl.value.trim())
        ? setValid(usernameEl)
        : setInvalid(usernameEl, 'Username must be 3–20 characters (letters, numbers, underscore).');
    });
  }

  if (emailEl) {
    emailEl.addEventListener('input', () => {
      REGEX.email.test(emailEl.value.trim())
        ? setValid(emailEl)
        : setInvalid(emailEl, 'Enter a valid email address.');
    });
  }

  if (passwordEl) {
    passwordEl.addEventListener('input', () => {
      REGEX.password.test(passwordEl.value)
        ? setValid(passwordEl)
        : setInvalid(passwordEl, 'Min 6 chars, at least one letter and one number.');
    });
  }

  // Submit
  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    if (!REGEX.username.test(usernameEl?.value.trim())) {
      setInvalid(usernameEl, 'Username must be 3–20 characters (letters, numbers, underscore).');
      valid = false;
    } else setValid(usernameEl);

    if (!REGEX.email.test(emailEl?.value.trim())) {
      setInvalid(emailEl, 'Enter a valid email address.');
      valid = false;
    } else setValid(emailEl);

    if (!REGEX.password.test(passwordEl?.value)) {
      setInvalid(passwordEl, 'Min 6 chars, at least one letter and one number.');
      valid = false;
    } else setValid(passwordEl);

    if (valid) {
      const btn = form.querySelector('.btn-submit');
      btn.textContent = '✅ Logging in…';
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = 'Sign In';
        btn.disabled = false;
        alert('✅ Login successful! Welcome to AgriConnect.');
        form.reset();
        form.querySelectorAll('.is-valid').forEach(el => clearValidation(el));
      }, 1400);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initContactForm();
  initLoginForm();
});
