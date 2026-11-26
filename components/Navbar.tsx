import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';
import { APP_NAME } from '../constants';
import { scrollToSection } from '../utils/scroll';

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

  const navigateTo = (id: string, fromMobileDrawer = false) => {
    // Blur tapped drawer button so mobile browser focus cleanup doesn't abort smooth scroll
    if (fromMobileDrawer && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const wasOpen = isOpen;
    setIsOpen(false);
    // Wait for drawer exit (~120ms) when triggered from mobile menu so Android Chrome never aborts scroll
    scrollToSection(id, fromMobileDrawer || wasOpen ? 160 : 0);
  };

  const scrollToTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setIsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const overHero = !scrolled && !isOpen;

  return (
    <>
      {/* Backdrop overlay when mobile menu is open — tap outside to close */}
      <AnimatePresence>
        {isOpen && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
            className="md:hidden fixed inset-0 z-[45] bg-ink/30 backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>

      <header
        className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${
          overHero
            ? 'bg-gradient-to-b from-ink/55 to-transparent py-4 md:py-5'
            : 'bg-sand/95 backdrop-blur-md border-b border-sand-line/90 py-3 shadow-sm'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            {/* Brand */}
            <a
              href="#top"
              onClick={scrollToTop}
              className={`font-serif text-2xl md:text-[1.75rem] font-semibold tracking-tight whitespace-nowrap shrink-0 transition-colors ${
                overHero ? 'text-white' : 'text-ink'
              }`}
            >
              {APP_NAME}
            </a>

            {/* Desktop Nav */}
            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(item.id);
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

              <a
                href="#book"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('book');
                }}
                className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  overHero
                    ? 'bg-white text-ink hover:bg-sand-soft shadow-md'
                    : 'bg-aegean text-white hover:bg-aegean-bright shadow-sm'
                }`}
              >
                Book Direct
              </a>
            </nav>

            {/* Mobile Right Controls — spacious, thumb-friendly Book button & larger Menu icon */}
            <div className="flex md:hidden items-center gap-2.5 shrink-0">
              <a
                href="#book"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('book');
                }}
                className={`touch-manipulation inline-flex items-center justify-center min-h-[42px] px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-colors shadow-sm ${
                  overHero
                    ? 'bg-white text-ink active:bg-sand-soft'
                    : 'bg-aegean text-white active:bg-aegean-bright'
                }`}
              >
                Book Now
              </a>

              <button
                type="button"
                onClick={() => setIsOpen((v) => !v)}
                aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={isOpen}
                className={`touch-manipulation inline-flex items-center justify-center min-h-[44px] min-w-[44px] p-2.5 rounded-xl transition-colors cursor-pointer ${
                  overHero
                    ? 'text-white hover:bg-white/15 active:bg-white/25'
                    : 'text-ink hover:bg-sand-soft active:bg-sand-line/50'
                }`}
              >
                {isOpen ? <X size={26} strokeWidth={2.2} /> : <Menu size={26} strokeWidth={2.2} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer — positioned absolute below header so opening/closing causes ZERO header layout shift */}
        <AnimatePresence>
          {isOpen && (
            <m.nav
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.12, ease: 'easeOut' }}
              className="md:hidden absolute top-full inset-x-0 bg-sand border-t border-sand-line shadow-2xl"
            >
              <div className="px-4 py-4 space-y-1">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id, true)}
                    className="touch-manipulation block w-full text-left px-4 py-3.5 text-base font-medium text-ink hover:bg-sand-soft active:bg-sand-soft hover:text-aegean rounded-xl transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => navigateTo('book', true)}
                    className="touch-manipulation block w-full text-center px-5 py-3.5 bg-aegean text-white font-semibold rounded-xl hover:bg-aegean-bright active:bg-aegean-bright transition-colors cursor-pointer shadow-sm"
                  >
                    Check Availability &amp; Book Direct
                  </button>
                </div>
              </div>
            </m.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
};

export default Navbar;
