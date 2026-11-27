import React, { useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { BOOKING_COM_URL, BOOKING_SCORE, REVIEWS } from '../data';
import { capitalize } from '../utils';
import { Reveal, SectionHeading } from './ui';

const Reviews: React.FC = () => {
  const { t, locale, lang } = useI18n();

  const formatters = useMemo(() => {
    let regions: Intl.DisplayNames | null = null;
    try {
      regions = new Intl.DisplayNames([locale], { type: 'region' });
    } catch {
      regions = null;
    }
    const monthYear = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' });
    return {
      country: (code: string) => regions?.of(code) ?? code,
      date: (ym: string) => {
        const [y, m] = ym.split('-').map(Number);
        return capitalize(monthYear.format(new Date(y, m - 1, 1)), locale);
      },
      score: (n: number) => n.toLocaleString(locale, { minimumFractionDigits: n % 1 ? 1 : 0 }),
    };
  }, [locale]);

  const reviews = useMemo(() => [...REVIEWS].sort((a, b) => b.date.localeCompare(a.date)), []);

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="bg-white py-16 md:py-26">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            id="reviews-title"
            chapter="03"
            eyebrow={t.reviews.eyebrow}
            title={t.reviews.title}
          />

          <Reveal delay={80}>
            <a
              href={BOOKING_COM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-4 rounded-2xl border border-sand-line bg-sand py-3 pl-3 pr-5 shadow-soft transition-colors hover:border-aegean/40"
            >
              <span className="grid h-14 w-14 place-items-center rounded-xl bg-aegean font-serif text-2xl font-semibold text-white tabular-nums">
                {BOOKING_SCORE.toLocaleString(locale, { minimumFractionDigits: 1 })}
              </span>
              <span>
                <span className="block font-semibold text-ink">{t.reviews.scoreLabel}</span>
                <span className="block text-sm text-muted">{t.reviews.outOf}</span>
              </span>
              <ArrowUpRight
                size={18}
                aria-hidden="true"
                className="text-muted transition-colors group-hover:text-aegean"
              />
            </a>
          </Reveal>
        </div>

        <div className="mt-12 gap-6 md:columns-2 lg:columns-3">
          {reviews.map((review, i) => (
            <Reveal key={`${review.name}-${review.date}`} delay={(i % 3) * 70} className="mb-6 break-inside-avoid">
              <figure className="rounded-3xl border border-sand-line bg-sand p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-aegean-mist px-2 text-sm font-bold text-aegean tabular-nums">
                    {formatters.score(review.rating)}
                  </span>
                  <span className="text-sm text-muted">{formatters.date(review.date)}</span>
                </div>
                <blockquote lang="en" className="mt-4 text-[1.05rem] leading-relaxed text-ink/90">
                  “{review.text}”
                </blockquote>
                <figcaption className="mt-5 text-sm">
                  <span className="font-bold text-ink">{review.name}</span>
                  <span className="text-muted"> · {formatters.country(review.country)}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {lang !== 'en' && t.reviews.originalNote ? (
            <p className="text-sm text-muted">{t.reviews.originalNote}</p>
          ) : (
            <span />
          )}
          <a
            href={BOOKING_COM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-aegean transition-colors hover:text-aegean-bright"
          >
            {t.reviews.readAll}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default Reviews;
