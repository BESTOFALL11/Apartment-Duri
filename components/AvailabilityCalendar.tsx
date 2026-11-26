import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  Info,
} from 'lucide-react';
import { BookingRange, SelectedDateRange } from '../types';
import { BOOKING_COM_URL, asset } from '../constants';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// Local-calendar date helpers — ZERO UTC shift bugs for UTC+1/UTC+2/UTC+3 European guests
export const toYMD = (year: number, monthIndex: number, day: number): string =>
  `${String(year).padStart(4, '0')}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

export const dateToYMD = (date: Date): string =>
  toYMD(date.getFullYear(), date.getMonth(), date.getDate());

export const parseYMD = (ymd: string): Date => {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const diffDays = (startYMD: string, endYMD: string): number => {
  const [sy, sm, sd] = startYMD.split('-').map(Number);
  const [ey, em, ed] = endYMD.split('-').map(Number);
  const utcStart = Date.UTC(sy, sm - 1, sd);
  const utcEnd = Date.UTC(ey, em - 1, ed);
  return Math.round((utcEnd - utcStart) / 86400000);
};

export const formatDisplayDate = (ymd: string): string => {
  const d = parseYMD(ymd);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const getDaysInMonth = (year: number, monthIndex: number): number =>
  new Date(year, monthIndex + 1, 0).getDate();

// Monday-first grid offset (0 = Mon ... 6 = Sun) — standard across Europe/Greece
const getMondayFirstOffset = (year: number, monthIndex: number): number => {
  const jsDay = new Date(year, monthIndex, 1).getDay();
  return (jsDay + 6) % 7;
};

interface AvailabilityPayload {
  status: 'ok' | 'unconfigured' | 'error';
  syncedAt: string | null;
  source?: string;
  bookings: BookingRange[];
}

interface FirestoreDoc {
  name?: string;
  fields?: {
    startDate?: { stringValue?: string };
    endDate?: { stringValue?: string };
    source?: { stringValue?: string };
  };
}

interface AvailabilityCalendarProps {
  selectedRange: SelectedDateRange;
  onSelectRange: (range: SelectedDateRange) => void;
}

const FIRESTORE_BOOKINGS_URL =
  'https://firestore.googleapis.com/v1/projects/apartment-duri/databases/(default)/documents/bookings?pageSize=200';

const AvailabilityCalendar: React.FC<AvailabilityCalendarProps> = ({
  selectedRange,
  onSelectRange,
}) => {
  const todayYMD = useMemo(() => dateToYMD(new Date()), []);
  const todayDate = useMemo(() => parseYMD(todayYMD), [todayYMD]);

  const [viewYear, setViewYear] = useState(todayDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(todayDate.getMonth());
  const [bookings, setBookings] = useState<BookingRange[]>([]);
  const [syncStatus, setSyncStatus] = useState<'loading' | 'ok' | 'error' | 'unconfigured'>('loading');
  const [syncedAt, setSyncedAt] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [selectionHint, setSelectionHint] = useState<string | null>(null);

  const fetchAvailability = useCallback(async () => {
    setSyncing(true);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    try {
      const apiEndpoint = import.meta.env.VITE_CALENDAR_API_URL?.trim();
      const primaryUrl = apiEndpoint
        ? `${apiEndpoint}${apiEndpoint.includes('?') ? '&' : '?'}t=${Date.now()}`
        : `${asset('data/availability.json')}?t=${Date.now()}`;

      const res = await fetch(primaryUrl, {
        signal: controller.signal,
        cache: 'no-store',
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload: AvailabilityPayload = await res.json();

      let mergedBookings: BookingRange[] = Array.isArray(payload.bookings) ? payload.bookings : [];

      // Optional zero-SDK Firestore merge (opt-in via VITE_ENABLE_FIRESTORE_BOOKINGS=true
      // once public-read Firestore rules are enabled for the 'bookings' collection)
      if (import.meta.env.VITE_ENABLE_FIRESTORE_BOOKINGS === 'true') {
        try {
          const fsCtrl = new AbortController();
          const fsTimeout = setTimeout(() => fsCtrl.abort(), 3500);
          const fsRes = await fetch(FIRESTORE_BOOKINGS_URL, { signal: fsCtrl.signal });
          clearTimeout(fsTimeout);

          if (fsRes.ok) {
            const fsData = await fsRes.json();
            const docs: FirestoreDoc[] = Array.isArray(fsData?.documents) ? fsData.documents : [];
            const manualBookings: BookingRange[] = docs.reduce<BookingRange[]>((acc, doc, idx) => {
              const startDate = doc.fields?.startDate?.stringValue;
              const endDate = doc.fields?.endDate?.stringValue;
              if (startDate && endDate) {
                acc.push({
                  id: doc.name?.split('/').pop() || `manual-${idx}`,
                  startDate,
                  endDate,
                  kind: 'manual',
                  source: 'manual',
                });
              }
              return acc;
            }, []);

            if (manualBookings.length > 0) {
              mergedBookings = [...mergedBookings, ...manualBookings];
            }
          }
        } catch {
          // Gracefully skip if Firestore is unreachable
        }
      }

      setBookings(mergedBookings);
      setSyncedAt(payload.syncedAt || null);
      setSyncStatus(payload.status === 'ok' ? 'ok' : payload.status || 'error');
    } catch {
      setBookings([]);
      setSyncStatus('error');
    } finally {
      clearTimeout(timeout);
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    fetchAvailability();
    const interval = setInterval(fetchAvailability, 15 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchAvailability]);

  const getNightStatus = useCallback(
    (ymd: string): 'available' | 'booked' | 'closed' => {
      for (const b of bookings) {
        if (ymd >= b.startDate && ymd <= b.endDate) {
          return b.kind === 'closed' ? 'closed' : 'booked';
        }
      }
      return 'available';
    },
    [bookings]
  );

  // Check if any occupied night sits inside [checkIn, checkOut - 1 day]
  const hasBlockedNightInRange = useCallback(
    (checkIn: string, checkOut: string): boolean => {
      const nights = diffDays(checkIn, checkOut);
      if (nights <= 0) return true;
      const start = parseYMD(checkIn);
      for (let i = 0; i < nights; i++) {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        if (getNightStatus(dateToYMD(d)) !== 'available') return true;
      }
      return false;
    },
    [getNightStatus]
  );

  const handleDayClick = (ymd: string, isPast: boolean, status: 'available' | 'booked' | 'closed') => {
    if (syncStatus !== 'ok' || isPast) return;

    const { checkIn, checkOut } = selectedRange;

    // Starting a new selection
    if (!checkIn || (checkIn && checkOut)) {
      if (status !== 'available') {
        setSelectionHint('That date is unavailable. Choose an available check-in date.');
        return;
      }
      setSelectionHint('Now select your check-out date.');
      onSelectRange({ checkIn: ymd, checkOut: null, nights: 0 });
      return;
    }

    // Clicked same or earlier date -> restart check-in
    if (ymd <= checkIn) {
      if (status !== 'available') {
        setSelectionHint('Please choose an available check-in date.');
        return;
      }
      setSelectionHint('Check-in updated. Now select your check-out date.');
      onSelectRange({ checkIn: ymd, checkOut: null, nights: 0 });
      return;
    }

    // Check-out can fall on a date whose NIGHT is booked (morning checkout changeover!),
    // as long as all nights strictly before checkOut are available.
    if (hasBlockedNightInRange(checkIn, ymd)) {
      setSelectionHint('Selected range crosses unavailable dates. Please choose open consecutive dates.');
      return;
    }

    const nights = diffDays(checkIn, ymd);
    setSelectionHint(null);
    onSelectRange({ checkIn, checkOut: ymd, nights });
  };

  // Next upcoming Halkidiki summer season quick-jump pills (May–Sep)
  const summerSeasonYear = todayDate.getMonth() >= 9 ? todayDate.getFullYear() + 1 : todayDate.getFullYear();
  const quickMonths = [4, 5, 6, 7, 8]; // May..Sep (0-indexed)

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setViewYear(todayDate.getFullYear());
    setViewMonth(todayDate.getMonth());
  };

  const calendarCells = useMemo(() => {
    const daysInMonth = getDaysInMonth(viewYear, viewMonth);
    const offset = getMondayFirstOffset(viewYear, viewMonth);
    const prevMonthYear = viewMonth === 0 ? viewYear - 1 : viewYear;
    const prevMonthIdx = viewMonth === 0 ? 11 : viewMonth - 1;
    const daysInPrev = getDaysInMonth(prevMonthYear, prevMonthIdx);

    const cells: {
      ymd: string;
      dayNum: number;
      inCurrentMonth: boolean;
      isToday: boolean;
      isPast: boolean;
      status: 'available' | 'booked' | 'closed';
    }[] = [];

    for (let i = offset - 1; i >= 0; i--) {
      const dayNum = daysInPrev - i;
      const ymd = toYMD(prevMonthYear, prevMonthIdx, dayNum);
      cells.push({
        ymd,
        dayNum,
        inCurrentMonth: false,
        isToday: ymd === todayYMD,
        isPast: ymd < todayYMD,
        status: getNightStatus(ymd),
      });
    }

    for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
      const ymd = toYMD(viewYear, viewMonth, dayNum);
      cells.push({
        ymd,
        dayNum,
        inCurrentMonth: true,
        isToday: ymd === todayYMD,
        isPast: ymd < todayYMD,
        status: getNightStatus(ymd),
      });
    }

    const nextMonthYear = viewMonth === 11 ? viewYear + 1 : viewYear;
    const nextMonthIdx = viewMonth === 11 ? 0 : viewMonth + 1;
    // Dynamic 5- or 6-row grid — avoids empty trailing weeks on 5-row months
    const totalCells = Math.ceil(cells.length / 7) * 7;
    const remaining = totalCells - cells.length;
    for (let dayNum = 1; dayNum <= remaining; dayNum++) {
      const ymd = toYMD(nextMonthYear, nextMonthIdx, dayNum);
      cells.push({
        ymd,
        dayNum,
        inCurrentMonth: false,
        isToday: ymd === todayYMD,
        isPast: ymd < todayYMD,
        status: getNightStatus(ymd),
      });
    }

    return cells;
  }, [viewYear, viewMonth, todayYMD, getNightStatus]);

  const currentMonthAllUnavailable = useMemo(() => {
    if (syncStatus !== 'ok') return false;
    const futureDays = calendarCells.filter((c) => c.inCurrentMonth && !c.isPast);
    return futureDays.length > 0 && futureDays.every((c) => c.status !== 'available');
  }, [calendarCells, syncStatus]);

  const isStale = useMemo(() => {
    if (!syncedAt) return false;
    const ageHours = (Date.now() - new Date(syncedAt).getTime()) / 3600000;
    return ageHours > 24;
  }, [syncedAt]);

  const formattedSyncTime = useMemo(() => {
    if (!syncedAt) return null;
    try {
      return new Date(syncedAt).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return null;
    }
  }, [syncedAt]);

  return (
    <div className="bg-white border border-sand-line rounded-3xl shadow-editorial overflow-hidden">
      {/* Calendar Header */}
      <div className="px-5 sm:px-7 py-5 border-b border-sand-line/80 bg-sand/40">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-aegean text-white flex items-center justify-center shrink-0">
              <CalendarIcon size={19} aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-bold text-ink text-base sm:text-lg leading-tight">
                Live Availability
              </h3>
              <p className="text-xs text-muted">
                Click check-in &amp; check-out dates to pre-fill your inquiry
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchAvailability}
            disabled={syncing}
            aria-label="Refresh Booking.com availability"
            title="Refresh availability"
            className="p-2.5 rounded-xl bg-white border border-sand-line text-muted hover:text-aegean hover:border-aegean/40 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={16} className={syncing ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label="Previous month"
            className="p-2 rounded-xl hover:bg-sand-soft text-ink/80 hover:text-aegean transition-colors cursor-pointer"
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            onClick={goToday}
            aria-label="Return to current month"
            className="font-serif text-2xl font-semibold text-ink hover:text-aegean transition-colors cursor-pointer"
          >
            {MONTH_NAMES[viewMonth]} {viewYear}
          </button>

          <button
            type="button"
            onClick={goNextMonth}
            aria-label="Next month"
            className="p-2 rounded-xl hover:bg-sand-soft text-ink/80 hover:text-aegean transition-colors cursor-pointer"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Quick-Jump Summer Season Pills — single neat row even on 360px phones */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 mt-3.5">
          <span className="text-[11px] font-medium text-muted">
            Summer {summerSeasonYear}:
          </span>
          <div className="flex items-center justify-center gap-1.5">
            {quickMonths.map((monthIdx) => {
              const active = viewYear === summerSeasonYear && viewMonth === monthIdx;
              return (
                <button
                  key={monthIdx}
                  type="button"
                  onClick={() => {
                    setViewYear(summerSeasonYear);
                    setViewMonth(monthIdx);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-aegean text-white'
                      : 'bg-white border border-sand-line text-muted hover:text-aegean hover:border-aegean/40'
                  }`}
                >
                  {SHORT_MONTHS[monthIdx]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Calendar Body */}
      <div className="p-5 sm:p-7">
        {/* Error / Unconfigured Alert — Never fakes green availability */}
        {(syncStatus === 'error' || syncStatus === 'unconfigured') && (
          <div
            role="alert"
            className="mb-5 p-4 rounded-2xl bg-amber-50 border border-amber-200/90 text-amber-950 text-xs sm:text-sm flex items-start gap-3"
          >
            <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">Live Booking.com sync is temporarily unavailable.</p>
              <p className="text-amber-900/80 mt-0.5">
                Dates below cannot be verified right now. Please check live availability on{' '}
                <a
                  href={BOOKING_COM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold inline-flex items-center gap-1"
                >
                  Booking.com <ExternalLink size={12} />
                </a>{' '}
                or message us directly on WhatsApp.
              </p>
            </div>
          </div>
        )}

        {/* Day Headers (Mon–Sun) */}
        <div className="grid grid-cols-7 gap-1.5 mb-2">
          {DAY_NAMES.map((day) => (
            <div
              key={day}
              className="text-center text-[11px] font-semibold text-muted uppercase tracking-wider py-1.5"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Loading Skeleton */}
        {syncStatus === 'loading' ? (
          <div className="grid grid-cols-7 gap-1.5" aria-busy="true" aria-label="Loading availability">
            {Array.from({ length: 35 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square rounded-xl bg-sand-soft animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-1.5" role="grid" aria-label={`${MONTH_NAMES[viewMonth]} ${viewYear}`}>
            {calendarCells.map((cell) => {
              const isCheckIn = selectedRange.checkIn === cell.ymd;
              const isCheckOut = selectedRange.checkOut === cell.ymd;
              const isInRange =
                Boolean(selectedRange.checkIn && selectedRange.checkOut) &&
                cell.ymd > selectedRange.checkIn! &&
                cell.ymd < selectedRange.checkOut!;

              const canCheckOutHere =
                Boolean(selectedRange.checkIn && !selectedRange.checkOut) &&
                cell.ymd > selectedRange.checkIn! &&
                !hasBlockedNightInRange(selectedRange.checkIn!, cell.ymd);

              const isUnavailable = syncStatus === 'ok' && cell.status !== 'available';
              const isClickable =
                syncStatus === 'ok' &&
                !cell.isPast &&
                (cell.status === 'available' || canCheckOutHere);

              let cellClasses = 'text-muted/40';

              if (isCheckIn || isCheckOut) {
                cellClasses = 'bg-aegean text-white font-bold shadow-sm';
              } else if (isInRange) {
                cellClasses = 'bg-aegean-mist text-aegean font-semibold';
              } else if (syncStatus !== 'ok') {
                cellClasses = cell.inCurrentMonth
                  ? 'bg-sand/70 text-muted'
                  : 'text-muted/35';
              } else if (cell.isPast) {
                cellClasses = cell.inCurrentMonth
                  ? 'text-muted/40 bg-sand/40'
                  : 'text-muted/25';
              } else if (isUnavailable) {
                cellClasses = cell.inCurrentMonth
                  ? 'bg-coral/12 text-coral line-through decoration-coral/50'
                  : 'bg-coral/5 text-coral/40';
              } else {
                cellClasses = cell.inCurrentMonth
                  ? 'bg-olive/10 text-ink font-medium hover:bg-aegean hover:text-white'
                  : 'text-muted/55 hover:bg-aegean-mist hover:text-aegean';
              }

              return (
                <button
                  key={cell.ymd}
                  type="button"
                  disabled={!isClickable}
                  onClick={() => handleDayClick(cell.ymd, cell.isPast, cell.status)}
                  aria-label={`${formatDisplayDate(cell.ymd)}: ${
                    syncStatus !== 'ok'
                      ? 'Unverified'
                      : cell.isPast
                      ? 'Past date'
                      : isUnavailable
                      ? cell.status === 'closed'
                        ? 'Closed / Unavailable'
                        : 'Booked'
                      : 'Available'
                  }`}
                  aria-pressed={isCheckIn || isCheckOut || isInRange}
                  className={`relative aspect-square rounded-xl text-xs sm:text-sm flex items-center justify-center transition-colors tabular-nums ${cellClasses} ${
                    isClickable ? 'cursor-pointer' : 'cursor-default'
                  } ${cell.isToday && !isCheckIn && !isCheckOut ? 'ring-2 ring-aegean ring-offset-1' : ''}`}
                >
                  {cell.dayNum}
                  {isUnavailable && cell.inCurrentMonth && !cell.isPast && !isCheckOut && (
                    <span
                      className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-coral/70"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Helpful Hint / Off-Season Callout */}
        {selectionHint && (
          <p className="mt-4 text-xs text-aegean bg-aegean-mist/80 border border-aegean/15 rounded-xl px-3.5 py-2.5 text-center font-medium">
            {selectionHint}
          </p>
        )}

        {currentMonthAllUnavailable && (
          <div className="mt-4 p-3.5 rounded-2xl bg-sand border border-sand-line text-xs text-muted flex items-start gap-2.5">
            <Info size={15} className="text-aegean shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              Dates in {MONTH_NAMES[viewMonth]} {viewYear} are currently closed on Booking.com.
              Planning ahead or looking for off-season dates? Message us directly — we often open
              dates upon request.
            </p>
          </div>
        )}

        {/* Legend & Sync Status Footer */}
        <div className="mt-5 pt-4 border-t border-sand-line/80 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-olive/20 border border-olive/35" />
              Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-coral/20 border border-coral/35" />
              Booked / Closed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-aegean" />
              Selected
            </span>
          </div>

          {syncStatus === 'ok' && formattedSyncTime && (
            <span className={`text-[11px] ${isStale ? 'text-amber-700 font-medium' : 'text-muted'}`}>
              Synced with Booking.com · {formattedSyncTime}
              {isStale ? ' (confirm via WhatsApp)' : ''}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default AvailabilityCalendar;
