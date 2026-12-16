import React, { useState } from 'react';
import { Images, PanelsTopLeft } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { AMENITIES, MOSAIC, PHOTOS, type PhotoId, type RoomId } from '../data';
import { Reveal, SectionHeading, ViewSwitch } from './ui';
import Lightbox from './Lightbox';
import FloorPlan from './FloorPlan';

const indexOf = (id: PhotoId) => PHOTOS.findIndex((p) => p.id === id);

const Apartment: React.FC = () => {
  const { t } = useI18n();
  const [view, setView] = useState<'photos' | 'plan'>('photos');
  const [galleryRoom, setGalleryRoom] = useState<RoomId | null>(null);

  return (
    <section id="apartment" aria-labelledby="apartment-title" className="bg-sand py-16 md:py-26">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="apartment-title"
            eyebrow={t.apartment.eyebrow}
            title={t.apartment.title}
            lead={t.apartment.lead}
          />
          <ViewSwitch
            label={t.apartment.eyebrow}
            value={view}
            onChange={setView}
            options={[
              { value: 'photos', label: t.apartment.photos, icon: Images },
              { value: 'plan', label: t.apartment.plan, icon: PanelsTopLeft },
            ]}
          />
        </div>

        <Reveal className="apartment-views mt-6 md:mt-9">
          {view === 'plan' ? (
            <FloorPlan onOpenRoom={setGalleryRoom} />
          ) : (
            <div className="relative">
              <div className="room-mosaic grid grid-cols-2 gap-2 overflow-hidden rounded-[1.75rem] sm:gap-3 md:h-[36rem] md:grid-cols-4 md:grid-rows-2">
                {MOSAIC.map((id, i) => {
                  const photo = PHOTOS[indexOf(id)];
                  const big = i === 0;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setGalleryRoom(photo.room)}
                      className={`group relative overflow-hidden bg-sand-soft text-left cursor-zoom-in ${
                        big ? 'col-span-2 aspect-[4/3] md:row-span-2 md:aspect-auto' : 'aspect-[4/3] md:aspect-auto'
                      }`}
                    >
                      <img
                        src={big ? photo.src : photo.smSrc}
                        srcSet={`${photo.smSrc} 720w, ${photo.src} 1280w`}
                        sizes={big ? '(min-width: 768px) 50vw, 100vw' : '(min-width: 768px) 25vw, 50vw'}
                        alt={t.photos[id]}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-night/50 px-2.5 py-1 text-[0.72rem] font-medium tracking-wide text-white/95 backdrop-blur-sm sm:left-3.5 sm:top-3.5 sm:px-3 sm:text-xs"
                      >
                        {t.rooms[photo.room].title}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setGalleryRoom('living')}
                className="absolute bottom-3 right-3 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-full bg-surface/95 px-3.5 py-2.5 text-[0.82rem] font-semibold text-ink shadow-soft backdrop-blur transition-colors hover:bg-surface sm:bottom-5 sm:right-5 sm:px-4 sm:text-sm cursor-pointer"
              >
                <Images size={16} aria-hidden="true" className="shrink-0" />
                <span>{t.apartment.showAll(PHOTOS.length)}</span>
              </button>
            </div>
          )}
        </Reveal>

        {/* What's in the apartment — balanced 2/3/4-column grid below the photos */}
        <Reveal className="mt-8 md:mt-10">
          <div className="rounded-[1.75rem] border border-sand-line/70 bg-sand-soft p-5 sm:p-8 lg:p-10">
            <h3 className="font-serif text-[1.35rem] font-medium text-ink sm:text-[1.6rem]">
              {t.apartment.includedTitle}
            </h3>
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3.5 sm:mt-6 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-4 lg:grid-cols-4">
              {AMENITIES.map(({ id, icon: Icon }) => (
                <li key={id} className="flex items-center gap-2.5 text-[0.88rem] leading-snug text-ink sm:gap-3 sm:text-[0.95rem]">
                  <Icon size={18} strokeWidth={1.7} aria-hidden="true" className="shrink-0 text-accent" />
                  <span className="min-w-0 hyphens-auto wrap-anywhere">{t.amenities[id]}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>

      <Lightbox initialRoom={galleryRoom} onClose={() => setGalleryRoom(null)} />
    </section>
  );
};

export default Apartment;
