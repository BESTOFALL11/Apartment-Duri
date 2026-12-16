import React, { useMemo } from 'react';
import { useI18n } from '../i18n/I18nProvider';
import { RATES } from '../data';
import { capitalize } from '../utils';
import { Reveal, SectionHeading } from './ui';
import AvailabilityCalendar from './AvailabilityCalendar';

const Booking: React.FC = () => {
  const { t, locale } = useI18n();
  const hasRates = RATES.length > 0;

  const monthName = (m: number) =>
    capitalize(new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(2026, m - 1, 1)), locale);
  const euro = useMemo(
    () => new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }),
    [locale]
  );

  return (
    <section aria-labelledby="book-title" className="border-y border-sand-line bg-sand-soft py-14 md:py-22">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:max-w-7xl lg:px-8">
        <div
          className={
            hasRates
              ? 'grid gap-7 sm:gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(27.5rem,33.5rem)] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-7 xl:gap-x-16'
              : 'grid gap-7 sm:gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(27.5rem,33.5rem)] lg:items-center lg:gap-x-12 xl:gap-x-16'
          }
        >
          <SectionHeading
            id="book-title"
            eyebrow={t.book.eyebrow}
            title={t.book.title}
            lead={t.book.lead}
            className={hasRates ? 'lg:col-start-1 lg:row-start-1 lg:self-start' : 'lg:col-start-1'}
          />

          {/* Keep the scroll target stationary while the calendar fades in. */}
          <div
            id="book"
            className={hasRates ? 'lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-start' : 'lg:col-start-2'}
          >
            <Reveal delay={80}>
              <AvailabilityCalendar />
            </Reveal>
          </div>

          {hasRates && (
            <Reveal delay={120} className="lg:col-start-1 lg:row-start-2 lg:self-start">
              <div className="rounded-2xl border border-sand-line bg-surface/80 p-5 shadow-soft lg:max-w-md">
                <h3 className="text-sm font-bold text-ink">{t.contact.pricesTitle}</h3>
                <ul className="mt-3 divide-y divide-sand-line/70 text-sm">
                  {RATES.map((rate) => (
                    <li
                      key={`${rate.fromMonth}-${rate.toMonth}`}
                      className="flex items-baseline justify-between gap-4 py-2 first:pt-0 last:pb-0"
                    >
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
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
};

export default Booking;
