import React, { useState } from 'react';
import { ArrowRight, Images } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { AMENITIES, MOSAIC, PHOTOS, ROOM_ORDER, type PhotoId } from '../data';
import { Reveal, SectionHeading } from './ui';
import Lightbox from './Lightbox';

const indexOf = (id: PhotoId) => PHOTOS.findIndex((p) => p.id === id);

const Apartment: React.FC = () => {
  const { t } = useI18n();
  const [lightbox, setLightbox] = useState<number | null>(null);

  return (
    <section id="apartment" aria-labelledby="apartment-title" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="apartment-title"
          eyebrow={t.apartment.eyebrow}
          title={t.apartment.title}
          lead={t.apartment.lead}
        />

        {/* Photo grid: one big, four small. Tap any to open the full gallery. */}
        <Reveal className="relative mt-10 md:mt-14">
          <div className="grid grid-cols-2 gap-2 overflow-hidden rounded-[1.75rem] sm:gap-3 md:h-[36rem] md:grid-cols-4 md:grid-rows-2">
            {MOSAIC.map((id, i) => {
              const photo = PHOTOS[indexOf(id)];
              const big = i === 0;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLightbox(indexOf(id))}
                  className={`group relative overflow-hidden bg-sand-soft cursor-zoom-in ${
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
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setLightbox(0)}
            className="absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2.5 text-sm font-semibold text-ink shadow-soft backdrop-blur transition-colors hover:bg-white sm:bottom-5 sm:right-5 cursor-pointer"
          >
            <Images size={17} aria-hidden="true" />
            {t.apartment.showAll(PHOTOS.length)}
          </button>
        </Reveal>

        <div className="mt-16 grid gap-12 md:mt-20 md:grid-cols-12 md:gap-10 lg:gap-16">
          {/* Rooms */}
          <ul className="space-y-9 md:col-span-7">
            {ROOM_ORDER.map((room, i) => {
              const roomPhotos = PHOTOS.filter((p) => p.room === room);
              const first = roomPhotos[0];
              const openRoom = () => setLightbox(indexOf(first.id));
              return (
                <li key={room}>
                  <Reveal delay={i * 60} className="flex gap-5 sm:gap-6">
                    <button
                      type="button"
                      onClick={openRoom}
                      className="group h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-sand-soft sm:h-28 sm:w-28 cursor-zoom-in"
                    >
                      <img
                        src={first.smSrc}
                        alt={t.photos[first.id]}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </button>
                    <div className="min-w-0">
                      <h3 className="font-serif text-2xl font-medium text-ink">{t.rooms[room].title}</h3>
                      <p className="mt-1.5 leading-relaxed text-muted">{t.rooms[room].text}</p>
                      <button
                        type="button"
                        onClick={openRoom}
                        aria-label={`${t.rooms[room].title}: ${t.photosCount(roomPhotos.length)}`}
                        className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-aegean transition-colors hover:text-aegean-bright cursor-pointer"
                      >
                        {t.photosCount(roomPhotos.length)}
                        <ArrowRight size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ul>

          {/* What's included */}
          <Reveal className="md:col-span-5">
            <div className="rounded-[1.75rem] bg-sand-soft p-7 sm:p-9 md:sticky md:top-28 md:p-7 lg:p-9">
              <h3 className="font-serif text-2xl font-medium text-ink">{t.apartment.includedTitle}</h3>
              <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                {AMENITIES.map(({ id, icon: Icon }) => (
                  <li key={id} className="flex items-center gap-3 text-[0.97rem] text-ink">
                    <Icon size={19} strokeWidth={1.7} aria-hidden="true" className="shrink-0 text-aegean" />
                    {t.amenities[id]}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>

      <Lightbox index={lightbox} onChange={setLightbox} onClose={() => setLightbox(null)} />
    </section>
  );
};

export default Apartment;
