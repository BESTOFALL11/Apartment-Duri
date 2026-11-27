import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { scrollToSection } from '../utils';
import LanguageSwitcher from './LanguageSwitcher';

const Navbar: React.FC = () => {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const items = [
    { id: 'apartment', label: t.nav.apartment },
    { id: 'reviews', label: t.nav.reviews },
    { id: 'location', label: t.nav.location },
  ];

  const go = (id: string, fromDrawer = false) => {
    // Blurring first stops Android Chrome from cancelling the smooth scroll when the drawer closes.
    if (fromDrawer && document.activeElement instanceof HTMLElement) document.activeElement.blur();
    setOpen(false);
    scrollToSection(id, fromDrawer ? 160 : 0);
  };

  const solid = scrolled || open;
  const tone = solid ? 'dark' : 'light';

  return (
    <>
      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-ink/30 backdrop-blur-[2px] transition-opacity duration-200 md:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,padding] duration-300 ${
          solid
            ? 'bg-sand/95 py-2.5 shadow-[0_1px_0_var(--color-sand-line)] backdrop-blur-md'
            : 'py-4 md:py-5'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            aria-label={t.nav.home}
            onClick={(e) => {
              e.preventDefault();
              setOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`whitespace-nowrap font-serif text-[1.35rem] font-medium tracking-[-0.01em] transition-colors sm:text-2xl ${
              solid ? 'text-ink' : 'text-white'
            }`}
          >
            Apartment Duri
          </a>

          <nav aria-label={t.nav.main} className="hidden items-center gap-1 md:flex">
            {items.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(item.id);
                }}
                className={`rounded-full px-4 py-2.5 text-[0.95rem] font-medium transition-colors ${
                  solid ? 'text-ink/80 hover:bg-sand-soft hover:text-ink' : 'text-white/90 hover:bg-white/15 hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ))}
            <LanguageSwitcher tone={tone} />
            <a
              href="#book"
              onClick={(e) => {
                e.preventDefault();
                go('book');
              }}
              className={`ml-2 rounded-full px-5 py-2.5 text-[0.95rem] font-semibold transition-colors ${
                solid ? 'bg-aegean text-white hover:bg-aegean-bright' : 'bg-white text-ink hover:bg-sand'
              }`}
            >
              {t.nav.book}
            </a>
          </nav>

          <div className="flex items-center gap-0.5 md:hidden">
            <LanguageSwitcher tone={tone} />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
              className={`grid h-11 w-11 place-items-center rounded-full transition-colors cursor-pointer ${
                solid ? 'text-ink hover:bg-sand-soft' : 'text-white hover:bg-white/15'
              }`}
            >
              {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <nav
          id="mobile-menu"
          aria-label={t.nav.main}
          inert={!open}
          className={`absolute inset-x-0 top-full border-t border-sand-line bg-sand shadow-lift transition-[opacity,transform] duration-200 md:hidden ${
            open ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0'
          }`}
        >
          <div className="space-y-1 px-4 py-4">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id, true)}
                className="block w-full rounded-xl px-4 py-3.5 text-left text-lg font-medium text-ink transition-colors hover:bg-sand-soft active:bg-sand-soft cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => go('book', true)}
                className="block w-full rounded-xl bg-aegean px-5 py-3.5 text-center font-semibold text-white transition-colors hover:bg-aegean-bright cursor-pointer"
              >
                {t.nav.book}
              </button>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
};

export default Navbar;
