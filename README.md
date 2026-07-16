# Aurelia Resorts — Full-Stack Hotel Booking Website

A boutique hotel booking site with a real Node/Express backend, JWT auth, and a
vanilla JS/HTML/CSS frontend themed around Indian *jali* (lattice screen)
architecture — used as the recurring visual signature (hero framing, animated
section dividers, card textures) instead of a generic template look.

## What's inside

```
aurelia-resorts/
├── server/                  Backend (Node + Express + JSON file storage)
│   ├── server.js            App entry point
│   ├── routes/
│   │   ├── auth.js          signup / login / me
│   │   ├── rooms.js         list / get room
│   │   └── bookings.js      availability check / create / list / cancel
│   ├── middleware/auth.js   JWT verification middleware
│   ├── utils/db.js          Tiny JSON file read/write helper
│   ├── data/                rooms.json (seeded), users.json, bookings.json
│   ├── package.json
│   └── .env.example
└── public/                  Frontend (static, served by Express)
    ├── index.html           Home: hero, quick search, story, rooms, gallery,
    │                        amenities, testimonials, CTA
    ├── rooms.html           Full room listing with type filters
    ├── booking.html         Booking flow: dates, live availability, price calc
    ├── login.html / signup.html
    ├── dashboard.html       "My bookings" — view & cancel
    ├── css/style.css        Design system (tokens, components, animations)
    └── js/                  api.js, animations.js, main.js, rooms.js,
                              booking.js, auth.js, dashboard.js
```

No database server to install — bookings, users, and rooms persist to JSON
files in `server/data/`. Swap in MongoDB later if you want; the route files
are the only place that would need to change.

## Running it locally

You'll need [Node.js](https://nodejs.org) 18+ installed.

```bash
cd server
npm install
cp .env.example .env    # then open .env and set a real JWT_SECRET
npm start
```

The server starts on **http://localhost:5000** and serves both the API
(`/api/...`) and the frontend (everything in `public/`) — so you only need
one terminal running. Open http://localhost:5000 in your browser.

For auto-restart on save during development:
```bash
npm run dev
```

## How the pieces connect

- The frontend never talks to a database directly — every page calls the
  REST API in `public/js/api.js` (`API.getRooms()`, `API.createBooking()`, etc).
- Auth uses JWTs stored in `localStorage`. `Auth.isLoggedIn()` gates the
  booking submit button and the dashboard page — if you're not logged in,
  you're redirected to `login.html?redirect=<where you were>` and sent back
  after logging in.
- Booking creation double-checks availability server-side (see
  `isRoomAvailable()` in `routes/bookings.js`) even though the frontend also
  checks live — never trust the client alone.
- Passwords are hashed with bcrypt before ever touching `users.json`.

## API reference

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | — | Create account, returns token |
| POST | `/api/auth/login` | — | Log in, returns token |
| GET | `/api/auth/me` | ✅ | Current user |
| GET | `/api/rooms` | — | All rooms |
| GET | `/api/rooms/:id` | — | One room |
| GET | `/api/bookings/availability?roomId=&checkIn=&checkOut=` | — | Availability check |
| POST | `/api/bookings` | ✅ | Create a booking |
| GET | `/api/bookings/my` | ✅ | Your bookings |
| PATCH | `/api/bookings/:id/cancel` | ✅ | Cancel a booking |

## Design notes

- **Palette:** ink indigo `#1B2A41`, warm copper `#C1793F`, ivory sand
  `#F3EEE4`, deep teak `#2E211A`, muted gold `#B8935A`.
- **Type:** Fraunces (display serif) + Manrope (body) + Space Mono
  (prices, dates, labels), loaded from Google Fonts in `style.css`.
- **Signature element:** a hand-drawn jali lattice SVG, reused as an
  animated section divider (draws itself in on scroll), a hero frame
  overlay, and a background texture on the CTA band.
- **Motion:** scroll-reveal via `IntersectionObserver` (`animations.js`),
  a staggered hero load-in, hover states on cards/buttons, and a
  auto-drawing divider — kept restrained rather than layered everywhere.
- Room photography is hotlinked from Unsplash (free license, no attribution
  required) — swap the URLs in `server/data/rooms.json` and the HTML pages
  for your own photos any time.

## Extending it

- Swap `utils/db.js` for a Mongoose/MongoDB layer without touching the
  frontend — the route files are the only integration point.
- Add an admin view by adding a `role` field to users and a protected
  `/api/admin/*` route group.
- Add payments by hooking a Razorpay/Stripe checkout into `booking.js`'s
  `handleSubmit()` before calling `API.createBooking()`.
