import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { en, type Dictionary } from './en';
import { el } from './el';
import { sr } from './sr';
import { bg } from './bg';
import { ro } from './ro';
import { de } from './de';
import { sq } from './sq';
import {
  DEFAULT_LANG,
  LANG_META,
  isLang,
  langFromBrowser,
  langFromPath,
  localeFor,
  pathForLang,
  type Lang,
} from './languages';

const DICTIONARIES: Record<Lang, Dictionary> = { en, el, sr, bg, ro, de, sq };
const STORAGE_KEY = 'apartment-duri:lang';

const readStored = (): Lang | null => {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return isLang(value) ? value : null;
  } catch {
    return null;
  }
};

const writeStored = (lang: Lang) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Private mode or blocked storage: the URL still carries the language.
  }
};

/** A language folder in the URL always wins; the root falls back to the last choice, then the browser. */
const detectInitialLang = (): Lang =>
  langFromPath(window.location.pathname) ?? readStored() ?? langFromBrowser() ?? DEFAULT_LANG;

const syncUrl = (lang: Lang) => {
  const target = pathForLang(lang);
  if (window.location.pathname !== target) {
    window.history.replaceState(null, '', `${target}${window.location.search}${window.location.hash}`);
  }
};

interface I18nValue {
  lang: Lang;
  locale: string;
  t: Dictionary;
  setLang: (lang: Lang) => void;
}

const I18nContext = createContext<I18nValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(detectInitialLang);

  useEffect(() => {
    syncUrl(lang);
    const meta = LANG_META[lang];
    document.documentElement.lang = meta.htmlLang;
    document.title = meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    writeStored(next);
    setLangState(next);
  }, []);

  const value = useMemo<I18nValue>(
    () => ({ lang, locale: localeFor(lang), t: DICTIONARIES[lang], setLang }),
    [lang, setLang]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = (): I18nValue => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
};
