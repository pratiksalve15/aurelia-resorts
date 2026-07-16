// Rooms listing page: fetch all rooms, render, filter by type.

let allRooms = [];

function fullRoomCardHTML(room) {
  const amenities = room.amenities.slice(0, 3).join(' · ');
  return `
    <div class="room-card" id="${room.id}" data-type="${room.type}">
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
        <p style="font-size:13.5px;color:var(--ink-soft);margin:0 0 16px;">${room.description}</p>
        <div class="room-card-meta">
          <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/></svg>${room.capacity} guests</span>
          <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 3h18v18H3z"/></svg>${room.sizeSqft} sqft</span>
          <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2l2.9 6.5L21 9.3l-4.9 4.6 1.3 6.7L12 17.5l-5.4 3.1 1.3-6.7L3 9.3l6.1-.8z"/></svg>${room.rating} (${room.reviews})</span>
        </div>
        <p style="font-size:12px;color:var(--copper);font-family:var(--font-mono);margin-bottom:18px;">${amenities}</p>
        <div class="room-card-actions">
          <a href="booking.html?roomId=${room.id}" class="btn btn-primary">Book now</a>
        </div>
      </div>
    </div>`;
}

async function loadRooms() {
  const grid = document.getElementById('rooms-grid');
  try {
    const { rooms } = await API.getRooms();
    allRooms = rooms;
    grid.innerHTML = rooms.map(fullRoomCardHTML).join('');
    grid.querySelectorAll('.room-card').forEach((card, i) => {
      card.classList.add('reveal');
      requestAnimationFrame(() => setTimeout(() => card.classList.add('in-view'), i * 80));
    });

    // Jump to a specific room if arriving from a #anchor
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
    }
  } catch (err) {
    grid.innerHTML = `<p style="color:var(--ink-soft);">Couldn't load rooms right now — please refresh.</p>`;
  }
}

function initFilters() {
  const chips = document.querySelectorAll('.filter-chip');
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      const filter = chip.dataset.filter;
      document.querySelectorAll('#rooms-grid .room-card').forEach((card) => {
        const show = filter === 'all' || card.dataset.type === filter;
        card.style.display = show ? '' : 'none';
      });
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadRooms();
  initFilters();
});
