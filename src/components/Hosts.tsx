import React from 'react';
import { useI18n } from '../i18n/I18nProvider';
import { HOST_NAMES, HOST_PHOTO, asset } from '../data';
import { Reveal, SectionHeading } from './ui';

const Hosts: React.FC = () => {
  const { t } = useI18n();

  return (
    <section
      id="hosts"
      aria-labelledby="hosts-title"
      className="relative overflow-hidden bg-aegean text-white"
    >
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-18 sm:px-6 md:py-26 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-6">
          <SectionHeading
            id="hosts-title"
            chapter="02"
            eyebrow={t.hosts.eyebrow}
            title={t.hosts.title}
            tone="dark"
          />

          <Reveal delay={60}>
            {t.hosts.body.map((paragraph) => (
              <p key={paragraph} className="mt-4 text-base leading-relaxed text-white/85 sm:text-lg">
                {paragraph}
              </p>
            ))}

            {(HOST_NAMES || HOST_PHOTO) && (
              <div className="mt-7 flex items-center gap-4">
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
        </div>

        <Reveal delay={120} className="lg:col-span-6">
          <figure className="rounded-[2rem] border border-white/15 bg-white/[0.07] p-7 sm:p-10">
            <svg viewBox="0 0 40 30" width="40" height="30" aria-hidden="true" className="text-sun">
              <path
                fill="currentColor"
                d="M0 30V18C0 8 5 2 15 0l2 4C11 6 9 10 9 14h7v16H0zm23 0V18c0-10 5-16 15-18l2 4c-6 2-8 6-8 10h7v16H23z"
              />
            </svg>
            <blockquote className="mt-5 font-serif text-2xl leading-snug sm:text-[1.95rem]">
              {t.hosts.quote}
            </blockquote>
            <figcaption className="mt-5 text-sm font-medium text-white/70">
              {t.hosts.quoteBy} · Booking.com
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
};

export default Hosts;
