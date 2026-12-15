# Apartment Duri — Pefkochori, Halkidiki

Modern multilingual direct-booking website for **Apartment Duri** in Pefkochori, Halkidiki, Greece.

## Stack
- **React 19 + TypeScript (strict) + Vite 6**
- **Tailwind CSS v4** (compiled via `@tailwindcss/vite`)
- **Self-hosted variable fonts** (`Literata` + `Manrope`, GDPR-friendly, Latin/Greek/Cyrillic)
- **Zero animation library overhead** (pure CSS reveals + `IntersectionObserver`)
- **7 languages** (`English`, `Ελληνικά`, `Srpski`, `Български`, `Română`, `Deutsch`, `Shqip`) with per-locale HTML pages, `hreflang`, `sitemap.xml`, and translated WhatsApp/Viber link previews
- **Optimized responsive WebP photos** via `sharp`

## Easy Owner Settings
- `src/data.ts` — Optional host names & photo (`HOST_NAMES`, `HOST_PHOTO`), optional nightly euro prices (`RATES`), phone/email, photos, and reviews. The displayed average is calculated from the selected reviews in `REVIEWS`, including the quote in the hosts section.
- `src/i18n/en.ts` (and `el.ts`, `sr.ts`, `bg.ts`, `ro.ts`, `de.ts`, `sq.ts`) — All UI copy. `npm run typecheck` checks every language file against `en.ts`.
- `src/i18n/meta.json` — Page titles, descriptions, and social share previews per language.

## Local Development & Scripts
```bash
npm install
npm run dev
```

- `npm run typecheck` — Strict TypeScript check across all components & all 7 languages
- `npm run build` — Build production bundle + all 7 locale pages & `sitemap.xml` into `dist/`
- `npm run sync:calendar` — Fetch Booking.com iCal into `public/data/availability.json` (requires `BOOKING_ICAL_URL`)
- `npm run optimize:images` — Re-generate optimized WebP photos, Open Graph image & `apple-touch-icon.png` from `assets/originals/`

## Automatic Booking.com Calendar Sync
`.github/workflows/deploy.yml` runs `npm run sync:calendar` on every push and every **30 minutes** via cron using the `BOOKING_ICAL_URL` GitHub Actions repository secret, keeping the iCal link private and eliminating browser CORS proxies.
