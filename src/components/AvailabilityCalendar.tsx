import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, CircleAlert, RefreshCw } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { BOOKING_COM_URL, LONG_CLOSURE_NIGHTS, asset } from '../data';
import { addDays, capitalize, dateToYMD, diffDays, parseYMD, toYMD } from '../utils';
import ContactOptions from './ContactOptions';

/* ── Types ── */

export interface DateRange {
  checkIn: string | null;
  checkOut: string | null;
  nights: number;
  /** True when some nights are not open online yet ("Ask us"). */
  hasRequestNights: boolean;
}

const EMPTY_RANGE: DateRange = { checkIn: null, checkOut: null, nights: 0, hasRequestNights: false };

type NightStatus = 'free' | 'request' | 'booked';
type SyncStatus = 'loading' | 'ok' | 'error';

interface FeedRange {
  startDate: string; // first night, inclusive
  endDate: string; // last night, inclusive
  kind: 'booked' | 'closed' | 'manual';
}

interface FeedPayload {
  status: 'ok' | 'unconfigured' | 'error';
  syncedAt: string | null;
  bookings: FeedRange[];
}

const FIRESTORE_BOOKINGS_URL =
  'https://firestore.googleapis.com/v1/projects/apartment-duri/databases/(default)/documents/bookings?pageSize=200';

/* ── Data loading (same sources as the current site) ── */

async function loadFeed(): Promise<{ ranges: FeedRange[]; syncedAt: string | null; ok: boolean }> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 8000);
  try {
    const api = import.meta.env.VITE_CALENDAR_API_URL?.trim();
    const url = api
      ? `${api}${api.includes('?') ? '&' : '?'}t=${Date.now()}`
      : `${asset('data/availability.json')}?t=${Date.now()}`;
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload: FeedPayload = await res.json();
    let ranges = Array.isArray(payload.bookings) ? payload.bookings : [];

    if (import.meta.env.VITE_ENABLE_FIRESTORE_BOOKINGS === 'true') {
      try {
        const fs = await fetch(FIRESTORE_BOOKINGS_URL, { signal: controller.signal });
        if (fs.ok) {
          const data = await fs.json();
          const docs: { fields?: { startDate?: { stringValue?: string }; endDate?: { stringValue?: string } } }[] =
            Array.isArray(data?.documents) ? data.documents : [];
          const manual = docs.flatMap((doc) => {
            const startDate = doc.fields?.startDate?.stringValue;
            const endDate = doc.fields?.endDate?.stringValue;
            return startDate && endDate ? [{ startDate, endDate, kind: 'manual' as const }] : [];
          });
          ranges = [...ranges, ...manual];
        }
      } catch {
        // Firestore is optional; the Booking.com feed is enough.
      }
    }
    return { ranges, syncedAt: payload.syncedAt ?? null, ok: payload.status === 'ok' };
  } finally {
    window.clearTimeout(timeout);
  }
}

/* ── Component ── */

