import React, { useEffect, useId, useRef } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { LANGS, pathForLang } from '../i18n/languages';

interface LanguageSwitcherProps {
  /** 'light' = white text for the transparent header over the photo. */
  tone: 'light' | 'dark';
  disabled: boolean;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  tone,
  disabled,
  isOpen,
  setOpen,
}) => {
  const { lang, setLang, t } = useI18n();
  const menuId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const pendingFocusIndex = useRef<number | null>(null);
  const shown = !disabled && isOpen;

  useEffect(() => {
    if (!shown) {
      pendingFocusIndex.current = null;
      return;
    }
    if (pendingFocusIndex.current !== null) {
      itemRefs.current[pendingFocusIndex.current]?.focus();
      pendingFocusIndex.current = null;
    }
  }, [shown]);

  useEffect(() => {
    if (!shown) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [shown, setOpen]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;

    if (!shown) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        pendingFocusIndex.current = e.key === 'ArrowUp' ? LANGS.length - 1 : 0;
        setOpen(true);
      }
      return;
    }

    const activeIndex = itemRefs.current.findIndex((el) => el === document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = activeIndex === -1 ? 0 : (activeIndex + 1) % LANGS.length;
      itemRefs.current[next]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = activeIndex === -1 ? LANGS.length - 1 : (activeIndex - 1 + LANGS.length) % LANGS.length;
      itemRefs.current[prev]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      itemRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      itemRefs.current[LANGS.length - 1]?.focus();
    }
  };

  return (
    <div
      ref={wrapperRef}
      className="relative"
      onKeyDown={handleKeyDown}
      onBlur={(e) => {
        if (shown && e.relatedTarget && !wrapperRef.current?.contains(e.relatedTarget as Node)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) setOpen(!shown);
        }}
        aria-expanded={shown}
        aria-controls={shown ? menuId : undefined}
        aria-label={t.nav.language}
        className={`inline-flex h-11 items-center gap-1.5 rounded-full px-2.5 text-sm font-semibold uppercase tracking-wide transition-[color,background-color,opacity] sm:px-3 ${
          disabled
            ? `cursor-not-allowed opacity-40 ${tone === 'light' ? 'text-white' : 'text-ink'}`
            : `cursor-pointer ${
                tone === 'light'
                  ? 'text-white hover:bg-white/15'
                  : 'text-ink hover:bg-sand-soft'
              }`
        }`}
      >
        <Globe size={17} strokeWidth={1.9} aria-hidden="true" />
        {lang}
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`transition-transform duration-200 ${shown ? 'rotate-180' : ''}`}
        />
      </button>

      {shown && (
        <ul
          id={menuId}
          aria-label={t.nav.language}
          className="absolute right-0 top-full z-30 mt-2 max-h-[calc(100dvh-6rem)] w-48 max-w-[calc(100vw-5rem)] overflow-y-auto overscroll-contain rounded-2xl border border-sand-line bg-white p-1.5 shadow-lift animate-fade-in"
        >
          {LANGS.map((l, index) => {
            const active = l.code === lang;
            return (
              <li key={l.code}>
                <a
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  href={pathForLang(l.code)}
                  hrefLang={l.code}
                  lang={l.code}
                  aria-current={active ? 'true' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    setLang(l.code);
                    setOpen(false);
                    buttonRef.current?.focus();
                  }}
                  className={`flex min-h-11 items-center justify-between rounded-xl px-3.5 py-2.5 text-[0.95rem] transition-colors ${
                    active ? 'bg-aegean-mist font-semibold text-aegean' : 'text-ink hover:bg-sand'
                  }`}
                >
                  {l.name}
                  {active && <Check size={16} aria-hidden="true" />}
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default LanguageSwitcher;
