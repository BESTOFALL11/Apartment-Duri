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

const Weather: React.FC = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchWeather = async () => {
      try {
        const res = await fetch(WEATHER_URL, { signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();
        if (!data?.current) return;

        setWeather({
          temperature: Math.round(data.current.temperature_2m),
          apparentTemp: Math.round(data.current.apparent_temperature),
          humidity: Math.round(data.current.relative_humidity_2m),
          windSpeed: Math.round(data.current.wind_speed_10m),
          weatherCode: data.current.weather_code,
          isDay: data.current.is_day === 1,
        });
      } catch {
        // Silently degrade if offline
      }
    };

    fetchWeather();
    const interval = setInterval(fetchWeather, 30 * 60 * 1000);
    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, []);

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
      {/* Floating Weather Window — Bottom Left */}
      <m.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.45, ease: 'easeOut' }}
        className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40"
      >
        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          aria-label={`Live weather in ${LOCATION_NAME}: ${weather.temperature}°C, ${weatherInfo.description}. View weather details`}
          className="group flex items-center gap-2.5 sm:gap-3 pl-2.5 pr-3.5 sm:pl-3 sm:pr-4 py-2 sm:py-2.5 rounded-2xl bg-white/92 backdrop-blur-md border border-sand-line shadow-editorial hover:shadow-xl hover:border-aegean/35 active:scale-95 transition-all cursor-pointer"
        >
          <div
            className={`h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-gradient-to-br ${weatherInfo.gradient} flex items-center justify-center text-white shadow-sm shrink-0`}
          >
            <WeatherIcon size={18} strokeWidth={2} aria-hidden="true" />
          </div>

          <div className="text-left leading-tight">
            <div className="flex items-baseline gap-0.5">
              <span className="text-lg sm:text-xl font-bold text-ink tabular-nums">
                {weather.temperature}
              </span>
              <span className="text-xs font-medium text-muted">°C</span>
            </div>
            <div className="flex items-center gap-1 text-[11px] font-medium text-muted">
              <MapPin size={10} className="text-aegean shrink-0" aria-hidden="true" />
              <span>{LOCATION_NAME}</span>
            </div>
          </div>
        </button>
      </m.div>

      {/* Expanded Weather Modal */}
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

export default Weather;
