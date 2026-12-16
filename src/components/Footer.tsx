import React, { useState } from 'react';
import { ArrowUpRight, ChevronDown, Mail, MapPin, Phone } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { scrollBehavior } from '../utils';
import { LANGS, pathForLang } from '../i18n/languages';
import { BOOKING_COM_URL, EMAIL_ADDRESS, GOOGLE_MAPS_URL, PHONE_NUMBER } from '../data';
import ContactOptions from './ContactOptions';

const Footer: React.FC = () => {
  const { t, lang, setLang } = useI18n();
  const [phoneOpen, setPhoneOpen] = useState(false);

  return (
    <footer className="bg-night pb-10 text-white/75 md:pb-16">
      <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-white/10 pb-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-serif text-3xl font-medium text-white">Apartment Duri</p>
            <div aria-hidden="true" className="mt-3.5 h-px w-10 bg-sun/80" />
            <p className="mt-4 max-w-sm leading-relaxed">{t.footer.tagline}</p>
          </div>

          <div id="contact" className="scroll-mt-24 md:col-span-4">
            <h2 className="text-sm font-bold text-sun">{t.footer.contact}</h2>
            <ul className="mt-4 space-y-3">
              <li>
                <button
                  type="button"
                  onClick={() => setPhoneOpen((open) => !open)}
                  aria-controls="phone-options"
                  aria-expanded={phoneOpen}
                  className="-my-2 inline-flex min-h-11 items-center gap-2.5 text-left transition-colors hover:text-white cursor-pointer"
                >
                  <Phone size={15} aria-hidden="true" />
                  <span>
                    <span className="sr-only">{t.footer.contact}: </span>
                    {PHONE_NUMBER}
                  </span>
                  <ChevronDown size={16} aria-hidden="true" className={`transition-transform ${phoneOpen ? 'rotate-180' : ''}`} />
                </button>
                <ContactOptions phoneOpen={phoneOpen} />
              </li>
              <li>
                <a href={`mailto:${EMAIL_ADDRESS}`} className="inline-flex items-center gap-2.5 break-all transition-colors hover:text-white">
                  <Mail size={15} aria-hidden="true" />
                  {EMAIL_ADDRESS}
                </a>
              </li>
              <li>
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <MapPin size={15} aria-hidden="true" />
                  {t.footer.address}
                </a>
              </li>
              <li>
                <a
                  href={BOOKING_COM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-white transition-colors hover:text-sun"
                >
                  Booking.com
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-sm font-bold text-sun">{t.footer.languages}</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 md:grid-cols-1">
              {LANGS.map((l) => (
                <li key={l.code}>
                  <a
                    href={pathForLang(l.code)}
                    hrefLang={l.code}
                    lang={l.code}
                    aria-current={l.code === lang ? 'true' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      setLang(l.code);
                      window.scrollTo({ top: 0, behavior: scrollBehavior() });
                    }}
                    className={`transition-colors hover:text-white ${l.code === lang ? 'font-semibold text-white' : ''}`}
                  >
                    {l.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="py-6 text-sm text-white/50">
          © {new Date().getFullYear()} Apartment Duri. {t.footer.rights}
        </p>
      </div>
    </footer>
  );
};

export default Footer;
