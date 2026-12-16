import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { PHOTOS, ROOM_ORDER, type RoomId } from '../data';
import { useExitTransition } from '../utils';
import { useRoomStrip, useRoomTour } from './useRoomTour';
import Modal from './Modal';
import { movePhoto, type PhotoMotion } from './photoMotion';

interface LightboxProps {
  /** Room to open the photo tour at, or null when closed. */
  initialRoom: RoomId | null;
  onClose: () => void;
}

const Lightbox: React.FC<LightboxProps> = ({ initialRoom, onClose }) => {
  const { t } = useI18n();
  const open = initialRoom !== null;
  const { activeRoom, scrollRef, roomRefs, goToRoom, followScroll, interrupt } = useRoomTour(initialRoom);
  const [zoomIndex, setZoomIndex] = useState<number | null>(null);

  const backButtonRef = useRef<HTMLButtonElement>(null);
  const photoButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const photoRef = useRef<HTMLImageElement>(null);
  const motion = useRef<PhotoMotion>('open');
  const lastZoomIndexRef = useRef<number | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const total = PHOTOS.length;
  const zoomed = zoomIndex !== null;
  const [zoomRef, visibleIndex] = useExitTransition(zoomIndex);
  const current = visibleIndex ?? 0;
  const zoomedPhoto = PHOTOS[current];

  const groupedRooms = useMemo(
    () =>
      ROOM_ORDER.map((room) => ({
        room,
        items: PHOTOS.map((photo, globalIndex) => ({ photo, globalIndex })).filter(
          ({ photo }) => photo.room === room
        ),
      })),
    []
  );

  const tabs = useRoomStrip(open && !zoomed ? activeRoom : null);
  const zoomTabs = useRoomStrip(zoomed ? zoomedPhoto.room : null);

  useLayoutEffect(() => {
    if (!open) setZoomIndex(null);
  }, [open]);

  const next = useCallback(() => {
    motion.current = 'next';
    setZoomIndex((idx) => (idx === null ? null : (idx + 1) % total));
  }, [total]);

  const prev = useCallback(() => {
    motion.current = 'previous';
    setZoomIndex((idx) => (idx === null ? null : (idx - 1 + total) % total));
  }, [total]);

  // Measure only once the image has its actual dimensions. Interrupt cleanly on fast swipes.
  useLayoutEffect(() => {
    const image = photoRef.current;
    if (!image || visibleIndex === null) return;
    let cancel: (() => void) | undefined;
    const play = () => {
      cancel = movePhoto(image, photoButtonRefs.current[visibleIndex], zoomed ? motion.current : 'close');
    };
    if (image.complete) play();
    else if (zoomed) image.addEventListener('load', play, { once: true });
    return () => {
      image.removeEventListener('load', play);
      cancel?.();
    };
  }, [visibleIndex, zoomed]);

  // Move focus into the full-screen photo preview when opening it, and back to the photo card when closing it.
  useEffect(() => {
    if (!open) {
      lastZoomIndexRef.current = null;
      return;
    }
    if (zoomIndex !== null) {
      const enteredZoom = lastZoomIndexRef.current === null;
      lastZoomIndexRef.current = zoomIndex;
      if (enteredZoom) backButtonRef.current?.focus();
    } else if (lastZoomIndexRef.current !== null) {
      const previousIndex = lastZoomIndexRef.current;
      lastZoomIndexRef.current = null;
      photoButtonRefs.current[previousIndex]?.focus({ preventScroll: true });
    }
  }, [open, zoomIndex]);

  // Arrow keys step through photos while zoomed in.
  useEffect(() => {
    if (!open || !zoomed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, zoomed, next, prev]);

  // Warm up neighboring full-res frames when zoomed in.
  useEffect(() => {
    if (!open || !zoomed) return;
    for (const step of [1, -1]) {
      const img = new Image();
      img.src = PHOTOS[(current + step + total) % total].src;
    }
  }, [open, zoomed, current, total]);

  const closeZoom = useCallback(() => {
    const room = zoomIndex !== null ? PHOTOS[zoomIndex].room : null;
    setZoomIndex(null);
    if (room && room !== activeRoom) goToRoom(room, false);
  }, [zoomIndex, activeRoom, goToRoom]);

  const handleModalClose = useCallback(() => {
    if (zoomIndex !== null) {
      closeZoom();
    } else {
      onClose();
    }
  }, [zoomIndex, closeZoom, onClose]);

  return (
    <Modal
      open={open}
      onClose={handleModalClose}
      label={t.lightbox.label}
      backdropClassName="bg-sand"
      className="flex flex-col text-ink"
    >
      {/* Scrollable Room-by-Room Photo Tour */}
      <div
        aria-hidden={zoomed}
        inert={zoomed}
        className={`flex h-full flex-col ${zoomed ? 'pointer-events-none' : ''}`}
      >
        <header className="shrink-0 border-b border-sand-line bg-sand/95 backdrop-blur-md">
          <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-4 px-4 sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:px-8">
            <div className="flex flex-wrap items-baseline gap-x-3 py-3.5">
              <span className="font-serif text-xl font-medium text-ink">Apartment Duri</span>
              <span className="text-sm text-muted">· {t.photosCount(total)}</span>
            </div>

            <div
              ref={tabs}
              className="room-strip no-scrollbar relative col-span-2 row-start-2 -mx-4 flex min-w-0 items-center justify-center-safe gap-2 overflow-x-auto overscroll-x-contain border-t border-sand-line/70 px-4 py-2 sm:-mx-6 sm:px-6 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:mx-0 lg:border-0 lg:px-0"
            >
              {ROOM_ORDER.map((room) => (
                <button
                  key={room}
                  type="button"
                  onClick={() => goToRoom(room)}
                  aria-pressed={activeRoom === room}
                  aria-controls={`tour-${room}`}
                  className={`min-h-10 shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    activeRoom === room
                      ? 'border-transparent bg-aegean text-white shadow-sm'
                      : 'border-sand-line bg-surface/90 text-ink/80 hover:border-accent/40 hover:text-ink'
                  }`}
                >
                  {t.rooms[room].title}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.lightbox.close}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-sand-line bg-surface text-ink transition-colors hover:bg-sand-soft cursor-pointer"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div
          ref={scrollRef}
          onScroll={followScroll}
          onPointerDown={interrupt}
          onWheel={interrupt}
          onKeyDown={interrupt}
          className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain"
        >
          <div className="mx-auto max-w-6xl px-4 pt-6 pb-20 sm:px-6 sm:pt-8 sm:pb-24 lg:px-8">
            {groupedRooms.map(({ room, items }, groupIndex) => (
              <section
                key={room}
                id={`tour-${room}`}
                aria-labelledby={`gallery-room-${room}`}
                className={
                  groupIndex === 0
                    ? ''
                    : 'mt-12 border-t border-sand-line/80 pt-10 sm:mt-16 sm:pt-14'
                }
              >
                <div
                  ref={(el) => { roomRefs.current[room] = el; }}
                  className="grid gap-6 lg:grid-cols-12 lg:gap-10"
                >
                  <div className="lg:sticky lg:top-8 lg:col-span-4 lg:self-start">
                    <p className="text-sm font-semibold text-accent">{t.photosCount(items.length)}</p>
                    <h2
                      id={`gallery-room-${room}`}
                      className="mt-2 font-serif text-2xl font-medium tracking-[-0.015em] text-ink sm:text-3xl"
                    >
                      {t.rooms[room].title}
                    </h2>
                    <p className="mt-2.5 text-[0.95rem] leading-relaxed text-muted">
                      {t.rooms[room].text}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:col-span-8">
                    {items.map(({ photo, globalIndex }, idx) => {
                      const isWide =
                        idx === 0 || (items.length % 2 === 0 && idx === items.length - 1);
                      return (
                        <figure key={photo.id} className={isWide ? 'sm:col-span-2' : ''}>
                          <button
                            ref={(el) => {
                              photoButtonRefs.current[globalIndex] = el;
                            }}
                            type="button"
                            onClick={() => {
                              motion.current = 'open';
                              setZoomIndex(globalIndex);
                            }}
                            className={`group relative block w-full overflow-hidden rounded-2xl bg-sand-soft cursor-zoom-in ${
                              isWide ? 'aspect-[16/10]' : 'aspect-[4/3]'
                            }`}
                          >
                            <img
                              src={isWide ? photo.src : photo.smSrc}
                              srcSet={`${photo.smSrc} 720w, ${photo.src} 1280w`}
                              sizes={
                                isWide
                                  ? '(min-width: 1024px) 62vw, 100vw'
                                  : '(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw'
                              }
                              alt={t.photos[photo.id]}
                              loading={activeRoom === room && idx === 0 ? 'eager' : 'lazy'}
                              decoding="async"
                              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                            />
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-night/55 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
                            >
                              <Maximize2 size={15} />
                            </span>
                          </button>
                          <figcaption className="mt-2 px-0.5 text-[0.84rem] text-muted">
                            {t.photos[photo.id]}
                          </figcaption>
                        </figure>
                      );
                    })}
                  </div>
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>

      {/* Full-screen single-photo zoom overlay */}
      {visibleIndex !== null && (
        <div
          ref={zoomRef}
          inert={!zoomed}
          className="overlay-motion photo-zoom fixed inset-0 z-30 flex flex-col bg-night text-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
        >
          <div className="zoom-toolbar flex items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-5">
            <div className="flex min-w-0 items-center gap-3">
              <button
                ref={backButtonRef}
                type="button"
                onClick={closeZoom}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-white/20 cursor-pointer"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span>{t.lightbox.allPhotos}</span>
              </button>
              <p className="truncate text-sm" aria-live="polite">
                <span className="font-semibold">{t.rooms[zoomedPhoto.room].title}</span>
                <span className="text-white/60">
                  {' '}
                  · {t.lightbox.counter(current + 1, total)}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={closeZoom}
              aria-label={t.lightbox.close}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20 cursor-pointer"
            >
              <X size={22} aria-hidden="true" />
            </button>
          </div>

          <div
            className="zoom-stage relative flex min-h-0 flex-1 items-center justify-center px-3 py-4 sm:px-20"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeZoom();
            }}
            onTouchStart={(e) => {
              touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            }}
            onTouchEnd={(e) => {
              const start = touchStart.current;
              touchStart.current = null;
              if (!start) return;
              const dx = e.changedTouches[0].clientX - start.x;
              const dy = e.changedTouches[0].clientY - start.y;
              if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                if (dx < 0) next();
                else prev();
              }
            }}
          >
            <img
              ref={photoRef}
              src={zoomedPhoto.src}
              alt={t.photos[zoomedPhoto.id]}
              draggable={false}
              className="max-h-full max-w-full select-none rounded-lg object-contain shadow-2xl"
            />

            <button
              type="button"
              onClick={prev}
              aria-label={t.lightbox.prev}
              className="absolute left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-black/40 transition-colors hover:bg-black/65 sm:left-5 cursor-pointer"
            >
              <ChevronLeft size={26} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={t.lightbox.next}
              className="absolute right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-black/40 transition-colors hover:bg-black/65 sm:right-5 cursor-pointer"
            >
              <ChevronRight size={26} aria-hidden="true" />
            </button>
          </div>

          <div key={zoomedPhoto.id} className="zoom-caption view-enter px-6 text-center">
            <p aria-hidden="true" className="text-sm font-medium text-white/95">
              {t.photos[zoomedPhoto.id]}
            </p>
            <p className="mx-auto mt-1 max-w-xl text-xs leading-relaxed text-white/65 sm:text-[0.84rem]">
              {t.rooms[zoomedPhoto.room].text}
            </p>
          </div>

          <div ref={zoomTabs} className="zoom-rooms no-scrollbar relative flex justify-center-safe gap-2 overflow-x-auto overscroll-x-contain px-4 py-4 sm:px-6">
            {ROOM_ORDER.map((room) => {
              const first = PHOTOS.findIndex((p) => p.room === room);
              const active = zoomedPhoto.room === room;
              return (
                <button
                  key={room}
                  type="button"
                  onClick={() => {
                    motion.current = first > current ? 'next' : 'previous';
                    setZoomIndex(first);
                  }}
                  aria-pressed={active}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-ivory text-night'
                      : 'bg-white/10 text-white/85 hover:bg-white/20'
                  }`}
                >
                  {t.rooms[room].title}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </Modal>
  );
};

export default Lightbox;
