import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { m, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  ExternalLink,
  Waves,
  ShoppingBag,
  UtensilsCrossed,
  Plane,
  Maximize2,
  X,
  Layers,
  Map as MapIcon,
} from 'lucide-react';
import { GOOGLE_MAPS_URL, asset } from '../constants';

const DISTANCES = [
  { icon: Waves, distance: '100 m', place: 'Pefkochori Beach', detail: '1 min walk' },
  { icon: ShoppingBag, distance: '50 m', place: 'Discount Markt', detail: 'Same main road' },
  { icon: UtensilsCrossed, distance: '2 min', place: 'Tavernas & Cafes', detail: 'Village promenade' },
  { icon: Plane, distance: '~75 min', place: 'Thessaloniki (SKG)', detail: 'Easy highway drive' },
];

type GoogleMapType = 'k' | 'm'; // k = Satellite with labels, m = Standard Google Street Map

const getGoogleEmbedUrl = (mapType: GoogleMapType) =>
  `https://maps.google.com/maps?q=Apartment+Duri,+Pefkochori,+Halkidiki,+Greece&hl=en&t=${mapType}&z=17&ie=UTF8&iwloc=B&output=embed`;

const Location: React.FC = () => {
  const [showEntrancePhoto, setShowEntrancePhoto] = useState(false);
  const [mapType, setMapType] = useState<GoogleMapType>('k');

  useEffect(() => {
    if (!showEntrancePhoto) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowEntrancePhoto(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showEntrancePhoto]);

  return (
    <section
      id="location"
      className="py-16 md:py-24 bg-sand-soft/70 border-y border-sand-line/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <m.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-12 md:mb-16"
        >
          <span className="text-aegean font-semibold tracking-[0.22em] text-xs uppercase block mb-3">
            The Neighborhood
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-semibold text-ink tracking-tight mb-4">
            In the Heart of Pefkochori
          </h2>
          <p className="text-muted text-base sm:text-lg">
            Park once and walk everywhere — sandy beaches, supermarkets, bakeries, and beachfront
            tavernas are all right outside your door.
          </p>
        </m.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Official Interactive Google Maps Card */}
          <m.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 flex flex-col"
          >
            <div className="flex flex-col flex-1 rounded-3xl overflow-hidden border border-sand-line shadow-editorial bg-white">
              {/* Clean Top Bar: Satellite / Street Map Switcher + Direct Google Maps Link */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-sand/70 border-b border-sand-line/80">
                <div
                  role="group"
                  aria-label="Google Maps view style"
                  className="inline-flex items-center p-1 rounded-full bg-white border border-sand-line shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setMapType('k')}
                    aria-pressed={mapType === 'k'}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      mapType === 'k'
                        ? 'bg-aegean text-white shadow-xs'
                        : 'text-ink/75 hover:text-aegean'
                    }`}
                  >
                    <Layers size={13} aria-hidden="true" />
                    Satellite
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapType('m')}
                    aria-pressed={mapType === 'm'}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      mapType === 'm'
                        ? 'bg-aegean text-white shadow-xs'
                        : 'text-ink/75 hover:text-aegean'
                    }`}
                  >
                    <MapIcon size={13} aria-hidden="true" />
                    Map
                  </button>
                </div>

                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-aegean text-ink hover:text-white text-xs font-semibold border border-sand-line transition-colors"
                >
                  <MapPin size={13} aria-hidden="true" />
                  Open in Google Maps
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              </div>

              {/* Real Google Maps Interactive Iframe (full place data, labels, unlimited zoom) */}
              <div className="relative flex-1 min-h-[380px] sm:min-h-[430px] bg-sand">
                <iframe
                  key={mapType}
                  title="Apartment Duri on Google Maps in Pefkochori, Halkidiki"
                  src={getGoogleEmbedUrl(mapType)}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="w-full h-full min-h-[380px] sm:min-h-[430px] border-0"
                />
              </div>
            </div>
          </m.div>

          {/* Distances & Easy Arrival Card */}
          <m.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-5 flex flex-col gap-5"
          >
            {/* Walking Distances Grid */}
            <div className="bg-white border border-sand-line rounded-3xl p-6 sm:p-7 shadow-card">
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-ink mb-5">
                Steps From Everything
              </h3>
              <div className="grid grid-cols-2 gap-3.5">
                {DISTANCES.map((item) => (
                  <div
                    key={item.place}
                    className="p-4 rounded-2xl bg-sand border border-sand-line/80"
                  >
                    <item.icon size={18} className="text-aegean mb-2" aria-hidden="true" />
                    <p className="text-lg font-bold text-ink leading-tight">{item.distance}</p>
                    <p className="text-xs font-semibold text-ink/85 mt-0.5">{item.place}</p>
                    <p className="text-[11px] text-muted mt-0.5">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Easy Arrival / Exterior Building Guide */}
            <div className="bg-white border border-sand-line rounded-3xl p-5 shadow-card flex items-center gap-4">
              <button
                type="button"
                onClick={() => setShowEntrancePhoto(true)}
                aria-label="Inspect exterior entrance photo of Apartment Duri"
                className="relative w-24 h-24 sm:w-28 sm:h-24 rounded-2xl overflow-hidden shrink-0 group cursor-pointer border border-sand-line"
              >
                <img
                  src={asset('images/Outside1-sm.webp')}
                  alt="Apartment Duri building exterior and private marble staircase"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute bottom-1.5 right-1.5 p-1 rounded-full bg-ink/70 text-white">
                  <Maximize2 size={12} aria-hidden="true" />
                </span>
              </button>

              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-aegean mb-1">
                  Easy Arrival
                </p>
                <h4 className="font-bold text-ink text-sm sm:text-base mb-1">
                  Private 1st-Floor Entrance
                </h4>
                <p className="text-xs text-muted leading-relaxed">
                  Directly accessible via the white exterior marble staircase on Pefkochori’s main
                  road, with free street parking out front.
                </p>
              </div>
            </div>
          </m.div>
        </div>
      </div>

      {/* Top-Level Portal Modal for Exterior Photo */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {showEntrancePhoto && (
              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                role="dialog"
                aria-modal="true"
                aria-label="Apartment Duri exterior building photo"
                className="fixed inset-0 z-[120] bg-ink/92 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
                onClick={() => setShowEntrancePhoto(false)}
              >
                <button
                  type="button"
                  onClick={() => setShowEntrancePhoto(false)}
                  aria-label="Close exterior photo"
                  className="absolute top-5 right-5 z-30 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer transition-colors"
                >
                  <X size={24} />
                </button>
                <div
                  className="max-w-4xl w-full flex flex-col items-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <img
                    src={asset('images/Outside1.webp')}
                    alt="Apartment Duri first-floor balcony and private marble staircase entrance"
                    className="max-h-[76vh] w-auto rounded-2xl shadow-2xl object-contain"
                  />
                  <p className="text-white/85 text-xs sm:text-sm text-center mt-4 max-w-xl">
                    Apartment Duri is located on the first floor — take the white marble staircase on the left.
                  </p>
                </div>
              </m.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};

export default Location;
