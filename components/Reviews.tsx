import React from 'react';
import { m } from 'framer-motion';
import { Quote, ExternalLink, CheckCircle2 } from 'lucide-react';
import { REVIEWS, AVERAGE_RATING, BOOKING_COM_URL } from '../constants';

const Reviews: React.FC = () => {
  return (
    <section id="reviews" className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <m.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-12 md:mb-16"
        >
          <span className="text-aegean font-semibold tracking-[0.22em] text-xs uppercase block mb-3">
            Guest Experiences
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-semibold text-ink tracking-tight mb-6">
            Loved by Our Guests
          </h2>

          {/* Verified Booking.com Score Pill */}
          <div className="inline-flex items-center gap-4 bg-white border border-sand-line rounded-2xl px-5 py-3.5 shadow-card">
            <div className="flex items-center justify-center h-14 w-14 rounded-xl bg-aegean text-white font-bold text-2xl tabular-nums shrink-0">
              {AVERAGE_RATING}
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-ink text-base">Exceptional</span>
                <span className="text-xs text-muted font-medium">out of 10</span>
              </div>
              <p className="text-xs text-muted flex items-center gap-1.5 mt-0.5">
                <CheckCircle2 size={13} className="text-olive shrink-0" aria-hidden="true" />
                Verified guest reviews on Booking.com
              </p>
            </div>
          </div>
        </m.div>

        {/* Reviews Grid — flex-col + mt-auto guarantees uniform bottom alignment */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {REVIEWS.map((review, index) => (
            <m.article
              key={`${review.name}-${review.date}`}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-30px' }}
              transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.25) }}
              className="flex flex-col h-full bg-white border border-sand-line/90 rounded-3xl p-6 sm:p-7 shadow-card hover:shadow-editorial transition-shadow relative"
            >
              <Quote
                size={32}
                className="absolute top-6 right-6 text-sand-soft"
                aria-hidden="true"
              />

              {/* Score Header */}
              <div className="flex items-center gap-2.5 mb-5">
                <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-aegean text-white font-bold text-xs tabular-nums">
                  {review.rating.toFixed(1)}
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  / 10 · {review.rating === 10 ? 'Perfect' : 'Superb'}
                </span>
              </div>

              {/* Quote */}
              <blockquote className="text-ink/85 text-sm sm:text-[15px] leading-relaxed mb-6 relative z-10">
                &ldquo;{review.text}&rdquo;
              </blockquote>

              {/* Attribution pinned cleanly to bottom (div avoids duplicate contentinfo landmarks) */}
              <div className="mt-auto pt-4 border-t border-sand-line/80 flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-ink text-sm">{review.name}</p>
                  <p className="text-xs text-muted">{review.country}</p>
                </div>
                <span className="text-xs font-medium text-muted bg-sand px-2.5 py-1 rounded-full border border-sand-line/70">
                  {review.date}
                </span>
              </div>
            </m.article>
          ))}
        </div>

        {/* External Booking.com CTA */}
        <div className="text-center mt-10">
          <a
            href={BOOKING_COM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-sand-line text-sm font-semibold text-ink hover:border-aegean hover:text-aegean shadow-sm transition-all"
          >
            Read all reviews on Booking.com
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default Reviews;
