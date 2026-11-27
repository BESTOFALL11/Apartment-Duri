import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Expand,
  Layers,
  Map as MapIcon,
  Moon,
  Plane,
  ShoppingBasket,
  Sun,
  UtensilsCrossed,
  Waves,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import type { Dictionary } from '../i18n/en';
import { COORDS, ENTRANCE_PHOTO, GOOGLE_MAPS_URL } from '../data';
import { useInView } from '../utils';
import { Reveal, SectionHeading } from './ui';
import Modal from './Modal';

const DISTANCES = [
  { key: 'beach', icon: Waves },
  { key: 'market', icon: ShoppingBasket },
  { key: 'tavernas', icon: UtensilsCrossed },
  { key: 'airport', icon: Plane },
] as const;

/* ── Live weather: air from Open-Meteo, sea temperature from their marine API ── */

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

const LocalWeather: React.FC = () => {
  const { t, locale } = useI18n();
  const [ref, visible] = useInView<HTMLDivElement>({ rootMargin: '200px' });
  const [weather, setWeather] = useState<WeatherNow | null>(null);

  useEffect(() => {
    if (!visible) return;
    const controller = new AbortController();
    const getJson = (url: string) =>
      fetch(url, { signal: controller.signal }).then((r) => (r.ok ? r.json() : null)).catch(() => null);

    Promise.all([getJson(WEATHER_URL), getJson(SEA_URL)]).then(([air, sea]) => {
      if (!air?.current) return;
      const seaTemp = sea?.current?.sea_surface_temperature;
      setWeather({
        air: Math.round(air.current.temperature_2m),
        sea: typeof seaTemp === 'number' ? Math.round(seaTemp) : null,
        wind: Math.round(air.current.wind_speed_10m),
        code: air.current.weather_code,
        isDay: air.current.is_day === 1,
      });
    });
    return () => controller.abort();
  }, [visible]);

  const condition = weather ? describe(weather.code, weather.isDay) : null;
  const Icon = condition?.icon ?? Sun;
  const deg = (n: number) => `${n.toLocaleString(locale)}°C`;

  return (
    <div ref={ref} className="rounded-3xl border border-sand-line bg-white p-6 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold text-ink">{t.weather.title}</h3>
          <p className="mt-0.5 text-sm text-muted">
            {condition ? t.weather.conditions[condition.key] : '…'}
          </p>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-terracotta-soft text-terracotta">
          <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
        </span>
      </div>

      <dl className="mt-5 grid grid-cols-3 divide-x divide-sand-line rounded-2xl bg-sand text-center">
        {[
          { label: t.weather.air, value: weather ? deg(weather.air) : '–' },
          { label: t.weather.sea, value: weather?.sea != null ? deg(weather.sea) : '–' },
          { label: t.weather.wind, value: weather ? `${weather.wind} km/h` : '–' },
        ].map((stat) => (
          <div key={stat.label} className="px-2 py-3.5">
            <dt className="text-xs font-medium text-muted">{stat.label}</dt>
            <dd className="mt-0.5 font-bold text-ink tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-muted">{t.weather.source}</p>
    </div>
  );
};

/* ── Section ── */

const Location: React.FC = () => {
  const { t, lang } = useI18n();
  const [showEntrance, setShowEntrance] = useState(false);
  const [mapType, setMapType] = useState<'k' | 'm'>('k');
  const mapSrc = `https://maps.google.com/maps?q=Apartment+Duri,+Pefkochori,+Halkidiki,+Greece&hl=${lang}&t=${mapType}&z=17&ie=UTF8&iwloc=B&output=embed`;

  return (
    <section
      id="location"
      aria-labelledby="location-title"
      className="border-y border-sand-line bg-sand-soft/60 py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="location-title"
          eyebrow={t.location.eyebrow}
          title={t.location.title}
          lead={t.location.lead}
        />

        <div className="mt-10 grid gap-6 md:mt-14 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-7">
            <div className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-sand-line bg-white shadow-soft">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand-line bg-sand/70 px-4 py-3">
                <div
                  role="group"
                  aria-label={t.location.mapStyleLabel}
                  className="inline-flex items-center rounded-full border border-sand-line bg-white p-1"
                >
                  <button
                    type="button"
                    onClick={() => setMapType('k')}
                    aria-pressed={mapType === 'k'}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      mapType === 'k'
                        ? 'bg-aegean text-white'
                        : 'text-ink/75 hover:text-aegean'
                    }`}
                  >
                    <Layers size={13} aria-hidden="true" />
                    {t.location.mapSatellite}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapType('m')}
                    aria-pressed={mapType === 'm'}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      mapType === 'm'
                        ? 'bg-aegean text-white'
                        : 'text-ink/75 hover:text-aegean'
                    }`}
                  >
                    <MapIcon size={13} aria-hidden="true" />
                    {t.location.mapStreet}
                  </button>
                </div>

                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-sand-line bg-white px-3.5 py-1.5 text-xs font-semibold text-aegean transition-colors hover:bg-aegean hover:text-white"
                >
                  {t.location.openMaps}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>

              <iframe
                key={`${lang}-${mapType}`}
                title={t.location.mapTitle}
                src={mapSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-[22rem] w-full flex-1 border-0 sm:h-[28rem] lg:min-h-[30rem]"
              />
            </div>
          </Reveal>

          <div className="flex flex-col gap-6 lg:col-span-5">
            <Reveal delay={60}>
              <ul className="divide-y divide-sand-line rounded-3xl border border-sand-line bg-white px-6 sm:px-7">
                {DISTANCES.map(({ key, icon: Icon }) => {
                  const d = t.location.distances[key];
                  return (
                    <li key={key} className="flex items-center gap-4 py-4">
                      <Icon size={20} strokeWidth={1.7} aria-hidden="true" className="shrink-0 text-aegean" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-ink">{d.label}</span>
                        <span className="block text-sm text-muted">{d.detail}</span>
                      </span>
                      <span className="font-serif text-xl font-medium text-ink tabular-nums">{d.value}</span>
                    </li>
                  );
                })}
              </ul>
            </Reveal>

            <Reveal delay={120}>
              <div className="flex gap-5 rounded-3xl border border-sand-line bg-white p-5 sm:p-6">
                <button
                  type="button"
                  onClick={() => setShowEntrance(true)}
                  aria-label={t.location.seeEntrance}
                  className="group relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-sand-soft cursor-zoom-in"
                >
                  <img
                    src={ENTRANCE_PHOTO.smSrc}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute bottom-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-full bg-ink/70 text-white">
                    <Expand size={13} aria-hidden="true" />
                  </span>
                </button>
                <div className="min-w-0">
                  <h3 className="font-semibold text-ink">{t.location.arrivalTitle}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{t.location.arrivalText}</p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={180}>
              <LocalWeather />
            </Reveal>
          </div>
        </div>
      </div>

      <Modal
        open={showEntrance}
        onClose={() => setShowEntrance(false)}
        label={t.location.entranceLabel}
        className="flex flex-col items-center justify-center gap-4 p-4 sm:p-8"
      >
        <button
          type="button"
          onClick={() => setShowEntrance(false)}
          aria-label={t.lightbox.close}
          className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
        >
          <X size={22} aria-hidden="true" />
        </button>
        <img
          src={ENTRANCE_PHOTO.src}
          alt={t.photos.outside}
          className="max-h-[78vh] max-w-full rounded-2xl object-contain shadow-2xl animate-fade-in"
        />
        <p aria-hidden="true" className="max-w-xl text-center text-sm text-white/80">
          {t.photos.outside}
        </p>
      </Modal>
    </section>
  );
};

export default Location;
