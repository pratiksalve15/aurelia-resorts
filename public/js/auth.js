// Handles both login.html and signup.html forms.

function getRedirectTarget() {
  const redirect = new URLSearchParams(window.location.search).get('redirect');
  return redirect ? decodeURIComponent(redirect) : 'dashboard.html';
}

function showAuthMsg(text, type = 'error') {
  const el = document.getElementById('auth-msg');
  el.className = `form-msg ${type}`;
  el.textContent = text;
}

async function handleLogin(e) {
  e.preventDefault();
  const btn = document.getElementById('login-submit');
  btn.disabled = true;
  btn.textContent = 'Logging in…';

  try {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const { token, user } = await API.login({ email, password });
    Auth.setSession(token, user);
    showAuthMsg(`Welcome back, ${user.name.split(' ')[0]}.`, 'success');
    setTimeout(() => { window.location.href = getRedirectTarget(); }, 700);
  } catch (err) {
    showAuthMsg(err.message);
    btn.disabled = false;
    btn.textContent = 'Log in';
  }
}

async function handleSignup(e) {
  e.preventDefault();
  const btn = document.getElementById('signup-submit');
  btn.disabled = true;
  btn.textContent = 'Creating account…';

  try {
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const password = document.getElementById('password').value;
    const { token, user } = await API.signup({ name, email, phone, password });
    Auth.setSession(token, user);
    showAuthMsg(`Account created. Welcome, ${user.name.split(' ')[0]}.`, 'success');
    setTimeout(() => { window.location.href = getRedirectTarget(); }, 700);
  } catch (err) {
    showAuthMsg(err.message);
    btn.disabled = false;
    btn.textContent = 'Create account';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  if (loginForm) loginForm.addEventListener('submit', handleLogin);
  if (signupForm) signupForm.addEventListener('submit', handleSignup);
});
