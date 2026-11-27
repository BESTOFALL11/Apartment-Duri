import React from 'react';
import { Star } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { BOOKING_SCORE, HERO_IMAGE } from '../data';
import { scrollToSection } from '../utils';

const Hero: React.FC = () => {
  const { t, locale } = useI18n();

  const jump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    scrollToSection(id);
  };

  return (
    <section id="top" className="relative flex min-h-[100svh] items-end overflow-hidden bg-aegean-deep text-white">
      <picture>
        <source
          type="image/webp"
          srcSet={`${HERO_IMAGE.small} 1024w, ${HERO_IMAGE.large} 1920w`}
          sizes="100vw"
        />
        <img
          src={HERO_IMAGE.large}
          alt={t.hero.imageAlt}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-[50%_58%]"
        />
      </picture>

      {/* Light touch: darken only the top (for the menu) and the bottom (for the text). The sea stays blue. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink/60 to-transparent sm:h-40 sm:from-ink/45" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/50 via-55% to-ink/5 sm:from-ink/85 sm:via-ink/30 sm:via-45% sm:to-transparent sm:to-75%"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 pb-24 pt-36 sm:px-6 sm:pb-28 lg:px-8 animate-rise">
        <h1 className="[text-shadow:0_1px_14px_rgba(10,20,28,0.35)]">
          <span className="mb-4 block text-sm font-bold tracking-wide text-sun sm:text-[0.95rem]">
            {t.hero.place}
          </span>
          <span className="block max-w-4xl font-serif text-[2.85rem] font-medium leading-[1.02] tracking-[-0.025em] sm:text-7xl lg:text-[5.75rem]">
            {t.hero.title}
          </span>
        </h1>

        <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/90 [text-shadow:0_1px_14px_rgba(10,20,28,0.35)] sm:mt-6 sm:text-xl">
          {t.hero.lead}
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a
            href="#book"
            onClick={(e) => jump(e, 'book')}
            className="inline-flex items-center justify-center rounded-full bg-white px-7 py-4 text-base font-semibold text-ink shadow-lift transition-transform hover:-translate-y-0.5 active:translate-y-0"
          >
            {t.hero.primary}
          </a>
          <a
            href="#apartment"
            onClick={(e) => jump(e, 'apartment')}
            className="inline-flex items-center justify-center rounded-full border border-white/50 px-7 py-4 text-base font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15"
          >
            {t.hero.secondary}
          </a>
        </div>

        <a
          href="#reviews"
          onClick={(e) => jump(e, 'reviews')}
          className="mt-8 inline-flex items-center gap-2 text-sm text-white/85 transition-colors hover:text-white"
        >
          <Star size={16} aria-hidden="true" className="fill-sun text-sun" />
          <strong className="font-bold text-white tabular-nums">
            {BOOKING_SCORE.toLocaleString(locale, { minimumFractionDigits: 1 })}
          </strong>
          {t.hero.rating}
        </a>
      </div>
    </section>
  );
};

export default Hero;
