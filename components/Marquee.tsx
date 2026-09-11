import React from 'react';
import { ChevronDown } from 'lucide-react';

const Marquee: React.FC = () => {
  const items = [
    "MODERN LIVING", "✦", "SEA VIEW", "✦", "FREE WIFI", "✦", "PRIME LOCATION", "✦",
    "SOUNDPROOF", "✦", "HALKIDIKI", "✦", "APARTMENT DURI", "✦"
  ];

  const scrollToAmenities = () => {
    const element = document.getElementById('amenities');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full bg-gradient-to-r from-sky-50 via-white to-sky-50 border-y border-brand-primary/20 overflow-hidden relative z-20 shadow-sm">
      {/* Edge Vignette / Gradient Masks */}
      <div className="absolute left-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-r from-white via-white/80 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-l from-white via-white/80 to-transparent z-10 pointer-events-none" />

      {/* Scrolling amenities text */}
      <div className="py-4 md:py-5">
        <div className="flex w-[200%] animate-scroll whitespace-nowrap hover:[animation-play-state:paused]">
          <div className="flex items-center space-x-8 md:space-x-12 px-6">
            {items.map((text, i) => (
              <span
                key={i}
                className={`font-bold tracking-[0.18em] text-sm md:text-base ${
                  text === '✦' ? 'text-sky-400 text-xs' : 'text-slate-800'
                }`}
              >
                {text}
              </span>
            ))}
          </div>
          <div className="flex items-center space-x-8 md:space-x-12 px-6">
            {items.map((text, i) => (
              <span
                key={`dup-${i}`}
                className={`font-bold tracking-[0.18em] text-sm md:text-base ${
                  text === '✦' ? 'text-sky-400 text-xs' : 'text-slate-800'
                }`}
              >
                {text}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Marquee;