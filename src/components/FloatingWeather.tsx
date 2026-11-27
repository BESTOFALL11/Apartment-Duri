import React, { useEffect, useRef, useState } from 'react';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import type { Dictionary } from '../i18n/en';
import { COORDS } from '../data';
import { useMobileBarVisible } from './MobileBookBar';

/* Live weather: air from Open-Meteo, sea surface temperature from their marine API. */

interface WeatherNow {
  air: number;
  sea: number | null;
  wind: number;
  code: number;
  isDay: boolean;
}

type Condition = keyof Dictionary['weather']['conditions'];

const describe = (code: number, isDay: boolean): { key: Condition; icon: LucideIcon } => {
  if (code === 0) return { key: 'clear', icon: isDay ? Sun : Moon };
  if (code <= 2) return { key: 'mainlyClear', icon: isDay ? CloudSun : Moon };
  if (code === 3) return { key: 'cloudy', icon: Cloud };
  if (code <= 48) return { key: 'fog', icon: CloudFog };
  if (code <= 57) return { key: 'drizzle', icon: CloudDrizzle };
  if (code <= 67) return { key: 'rain', icon: CloudRain };
  if (code <= 77 || code === 85 || code === 86) return { key: 'snow', icon: CloudSnow };
  if (code <= 82) return { key: 'showers', icon: CloudRain };
  return { key: 'storm', icon: CloudLightning };
};

const WEATHER_URL = `https://api.open-meteo.com/v1/forecast?latitude=${COORDS.lat}&longitude=${COORDS.lon}&current=temperature_2m,weather_code,wind_speed_10m,is_day&timezone=Europe%2FAthens`;
const SEA_URL = `https://marine-api.open-meteo.com/v1/marine?latitude=${COORDS.lat}&longitude=${COORDS.lon}&current=sea_surface_temperature`;

/**
 * Small weather badge pinned bottom-left on every screen: air and sea temperature at a glance,
 * tap for conditions and wind. On phones it sits above the booking bar whenever that bar shows.
 */
const FloatingWeather: React.FC = () => {
  const { t, locale } = useI18n();
  const barVisible = useMobileBarVisible();
  const [weather, setWeather] = useState<WeatherNow | null>(null);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    const getJson = (url: string) =>
      fetch(url, { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);

    const load = async () => {
      const [air, sea] = await Promise.all([getJson(WEATHER_URL), getJson(SEA_URL)]);
      if (!air?.current) return;
      const seaTemp = sea?.current?.sea_surface_temperature;
      setWeather({
        air: Math.round(air.current.temperature_2m),
        sea: typeof seaTemp === 'number' ? Math.round(seaTemp) : null,
        wind: Math.round(air.current.wind_speed_10m),
        code: air.current.weather_code,
        isDay: air.current.is_day === 1,
      });
    };

    // Start once the page has settled, so the weather never competes with the hero photo.
    const start = window.setTimeout(load, 1200);
    const refresh = window.setInterval(load, 30 * 60 * 1000);
    return () => {
      controller.abort();
      window.clearTimeout(start);
      window.clearInterval(refresh);
    };
  }, []);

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

  if (!weather) return null;

  const condition = describe(weather.code, weather.isDay);
  const Icon = condition.icon;
  const conditionText = t.weather.conditions[condition.key];
  const deg = (n: number) => `${n.toLocaleString(locale)}°`;

  return (
    <div
      ref={wrapperRef}
      className={`fixed left-4 z-30 animate-fade-in transition-[bottom] duration-300 sm:left-6 md:bottom-6 ${
        barVisible
          ? 'bottom-[calc(5.75rem+env(safe-area-inset-bottom))]'
          : 'bottom-[calc(1rem+env(safe-area-inset-bottom))]'
      }`}
    >
      {open && (
        <div
          id="weather-details"
          role="dialog"
          aria-label={t.weather.title}
          className="absolute bottom-full left-0 mb-3 w-[17.5rem] rounded-3xl border border-sand-line bg-white p-5 shadow-lift animate-fade-in"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold text-ink">{t.weather.title}</h2>
              <p className="mt-0.5 text-sm text-muted">{conditionText}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                buttonRef.current?.focus();
              }}
              aria-label={t.lightbox.close}
              className="-mr-1.5 -mt-1.5 grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-sand hover:text-ink cursor-pointer"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <dl className="mt-4 grid grid-cols-3 divide-x divide-sand-line rounded-2xl bg-sand text-center">
            {[
              { label: t.weather.air, value: `${deg(weather.air)}C` },
              { label: t.weather.sea, value: weather.sea != null ? `${deg(weather.sea)}C` : '–' },
              { label: t.weather.wind, value: `${weather.wind} km/h` },
            ].map((stat) => (
              <div key={stat.label} className="px-1.5 py-3">
                <dt className="text-xs font-medium text-muted">{stat.label}</dt>
                <dd className="mt-0.5 text-sm font-bold text-ink tabular-nums">{stat.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-muted">{t.weather.source}</p>
        </div>
      )}

      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="weather-details"
        aria-label={`${t.weather.title}: ${conditionText}, ${t.weather.air} ${deg(weather.air)}C${
          weather.sea != null ? `, ${t.weather.sea} ${deg(weather.sea)}C` : ''
        }`}
        className="flex items-center gap-3 rounded-2xl border border-sand-line bg-white/95 py-2 pl-2 pr-4 shadow-soft backdrop-blur-md transition-shadow hover:shadow-lift cursor-pointer"
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-terracotta-soft text-terracotta">
          <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <span className="text-left leading-tight">
          <span className="block font-bold text-ink tabular-nums">
            {deg(weather.air)}
            {weather.sea != null && (
              <span className="font-medium text-muted">
                {' · '}
                {t.weather.sea} {deg(weather.sea)}
              </span>
            )}
          </span>
          <span className="block text-xs text-muted">{t.weather.place}</span>
        </span>
      </button>
    </div>
  );
};

export default FloatingWeather;
