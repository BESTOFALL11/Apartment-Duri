import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CalendarRange, Check, Copy, Mail, MessageCircle, Phone } from 'lucide-react';
import { EMAIL_ADDRESS, PHONE_DIGITS } from '../data';
import { useI18n } from '../i18n/I18nProvider';
import { copyText, formatDate, scrollBehavior } from '../utils';
import type { DateRange } from './AvailabilityCalendar';

type ContactOptionsProps =
  | { range: DateRange; onClear: () => void }
  | { phoneOpen: boolean };

const StayDivider = () => (
  <div className="stay-divider" aria-hidden="true">
    <svg width="106" height="34" viewBox="0 0 120 38" fill="none" strokeLinecap="round">
      <g className="stay-boat" fill="currentColor">
        <path d="M47 25h27l-5 5H52Z" />
        <path d="M59 3v19H48Q56 14 59 3Z" />
        <path d="M62 7q7 5 10 15H62Z" fill="var(--color-terracotta)" />
      </g>
      <g className="stay-wake" stroke="currentColor" strokeWidth="1.6">
        <path pathLength="1" d="M3 31q7-4 14 0t14 0 14 0 14 0 14 0 14 0 14 0 14 0" />
        <path pathLength="1" d="M31 35q7-4 14 0t14 0 14 0 14 0" opacity=".5" />
      </g>
    </svg>
  </div>
);

/** Viber opens a chat by number but doesn't accept a prefilled message. */
const CopyForViber: React.FC<{ message: string }> = ({ message }) => {
  const { t } = useI18n();
  const [result, setResult] = useState<'copied' | 'manual' | null>(null);

  useEffect(() => {
    if (result !== 'copied') return;
    const timer = window.setTimeout(() => setResult(null), 2200);
    return () => window.clearTimeout(timer);
  }, [result]);

  return (
    <>
      <button
        type="button"
        onClick={async () => setResult((await copyText(message)) ? 'copied' : 'manual')}
        className="mx-auto mt-1 flex min-h-10 cursor-pointer items-center justify-center gap-1.5 text-xs font-semibold text-accent hover:underline sm:text-sm"
      >
        {result === 'copied' ? <Check size={15} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
        <span aria-live="polite">{result === 'copied' ? t.contact.copied : t.contact.copy}</span>
      </button>
      {result === 'manual' && <p className="select-all rounded-xl bg-sand p-3 text-sm text-ink">{message}</p>}
    </>
  );
};

/** The calendar and the phone number both expand in place. Only the calendar includes dates. */
const ContactOptions: React.FC<ContactOptionsProps> = (props) => {
  const { t, locale } = useI18n();
  const content = useRef<HTMLDivElement>(null);
  const range = 'range' in props ? props.range : null;
  const dated = range?.checkIn && range.checkOut && range.nights > 0
    ? { start: formatDate(range.checkIn, locale), end: formatDate(range.checkOut, locale), nights: t.nights(range.nights) }
    : null;
  const expanded = 'phoneOpen' in props ? props.phoneOpen : Boolean(dated);
  const message = dated ? t.message.withDates(dated.start, dated.end, dated.nights) : t.message.noDates;
  const subject = dated ? t.message.subjectWithDates(dated.start, dated.end) : '';
  const encoded = encodeURIComponent(message);

  useLayoutEffect(() => {
    const el = content.current;
    if (!el || !expanded) return;
    // Keyboard guests should not need to Tab through the remaining days of the month.
    if (range && document.activeElement?.matches(':focus-visible')) {
      el.querySelector('a')?.focus({ preventScroll: true });
    }
    // Measure the inner content at its natural height before the outer row unfolds.
    // Leave the calendar where it is if the buttons already fit.
    const bottom = el.getBoundingClientRect().bottom + 16;
    if (bottom > window.innerHeight) {
      window.scrollBy({
        top: Math.ceil(bottom - window.innerHeight),
        behavior: scrollBehavior(),
      });
    }
  }, [expanded, range]);

  return (
    <div
      id={range ? 'date-options' : 'phone-options'}
      className="contact-options"
      data-expanded={expanded}
      inert={!expanded}
    >
      <div className="min-h-0 overflow-hidden">
        <div ref={content} className={range ? 'pt-2' : 'max-w-sm py-3'}>
          {dated && 'range' in props && (
            <div className="mb-3">
              <StayDivider />
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-accent">
                  <CalendarRange size={16} aria-hidden="true" />
                  {t.contact.yourDates}
                </span>
                <button
                  type="button"
                  onClick={props.onClear}
                  className="-my-1 min-h-9 cursor-pointer px-1 text-sm font-medium text-muted underline underline-offset-4"
                >
                  {t.contact.clear}
                </button>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold text-ink" role="status">
                <span className="text-[0.95rem] tabular-nums sm:text-base">{dated.start} → {dated.end}</span>
                <span className="rounded-full bg-aegean-mist px-2 py-1 text-xs text-accent">{dated.nights}</span>
              </div>
              {props.range.hasRequestNights && (
                <p className="mt-1.5 text-[0.82rem] text-terracotta">{t.contact.requestNote}</p>
              )}
            </div>
          )}

          <div role="group" aria-label={t.contact.title} className="contact-links @container flex flex-wrap gap-1.5">
            <a
              href={expanded ? `https://wa.me/${PHONE_DIGITS}?text=${encoded}` : undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-whatsapp hover:bg-whatsapp-dark"
            >
              <MessageCircle aria-hidden="true" />
              {t.contact.whatsapp}
            </a>
            <a href={expanded ? `viber://chat?number=%2B${PHONE_DIGITS}` : undefined} className="bg-viber hover:bg-viber-dark">
              <Phone aria-hidden="true" />
              {t.contact.viber}
            </a>
            {range ? (
              <a
                href={dated ? `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encoded}` : undefined}
                className="bg-aegean hover:bg-aegean-bright"
              >
                <Mail aria-hidden="true" />
                {t.contact.email}
              </a>
            ) : (
              <a href={expanded ? `tel:+${PHONE_DIGITS}` : undefined} className="bg-white/15 hover:bg-white/25">
                <Phone aria-hidden="true" />
                {t.contact.call}
              </a>
            )}
          </div>
          {dated && <CopyForViber key={message} message={message} />}
        </div>
      </div>
    </div>
  );
};

export default ContactOptions;
