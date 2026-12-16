import React, { useEffect, useState } from 'react';
import { useI18n } from '../i18n/I18nProvider';
import { scrollToSection } from '../utils';

/**
 * Whether the phone booking bar is showing: hidden over the hero (which has its own buttons)
 * and once the booking section enters view (staying hidden through Location and Footer below it).
 */
const useMobileBarVisible = (): boolean => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('top');
    const book = document.getElementById('book');
    if (!hero || !book) return;

    const update = () => {
      const heroOffScreen = hero.getBoundingClientRect().bottom <= 0;
      const beforeBook = book.getBoundingClientRect().top >= window.innerHeight;
      setVisible(heroOffScreen && beforeBook);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    window.visualViewport?.addEventListener('resize', update);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    ro?.observe(document.body);

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('resize', update);
      ro?.disconnect();
    };
  }, []);

  return visible;
};

/** A slim bar pinned to the bottom of phones: always one tap from the calendar. */
const MobileBookBar: React.FC = () => {
  const { t } = useI18n();
  const show = useMobileBarVisible();

  return (
    <div
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-sand-line bg-sand/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-md transition-[translate,visibility] duration-300 ease-glide md:hidden ${
        show ? 'visible translate-y-0' : 'invisible pointer-events-none translate-y-full'
      }`}
    >
      <button
        type="button"
        onClick={() => scrollToSection('book')}
        className="w-full rounded-full bg-aegean px-5 py-3.5 font-semibold text-white transition-colors active:bg-aegean-bright cursor-pointer"
      >
        {t.nav.book}
      </button>
    </div>
  );
};

export default MobileBookBar;
