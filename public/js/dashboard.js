// My bookings dashboard: redirects to login if not authenticated, lists + cancels bookings.

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function bookingRowHTML(b) {
  const statusClass = b.status === 'cancelled' ? 'status-cancelled' : 'status-confirmed';
  const cancelBtn = b.status === 'cancelled'
    ? ''
    : `<button class="btn btn-outline" style="color:var(--ink);border-color:rgba(27,42,65,0.2);padding:10px 16px;font-size:13px;" data-cancel="${b.id}">Cancel</button>`;

  return `
    <div class="booking-row" data-row="${b.id}">
      <img src="https://images.unsplash.com/photo-1702255489644-392758161f1f?auto=format&fit=crop&w=200&q=70" alt="${b.roomName}">
      <div>
        <h4>${b.roomName}</h4>
        <div class="meta">${formatDate(b.checkIn)} → ${formatDate(b.checkOut)} · ${b.nights} night${b.nights > 1 ? 's' : ''}</div>
      </div>
      <div>
        <div class="meta">Guests</div>
        <div>${b.guests}</div>
      </div>
      <div>
        <div class="meta">Total</div>
        <div style="font-family:var(--font-mono);font-weight:700;">₹${b.totalPrice.toLocaleString('en-IN')}</div>
        <span class="status-pill ${statusClass}" style="margin-top:6px;">${b.status}</span>
      </div>
      ${cancelBtn}
    </div>`;
}

async function loadBookings() {
  const list = document.getElementById('bookings-list');
  try {
    const { bookings } = await API.getMyBookings();
    if (!bookings.length) {
      list.innerHTML = `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M4 21V9l8-6 8 6v12M9 21v-7h6v7"/></svg>
          <h3>No bookings yet</h3>
          <p style="margin-bottom:24px;">Once you book a stay, it'll show up here.</p>
          <a href="rooms.html" class="btn btn-primary">Browse rooms</a>
        </div>`;
      return;
    }
    list.innerHTML = bookings.map(bookingRowHTML).join('');
  } catch (err) {
    list.innerHTML = `<p style="color:var(--ink-soft);text-align:center;">${err.message}</p>`;
  }
}

async function handleCancelClick(e) {
  const btn = e.target.closest('[data-cancel]');
  if (!btn) return;
  const id = btn.dataset.cancel;
  if (!confirm('Cancel this booking? This cannot be undone.')) return;

  btn.disabled = true;
  btn.textContent = 'Cancelling…';
  try {
    await API.cancelBooking(id);
    showToast('Booking cancelled.');
    loadBookings();
  } catch (err) {
    showToast(err.message, 'error');
    btn.disabled = false;
    btn.textContent = 'Cancel';
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!Auth.isLoggedIn()) {
    window.location.href = `login.html?redirect=${encodeURIComponent(window.location.href)}`;
    return;
  }

  const user = Auth.getUser();
  if (user) document.getElementById('dash-title').textContent = `Welcome back, ${user.name.split(' ')[0]}`;

  document.getElementById('logout-link').addEventListener('click', (e) => {
    e.preventDefault();
    Auth.clearSession();
    window.location.href = 'index.html';
  });

  document.getElementById('bookings-list').addEventListener('click', handleCancelClick);
  loadBookings();
});
