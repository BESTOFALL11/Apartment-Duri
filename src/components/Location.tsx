import React, { useState } from 'react';
import {
  ArrowUpRight,
  Expand,
  Layers,
  Map as MapIcon,
  Plane,
  ShoppingBasket,
  UtensilsCrossed,
  Waves,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { COORDS, ENTRANCE_PHOTO, GOOGLE_MAPS_URL } from '../data';
import { Reveal, SectionHeading } from './ui';
import Modal from './Modal';

const DISTANCES = [
  { key: 'beach', icon: Waves },
  { key: 'market', icon: ShoppingBasket },
  { key: 'tavernas', icon: UtensilsCrossed },
  { key: 'airport', icon: Plane },
] as const;

/* ── Section ── */

const Location: React.FC = () => {
  const { t, lang } = useI18n();
  const [showEntrance, setShowEntrance] = useState(false);
  const [mapType, setMapType] = useState<'k' | 'm'>('k');
  // Pinning by coordinates (not by place name) keeps Google's "Open in Maps" card off the map;
  // the toolbar above already links to the listing.
  const mapSrc = `https://maps.google.com/maps?q=${COORDS.lat},${COORDS.lon}&hl=${lang}&t=${mapType}&z=17&ie=UTF8&output=embed`;

  return (
    <section
      id="location"
      aria-labelledby="location-title"
      className="border-y border-sand-line bg-sand-soft py-16 md:py-26"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="location-title"
          eyebrow={t.location.eyebrow}
          title={t.location.title}
        />

        <div className="mt-7 grid gap-5 md:mt-10 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-7">
            <div className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-sand-line bg-white shadow-soft">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand-line bg-sand/70 px-3 py-3 sm:px-4">
                <div
                  role="group"
                  aria-label={t.location.mapStyleLabel}
                  className="inline-flex items-center rounded-full border border-sand-line bg-white p-1"
                >
                  <button
                    type="button"
                    onClick={() => setMapType('k')}
                    aria-pressed={mapType === 'k'}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      mapType === 'k'
                        ? 'bg-aegean text-white'
                        : 'text-ink/75 hover:text-aegean'
                    }`}
                  >
                    <Layers size={13} aria-hidden="true" className="hidden sm:block" />
                    {t.location.mapSatellite}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapType('m')}
                    aria-pressed={mapType === 'm'}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      mapType === 'm'
                        ? 'bg-aegean text-white'
                        : 'text-ink/75 hover:text-aegean'
                    }`}
                  >
                    <MapIcon size={13} aria-hidden="true" className="hidden sm:block" />
                    {t.location.mapStreet}
                  </button>
                </div>

                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.location.openMaps}
                  className="inline-flex items-center gap-1 py-2 text-xs font-semibold text-aegean transition-colors hover:text-aegean-bright sm:mr-2"
                >
                  <span className="sm:hidden">Google Maps</span>
                  <span className="hidden sm:inline">{t.location.openMaps}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>

              <iframe
                key={`${lang}-${mapType}`}
                title={t.location.mapTitle}
                src={mapSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-72 w-full grow border-0 sm:h-96 lg:h-80"
              />
            </div>
          </Reveal>

          <div className="grid gap-5 md:grid-cols-2 lg:col-span-5 lg:flex lg:flex-col">
            <Reveal delay={60}>
              <ul className="divide-y divide-sand-line rounded-3xl border border-sand-line bg-white px-4 sm:px-6">
                {DISTANCES.map(({ key, icon: Icon }) => {
                  const d = t.location.distances[key];
                  return (
                    <li key={key} className="flex items-center gap-3 py-3.5">
                      <Icon size={20} strokeWidth={1.7} aria-hidden="true" className="shrink-0 text-aegean" />
                      <span className="min-w-0 flex-1 text-sm font-medium sm:text-base">{d.label}</span>
                      <span className="shrink-0 text-right">
                        <span className="font-serif text-lg font-medium tabular-nums">{d.value}</span>
                        {'detail' in d && <span className="block text-xs text-muted">{d.detail}</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Reveal>

            <Reveal delay={120}>
              <div className="flex h-full items-center gap-4 rounded-3xl border border-sand-line bg-white p-4 sm:p-5">
                <button
                  type="button"
                  onClick={() => setShowEntrance(true)}
                  aria-label={t.location.seeEntrance}
                  className="group relative size-20 shrink-0 overflow-hidden rounded-2xl bg-sand-soft sm:size-24 cursor-zoom-in"
                >
                  <img
                    src={ENTRANCE_PHOTO.smSrc}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute bottom-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-full bg-ink/70 text-white">
                    <Expand size={13} aria-hidden="true" />
                  </span>
                </button>
                <div className="min-w-0">
                  <h3 className="font-semibold text-ink">{t.location.arrivalTitle}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{t.location.arrivalText}</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      <Modal
        open={showEntrance}
        onClose={() => setShowEntrance(false)}
        label={t.location.entranceLabel}
        className="flex flex-col items-center justify-center gap-4 p-4 sm:p-8"
      >
        <button
          type="button"
          onClick={() => setShowEntrance(false)}
          aria-label={t.lightbox.close}
          className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
        >
          <X size={22} aria-hidden="true" />
        </button>
        <img
          src={ENTRANCE_PHOTO.src}
          alt={t.photos.outside}
          className="max-h-[78vh] max-w-full rounded-2xl object-contain shadow-2xl animate-fade-in"
        />
        <p aria-hidden="true" className="max-w-xl text-center text-sm text-white/80">
          {t.photos.outside}
        </p>
      </Modal>
    </section>
  );
};

export default Location;
