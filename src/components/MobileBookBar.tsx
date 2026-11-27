import React, { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { scrollToSection } from '../utils';
import { useInquiry } from './Booking';

/**
 * Whether the phone booking bar is showing: hidden over the hero (which has its own buttons)
 * and while the booking section is on screen. The floating weather badge uses it to stay clear.
 */
export const useMobileBarVisible = (): boolean => {
  const [heroVisible, setHeroVisible] = useState(true);
  const [bookVisible, setBookVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('top');
    const book = document.getElementById('book');
    if (!hero || !book || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) setHeroVisible(entry.isIntersecting);
        if (entry.target === book) setBookVisible(entry.isIntersecting);
      }
    });
    observer.observe(hero);
    observer.observe(book);
    return () => observer.disconnect();
  }, []);

  return !heroVisible && !bookVisible;
};

/** A slim bar pinned to the bottom of phones: always one tap from the calendar or WhatsApp. */
const MobileBookBar: React.FC = () => {
  const { t } = useI18n();
  const inquiry = useInquiry();
  const show = useMobileBarVisible();

  return (
    <div
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-sand-line bg-sand/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-md transition-[transform,visibility] duration-300 md:hidden ${
        show ? 'visible translate-y-0' : 'invisible pointer-events-none translate-y-full'
      }`}
    >
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => scrollToSection('book')}
          className="flex-1 rounded-full bg-aegean px-5 py-3.5 font-semibold text-white transition-colors active:bg-aegean-bright cursor-pointer"
        >
          {t.mobileBar.book}
        </button>
        <a
          href={inquiry.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.mobileBar.whatsapp}
          className="grid h-[3.25rem] w-[3.25rem] shrink-0 place-items-center rounded-full bg-whatsapp text-white transition-colors active:bg-whatsapp-dark"
        >
          <MessageCircle size={22} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
};

export default MobileBookBar;
