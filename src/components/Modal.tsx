import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useExitTransition } from '../utils';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  label: string;
  className?: string;
  backdropClassName?: string;
  children: React.ReactNode;
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * One accessible dialog for the whole site: moves focus inside, keeps Tab inside,
 * closes on Escape, locks page scroll and gives focus back when it closes.
 */
const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  label,
  className = '',
  backdropClassName = 'bg-night',
  children,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const [overlayRef, visible] = useExitTransition(open ? true : null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const returnFocusTo = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';

    const panel = panelRef.current;
    const focusables = () => panel
      ? Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE))
          .filter((item) => !item.closest('[inert]') && item.getClientRects().length)
      : [];
    (focusables()[0] ?? panel)?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      root.style.overflow = previousOverflow;
      returnFocusTo?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!visible || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      inert={!open}
      className="overlay-motion fixed inset-0 z-[120]"
    >
      <div className={`absolute inset-0 ${backdropClassName}`} aria-hidden="true" />
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`relative h-full outline-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] ${className}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {children}
      </div>
    </div>,
    document.body
  );
};

export default Modal;
