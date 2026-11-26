import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { m, AnimatePresence } from 'framer-motion';
import {
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  Wind,
  Droplets,
  X,
  MapPin,
  Thermometer,
} from 'lucide-react';

const LATITUDE = 39.99062;
const LONGITUDE = 23.60732;
const LOCATION_NAME = 'Pefkochori';
const WEATHER_URL = `https://api.open-meteo.com/v1/forecast?latitude=${LATITUDE}&longitude=${LONGITUDE}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day&timezone=Europe%2FAthens`;

interface WeatherData {
  temperature: number;
  apparentTemp: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  isDay: boolean;
}

// Module-level shared store so desktop & mobile navbar badges make ONE single network request
let cachedWeather: WeatherData | null = null;
let inflightRequest: Promise<WeatherData | null> | null = null;
let lastFetchedAt = 0;
const listeners = new Set<(data: WeatherData | null) => void>();

const fetchSharedWeather = async (force = false): Promise<WeatherData | null> => {
  const now = Date.now();
  if (!force && cachedWeather && now - lastFetchedAt < 30 * 60 * 1000) {
    return cachedWeather;
  }
  if (inflightRequest) return inflightRequest;

  inflightRequest = (async () => {
    try {
      const res = await fetch(WEATHER_URL);
      if (!res.ok) return cachedWeather;
      const data = await res.json();
      if (!data?.current) return cachedWeather;

      cachedWeather = {
        temperature: Math.round(data.current.temperature_2m),
        apparentTemp: Math.round(data.current.apparent_temperature),
        humidity: Math.round(data.current.relative_humidity_2m),
        windSpeed: Math.round(data.current.wind_speed_10m),
        weatherCode: data.current.weather_code,
        isDay: data.current.is_day === 1,
      };
      lastFetchedAt = Date.now();
      listeners.forEach((fn) => fn(cachedWeather));
      return cachedWeather;
    } catch {
      return cachedWeather;
    } finally {
      inflightRequest = null;
    }
  })();

  return inflightRequest;
};

const usePefkochoriWeather = (): WeatherData | null => {
  const [weather, setWeather] = useState<WeatherData | null>(cachedWeather);

  useEffect(() => {
    listeners.add(setWeather);
    fetchSharedWeather();

    const interval = setInterval(() => {
      fetchSharedWeather(true);
    }, 30 * 60 * 1000);

    return () => {
      listeners.delete(setWeather);
      clearInterval(interval);
    };
  }, []);

  return weather;
};

const getWeatherInfo = (
  code: number,
  isDay: boolean
): { icon: React.ElementType; description: string; gradient: string } => {
  if (code === 0) {
    return {
      icon: Sun,
      description: isDay ? 'Clear & Sunny' : 'Clear Night',
      gradient: isDay ? 'from-amber-500 to-orange-500' : 'from-slate-800 to-aegean',
    };
  }
  if (code <= 3) {
    return {
      icon: isDay ? Sun : Cloud,
      description: code === 1 ? 'Mostly Clear' : 'Partly Cloudy',
      gradient: isDay ? 'from-aegean to-sky-600' : 'from-slate-700 to-slate-800',
    };
  }
  if (code <= 48) {
    return { icon: Cloud, description: 'Coastal Mist', gradient: 'from-slate-500 to-slate-600' };
  }
  if (code <= 67) {
    return { icon: CloudRain, description: 'Rainy', gradient: 'from-sky-700 to-slate-700' };
  }
  if (code <= 77 || (code >= 85 && code <= 86)) {
    return { icon: CloudSnow, description: 'Snowy', gradient: 'from-sky-600 to-slate-600' };
  }
  if (code <= 82) {
    return { icon: CloudRain, description: 'Showers', gradient: 'from-aegean to-slate-700' };
  }
  if (code <= 99) {
    return { icon: CloudLightning, description: 'Thunderstorm', gradient: 'from-slate-800 to-indigo-900' };
  }
  return { icon: Sun, description: 'Clear', gradient: 'from-aegean to-sky-600' };
};

interface WeatherBadgeProps {
  overHero?: boolean;
  compact?: boolean;
}

