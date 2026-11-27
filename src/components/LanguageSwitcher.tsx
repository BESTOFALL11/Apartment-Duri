import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { LANGS, pathForLang } from '../i18n/languages';

interface LanguageSwitcherProps {
  /** 'light' = white text for the transparent header over the photo. */
  tone: 'light' | 'dark';
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ tone }) => {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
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
  }, [open]);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t.nav.language}
        className={`inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
          tone === 'light'
            ? 'text-white hover:bg-white/15'
            : 'text-ink hover:bg-sand-soft'
        }`}
      >
        <Globe size={17} strokeWidth={1.9} aria-hidden="true" />
        {lang}
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <ul className="absolute right-0 top-full mt-2 w-48 overflow-hidden rounded-2xl border border-sand-line bg-white p-1.5 shadow-lift animate-fade-in">
          {LANGS.map((l) => {
            const active = l.code === lang;
            return (
              <li key={l.code}>
                <a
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
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[0.95rem] transition-colors ${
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
