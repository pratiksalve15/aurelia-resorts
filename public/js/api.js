// Thin wrapper around fetch() for talking to the Aurelia Resorts API.

const API_BASE = '/api';

const Auth = {
  getToken() {
    return localStorage.getItem('jh_token');
  },
  getUser() {
    const raw = localStorage.getItem('jh_user');
    return raw ? JSON.parse(raw) : null;
  },
  setSession(token, user) {
    localStorage.setItem('jh_token', token);
    localStorage.setItem('jh_user', JSON.stringify(user));
  },
  clearSession() {
    localStorage.removeItem('jh_token');
    localStorage.removeItem('jh_user');
  },
  isLoggedIn() {
    return !!this.getToken();
  }
};

async function apiRequest(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = Auth.getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  let data = {};
  try {
    data = await res.json();
  } catch (err) {
    data = {};
  }

  if (!res.ok) {
    const error = new Error(data.message || 'Something went wrong. Please try again.');
    error.status = res.status;
    throw error;
  }

  return data;
}

const API = {
  getRooms: () => apiRequest('/rooms'),
  getRoom: (id) => apiRequest(`/rooms/${id}`),
  checkAvailability: (roomId, checkIn, checkOut) =>
    apiRequest(`/bookings/availability?roomId=${roomId}&checkIn=${checkIn}&checkOut=${checkOut}`),
  createBooking: (payload) => apiRequest('/bookings', { method: 'POST', body: payload, auth: true }),
  getMyBookings: () => apiRequest('/bookings/my', { auth: true }),
  cancelBooking: (id) => apiRequest(`/bookings/${id}/cancel`, { method: 'PATCH', auth: true }),
  signup: (payload) => apiRequest('/auth/signup', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }),
  me: () => apiRequest('/auth/me', { auth: true })
};

// Reflects logged-in state in the nav on every page.
function renderAccountNav() {
  const el = document.querySelector('[data-account-link]');
  if (!el) return;
  const user = Auth.getUser();
  if (user) {
    el.textContent = `Hi, ${user.name.split(' ')[0]}`;
    el.setAttribute('href', 'dashboard.html');
  } else {
    el.textContent = 'Log in';
    el.setAttribute('href', 'login.html');
  }
}

document.addEventListener('DOMContentLoaded', renderAccountNav);
