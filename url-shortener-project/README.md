# Snippy — URL Shortener with Analytics Dashboard

A full-stack URL shortener that tracks clicks with geolocation, device info,
and visualizes everything on a React dashboard. Built with the MERN stack
plus Redis caching, rate limiting, and QR code generation.

## Features

- Shorten any valid URL into a short, shareable link
- Auto-generated QR code for every short link
- Redis-cached redirects for low-latency lookups
- Server-side IP-based geolocation on every click (country / region / city)
- Device, browser, and OS detection per click
- Analytics dashboard: total clicks, clicks-over-time chart, country/device/
  browser breakdowns
- Rate limiting to prevent API abuse

## Tech Stack

**Frontend:** React, React Router, Recharts, Axios, Vite
**Backend:** Node.js, Express, MongoDB (Mongoose), Redis, nanoid, qrcode,
geoip-lite, ua-parser-js, express-rate-limit

## How it works (architecture notes)

### Shortening a URL
1. User submits a URL → `POST /api/shorten`
2. Backend validates it, generates a unique 7-character code via `nanoid`
3. A QR code (encoding the short URL) is generated server-side with the
   `qrcode` package and returned as a base64 image
4. The mapping is saved in MongoDB **and** pre-loaded into Redis

### Redirecting (the hot path)
1. `GET /:code` hits the redirect route
2. **Redis is checked first.** If the code is cached, MongoDB is never
   touched — this is the actual point of the caching layer, since
   redirects are the most frequent operation in the whole app
3. On a cache miss, MongoDB is queried and the result is written back to
   Redis so the next request is fast
4. The click is logged **asynchronously** (not awaited) so analytics
   logging never adds latency to the user's redirect
5. User is redirected to the original URL

### How geolocation actually works
The visitor's IP address is read from the request (`x-forwarded-for`
header, since Render sits behind a proxy) and looked up against
`geoip-lite`'s bundled offline database — no external API call, no extra
latency, no rate limits. This is deliberately **not** done via the
browser's Geolocation API, because that only works for whoever is looking
at your own page on their own device (and needs a permission prompt) — it
can't tell you anything about someone clicking a link from across the
world. Server-side IP geolocation on the actual redirect hit is the
correct architecture for "where are my clicks coming from."

### Why two MongoDB collections (Url + Click)
A URL document stores the mapping + a denormalized `clickCount` for fast
dashboard reads. Click events are stored in a **separate** collection
instead of being embedded as an array inside the Url document, because a
popular link could accumulate thousands of clicks — embedding them would
make a single document grow unbounded, which hurts MongoDB write
performance and risks the 16MB document size limit.

### Rate limiting
Two separate limiters are used:
- A strict one (20 requests / 15 min per IP) on `POST /api/shorten`, to
  stop someone from spamming link creation
- A looser one (100 requests / min per IP) on the redirect route, since a
  single popular link can legitimately get hit very often — this only
  guards against obvious abuse, not real traffic

## Local Setup

### Prerequisites
- Node.js 18+
- A free MongoDB Atlas cluster: https://www.mongodb.com/cloud/atlas
- A free Redis instance: https://upstash.com or https://redis.com/try-free

### Backend
```bash
cd backend
npm install
cp .env.example .env
# fill in MONGO_URI and REDIS_URL in .env
npm run dev
```
Backend runs on `http://localhost:5000`.

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Frontend runs on `http://localhost:5173`.

## Deployment

### Backend → Render
1. Push this repo to GitHub
2. On Render: New → Web Service → connect repo, root directory `backend`
3. Build command: `npm install` | Start command: `npm start`
4. Add environment variables: `MONGO_URI`, `REDIS_URL`, `BASE_URL` (set this
   to your Render URL once assigned, e.g. `https://your-app.onrender.com`)

### Frontend → Netlify
1. On Netlify: New site from Git → connect repo, base directory `frontend`
2. Build command: `npm run build` | Publish directory: `dist`
3. Add environment variable: `VITE_API_URL=https://your-app.onrender.com/api`

## Possible interview questions to be ready for

- *Why Redis instead of just querying MongoDB every time?* — Redis is an
  in-memory store, so reads are far faster than a database round-trip.
  Since every short link click hits the redirect endpoint, caching the
  code → URL mapping removes a database query from the hottest path.
- *What happens if Redis goes down?* — The redirect route falls back to
  MongoDB on a cache miss, so the app degrades gracefully rather than
  breaking entirely.
- *How do you handle two people shortening the same URL?* — The backend
  checks for an existing entry with that `originalUrl` first and reuses
  the existing short code instead of creating a duplicate.
- *How do you avoid short-code collisions?* — `nanoid(7)` has an extremely
  low collision probability, but the code still checks uniqueness against
  MongoDB before saving, regenerating if a collision is somehow found.
