/**
 * Optional Cloudflare Worker for real-time edge-cached Booking.com iCal sync.
 *
 * Deployment (free tier: 100,000 req/day):
 *   1. npx wrangler secret put BOOKING_ICAL_URL
 *   2. npx wrangler deploy workers/calendar-worker.js --name apartment-duri-calendar
 *   3. Set VITE_CALENDAR_API_URL=https://apartment-duri-calendar.<subdomain>.workers.dev
 *      in GitHub Repository Variables / .env.local
 */

const CACHE_TTL_SECONDS = 600; // 10 minutes edge cache

function formatYMD(y, m, d) {
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function parseICal(raw) {
  const unfolded = raw.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
  const events = unfolded.split('BEGIN:VEVENT').slice(1);
  const bookings = [];

  for (let i = 0; i < events.length; i++) {
    const block = events[i].split('END:VEVENT')[0] || '';
    const startMatch = block.match(/DTSTART(?:;[^:\r\n]+)?:(\d{4})(\d{2})(\d{2})/);
    const endMatch = block.match(/DTEND(?:;[^:\r\n]+)?:(\d{4})(\d{2})(\d{2})/);
    const summaryMatch = block.match(/SUMMARY(?:;[^:\r\n]+)?:([^\r\n]+)/);
    const uidMatch = block.match(/UID(?:;[^:\r\n]+)?:([^\r\n]+)/);

    if (!startMatch || !endMatch) continue;

    const startDate = formatYMD(+startMatch[1], +startMatch[2], +startMatch[3]);
    const checkoutDate = formatYMD(+endMatch[1], +endMatch[2], +endMatch[3]);
    const lastNight = new Date(Date.UTC(+endMatch[1], +endMatch[2] - 1, +endMatch[3] - 1));
    const endDate = formatYMD(
      lastNight.getUTCFullYear(),
      lastNight.getUTCMonth() + 1,
      lastNight.getUTCDate()
    );

    if (endDate < startDate) continue;

    const summary = (summaryMatch?.[1] || '').trim();
    bookings.push({
      id: uidMatch?.[1]?.trim() || `booking-${i + 1}`,
      startDate,
      endDate,
      checkoutDate,
      kind: /closed/i.test(summary) ? 'closed' : 'booked',
      source: 'booking.com',
    });
  }

  bookings.sort((a, b) => a.startDate.localeCompare(b.startDate));
  return bookings;
}

export default {
  async fetch(request, env) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': `public, max-age=${CACHE_TTL_SECONDS}`,
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (!env.BOOKING_ICAL_URL) {
      return new Response(
        JSON.stringify({ status: 'unconfigured', syncedAt: null, bookings: [] }),
        { status: 500, headers: corsHeaders }
      );
    }

    try {
      const upstream = await fetch(env.BOOKING_ICAL_URL, {
        cf: { cacheTtl: CACHE_TTL_SECONDS, cacheEverything: true },
        headers: { Accept: 'text/calendar, text/plain' },
      });

      if (!upstream.ok) {
        throw new Error(`Upstream status ${upstream.status}`);
      }

      const text = await upstream.text();
      if (!text.includes('VCALENDAR')) {
        throw new Error('Invalid VCALENDAR response');
      }

      return new Response(
        JSON.stringify({
          status: 'ok',
          syncedAt: new Date().toISOString(),
          source: 'booking.com',
          bookings: parseICal(text),
        }),
        { status: 200, headers: corsHeaders }
      );
    } catch (err) {
      return new Response(
        JSON.stringify({
          status: 'error',
          syncedAt: null,
          error: err instanceof Error ? err.message : 'Sync error',
          bookings: [],
        }),
        { status: 502, headers: corsHeaders }
      );
    }
  },
};
