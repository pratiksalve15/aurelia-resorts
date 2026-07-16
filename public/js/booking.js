// Booking page: load the selected room, compute pricing live, submit the booking.

let currentRoom = null;

function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function todayISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

function nightsBetween(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  const ms = new Date(checkOut) - new Date(checkIn);
  const nights = Math.round(ms / (1000 * 60 * 60 * 24));
  return nights > 0 ? nights : 0;
}

function renderSummaryRoom(room) {
  document.getElementById('booking-title').textContent = `Book the ${room.name}`;
  document.getElementById('summary-room').innerHTML = `
    <img src="${room.images[0]}" alt="${room.name}">
    <div>
      <h4>${room.name}</h4>
      <span>${room.type} · sleeps ${room.capacity}</span>
    </div>`;
  document.getElementById('sum-rate').textContent = `₹${room.price.toLocaleString('en-IN')}`;
}

function updateSummary() {
  if (!currentRoom) return;
  const checkin = document.getElementById('checkin').value;
  const checkout = document.getElementById('checkout').value;
  const guests = document.getElementById('guests').value;
  const nights = nightsBetween(checkin, checkout);
  const total = nights * currentRoom.price;

  document.getElementById('sum-nights').textContent = nights || '—';
  document.getElementById('sum-guests').textContent = guests || '—';
  document.getElementById('sum-total').textContent = `₹${total.toLocaleString('en-IN')}`;

  const submitBtn = document.getElementById('booking-submit');
  submitBtn.disabled = nights < 1;
}

async function checkAvailabilityLive() {
  const checkin = document.getElementById('checkin').value;
  const checkout = document.getElementById('checkout').value;
  const msg = document.getElementById('availability-msg');
  if (!checkin || !checkout || nightsBetween(checkin, checkout) < 1 || !currentRoom) {
    msg.className = 'form-msg';
    msg.textContent = '';
    return;
  }
  try {
    const { available } = await API.checkAvailability(currentRoom.id, checkin, checkout);
    if (available) {
      msg.className = 'form-msg success';
      msg.textContent = 'This room is available for your selected dates.';
    } else {
      msg.className = 'form-msg error';
      msg.textContent = 'Sorry, this room is already booked for those dates. Try different dates.';
    }
    document.getElementById('booking-submit').disabled = !available;
  } catch (err) {
    msg.className = 'form-msg error';
    msg.textContent = err.message;
  }
}

function populateGuestOptions(capacity) {
  const select = document.getElementById('guests');
  select.innerHTML = '';
  for (let i = 1; i <= capacity; i++) {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = `${i} guest${i > 1 ? 's' : ''}`;
    select.appendChild(opt);
  }
}

async function loadRoom() {
  const roomId = getParam('roomId');
  if (!roomId) {
    document.getElementById('booking-title').textContent = 'Choose a room first';
    document.getElementById('summary-room').innerHTML = `<p style="font-size:13.5px;">No room selected. <a href="rooms.html" style="color:var(--copper-light);">Browse rooms</a>.</p>`;
    return;
  }
  try {
    const { room } = await API.getRoom(roomId);
    currentRoom = room;
    renderSummaryRoom(room);
    populateGuestOptions(room.capacity);

    const checkinInput = document.getElementById('checkin');
    const checkoutInput = document.getElementById('checkout');
    checkinInput.min = todayISO();
    checkoutInput.min = todayISO(1);
    checkinInput.value = getParam('checkIn') || todayISO(1);
    checkoutInput.value = getParam('checkOut') || todayISO(3);

    updateSummary();
    checkAvailabilityLive();

    // Prefill guest details if logged in
    const user = Auth.getUser();
    if (user) {
      document.getElementById('guestName').value = user.name;
      document.getElementById('guestEmail').value = user.email;
      document.getElementById('guestPhone').value = user.phone || '';
    }
  } catch (err) {
    document.getElementById('booking-title').textContent = 'Room not found';
  }
}

function initFormListeners() {
  ['checkin', 'checkout', 'guests'].forEach((id) => {
    document.getElementById(id).addEventListener('change', () => {
      const checkin = document.getElementById('checkin');
      const checkout = document.getElementById('checkout');
      if (checkin.value) {
        const minCheckout = new Date(checkin.value);
        minCheckout.setDate(minCheckout.getDate() + 1);
        checkout.min = minCheckout.toISOString().split('T')[0];
        if (checkout.value && new Date(checkout.value) <= new Date(checkin.value)) {
          checkout.value = checkout.min;
        }
      }
      updateSummary();
      checkAvailabilityLive();
    });
  });
}

async function handleSubmit(e) {
  e.preventDefault();
  const msg = document.getElementById('booking-msg');
  msg.className = 'form-msg';

  if (!Auth.isLoggedIn()) {
    const returnTo = encodeURIComponent(window.location.href);
    window.location.href = `login.html?redirect=${returnTo}`;
    return;
  }

  const payload = {
    roomId: currentRoom.id,
    checkIn: document.getElementById('checkin').value,
    checkOut: document.getElementById('checkout').value,
    guests: Number(document.getElementById('guests').value),
    guestName: document.getElementById('guestName').value,
    guestEmail: document.getElementById('guestEmail').value,
    guestPhone: document.getElementById('guestPhone').value
  };

  const btn = document.getElementById('booking-submit');
  btn.disabled = true;
  btn.textContent = 'Confirming…';

  try {
    await API.createBooking(payload);
    showToast('Booking confirmed! Redirecting to your bookings…');
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 1400);
  } catch (err) {
    msg.className = 'form-msg error';
    msg.textContent = err.message;
    btn.disabled = false;
    btn.textContent = 'Confirm booking';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadRoom();
  initFormListeners();
  document.getElementById('booking-form').addEventListener('submit', handleSubmit);
});
