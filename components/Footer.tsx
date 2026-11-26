import React from 'react';
import { ExternalLink, Phone, Mail, MapPin } from 'lucide-react';
import {
  APP_NAME,
  PHONE_NUMBER,
  EMAIL_ADDRESS,
  BOOKING_COM_URL,
  GOOGLE_MAPS_URL,
} from '../constants';

const Footer: React.FC = () => {
  const scrollTo = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-ink text-sand/80 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 md:pt-14 md:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-white/10">
          {/* Brand Column */}
          <div>
            <p className="font-serif text-2xl font-semibold text-white tracking-tight mb-2">
              {APP_NAME}
            </p>
            <p className="text-sm text-sand/65 leading-relaxed max-w-xs">
              Modern, soundproof coastal apartment just 100 meters from Pefkochori Beach in
              Halkidiki, Greece.
            </p>
          </div>

          {/* Navigation Column */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300 mb-3.5">
              Explore
            </p>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'Curated Spaces', id: 'showcase' },
                { label: 'Amenities', id: 'amenities' },
                { label: 'Guest Reviews', id: 'reviews' },
                { label: 'Location & Arrival', id: 'location' },
                { label: 'Availability & Booking', id: 'book' },
              ].map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => scrollTo(e, link.id)}
                    className="text-sand/75 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact Column */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300 mb-3.5">
              Direct Contact
            </p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href={`tel:${PHONE_NUMBER.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 text-sand/75 hover:text-white transition-colors"
                >
                  <Phone size={14} aria-hidden="true" />
                  {PHONE_NUMBER}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${EMAIL_ADDRESS}`}
                  className="inline-flex items-center gap-2 text-sand/75 hover:text-white transition-colors"
                >
                  <Mail size={14} aria-hidden="true" />
                  {EMAIL_ADDRESS}
                </a>
              </li>
              <li>
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sand/75 hover:text-white transition-colors"
                >
                  <MapPin size={14} aria-hidden="true" />
                  Pefkochori, Halkidiki, Greece
                </a>
              </li>
              <li className="pt-1">
                <a
                  href={BOOKING_COM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sky-300 hover:text-sky-200 font-medium transition-colors"
                >
                  Booking.com Listing
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-sand/55">
          <p>&copy; {new Date().getFullYear()} {APP_NAME}. All rights reserved.</p>
          <p>Pefkochori · Kassandra · Halkidiki</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
