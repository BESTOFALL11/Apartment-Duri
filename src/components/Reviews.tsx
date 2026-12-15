import React, { useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { BOOKING_COM_URL, REVIEWS, SELECTED_REVIEW_AVERAGE } from '../data';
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

  const reviews = useMemo(
    () => REVIEWS.filter((r) => !r.featured).sort((a, b) => b.date.localeCompare(a.date)),
    []
  );

  /* Phones show the reviews as a swipeable row; the dots follow the card in view. */
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const onTrackScroll = () => {
    const track = trackRef.current;
    const [first, second] = track ? Array.from(track.children as HTMLCollectionOf<HTMLElement>) : [];
    if (!track || !first || !second) return;
    const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
    const step = second.offsetLeft - first.offsetLeft;
    setActive(atEnd ? reviews.length - 1 : Math.round(track.scrollLeft / step));
  };

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="bg-white py-16 md:py-26">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            id="reviews-title"
            eyebrow={t.reviews.eyebrow}
            title={t.reviews.title}
          />

          {SELECTED_REVIEW_AVERAGE !== null && (
            <Reveal delay={80}>
              <a
                href={BOOKING_COM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex max-w-full items-center gap-3.5 rounded-2xl border border-sand-line bg-sand py-2.5 pl-2.5 pr-4 shadow-soft transition-colors hover:border-aegean/40 sm:gap-4 sm:py-3 sm:pl-3 sm:pr-5"
              >
                <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-aegean font-serif text-2xl font-semibold text-white tabular-nums">
                  {SELECTED_REVIEW_AVERAGE.toLocaleString(locale, {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })}
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold leading-snug text-ink">{t.reviews.scoreLabel}</span>
                  <span className="block text-sm text-muted">{t.reviews.outOf}</span>
                </span>
                <ArrowUpRight
                  size={18}
                  aria-hidden="true"
                  className="shrink-0 text-muted transition-colors group-hover:text-aegean"
                />
              </a>
            </Reveal>
          )}
        </div>

        <Reveal className="mt-8 md:mt-11">
          <div
            ref={trackRef}
            onScroll={onTrackScroll}
            className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:block md:columns-2 md:gap-6 md:overflow-visible md:px-0 lg:columns-3"
          >
            {reviews.map((review) => (
              <figure
                key={`${review.name}-${review.date}`}
                className="flex w-[85%] shrink-0 snap-start flex-col break-inside-avoid rounded-3xl border border-sand-line bg-sand p-6 sm:w-[58%] sm:p-7 md:mb-6 md:w-auto"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-aegean-mist px-2 text-sm font-bold text-aegean tabular-nums">
                    {formatters.score(review.rating)}
                  </span>
                  <span className="text-sm text-muted">{formatters.date(review.date)}</span>
                </div>
                <blockquote lang="en" className="mt-4 text-[1.02rem] leading-relaxed text-ink/90 sm:text-[1.05rem]">
                  “{review.text}”
                </blockquote>
                <figcaption className="mt-auto pt-5 text-sm">
                  <span className="font-bold text-ink">{review.name}</span>
                  <span className="text-muted"> · {formatters.country(review.country)}</span>
                </figcaption>
              </figure>
            ))}
          </div>

          <div aria-hidden="true" className="mt-5 flex justify-center gap-1.5 md:hidden">
            {reviews.map((review, i) => (
              <span
                key={`${review.name}-${review.date}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === active ? 'w-5 bg-aegean' : 'w-1.5 bg-ink/15'
                }`}
              />
            ))}
          </div>
        </Reveal>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between md:mt-4">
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
