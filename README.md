# Apartment Duri — Pefkochori, Halkidiki

Modern direct-booking website for **Apartment Duri** in Pefkochori, Halkidiki, Greece.

## Stack
- **React 19 + TypeScript + Vite 6**
- **Tailwind CSS v4** (compiled at build time via `@tailwindcss/vite`)
- **Framer Motion (`LazyMotion`) + Lucide Icons**
- **Optimized WebP responsive images** via `sharp`

## Local Development
```bash
npm install
npm run dev
```

## Build & Scripts
- `npm run typecheck` — Run TypeScript type checking
- `npm run build` — Build production bundle into `dist/`
- `npm run optimize:images` — Re-generate optimized WebP & Open Graph assets from `assets/originals/`
- `npm run sync:calendar` — Fetch Booking.com iCal into `public/data/availability.json` (requires `BOOKING_ICAL_URL`)

## Automatic Booking.com Calendar Sync (Zero CORS Proxies)
The GitHub Actions workflow (`.github/workflows/deploy.yml`) automatically runs `npm run sync:calendar` on every push and every **30 minutes** via cron, keeping the Booking.com iCal token private on the server:

1. Open your GitHub repository → **Settings → Secrets and variables → Actions → Secrets**.
2. Add a new repository secret named `BOOKING_ICAL_URL` with your Booking.com export URL (`https://ical.booking.com/v1/export?t=...`).
3. *(Optional)* For sub-minute edge caching, deploy `workers/calendar-worker.js` to Cloudflare Workers (free tier) and set repository variable `VITE_CALENDAR_API_URL` to your Worker URL.
4. *(Optional)* To also show manual direct bookings added in `/admin.html`, enable Cloud Firestore in the `apartment-duri` Firebase project with public read / authenticated write rules on `bookings`, and set `VITE_ENABLE_FIRESTORE_BOOKINGS=true`.
