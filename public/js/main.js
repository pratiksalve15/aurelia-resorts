// Homepage-only behaviour: room preview cards, testimonial carousel, quick search.

function roomCardHTML(room) {
  return `
    <div class="room-card reveal-item">
      <div class="room-card-media">
        <img src="${room.images[0]}" alt="${room.name}">
        <span class="room-card-tag">${room.type}</span>
      </div>
      <div class="room-card-body">
        <div class="room-card-top">
          <h3>${room.name}</h3>
          <div class="room-card-price">
            <span class="amt">₹${room.price.toLocaleString('en-IN')}</span>
            <span class="per">per night</span>
          </div>
        </div>
        <div class="room-card-tagline">${room.tagline}</div>
        <div class="room-card-meta">
          <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/></svg>${room.capacity} guests</span>
          <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 3h18v18H3z"/></svg>${room.sizeSqft} sqft</span>
          <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2l2.9 6.5L21 9.3l-4.9 4.6 1.3 6.7L12 17.5l-5.4 3.1 1.3-6.7L3 9.3l6.1-.8z"/></svg>${room.rating}</span>
        </div>
        <div class="room-card-actions">
          <a href="booking.html?roomId=${room.id}" class="btn btn-primary">Book now</a>
          <a href="rooms.html#${room.id}" class="btn btn-outline" style="color:var(--ink);border-color:rgba(27,42,65,0.2);">Details</a>
        </div>
      </div>
    </div>`;
}

async function loadHomeRooms() {
  const grid = document.getElementById('home-room-grid');
  if (!grid) return;
  try {
    const { rooms } = await API.getRooms();
    const featured = rooms.slice(0, 2);
    grid.innerHTML = featured.map(roomCardHTML).join('');
  } catch (err) {
    grid.innerHTML = `<p style="color:var(--ink-soft);">Couldn't load rooms right now — please refresh.</p>`;
  }
}

function initTestimonialCarousel() {
  const track = document.getElementById('testimonial-track');
  const prev = document.getElementById('t-prev');
  const next = document.getElementById('t-next');
  if (!track || !prev || !next) return;

  let index = 0;
  const getPerView = () => (window.innerWidth <= 900 ? 1 : 3);
  const getMax = () => Math.max(0, track.children.length - getPerView());

  function update() {
    const cardWidth = track.children[0].getBoundingClientRect().width + 28;
    track.style.transform = `translateX(-${index * cardWidth}px)`;
  }
  prev.addEventListener('click', () => { index = Math.max(0, index - 1); update(); });
  next.addEventListener('click', () => { index = Math.min(getMax(), index + 1); update(); });
  window.addEventListener('resize', () => { index = Math.min(index, getMax()); update(); });
}

function initQuickSearch() {
  const btn = document.getElementById('qs-submit');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const checkin = document.getElementById('qs-checkin').value;
    const checkout = document.getElementById('qs-checkout').value;
    const params = new URLSearchParams();
    if (checkin) params.set('checkIn', checkin);
    if (checkout) params.set('checkOut', checkout);
    window.location.href = `rooms.html?${params.toString()}`;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadHomeRooms();
  initTestimonialCarousel();
  initQuickSearch();
});
