import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';
import { APP_NAME } from '../constants';
import WeatherBadge from './Weather';

const NAV_ITEMS = [
  { label: 'Spaces', id: 'showcase' },
  { label: 'Amenities', id: 'amenities' },
  { label: 'Reviews', id: 'reviews' },
  { label: 'Location', id: 'location' },
];

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const next = window.scrollY > 40;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const scrollToSection = (id: string) => {
    setIsOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setIsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const overHero = !scrolled && !isOpen;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        overHero
          ? 'bg-gradient-to-b from-ink/55 to-transparent py-4 md:py-5'
          : 'bg-sand/92 backdrop-blur-md border-b border-sand-line/90 py-3 shadow-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand — never wraps on narrow mobile screens */}
          <a
            href="#top"
            onClick={scrollToTop}
            className={`font-serif text-xl sm:text-2xl md:text-[1.7rem] font-semibold tracking-tight whitespace-nowrap shrink-0 transition-colors ${
              overHero ? 'text-white' : 'text-ink'
            }`}
          >
            {APP_NAME}
          </a>

          {/* Desktop Nav */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 lg:gap-8">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
                className={`text-sm font-medium tracking-wide transition-colors relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 hover:after:w-full after:transition-all after:duration-200 ${
                  overHero
                    ? 'text-white/90 hover:text-white after:bg-white'
                    : 'text-ink/80 hover:text-aegean after:bg-aegean'
                }`}
              >
                {item.label}
              </a>
            ))}

            <div className="h-4 w-px bg-current opacity-20" aria-hidden="true" />

            <WeatherBadge overHero={overHero} />

            <a
              href="#book"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('book');
              }}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 cursor-pointer ${
                overHero
                  ? 'bg-white text-ink hover:bg-sand-soft shadow-md'
                  : 'bg-aegean text-white hover:bg-aegean-bright shadow-sm'
              }`}
            >
              Book Direct
            </a>
          </nav>

          {/* Mobile Right Controls */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <WeatherBadge overHero={overHero} compact />

            <a
              href="#book"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('book');
              }}
              className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors ${
                overHero
                  ? 'bg-white text-ink'
                  : 'bg-aegean text-white'
              }`}
            >
              Book
            </a>

            <button
              type="button"
              onClick={() => setIsOpen((v) => !v)}
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isOpen}
              className={`inline-flex items-center justify-center p-1.5 rounded-xl transition-colors cursor-pointer ${
                overHero
                  ? 'text-white hover:bg-white/15'
                  : 'text-ink hover:bg-sand-soft'
              }`}
            >
              {isOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <m.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden bg-sand border-t border-sand-line shadow-xl"
          >
            <div className="px-4 py-4 space-y-1">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="block w-full text-left px-4 py-3 text-base font-medium text-ink hover:bg-sand-soft hover:text-aegean rounded-xl transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => scrollToSection('book')}
                  className="block w-full text-center px-5 py-3.5 bg-aegean text-white font-semibold rounded-xl hover:bg-aegean-bright transition-colors cursor-pointer"
                >
                  Check Availability &amp; Book Direct
                </button>
              </div>
            </div>
          </m.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
