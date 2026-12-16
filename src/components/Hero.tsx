import React from 'react';
import { CalendarDays, Images } from 'lucide-react';
import Facts from './Facts';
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
    <section id="top" className="relative overflow-hidden bg-lagoon text-white">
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
          className="hero-photo absolute inset-0 h-full w-full object-cover"
        />
      </picture>

      <div className="hero-poster relative flex min-h-svh flex-col justify-end text-center">
        <div className="hero-copy relative isolate flex flex-col items-center px-4">
          <p className="hero-place inline-flex max-w-full items-center justify-center gap-2.5 text-[0.72rem] font-extrabold uppercase tracking-[0.14em] text-[#F9D5A0] sm:gap-3 sm:text-xs sm:tracking-[0.2em]">
            <span aria-hidden="true" className="hidden h-px w-5 shrink-0 bg-[#F9D5A0]/55 min-[360px]:block sm:w-7" />
            <span className="text-balance">{t.hero.place}</span>
            <span aria-hidden="true" className="hidden h-px w-5 shrink-0 bg-[#F9D5A0]/55 min-[360px]:block sm:w-7" />
          </p>

          <h1 className="hero-title mt-3 max-w-[21ch] font-serif font-[540] leading-[1.08] tracking-[-0.02em] text-balance">
            {t.hero.title}{' '}
            <span className="mt-[0.16em] block text-[0.72em] font-[450] text-[#FBF4E8]">{t.hero.distance}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 104 14"
              className="hero-wave mx-auto mt-3.5 w-24 text-[#F7CE96] [filter:drop-shadow(0_1px_4px_rgba(4,18,28,0.55))] sm:mt-4 sm:w-28 [@media(max-height:480px)]:hidden"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            >
              <path pathLength="1" d="M2 7 Q14 0 27 6 T52 6 T77 6 T102 6" />
              <path pathLength="1" d="M27 11 Q40 16 52 11 T77 11" opacity=".65" />
            </svg>
          </h1>

          <div className="hero-actions flex w-full items-center justify-center">
            <a
              href="#book"
              onClick={(e) => jump(e, 'book')}
              className="hero-action hero-primary"
            >
              <CalendarDays size={18} strokeWidth={1.8} aria-hidden="true" />
              {t.hero.primary}
            </a>
            <a
              href="#apartment"
              onClick={(e) => jump(e, 'apartment')}
              className="hero-action hero-secondary"
            >
              <Images size={18} strokeWidth={1.8} aria-hidden="true" />
              {t.hero.secondary}
            </a>
          </div>
        </div>
        <Facts />
      </div>
    </section>
  );
};

export default Hero;
