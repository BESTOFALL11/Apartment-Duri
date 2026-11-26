import React, { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { m, AnimatePresence } from 'framer-motion';
import { ROOMS } from '../constants';
import { Room, RoomImage } from '../types';
import { ChevronLeft, ChevronRight, Maximize2, X, Compass } from 'lucide-react';
import { scrollToSection } from '../utils/scroll';

interface LightboxState {
  title: string;
  images: RoomImage[];
  index: number;
}

const Showcase: React.FC = () => {
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const [activeRoomId, setActiveRoomId] = useState<string>('living');
  const lightboxTouchX = useRef<number | null>(null);

  // Lock page scroll while lightbox is open without breaking overflow-x
  useEffect(() => {
    if (!lightbox) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [lightbox]);

  const handleNext = useCallback(() => {
    setLightbox((prev) =>
      prev ? { ...prev, index: (prev.index + 1) % prev.images.length } : null
    );
  }, []);

  const handlePrev = useCallback(() => {
    setLightbox((prev) =>
      prev
        ? { ...prev, index: (prev.index - 1 + prev.images.length) % prev.images.length }
        : null
    );
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handlePrev();
      else if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox, handleNext, handlePrev]);

  const scrollToRoom = (id: string) => {
    setActiveRoomId(id);
    scrollToSection(id);
  };

  return (
    <section id="showcase" className="py-16 md:py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <m.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-12 md:mb-16"
        >
          <span className="text-aegean font-semibold tracking-[0.22em] text-xs uppercase block mb-3">
            The Apartment
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-semibold text-ink tracking-tight mb-4">
            Curated Spaces
          </h2>
          <p className="text-muted text-base sm:text-lg leading-relaxed">
            A spotless, newly furnished first-floor apartment with an open-plan living &amp; kitchen
            area, private shaded balcony, and soundproof master bedroom.
          </p>
        </m.div>

        {/* Interactive Floor Plan */}
        <InteractiveFloorPlan activeRoomId={activeRoomId} onSelectRoom={scrollToRoom} />

        {/* Room Sections */}
        <div className="space-y-16 md:space-y-24">
          {ROOMS.map((room, index) => (
            <RoomSection
              key={room.id}
              room={room}
              index={index}
              onFullscreen={(images, idx) =>
                setLightbox({ title: room.title, images, index: idx })
              }
            />
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {lightbox && (
              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                role="dialog"
                aria-modal="true"
                aria-label={`${lightbox.title} fullscreen photo viewer`}
                className="fixed inset-0 z-[100] bg-ink/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
                onClick={() => setLightbox(null)}
              >
                {/* Top Bar */}
                <div
                  className="absolute top-4 inset-x-4 sm:top-6 sm:inset-x-8 flex items-center justify-between z-30"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="px-4 py-2 rounded-full bg-white/10 text-white text-xs sm:text-sm font-medium backdrop-blur-sm">
                    {lightbox.title} · {lightbox.index + 1} / {lightbox.images.length}
                  </div>
                  <button
                    type="button"
                    onClick={() => setLightbox(null)}
                    aria-label="Close fullscreen gallery"
                    className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
                  >
                    <X size={24} />
                  </button>
                </div>

                {/* Prev / Next Buttons */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrev();
                  }}
                  aria-label="Previous photo"
                  className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-black/45 hover:bg-black/70 border border-white/20 text-white transition-all cursor-pointer"
                >
                  <ChevronLeft size={28} />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext();
                  }}
                  aria-label="Next photo"
                  className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-black/45 hover:bg-black/70 border border-white/20 text-white transition-all cursor-pointer"
                >
                  <ChevronRight size={28} />
                </button>

                {/* Active Image */}
                <div
                  className="w-full max-w-5xl max-h-[76vh] flex items-center justify-center"
                  onClick={(e) => e.stopPropagation()}
                  onTouchStart={(e) => {
                    lightboxTouchX.current = e.touches[0].clientX;
                  }}
                  onTouchEnd={(e) => {
                    if (lightboxTouchX.current === null) return;
                    const delta = e.changedTouches[0].clientX - lightboxTouchX.current;
                    lightboxTouchX.current = null;
                    if (delta < -45) handleNext();
                    else if (delta > 45) handlePrev();
                  }}
                >
                  <m.img
                    key={lightbox.images[lightbox.index].src}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    src={lightbox.images[lightbox.index].src}
                    alt={lightbox.images[lightbox.index].alt}
                    className="max-w-full max-h-[76vh] object-contain rounded-xl shadow-2xl select-none"
                  />
                </div>

                {/* Caption */}
                <p
                  className="mt-4 text-center text-white/80 text-xs sm:text-sm max-w-xl px-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  {lightbox.images[lightbox.index].alt}
                </p>
              </m.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};

interface InteractiveFloorPlanProps {
  activeRoomId: string;
  onSelectRoom: (id: string) => void;
}

const FLOOR_ROOMS = [
  {
    id: 'balcony',
    label: 'Private Balcony',
    shortLabel: 'Balcony',
    d: 'M 20 42 H 580 A 10 10 0 0 1 590 52 V 92 A 10 10 0 0 1 580 102 H 20 A 10 10 0 0 1 10 92 V 52 A 10 10 0 0 1 20 42 Z',
    x: 300,
    y: 72,
  },
  {
    id: 'living',
    label: 'Living Area',
    shortLabel: 'Living',
    d: 'M 20 112 H 340 V 300 A 10 10 0 0 1 330 310 H 20 A 10 10 0 0 1 10 300 V 112 Z',
    x: 175,
    y: 212,
  },
  {
    id: 'kitchen',
    label: 'Full Kitchen',
    shortLabel: 'Kitchen',
    d: 'M 350 112 H 580 A 10 10 0 0 1 590 122 V 192 H 350 V 112 Z',
    x: 470,
    y: 152,
  },
  {
    id: 'bedroom',
    label: 'Bedroom',
    shortLabel: 'Bedroom',
    d: 'M 350 202 H 480 V 300 A 10 10 0 0 1 470 310 H 350 V 202 Z',
    x: 415,
    y: 258,
  },
  {
    id: 'bath',
    label: 'Bathroom',
    shortLabel: 'Bath',
    d: 'M 490 202 H 580 A 10 10 0 0 1 590 212 V 300 A 10 10 0 0 1 580 310 H 490 V 202 Z',
    x: 540,
    y: 258,
  },
];

const InteractiveFloorPlan: React.FC<InteractiveFloorPlanProps> = ({
  activeRoomId,
  onSelectRoom,
}) => {
  return (
    <div className="max-w-4xl mx-auto mb-16 md:mb-24">
      <div className="bg-white border border-sand-line rounded-3xl p-5 sm:p-8 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Compass size={16} className="text-aegean" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-aegean">
              Interactive Floor Plan
            </span>
          </div>
          <span className="text-xs text-muted">
            Select any room to jump directly to its gallery
          </span>
        </div>

        {/* Matched 12:7 aspect ratio on mobile AND desktop — eliminates vertical dead space */}
        <div className="aspect-[12/7] w-full bg-sand/70 rounded-2xl border border-sand-line/70 p-2 sm:p-4">
          <svg
            viewBox="0 0 600 350"
            className="w-full h-full select-none"
            role="img"
            aria-label="Interactive apartment floor plan showing Private Balcony, Living Area, Full Kitchen, Bedroom, and Bathroom"
          >
            {/* Orientation label */}
            <text
              x="300"
              y="22"
              textAnchor="middle"
              className="fill-muted text-[11px] font-semibold tracking-[0.18em] uppercase"
            >
              ↑ Pefkochori Main Street · 100m to Beach ↑
            </text>

            {FLOOR_ROOMS.map((room) => {
              const isActive = activeRoomId === room.id;
              return (
                <g
                  key={room.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Jump to ${room.label}`}
                  onClick={() => onSelectRoom(room.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectRoom(room.id);
                    }
                  }}
                  className="group cursor-pointer outline-none"
                >
                  <path
                    d={room.d}
                    className={`transition-colors duration-200 stroke-[2.5px] ${
                      isActive
                        ? 'fill-aegean-mist stroke-aegean'
                        : 'fill-white stroke-stone-300 group-hover:fill-aegean-mist/80 group-hover:stroke-aegean group-focus-visible:fill-aegean-mist group-focus-visible:stroke-aegean'
                    }`}
                  />
                  <text
                    x={room.x}
                    y={room.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className={`text-[13px] font-bold uppercase tracking-wider pointer-events-none transition-colors duration-200 ${
                      isActive
                        ? 'fill-aegean'
                        : 'fill-ink/80 group-hover:fill-aegean group-focus-visible:fill-aegean'
                    }`}
                  >
                    {room.label}
                  </text>
                </g>
              );
            })}

            {/* Door / Sliding Glass Connectors */}
            <path d="M 150 102 V 112" className="stroke-aegean/50 stroke-[2.5px]" />
            <path d="M 430 102 V 112" className="stroke-aegean/50 stroke-[2.5px]" />
            <path d="M 340 148 H 350" className="stroke-aegean/50 stroke-[2.5px]" />
            <path d="M 340 255 H 350" className="stroke-aegean/50 stroke-[2.5px]" />

            <text
              x="300"
              y="335"
              textAnchor="middle"
              className="fill-muted/80 text-[10px] font-medium tracking-[0.14em] uppercase"
            >
              1st Floor · Private Exterior Staircase Entrance
            </text>
          </svg>
        </div>

        {/* Quick-jump pill bar */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
          {FLOOR_ROOMS.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => onSelectRoom(room.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                activeRoomId === room.id
                  ? 'bg-aegean text-white'
                  : 'bg-sand-soft text-ink/80 hover:bg-aegean-mist hover:text-aegean'
              }`}
            >
              {room.shortLabel}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

interface RoomSectionProps {
  room: Room;
  index: number;
  onFullscreen: (images: RoomImage[], index: number) => void;
}

const RoomSection: React.FC<RoomSectionProps> = ({ room, index, onFullscreen }) => {
  const isEven = index % 2 === 0;
  const [currentIndex, setCurrentIndex] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % room.images.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + room.images.length) % room.images.length);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    touchStart.current = null;
    // Only trigger swipe when gesture is clearly horizontal (avoids accidental swipes during vertical scroll)
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  const currentPhoto = room.images[currentIndex];

  return (
    <article
      id={room.id}
      className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-center"
    >
      {/* Photo Gallery Column */}
      <m.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.45 }}
        className={`lg:col-span-7 ${isEven ? 'lg:order-1' : 'lg:order-2'}`}
      >
        <div
          className="relative rounded-2xl sm:rounded-3xl overflow-hidden aspect-[4/3] sm:aspect-[16/10] bg-sand-soft border border-sand-line shadow-editorial group select-none"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {/* Portrait-aware image framing: prevents vertical bathroom photos from losing shower/sink */}
          {currentPhoto.portrait ? (
            <>
              <img
                src={currentPhoto.smSrc}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-35"
              />
              <img
                key={currentPhoto.src}
                src={currentPhoto.src}
                srcSet={`${currentPhoto.smSrc} 720w, ${currentPhoto.src} 1280w`}
                sizes="(max-width: 1024px) 100vw, 60vw"
                alt={currentPhoto.alt}
                loading="lazy"
                decoding="async"
                onClick={() => onFullscreen(room.images, currentIndex)}
                className="relative z-10 w-full h-full object-contain cursor-zoom-in transition-opacity duration-300"
              />
            </>
          ) : (
            <img
              key={currentPhoto.src}
              src={currentPhoto.src}
              srcSet={`${currentPhoto.smSrc} 720w, ${currentPhoto.src} 1280w`}
              sizes="(max-width: 1024px) 100vw, 60vw"
              alt={currentPhoto.alt}
              loading="lazy"
              decoding="async"
              onClick={() => onFullscreen(room.images, currentIndex)}
              className="w-full h-full object-cover cursor-zoom-in transition-opacity duration-300"
            />
          )}

          {/* Top Counter + Fullscreen Pill (z-30 so arrows never occlude it) */}
          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between z-30 pointer-events-none">
            <span className="px-3 py-1 rounded-full bg-ink/70 text-white text-xs font-semibold backdrop-blur-sm tabular-nums border border-white/15">
              {currentIndex + 1} / {room.images.length}
            </span>

            <button
              type="button"
              onClick={() => onFullscreen(room.images, currentIndex)}
              aria-label={`View ${room.title} photo fullscreen`}
              className="pointer-events-auto p-2.5 rounded-full bg-ink/70 hover:bg-ink/90 text-white backdrop-blur-sm border border-white/20 shadow-md transition-colors cursor-pointer"
            >
              <Maximize2 size={16} />
            </button>
          </div>

          {/* Prev / Next Controls — pointer-events-none on wrappers prevents top-corner occlusion */}
          <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center z-20 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={handlePrev}
              aria-label={`Previous ${room.title} photo`}
              className="pointer-events-auto p-2.5 rounded-full bg-ink/75 hover:bg-ink/95 text-white backdrop-blur-sm border border-white/25 shadow-lg transition-colors cursor-pointer"
            >
              <ChevronLeft size={20} />
            </button>
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center z-20 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={handleNext}
              aria-label={`Next ${room.title} photo`}
              className="pointer-events-auto p-2.5 rounded-full bg-ink/75 hover:bg-ink/95 text-white backdrop-blur-sm border border-white/25 shadow-lg transition-colors cursor-pointer"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Clickable Thumbnail Strip — clean balanced grid, zero horizontal scrollbars */}
        <div
          className={`grid gap-2.5 mt-3 ${
            room.images.length === 4 ? 'grid-cols-4' : 'grid-cols-3'
          }`}
        >
          {room.images.map((photo, idx) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Show ${room.title} photo ${idx + 1}`}
              aria-current={idx === currentIndex ? 'true' : undefined}
              className={`relative aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                idx === currentIndex
                  ? 'border-aegean ring-2 ring-aegean/25 opacity-100'
                  : 'border-transparent opacity-65 hover:opacity-100'
              }`}
            >
              <img
                src={photo.smSrc}
                alt=""
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      </m.div>

      {/* Details Column */}
      <m.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.45, delay: 0.08 }}
        className={`lg:col-span-5 ${isEven ? 'lg:order-2' : 'lg:order-1'}`}
      >
        <div className="bg-white border border-sand-line rounded-3xl p-6 sm:p-8 lg:p-9 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-aegean mb-3">
            {room.tag}
          </p>

          <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-ink tracking-tight mb-4">
            {room.title}
          </h3>

          <p className="text-muted text-sm sm:text-base leading-relaxed mb-6">
            {room.description}
          </p>

          <div className="flex flex-wrap gap-2 pt-4 border-t border-sand-line/80">
            {room.features.map((feature) => (
              <span
                key={feature}
                className="px-3 py-1.5 rounded-full bg-sand text-ink/85 border border-sand-line text-xs font-medium"
              >
                {feature}
              </span>
            ))}
          </div>
        </div>
      </m.div>
    </article>
  );
};

export default Showcase;
