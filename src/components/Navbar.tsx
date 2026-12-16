import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18nProvider';
import { scrollBehavior, scrollToSection } from '../utils';
import LanguageSwitcher from './LanguageSwitcher';

const DESKTOP_QUERY = '(min-width: 64rem)';

const Navbar: React.FC = () => {
  const { t } = useI18n();
  const [menu, setMenu] = useState<'navigation' | 'languages' | null>(null);
  const open = menu === 'navigation';
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => setMenu(null);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) {
        e.preventDefault();
        setMenu(null);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const items = [
    { id: 'apartment', label: t.nav.apartment },
    { id: 'reviews', label: t.nav.reviews },
    { id: 'location', label: t.nav.location },
  ];

  const mobileItems = [
    ...items,
    { id: 'contact', label: t.footer.contact },
  ];

  const go = (id: string, fromDrawer = false) => {
    // Blurring first stops Android Chrome from cancelling the smooth scroll when the drawer closes.
    if (fromDrawer && document.activeElement instanceof HTMLElement) document.activeElement.blur();
    setMenu(null);
    scrollToSection(id, fromDrawer ? 160 : 0);
  };

  const setLanguagesOpen = useCallback((show: boolean) => {
    setMenu((current) => (show ? 'languages' : current === 'languages' ? null : current));
  }, []);

  const solid = scrolled || open;
  const tone = solid ? 'dark' : 'light';

  return (
    <>
      <div
        aria-hidden="true"
        onClick={() => setMenu(null)}
        className={`fixed inset-0 z-40 bg-night/30 backdrop-blur-[2px] transition-opacity duration-200 lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <header
        onBlur={(e) => {
          if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) {
            setMenu(null);
          }
        }}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,padding] duration-300 ${
          solid
            ? 'bg-sand/95 py-2.5 shadow-[0_1px_0_var(--color-sand-line)] backdrop-blur-md'
            : 'py-4 lg:py-5'
        }`}
      >
        <div className="relative z-20 mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
          <a
            href="#top"
            aria-label={t.nav.home}
            onClick={(e) => {
              e.preventDefault();
              setMenu(null);
              window.scrollTo({ top: 0, behavior: scrollBehavior() });
            }}
            className={`min-w-0 truncate font-serif text-[1.2rem] font-medium tracking-[-0.01em] transition-colors min-[360px]:text-[1.35rem] sm:text-2xl ${
              solid ? 'text-ink' : 'text-white'
            }`}
          >
            Apartment Duri
          </a>

          <nav aria-label={t.nav.main} className="flex shrink-0 items-center gap-0.5 lg:gap-1">
            {items.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(item.id);
                }}
                className={`hidden rounded-full px-4 py-2.5 text-[0.95rem] font-medium transition-colors lg:block ${
                  solid ? 'text-ink/80 hover:bg-sand-soft hover:text-ink' : 'text-white/90 hover:bg-white/15 hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ))}
            <LanguageSwitcher
              tone={tone}
              disabled={open}
              isOpen={menu === 'languages'}
              setOpen={setLanguagesOpen}
            />
            <a
              href="#book"
              onClick={(e) => {
                e.preventDefault();
                go('book');
              }}
              className={`ml-2 hidden rounded-full px-5 py-2.5 text-[0.95rem] font-semibold transition-colors lg:block ${
                solid ? 'bg-aegean text-white hover:bg-aegean-bright' : 'bg-ivory text-night hover:bg-[#ffe1b8] dark:bg-[#f7d4a3]'
              }`}
            >
              {t.nav.book}
            </a>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenu(open ? null : 'navigation')}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
              className={`grid h-11 w-11 place-items-center rounded-full transition-colors cursor-pointer lg:hidden ${
                solid ? 'text-ink hover:bg-sand-soft' : 'text-white hover:bg-white/15'
              }`}
            >
              <span className="menu-mark" aria-hidden="true"><span /></span>
            </button>
          </nav>
        </div>

        <nav
          id="mobile-menu"
          aria-label={t.nav.main}
          inert={!open}
          className={`absolute inset-x-0 top-full z-10 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-sand-line bg-sand shadow-lift transition-[opacity,translate,visibility] duration-200 ease-glide lg:hidden ${
            open ? 'visible translate-y-0 opacity-100' : 'invisible pointer-events-none -translate-y-2 opacity-0'
          }`}
        >
          <div className="space-y-1 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            {mobileItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id, true)}
                className="block w-full rounded-xl px-4 py-3 text-left text-[1.0625rem] font-medium text-ink transition-colors hover:bg-sand-soft active:bg-sand-soft cursor-pointer"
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
