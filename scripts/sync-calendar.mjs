import fs from 'node:fs/promises';
import path from 'node:path';

const OUTPUT_PATH = path.resolve('public/data/availability.json');
const ICAL_URL = process.env.BOOKING_ICAL_URL?.trim();

/**
 * Unfold RFC 5545 folded lines (CRLF/LF followed by space or tab)
 * and parse VEVENT blocks into YYYY-MM-DD local date ranges without UTC shifts.
 */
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

    const startY = Number(startMatch[1]);
    const startM = Number(startMatch[2]);
    const startD = Number(startMatch[3]);

    const endY = Number(endMatch[1]);
    const endM = Number(endMatch[2]);
    const endD = Number(endMatch[3]);

    const startDate = formatYMD(startY, startM, startD);
    // In iCal DATE ranges, DTEND is exclusive (checkout date).
    // Last occupied night is DTEND - 1 day, computed in UTC calendar math cleanly.
    const checkoutDate = formatYMD(endY, endM, endD);
    const lastNightObj = new Date(Date.UTC(endY, endM - 1, endD - 1));
    const endDate = formatYMD(
      lastNightObj.getUTCFullYear(),
      lastNightObj.getUTCMonth() + 1,
      lastNightObj.getUTCDate()
    );

    if (endDate < startDate) continue;

    const summary = (summaryMatch?.[1] || '').trim();
    const kind = /closed/i.test(summary) ? 'closed' : 'booked';

    bookings.push({
      id: uidMatch?.[1]?.trim() || `booking-${i + 1}`,
      startDate,
      endDate,
      checkoutDate,
      kind,
      source: 'booking.com',
    });
  }

  bookings.sort((a, b) => a.startDate.localeCompare(b.startDate));
  return bookings;
}

function formatYMD(year, month, day) {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

async function run() {
  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });

  if (!ICAL_URL) {
    try {
      await fs.access(OUTPUT_PATH);
      console.warn(
        '[sync-calendar] BOOKING_ICAL_URL env var is not set. Keeping existing public/data/availability.json.'
      );
      return;
    } catch {
      const fallback = {
        status: 'unconfigured',
        syncedAt: null,
        source: 'booking.com',
        bookings: [],
      };
      await fs.writeFile(OUTPUT_PATH, JSON.stringify(fallback, null, 2) + '\n', 'utf8');
      console.warn('[sync-calendar] BOOKING_ICAL_URL not set; wrote unconfigured status file.');
      return;
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(ICAL_URL, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'ApartmentDuriCalendarSync/1.0',
        Accept: 'text/calendar, text/plain',
      },
    });

    if (!res.ok) {
      throw new Error(`Booking.com iCal responded with HTTP ${res.status}`);
    }

    const icalText = await res.text();
    if (!icalText.includes('VCALENDAR')) {
      throw new Error('Response does not contain a valid VCALENDAR payload');
    }

    const bookings = parseICal(icalText);
    const payload = {
      status: 'ok',
      syncedAt: new Date().toISOString(),
      source: 'booking.com',
      bookings,
    };

    await fs.writeFile(OUTPUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
    console.log(`[sync-calendar] Synced ${bookings.length} Booking.com range(s) -> ${OUTPUT_PATH}`);
  } catch (err) {
    console.error('[sync-calendar] Sync failed:', err instanceof Error ? err.message : err);
    // Preserve last known good file if present so builds don't break on transient Booking.com blips
    try {
      await fs.access(OUTPUT_PATH);
      console.warn('[sync-calendar] Preserving previous availability.json snapshot.');
    } catch {
      const errorPayload = {
        status: 'error',
        syncedAt: null,
        source: 'booking.com',
        bookings: [],
      };
      await fs.writeFile(OUTPUT_PATH, JSON.stringify(errorPayload, null, 2) + '\n', 'utf8');
    }
  } finally {
    clearTimeout(timeout);
  }
}

run();