const WeatherBadge: React.FC<WeatherBadgeProps> = ({ overHero = false, compact = false }) => {
  const weather = usePefkochoriWeather();
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (!isExpanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsExpanded(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isExpanded]);

  if (!weather) return null;

  const weatherInfo = getWeatherInfo(weather.weatherCode, weather.isDay);
  const WeatherIcon = weatherInfo.icon;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsExpanded(true)}
        aria-label={`Live weather in ${LOCATION_NAME}: ${weather.temperature}°C, ${weatherInfo.description}. View details`}
        className={`inline-flex items-center gap-1.5 rounded-full transition-all duration-200 cursor-pointer shrink-0 whitespace-nowrap ${
          compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
        } ${
          overHero
            ? 'bg-white/15 hover:bg-white/25 text-white border border-white/25 backdrop-blur-sm'
            : 'bg-sand-soft hover:bg-aegean-mist text-ink border border-sand-line'
        }`}
      >
        <WeatherIcon
          size={compact ? 13 : 14}
          className={overHero ? 'text-amber-300' : 'text-terracotta'}
          aria-hidden="true"
        />
        <span className="font-semibold tabular-nums">{weather.temperature}°C</span>
        {!compact && (
          <span className={overHero ? 'text-white/80' : 'text-muted'}>{LOCATION_NAME}</span>
        )}
      </button>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isExpanded && (
              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                role="dialog"
                aria-modal="true"
                aria-label="Live Pefkochori Weather"
                className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-ink/60 backdrop-blur-md"
                onClick={() => setIsExpanded(false)}
              >
                <m.div
                  initial={{ opacity: 0, scale: 0.96, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 10 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-sand-line overflow-hidden"
                >
                  <div className={`bg-gradient-to-br ${weatherInfo.gradient} px-6 py-7 text-white relative`}>
                    <button
                      type="button"
                      onClick={() => setIsExpanded(false)}
                      aria-label="Close weather modal"
                      className="absolute top-4 right-4 z-30 p-2 rounded-full bg-black/25 hover:bg-black/40 text-white transition-colors cursor-pointer"
                    >
                      <X size={18} />
                    </button>

                    <div className="relative z-10 pr-10">
                      <div className="flex items-center gap-1.5 text-white/85 text-xs font-medium tracking-wide uppercase mb-3">
                        <MapPin size={13} />
                        <span>{LOCATION_NAME}, Halkidiki</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-start leading-none">
                            <span className="text-5xl font-bold tabular-nums">{weather.temperature}</span>
                            <span className="text-xl mt-1 ml-0.5">°C</span>
                          </div>
                          <p className="text-white/95 text-base font-medium mt-2">{weatherInfo.description}</p>
                        </div>
                        <WeatherIcon size={54} strokeWidth={1.5} className="text-white/90" aria-hidden="true" />
                      </div>
                    </div>
                  </div>

                  <div className="p-5 bg-sand/50">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-3 rounded-2xl bg-white border border-sand-line text-center">
                        <Thermometer size={16} className="mx-auto text-terracotta mb-1.5" />
                        <p className="text-[11px] text-muted uppercase tracking-wide">Feels Like</p>
                        <p className="text-sm font-bold text-ink mt-0.5 tabular-nums">{weather.apparentTemp}°C</p>
                      </div>
                      <div className="p-3 rounded-2xl bg-white border border-sand-line text-center">
                        <Droplets size={16} className="mx-auto text-aegean mb-1.5" />
                        <p className="text-[11px] text-muted uppercase tracking-wide">Humidity</p>
                        <p className="text-sm font-bold text-ink mt-0.5 tabular-nums">{weather.humidity}%</p>
                      </div>
                      <div className="p-3 rounded-2xl bg-white border border-sand-line text-center">
                        <Wind size={16} className="mx-auto text-olive mb-1.5" />
                        <p className="text-[11px] text-muted uppercase tracking-wide">Wind</p>
                        <p className="text-sm font-bold text-ink mt-0.5 tabular-nums">{weather.windSpeed} km/h</p>
                      </div>
                    </div>

                    <p className="text-center text-[11px] text-muted mt-4">
                      Live Open-Meteo data · Europe/Athens time
                    </p>
                  </div>
                </m.div>
              </m.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
};

export default WeatherBadge;
