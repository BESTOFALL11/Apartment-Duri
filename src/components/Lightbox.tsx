import React, { useCallback, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { PHOTOS, ROOM_ORDER } from '../data';
import Modal from './Modal';

interface LightboxProps {
  /** Index into PHOTOS, or null when closed. */
  index: number | null;
  onChange: (index: number) => void;
  onClose: () => void;
}

const Lightbox: React.FC<LightboxProps> = ({ index, onChange, onClose }) => {
  const { t } = useI18n();
  const open = index !== null;
  const current = index ?? 0;
  const total = PHOTOS.length;
  const photo = PHOTOS[current];
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const next = useCallback(() => onChange((current + 1) % total), [current, total, onChange]);
  const prev = useCallback(() => onChange((current - 1 + total) % total), [current, total, onChange]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, next, prev]);

  // Warm up the neighbours so swiping never shows a blank frame.
  useEffect(() => {
    if (!open) return;
    for (const step of [1, -1]) {
      const img = new Image();
      img.src = PHOTOS[(current + step + total) % total].src;
    }
  }, [open, current, total]);

  return (
    <Modal open={open} onClose={onClose} label={t.lightbox.label} className="flex flex-col text-white">
      <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-5">
        <p className="text-sm" aria-live="polite">
          <span className="font-semibold">{t.rooms[photo.room].title}</span>
          <span className="text-white/60"> · {t.lightbox.counter(current + 1, total)}</span>
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.lightbox.close}
          className="grid h-11 w-11 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20 cursor-pointer"
        >
          <X size={22} aria-hidden="true" />
        </button>
      </div>

      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-3 py-4 sm:px-20"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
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
          key={photo.src}
          src={photo.src}
          alt={t.photos[photo.id]}
          draggable={false}
          className="max-h-full max-w-full select-none rounded-lg object-contain shadow-2xl animate-fade-in"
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

      <p aria-hidden="true" className="min-h-[1.25rem] px-6 text-center text-sm text-white/75">
        {t.photos[photo.id]}
      </p>

      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-4 sm:justify-center sm:px-6">
        {ROOM_ORDER.map((room) => {
          const first = PHOTOS.findIndex((p) => p.room === room);
          const active = photo.room === room;
          return (
            <button
              key={room}
              type="button"
              onClick={() => onChange(first)}
              aria-pressed={active}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                active ? 'bg-white text-ink' : 'bg-white/10 text-white/85 hover:bg-white/20'
              }`}
            >
              {t.rooms[room].title}
            </button>
          );
        })}
      </div>
    </Modal>
  );
};

export default Lightbox;
