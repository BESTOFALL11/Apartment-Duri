import React, { useMemo, useState } from 'react';
import { ArrowUpRight, CalendarRange, Check, Copy, Mail, MessageCircle, Phone, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { BOOKING_COM_URL, EMAIL_ADDRESS, PHONE_DIGITS, PHONE_NUMBER, RATES } from '../data';
import { capitalize, copyText, formatDate } from '../utils';
import { Reveal, SectionHeading } from './ui';
import AvailabilityCalendar, { EMPTY_RANGE, type DateRange } from './AvailabilityCalendar';

/** Shared by the booking card and the mobile bar, so both send the same friendly message. */
export const useInquiry = (range: DateRange = EMPTY_RANGE) => {
  const { t, locale } = useI18n();
  return useMemo(() => {
    const hasDates = Boolean(range.checkIn && range.checkOut && range.nights > 0);
    const checkIn = range.checkIn ? formatDate(range.checkIn, locale) : '';
    const checkOut = range.checkOut ? formatDate(range.checkOut, locale) : '';
    const message = hasDates
      ? t.message.withDates(checkIn, checkOut, t.nights(range.nights))
      : t.message.noDates;
    const subject = hasDates ? t.message.subjectWithDates(checkIn, checkOut) : t.message.subjectNoDates;
    return {
      hasDates,
      checkIn,
      checkOut,
      message,
      whatsapp: `https://wa.me/${PHONE_DIGITS}?text=${encodeURIComponent(message)}`,
      viber: `viber://chat?number=%2B${PHONE_DIGITS}`,
      email: `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`,
    };
  }, [range, t, locale]);
};

const Booking: React.FC = () => {
  const { t, locale } = useI18n();
  const [range, setRange] = useState<DateRange>(EMPTY_RANGE);
  const [copied, setCopied] = useState(false);
  const inquiry = useInquiry(range);

  const monthName = (m: number) =>
    capitalize(new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(2026, m - 1, 1)), locale);
  const euro = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

  const copy = async () => {
    if (await copyText(inquiry.message)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <section id="book" aria-labelledby="book-title" className="bg-sand py-16 md:py-26">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="book-title"
          chapter="05"
          eyebrow={t.book.eyebrow}
          title={t.book.title}
          lead={t.book.lead}
        />

        {/* How it works */}
        <Reveal delay={60}>
          <h3 className="sr-only">{t.book.stepsTitle}</h3>
          {/* Phones: one compact card with three rows. Larger screens: three cards side by side. */}
          <ol className="mt-10 divide-y divide-sand-line rounded-2xl border border-sand-line bg-white/60 md:mt-12 md:grid md:grid-cols-3 md:gap-6 md:divide-y-0 md:rounded-none md:border-0 md:bg-transparent">
            {t.book.steps.map((step, i) => (
              <li
                key={step}
                className="flex items-center gap-4 px-5 py-4 md:items-start md:rounded-2xl md:border md:border-sand-line md:bg-white/60 md:p-5"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-terracotta-soft font-serif text-base font-semibold text-terracotta md:h-9 md:w-9 md:text-lg">
                  {i + 1}
                </span>
                <p className="text-[0.95rem] leading-snug text-ink/85 md:text-base md:leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>
        </Reveal>

        <div className="mt-8 grid items-start gap-6 md:grid-cols-12 lg:gap-8">
          <Reveal delay={100} className="md:col-span-7">
            <AvailabilityCalendar value={range} onChange={setRange} />
          </Reveal>

          <Reveal delay={160} className="md:sticky md:top-24 md:col-span-5">
            <div className="rounded-[1.75rem] border border-sand-line bg-white p-6 shadow-soft sm:p-8 md:p-6 lg:p-8">
              <h3 className="font-serif text-[1.75rem] font-medium text-ink">{t.contact.title}</h3>

              {/* Selected dates */}
              <div className="mt-5 rounded-2xl bg-sand p-4" aria-live="polite">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-aegean">
                    <CalendarRange size={15} aria-hidden="true" />
                    {t.contact.yourDates}
                  </span>
                  {range.checkIn && (
                    <button
                      type="button"
                      onClick={() => setRange(EMPTY_RANGE)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-ink cursor-pointer"
                    >
                      <X size={13} aria-hidden="true" />
                      {t.contact.clear}
                    </button>
                  )}
                </div>
                {inquiry.hasDates ? (
                  <>
                    <p className="mt-1.5 font-semibold text-ink">
                      {inquiry.checkIn} → {inquiry.checkOut}
                    </p>
                    <p className="text-sm text-muted">{t.nights(range.nights)}</p>
                    {range.hasRequestNights && (
                      <p className="mt-2 text-sm text-terracotta">{t.contact.requestNote}</p>
                    )}
                  </>
                ) : range.checkIn ? (
                  <p className="mt-1.5 text-sm text-ink/85">{t.contact.checkInOnly(formatDate(range.checkIn, locale))}</p>
                ) : (
                  <p className="mt-1.5 text-sm text-muted">{t.contact.noDates}</p>
                )}
              </div>

              {/* Channels */}
              <div className="mt-5 space-y-3">
                <a
                  href={inquiry.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-whatsapp px-5 py-4 font-semibold text-white transition-colors hover:bg-whatsapp-dark"
                >
                  <MessageCircle size={20} aria-hidden="true" />
                  {t.contact.whatsapp}
                </a>
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={inquiry.viber}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-viber px-4 py-3.5 font-semibold text-white transition-colors hover:bg-viber-dark"
                  >
                    <Phone size={17} aria-hidden="true" />
                    {t.contact.viber}
                  </a>
                  <a
                    href={inquiry.email}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-aegean px-4 py-3.5 font-semibold text-white transition-colors hover:bg-aegean-bright"
                  >
                    <Mail size={17} aria-hidden="true" />
                    {t.contact.email}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={copy}
                  className="inline-flex items-center gap-1.5 pt-1 text-sm font-medium text-muted transition-colors hover:text-aegean cursor-pointer"
                >
                  {copied ? (
                    <Check size={15} aria-hidden="true" className="text-olive" />
                  ) : (
                    <Copy size={15} aria-hidden="true" />
                  )}
                  <span aria-live="polite">{copied ? t.contact.copied : t.contact.copy}</span>
                </button>
              </div>

              {RATES.length > 0 && (
                <div className="mt-6 border-t border-sand-line pt-5">
                  <h4 className="text-sm font-bold text-ink">{t.contact.pricesTitle}</h4>
                  <ul className="mt-3 space-y-2 text-sm">
                    {RATES.map((rate) => (
                      <li key={`${rate.fromMonth}-${rate.toMonth}`} className="flex justify-between gap-4">
                        <span className="text-muted">
                          {rate.fromMonth === rate.toMonth
                            ? monthName(rate.fromMonth)
                            : `${monthName(rate.fromMonth)} – ${monthName(rate.toMonth)}`}
                        </span>
                        <span className="font-semibold text-ink tabular-nums">{euro.format(rate.price)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 space-y-3 border-t border-sand-line pt-5 text-sm">
                <a
                  href={`tel:+${PHONE_DIGITS}`}
                  className="flex items-center gap-3 font-medium text-ink transition-colors hover:text-aegean"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-sand text-aegean">
                    <Phone size={15} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="sr-only">{t.contact.call}: </span>
                    {PHONE_NUMBER}
                  </span>
                </a>
                <a
                  href={`mailto:${EMAIL_ADDRESS}`}
                  className="flex items-center gap-3 break-all font-medium text-ink transition-colors hover:text-aegean"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sand text-aegean">
                    <Mail size={15} aria-hidden="true" />
                  </span>
                  {EMAIL_ADDRESS}
                </a>
                <a
                  href={BOOKING_COM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 pt-1 font-semibold text-aegean transition-colors hover:text-aegean-bright"
                >
                  {t.contact.bookingCom}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default Booking;
