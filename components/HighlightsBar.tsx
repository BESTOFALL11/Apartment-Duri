import React from 'react';
import { Waves, ShoppingBag, Users, Award, BadgePercent } from 'lucide-react';
import { AVERAGE_RATING } from '../constants';

const HIGHLIGHTS = [
  { icon: Waves, value: '100 m', label: 'to Pefkochori Beach' },
  { icon: ShoppingBag, value: '50 m', label: 'to Supermarket' },
  { icon: Users, value: 'Up to 4', label: 'Couples & Families' },
  { icon: Award, value: `${AVERAGE_RATING} / 10`, label: 'Booking.com Score' },
  { icon: BadgePercent, value: 'Direct Rate', label: 'No Booking Fees' },
];

const HighlightsBar: React.FC = () => {
  return (
    <section
      id="highlights"
      aria-label="Apartment highlights"
      className="bg-white border-b border-sand-line relative z-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-7">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-y-5 gap-x-4 md:gap-x-6">
          {HIGHLIGHTS.map((item, idx) => (
            <div
              key={item.label}
              className={`flex items-center gap-3.5 ${
                idx === HIGHLIGHTS.length - 1 ? 'col-span-2 sm:col-span-1 justify-center sm:justify-start' : ''
              }`}
            >
              <div className="h-10 w-10 rounded-xl bg-aegean-mist text-aegean flex items-center justify-center shrink-0">
                <item.icon size={19} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-bold text-ink leading-tight">{item.value}</p>
                <p className="text-xs text-muted truncate mt-0.5">{item.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HighlightsBar;
