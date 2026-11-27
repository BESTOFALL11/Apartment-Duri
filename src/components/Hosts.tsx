import React from 'react';
import { useI18n } from '../i18n/I18nProvider';
import { HOST_NAMES, HOST_PHOTO, asset } from '../data';
import { Reveal, Wave } from './ui';

const Hosts: React.FC = () => {
  const { t } = useI18n();

  return (
    <section
      id="hosts"
      aria-labelledby="hosts-title"
      className="relative overflow-hidden bg-aegean text-white"
    >
      {/* Soft sea lines in the background */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 200"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full text-white/[0.06]"
      >
        <path d="M0 120c150-50 300-50 450 0s300 50 450 0 225-40 300-20v100H0z" fill="currentColor" />
        <path d="M0 160c150-40 300-40 450 0s300 40 450 0 225-30 300-15v55H0z" fill="currentColor" />
      </svg>

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 md:py-28 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <Reveal className="lg:col-span-6">
          <p className="flex items-center gap-2.5 text-sm font-bold text-sun">
            <Wave />
            {t.hosts.eyebrow}
          </p>
          <h2
            id="hosts-title"
            className="mt-3 font-serif text-[2.15rem] font-medium leading-[1.08] tracking-[-0.015em] sm:text-5xl"
          >
            {t.hosts.title}
          </h2>
          {t.hosts.body.map((paragraph) => (
            <p key={paragraph} className="mt-5 text-lg leading-relaxed text-white/85">
              {paragraph}
            </p>
          ))}

          {(HOST_NAMES || HOST_PHOTO) && (
            <div className="mt-8 flex items-center gap-4">
              {HOST_PHOTO && (
                <img
                  src={asset(HOST_PHOTO)}
                  alt=""
                  className="h-16 w-16 rounded-full object-cover ring-2 ring-white/30"
                />
              )}
              {HOST_NAMES && <p className="font-serif text-2xl">{HOST_NAMES}</p>}
            </div>
          )}
        </Reveal>

        <Reveal delay={120} className="lg:col-span-6">
          <figure className="rounded-[2rem] border border-white/15 bg-white/[0.07] p-8 sm:p-11">
            <svg viewBox="0 0 40 30" width="44" height="33" aria-hidden="true" className="text-sun">
              <path
                fill="currentColor"
                d="M0 30V18C0 8 5 2 15 0l2 4C11 6 9 10 9 14h7v16H0zm23 0V18c0-10 5-16 15-18l2 4c-6 2-8 6-8 10h7v16H23z"
              />
            </svg>
            <blockquote className="mt-6 font-serif text-2xl leading-snug sm:text-[2rem]">
              {t.hosts.quote}
            </blockquote>
            <figcaption className="mt-6 text-sm font-medium text-white/70">
              {t.hosts.quoteBy} · Booking.com
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
};

export default Hosts;
