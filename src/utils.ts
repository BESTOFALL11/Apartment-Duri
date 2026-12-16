import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/* ── Dates: plain YYYY-MM-DD strings in local calendar time, no UTC shifts ── */

export const toYMD = (year: number, monthIndex: number, day: number): string =>
  `${String(year).padStart(4, '0')}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

export const dateToYMD = (date: Date): string =>
  toYMD(date.getFullYear(), date.getMonth(), date.getDate());

export const parseYMD = (ymd: string): Date => {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (ymd: string, days: number): string => {
  const d = parseYMD(ymd);
  return dateToYMD(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));
};

export const diffDays = (startYMD: string, endYMD: string): number => {
  const [sy, sm, sd] = startYMD.split('-').map(Number);
  const [ey, em, ed] = endYMD.split('-').map(Number);
  return Math.round((Date.UTC(ey, em - 1, ed) - Date.UTC(sy, sm - 1, sd)) / 86_400_000);
};

export const formatDate = (ymd: string, locale: string): string =>
  new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(parseYMD(ymd));

export const capitalize = (text: string, locale: string): string =>
  text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);

/* ── Scrolling ── */

export const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';

/** Smooth scroll that accounts for the fixed header and survives mobile menu closing. */
export function scrollToSection(id: string, delayMs = 0, headerOffset = 72): void {
  const run = () => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset);
    window.scrollTo({ top, behavior: scrollBehavior() });
  };
  if (delayMs > 0) window.setTimeout(run, delayMs);
  else run();
}

/* ── Visibility ── */

/** Keep the last view only while its CSS exit transition runs. Focus is released immediately. */
export function useExitTransition<T>(value: T | null) {
  const ref = useRef<HTMLDivElement>(null);
  const [last, setLast] = useState(value);

  useLayoutEffect(() => {
    if (value !== null) {
      setLast(value);
      return;
    }
    if (last === null) return;
    const transitions = ref.current?.getAnimations?.() ?? [];
    if (!transitions.length) {
      setLast(null);
      return;
    }
    let cancelled = false;
    Promise.allSettled(transitions.map((animation) => animation.finished)).then(() => {
      if (!cancelled) setLast(null);
    });
    return () => { cancelled = true; };
  }, [value, last]);

  return [ref, value ?? last] as const;
}

/** True once (or while, with once=false) the element is on screen. */
export function useInView<T extends Element>(
  { once = true, rootMargin = '0px 0px -10% 0px' }: { once?: boolean; rootMargin?: string } = {}
) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [once, rootMargin]);

  return [ref, inView] as const;
}

/* ── Clipboard ── */

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}
