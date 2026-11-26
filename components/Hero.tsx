import React from 'react';
import { m } from 'framer-motion';
import { ChevronDown, Star, CalendarCheck } from 'lucide-react';
import { AVERAGE_RATING, asset } from '../constants';

const Hero: React.FC = () => {
  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="top"
      className="relative min-h-[100svh] w-full flex items-center justify-center overflow-hidden bg-ink"
    >
      {/* Optimized LCP Hero Image */}
      <picture className="absolute inset-0 w-full h-full">
        <source
          type="image/webp"
          srcSet={`${asset('images/hero-1024.webp')} 1024w, ${asset('images/hero-1920.webp')} 1920w`}
          sizes="100vw"
        />
        <img
          src={asset('images/hero-1920.webp')}
          alt="Aerial panorama of Pefkochori coastline, pier, and beaches in Halkidiki, Greece"
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover object-center scale-[1.01]"
        />
      </picture>

      {/* Editorial Multi-Stop Gradient Scrim + Radial Readability Vignette */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/50 to-ink/80"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(19,34,48,0.45)_0%,transparent_72%)]"
        aria-hidden="true"
      />

      {/* Hero Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-28 pb-16">
        <m.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        >
          <p className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-ink/35 backdrop-blur-sm border border-white/25 text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-white/95 mb-6">
            Pefkochori · Halkidiki, Greece
          </p>

          <h1 className="font-serif text-5xl sm:text-7xl lg:text-[5.5rem] font-semibold text-white tracking-tight leading-[0.98] mb-6 drop-shadow-md">
            Apartment <em className="italic font-medium text-sky-200">Duri</em>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-xl text-white/95 font-normal leading-relaxed mb-9 drop-shadow-sm">
            A bright, soundproof coastal retreat just 100 meters from Pefkochori Beach — modern
            interiors, shaded private terrace, and genuine Greek hospitality.
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 mb-9">
            <a
              href="#book"
              onClick={(e) => scrollToSection(e, 'book')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-white text-ink font-semibold text-base hover:bg-sand-soft transition-all shadow-xl hover:scale-[1.02] active:scale-[0.98]"
            >
              <CalendarCheck size={18} className="text-aegean" />
              Check Availability
            </a>
            <a
              href="#showcase"
              onClick={(e) => scrollToSection(e, 'showcase')}
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-full bg-ink/35 backdrop-blur-sm border border-white/45 text-white font-semibold text-base hover:bg-white/25 transition-all"
            >
              Explore Apartment
            </a>
          </div>

          {/* Booking.com Trust Pill — crisp single-row layout on both mobile and desktop */}
          <a
            href="#reviews"
            onClick={(e) => scrollToSection(e, 'reviews')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-ink/55 backdrop-blur-md border border-white/20 text-xs sm:text-sm text-white/95 hover:bg-ink/75 transition-colors whitespace-nowrap"
          >
            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-aegean text-white font-bold text-xs tabular-nums">
              {AVERAGE_RATING}
            </span>
            <span className="font-medium">Exceptional on Booking.com</span>
            <span className="hidden sm:inline text-white/45" aria-hidden="true">·</span>
            <span className="hidden sm:inline-flex items-center gap-1 text-amber-300">
              <Star size={13} className="fill-amber-300" aria-hidden="true" />
              Verified Guests
            </span>
          </a>
        </m.div>
      </div>

      {/* Subtle Scroll Cue */}
      <a
        href="#highlights"
        onClick={(e) => scrollToSection(e, 'highlights')}
        aria-label="Scroll to apartment highlights"
        className="hidden sm:flex absolute bottom-7 left-1/2 -translate-x-1/2 z-10 p-2 text-white/75 hover:text-white transition-colors"
      >
        <ChevronDown size={28} />
      </a>
    </section>
  );
};

export default Hero;