const AvailabilityCalendar: React.FC = () => {
  const { t, locale } = useI18n();
  const [value, setRange] = useState<DateRange>(EMPTY_RANGE);
  const days = useRef<HTMLDivElement>(null);
  const today = useMemo(() => dateToYMD(new Date()), []);
  const todayDate = parseYMD(today);

  const [view, setView] = useState({ year: todayDate.getFullYear(), month: todayDate.getMonth() });
  const [ranges, setRanges] = useState<FeedRange[]>([]);
  const [status, setStatus] = useState<SyncStatus>('loading');
  const [syncedAt, setSyncedAt] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  type Hint = keyof typeof t.calendar.hints;
  const [hint, setHint] = useState<Hint | null>(null);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const feed = await loadFeed();
      setRanges(feed.ranges);
      setSyncedAt(feed.syncedAt);
      setStatus(feed.ok ? 'ok' : 'error');
    } catch {
      setRanges([]);
      setStatus('error');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const id = window.setInterval(refresh, 15 * 60 * 1000);
    return () => window.clearInterval(id);
  }, [refresh]);

  const verified = status === 'ok';

  /** Long Booking.com "closed" blocks become "Ask us"; everything else stays booked. */
  const classified = useMemo(
    () =>
      ranges.map((r) => ({
        start: r.startDate,
        end: r.endDate,
        status: (r.kind === 'closed' && diffDays(r.startDate, r.endDate) + 1 >= LONG_CLOSURE_NIGHTS
          ? 'request'
          : 'booked') as Exclude<NightStatus, 'free'>,
      })),
    [ranges]
  );

  const nightStatus = useCallback(
    (ymd: string): NightStatus => {
      if (!verified) return 'free';
      let result: NightStatus = 'free';
      for (const r of classified) {
        if (ymd >= r.start && ymd <= r.end) {
          if (r.status === 'booked') return 'booked';
          result = 'request';
        }
      }
      return result;
    },
    [classified, verified]
  );

  /** Looks at every night from check-in up to (not including) check-out. */
  const scanNights = useCallback(
    (checkIn: string, checkOut: string) => {
      let booked = false;
      let request = false;
      for (let d = checkIn; d < checkOut; d = addDays(d, 1)) {
        const s = nightStatus(d);
        if (s === 'booked') booked = true;
        if (s === 'request') request = true;
      }
      return { booked, request };
    },
    [nightStatus]
  );

  const choosingCheckout = Boolean(value.checkIn && !value.checkOut);

  const handleDay = (ymd: string) => {
    if (status === 'loading' || ymd < today) return;
    const s = nightStatus(ymd);

    const startOver = (message: Hint) => {
      if (s === 'booked') {
        setHint('bookedNight');
        return;
      }
      setHint(message);
      setRange({ checkIn: ymd, checkOut: null, nights: 0, hasRequestNights: s === 'request' });
    };

    if (!value.checkIn || value.checkOut) return startOver('chooseCheckout');
    if (ymd <= value.checkIn) return startOver('checkinChanged');

    // Check-out morning can be a booked night (someone else arrives that day).
    const scan = scanNights(value.checkIn, ymd);
    if (scan.booked) {
      setHint('rangeBlocked');
      return;
    }
    setHint(null);
    setRange({
      checkIn: value.checkIn,
      checkOut: ymd,
      nights: diffDays(value.checkIn, ymd),
      hasRequestNights: scan.request,
    });
  };

  const clearDates = () => {
    const selected = days.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]:enabled');
    const next = selected ?? days.current?.querySelector<HTMLButtonElement>('button:enabled');
    next?.focus({ preventScroll: !document.activeElement?.matches(':focus-visible') });
    setRange(EMPTY_RANGE);
    setHint(null);
  };

  /* ── Formatting ── */

  const monthTitle = capitalize(
    new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(new Date(view.year, view.month, 1)),
    locale
  );
  const weekdays = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    // 1 Jan 2024 was a Monday: weeks start on Monday, as in Greece.
    return Array.from({ length: 7 }, (_, i) => capitalize(fmt.format(new Date(2024, 0, 1 + i)), locale));
  }, [locale]);
  const shortMonth = useMemo(() => new Intl.DateTimeFormat(locale, { month: 'short' }), [locale]);
  const dayLabel = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }), [locale]);
  const syncedLabel = useMemo(() => {
    if (!syncedAt) return null;
    const d = new Date(syncedAt);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(d);
  }, [syncedAt, locale]);
  const isStale = syncedAt ? Date.now() - new Date(syncedAt).getTime() > 24 * 3_600_000 : false;

  /* ── Grid ── */

  const cells = useMemo(() => {
    const first = new Date(view.year, view.month, 1);
    const offset = (first.getDay() + 6) % 7; // Monday first
    const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
    const out: (string | null)[] = Array.from({ length: offset }, () => null);
    for (let day = 1; day <= daysInMonth; day++) out.push(toYMD(view.year, view.month, day));
    while (out.length % 7) out.push(null);
    return out;
  }, [view]);

  const monthHasRequest = verified && cells.some((ymd) => ymd && ymd >= today && nightStatus(ymd) === 'request');
  // Start the ripple at the first visible night, even when check-in was last month.
  const rippleStart = value.checkIn ? Math.max(cells.indexOf(value.checkIn) + 1, cells.findIndex(Boolean)) : 0;
  // Keep the whole sweep under 200 ms without bunching up the end of a long stay.
  const rippleStep = Math.min(28, 196 / Math.max(1, value.nights - 2));

  const moveMonth = (delta: number) =>
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const summerYear = todayDate.getMonth() >= 9 ? todayDate.getFullYear() + 1 : todayDate.getFullYear();
  const canGoBack = view.year > todayDate.getFullYear() || view.month > todayDate.getMonth();

  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-sand-line bg-surface shadow-soft">
      {/* Header */}
      <div className="border-b border-sand-line px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold text-ink">{t.calendar.title}</h3>
            {verified && syncedLabel && (
              <p className={`mt-0.5 text-xs ${isStale ? 'font-medium text-terracotta' : 'text-muted'}`}>
                {t.calendar.synced(syncedLabel)}
                {isStale ? ` (${t.calendar.stale})` : ''}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={refresh}
            disabled={refreshing}
            aria-label={t.calendar.refresh}
            title={t.calendar.refresh}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-sand-line text-muted transition-colors hover:border-accent/40 hover:text-accent disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw size={16} aria-hidden="true" className={refreshing ? 'animate-spin' : ''} />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => moveMonth(-1)}
            disabled={!canGoBack}
            aria-label={t.calendar.prevMonth}
            className="grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-sand-soft disabled:opacity-30 cursor-pointer disabled:cursor-default"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <p className="text-center font-serif text-xl font-medium text-ink sm:text-2xl" aria-live="polite">
            <span key={monthTitle} className="view-enter block">{monthTitle}</span>
          </p>
          <button
            type="button"
            onClick={() => moveMonth(1)}
            aria-label={t.calendar.nextMonth}
            className="grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-sand-soft cursor-pointer"
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>

        {/* On narrow cards (phones, tablets) the label gets its own line, so the five months stay together. */}
        <div className="@container mt-2.5">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span className="w-full text-center text-xs font-medium text-muted @md:mr-1 @md:w-auto">
              {t.calendar.summer(summerYear)}
            </span>
            {[4, 5, 6, 7, 8].map((month) => {
              const active = view.year === summerYear && view.month === month;
              return (
                <button
                  key={month}
                  type="button"
                  onClick={() => setView({ year: summerYear, month })}
                  aria-pressed={active}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    active ? 'bg-aegean text-white' : 'bg-sand text-ink/75 hover:bg-aegean-mist hover:text-accent'
                  }`}
                >
                  {capitalize(shortMonth.format(new Date(summerYear, month, 1)), locale).replace('.', '')}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-3.5 py-4 sm:px-6 sm:py-5">
        {status === 'error' && (
          <div role="status" className="mb-4 flex gap-3 rounded-2xl bg-terracotta-soft p-3.5 text-sm text-ink">
            <CircleAlert size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-terracotta" />
            <p>
              <strong className="font-semibold">{t.calendar.errorTitle}</strong>{' '}
              {t.calendar.errorText}{' '}
              <a href={BOOKING_COM_URL} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                Booking.com
              </a>
            </p>
          </div>
        )}

        <div className="grid grid-cols-7 gap-1 sm:gap-1.5" aria-hidden="true">
          {weekdays.map((day) => (
            <div key={day} className="pb-1.5 text-center text-xs font-semibold text-muted">
              {day}
            </div>
          ))}
        </div>

        {status === 'loading' ? (
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5" aria-busy="true" aria-label={t.calendar.loading}>
            {Array.from({ length: 35 }, (_, i) => (
              <div key={i} className="h-11 animate-pulse rounded-xl bg-sand" />
            ))}
          </div>
        ) : (
          <div key={`${view.year}-${view.month}`} ref={days} className="calendar-days view-enter grid grid-cols-7 gap-1 sm:gap-1.5">
            {cells.map((ymd, i) => {
              if (!ymd) return <div key={`empty-${i}`} />;
              const past = ymd < today;
              const s = nightStatus(ymd);
              const isStart = value.checkIn === ymd;
              const isEnd = value.checkOut === ymd;
              const inRange = Boolean(value.checkIn && value.checkOut && ymd > value.checkIn && ymd < value.checkOut);
              const validCheckout =
                choosingCheckout && value.checkIn !== null && ymd > value.checkIn && !scanNights(value.checkIn, ymd).booked;
              const disabled = past || (s === 'booked' && !validCheckout);

              let look: string;
              if (isStart || isEnd) look = 'bg-aegean font-bold text-white';
              else if (inRange) look = 'date-between bg-aegean-mist font-semibold text-accent';
              else if (past) look = 'text-muted/35';
              else if (!verified) look = 'bg-sand text-ink hover:bg-aegean-mist';
              else if (s === 'booked')
                look = validCheckout
                  ? 'bg-sand text-ink/70 hover:bg-aegean-mist'
                  : 'text-muted/50 line-through decoration-muted/40';
              else if (s === 'request') look = 'bg-terracotta-soft/70 text-ink hover:bg-terracotta-soft';
              else look = 'bg-olive/10 font-semibold text-ink hover:bg-aegean hover:text-white';

              const state = past
                ? t.calendar.day.past
                : !verified
                ? t.calendar.day.unknown
                : t.calendar.day[s];
              const role = isStart ? `, ${t.calendar.day.checkIn}` : isEnd ? `, ${t.calendar.day.checkOut}` : '';

              return (
                <button
                  key={ymd}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleDay(ymd)}
                  style={inRange ? { animationDelay: `${(i - rippleStart) * rippleStep}ms` } : undefined}
                  aria-pressed={isStart || isEnd || inRange}
                  aria-label={`${dayLabel.format(parseYMD(ymd))}: ${state}${role}`}
                  className={`relative h-11 rounded-xl text-sm tabular-nums transition-colors sm:text-[0.95rem] ${look} ${
                    disabled ? 'cursor-default' : 'cursor-pointer'
                  } ${ymd === today && !isStart && !isEnd ? 'ring-2 ring-inset ring-accent/60' : ''}`}
                >
                  <span className={isStart || isEnd ? 'date-endpoint' : undefined}>{Number(ymd.slice(8))}</span>
                  {verified && s === 'request' && !past && !isStart && !isEnd && !inRange && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-terracotta"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}

        <div className={`flex items-center justify-between gap-2 text-sm font-medium text-accent ${hint ? 'mt-3' : ''}`}>
          <p role="status">{hint && t.calendar.hints[hint]}</p>
          {choosingCheckout && (
            <button
              type="button"
              onClick={clearDates}
              className="min-h-10 shrink-0 cursor-pointer px-1 text-muted underline underline-offset-4"
            >
              {t.contact.clear}
            </button>
          )}
        </div>

        <ContactOptions range={value} onClear={clearDates} />

        {monthHasRequest && !value.checkOut && (
          <p className="mt-4 rounded-2xl bg-terracotta-soft/60 px-4 py-3 text-sm leading-relaxed text-ink/85">
            {t.calendar.requestNote}
          </p>
        )}

        {/* Legend */}
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-sand-line pt-3.5 text-xs text-muted">
          <li className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="h-3.5 w-3.5 rounded bg-olive/20" />
            {t.calendar.legend.free}
          </li>
          <li className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="relative h-3.5 w-3.5 rounded bg-terracotta-soft">
              <span className="absolute bottom-0.5 left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-terracotta" />
            </span>
            {t.calendar.legend.request}
          </li>
          <li className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="line-through">12</span>
            {t.calendar.legend.booked}
          </li>
          <li className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="h-3.5 w-3.5 rounded bg-aegean" />
            {t.calendar.legend.selected}
          </li>
        </ul>
      </div>
    </div>
  );
};

export default AvailabilityCalendar;
