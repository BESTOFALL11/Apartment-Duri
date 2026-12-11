import meta from './meta.json';

/** Languages offered on the site, in the order they appear in the switcher. */
export const LANGS = [
  { code: 'en', name: 'English', locale: 'en-GB' },
  { code: 'el', name: 'Ελληνικά', locale: 'el-GR' },
  { code: 'sr', name: 'Srpski', locale: 'sr-Latn-RS' },
  { code: 'bg', name: 'Български', locale: 'bg-BG' },
  { code: 'ro', name: 'Română', locale: 'ro-RO' },
  { code: 'de', name: 'Deutsch', locale: 'de-DE' },
  { code: 'sq', name: 'Shqip', locale: 'sq-AL' },
] as const;

export type Lang = (typeof LANGS)[number]['code'];

export const DEFAULT_LANG: Lang = 'en';

const CODES: readonly string[] = LANGS.map((l) => l.code);

export const isLang = (value: unknown): value is Lang =>
  typeof value === 'string' && CODES.includes(value);

export const localeFor = (lang: Lang): string =>
  LANGS.find((l) => l.code === lang)?.locale ?? 'en-GB';

interface LangMeta {
  htmlLang: string;
  ogLocale: string;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
}

export const SITE_URL: string = meta.siteUrl;
export const LANG_META = meta.languages as Record<Lang, LangMeta>;

const BASE = import.meta.env.BASE_URL || '/';

/** Root path of the site on GitHub Pages (/Apartment-Duri/). */
export const APP_ROOT = BASE;

/** English lives at the app root; every other language gets its own folder (/sr/, /de/ …). */
export const pathForLang = (lang: Lang): string =>
  lang === DEFAULT_LANG ? APP_ROOT : `${APP_ROOT}${lang}/`;

export const langFromPath = (pathname: string): Lang | null => {
  const rest = pathname.startsWith(APP_ROOT) ? pathname.slice(APP_ROOT.length) : '';
  const segment = rest.split('/')[0];
  return isLang(segment) && segment !== DEFAULT_LANG ? segment : null;
};

// Browser language → site language. Croatian, Bosnian and Montenegrin readers get Serbian (Latin).
const BROWSER_MAP: Record<string, Lang> = {
  en: 'en',
  el: 'el',
  sr: 'sr',
  hr: 'sr',
  bs: 'sr',
  sh: 'sr',
  cnr: 'sr',
  bg: 'bg',
  ro: 'ro',
  mo: 'ro',
  de: 'de',
  sq: 'sq',
  al: 'sq',
};

export const langFromBrowser = (): Lang | null => {
  if (typeof navigator === 'undefined') return null;
  const tags = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of tags) {
    const base = tag?.toLowerCase().split('-')[0];
    if (base && BROWSER_MAP[base]) return BROWSER_MAP[base];
  }
  return null;
};
