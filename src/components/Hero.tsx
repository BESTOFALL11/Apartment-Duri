import React from 'react';
import { useI18n } from '../i18n/I18nProvider';
import { HERO_IMAGE } from '../data';
import { scrollToSection } from '../utils';

const Hero: React.FC = () => {
  const { t } = useI18n();

  const jump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    scrollToSection(id);
  };

  return (
    <section id="top" className="relative overflow-hidden bg-aegean-deep text-white">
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

      <div aria-hidden="true" className="hero-shade pointer-events-none absolute inset-0" />

      <div className="relative mx-auto grid min-h-[100svh] max-w-5xl grid-rows-[1fr_auto_1fr] justify-items-center px-4 pt-20 pb-[max(3rem,calc(1.25rem+env(safe-area-inset-bottom)))] text-center [@media(max-height:480px)]:pb-4">
        <p className="self-end text-[0.72rem] font-extrabold uppercase tracking-[0.14em] text-[#ffdfb9] text-balance [text-shadow:0_1px_5px_#092131] sm:text-xs sm:tracking-[0.2em]">
          {t.hero.place}
        </p>

        <h1 className="mt-3 max-w-[21ch] animate-rise font-serif text-[clamp(2rem,min(10.6vw,9svh),4.8rem)] font-medium leading-[1.08] tracking-[-0.02em] text-balance [text-shadow:0_1px_6px_#09213191] [&:lang(de)]:text-[clamp(1.625rem,min(8.6vw,9svh),4.8rem)]">
          {t.hero.title}{' '}
          <span className="mt-[0.16em] block text-[0.72em]">{t.hero.distance}</span>
          <svg
            aria-hidden="true"
            viewBox="0 0 104 14"
            className="hero-wave mx-auto mt-4 w-24 text-[#ffdfb9] sm:w-28 [@media(max-height:480px)]:hidden"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          >
            <path pathLength="1" d="M2 7 Q14 0 27 6 T52 6 T77 6 T102 6" />
            <path pathLength="1" d="M27 11 Q40 16 52 11 T77 11" opacity=".65" />
          </svg>
        </h1>

        <div className="mt-6 flex w-full flex-col items-center justify-center gap-2.5 self-end sm:mt-8 sm:w-auto sm:flex-row sm:gap-3.5 sm:self-start [@media(max-height:480px)]:mt-4 [@media(max-height:480px)]:flex-row">
          <a
            href="#book"
            onClick={(e) => jump(e, 'book')}
            className="inline-flex w-full max-w-[17rem] items-center justify-center rounded-full bg-white px-6 py-3.5 text-[0.95rem] font-semibold text-ink shadow-lift transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-sand active:translate-y-0 sm:w-auto sm:max-w-none sm:px-7 sm:text-base"
          >
            {t.hero.primary}
          </a>
          <a
            href="#apartment"
            onClick={(e) => jump(e, 'apartment')}
            className="inline-flex w-full max-w-[17rem] items-center justify-center rounded-full border border-white/55 bg-ink/25 px-6 py-3.5 text-[0.95rem] font-semibold text-white backdrop-blur-sm transition-colors hover:border-white/80 hover:bg-white/15 sm:w-auto sm:max-w-none sm:px-7 sm:text-base"
          >
            {t.hero.secondary}
          </a>
        </div>
      </div>
    </section>
  );
};

export default Hero;
