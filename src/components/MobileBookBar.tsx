import React, { useEffect, useState } from 'react';
import { useI18n } from '../i18n/I18nProvider';
import { scrollToSection } from '../utils';

/**
 * Whether the phone booking bar is showing: hidden over the hero (which has its own buttons)
 * and while the booking or contact section is on screen.
 */
const useMobileBarVisible = (): boolean => {
  const [heroVisible, setHeroVisible] = useState(true);
  const [bookVisible, setBookVisible] = useState(false);
  const [contactVisible, setContactVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('top');
    const book = document.getElementById('book');
    const contact = document.querySelector('footer');
    if (!hero || !book || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) setHeroVisible(entry.isIntersecting);
        if (entry.target === book) setBookVisible(entry.isIntersecting);
        if (entry.target === contact) setContactVisible(entry.isIntersecting);
      }
    });
    observer.observe(hero);
    observer.observe(book);
    if (contact) observer.observe(contact);
    return () => observer.disconnect();
  }, []);

  return !heroVisible && !bookVisible && !contactVisible;
};

/** A slim bar pinned to the bottom of phones: always one tap from the calendar. */
const MobileBookBar: React.FC = () => {
  const { t } = useI18n();
  const show = useMobileBarVisible();

  return (
    <div
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-sand-line bg-sand/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-md transition-[transform,visibility] duration-300 md:hidden ${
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
