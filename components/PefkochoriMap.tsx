import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Plus,
  Minus,
  LocateFixed,
  Layers,
  Map as MapIcon,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import {
  APARTMENT_COORDS,
  BEACH_COORDS,
  SUPERMARKET_COORDS,
  GOOGLE_MAPS_URL,
} from '../constants';

type MapStyle = 'satellite' | 'street';

// Zoom 17 frames Apartment Duri, Discount Markt, and Pefkochori's sandy shoreline with clean mobile & desktop spacing
const INITIAL_CENTER: [number, number] = [39.99138, 23.6076];
const INITIAL_ZOOM = 17;

const PefkochoriMap: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const satelliteLayerRef = useRef<L.TileLayer | null>(null);
  const streetLayerRef = useRef<L.TileLayer | null>(null);
  const [mapStyle, setMapStyle] = useState<MapStyle>('satellite');

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: INITIAL_CENTER,
      zoom: INITIAL_ZOOM,
      minZoom: 13,
      maxZoom: 19,
      zoomControl: false,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    map.attributionControl.setPrefix(false);
    map.attributionControl.setPosition('bottomleft');

    // Watermark-free, unkeyed high-resolution Esri Satellite & warm Mediterranean Street tiles
    const satelliteLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 19,
        attribution: '&copy; Esri World Imagery',
      }
    );

    const streetLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 19,
        attribution: '&copy; Esri Street Map',
      }
    );

    satelliteLayer.addTo(map);
    satelliteLayerRef.current = satelliteLayer;
    streetLayerRef.current = streetLayer;

    // Pefkochori Beach shoreline marker
    const beachIcon = L.divIcon({
      className: '',
      iconSize: [126, 28],
      iconAnchor: [63, 14],
      html: `
        <div style="display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:999px;background:rgba(11,79,108,0.92);backdrop-filter:blur(6px);color:#fff;font-family:'Plus Jakarta Sans',sans-serif;font-size:11px;font-weight:600;white-space:nowrap;border:1.5px solid rgba(255,255,255,0.8);box-shadow:0 4px 14px rgba(19,34,48,0.34);">
          <span style="width:7px;height:7px;border-radius:999px;background:#7DD3FC;display:inline-block;"></span>
          Beach · 100m
        </div>
      `,
    });
    L.marker([BEACH_COORDS.lat, BEACH_COORDS.lng], {
      icon: beachIcon,
      interactive: false,
    }).addTo(map);

    // Discount Markt marker — anchored on its left dot so the label extends cleanly east without colliding
    const marketIcon = L.divIcon({
      className: '',
      iconSize: [112, 26],
      iconAnchor: [10, 13],
      html: `
        <div style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,0.95);backdrop-filter:blur(6px);color:#132230;font-family:'Plus Jakarta Sans',sans-serif;font-size:10px;font-weight:700;white-space:nowrap;border:1px solid rgba(19,34,48,0.16);box-shadow:0 4px 12px rgba(19,34,48,0.24);">
          <span style="width:6px;height:6px;border-radius:999px;background:#C67B48;display:inline-block;"></span>
          Market · 50m
        </div>
      `,
    });
    L.marker([SUPERMARKET_COORDS.lat, SUPERMARKET_COORDS.lng], {
      icon: marketIcon,
      interactive: false,
    }).addTo(map);

    // Signature pulsing Apartment Duri marker pinned directly to the building roof
    const duriIcon = L.divIcon({
      className: '',
      iconSize: [160, 62],
      iconAnchor: [80, 50],
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;pointer-events:auto;">
          <div style="padding:5px 13px;border-radius:999px;background:#FAF8F4;color:#132230;font-family:'Cormorant Garamond',Georgia,serif;font-size:15px;font-weight:700;letter-spacing:0.01em;white-space:nowrap;border:1.5px solid #0B4F6C;box-shadow:0 8px 22px rgba(19,34,48,0.34);margin-bottom:6px;">
            Apartment Duri
          </div>
          <div style="position:relative;width:20px;height:20px;display:flex;align-items:center;justify-content:center;">
            <span class="duri-pin-pulse" style="position:absolute;inset:0;border-radius:999px;background:#38BDF8;"></span>
            <span style="position:relative;width:16px;height:16px;border-radius:999px;background:#0B4F6C;border:3px solid #ffffff;box-shadow:0 3px 10px rgba(19,34,48,0.45);display:block;"></span>
          </div>
        </div>
      `,
    });

    L.marker([APARTMENT_COORDS.lat, APARTMENT_COORDS.lng], {
      icon: duriIcon,
      zIndexOffset: 500,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const sat = satelliteLayerRef.current;
    const street = streetLayerRef.current;
    if (!map || !sat || !street) return;

    if (mapStyle === 'satellite') {
      if (map.hasLayer(street)) map.removeLayer(street);
      if (!map.hasLayer(sat)) sat.addTo(map);
    } else {
      if (map.hasLayer(sat)) map.removeLayer(sat);
      if (!map.hasLayer(street)) street.addTo(map);
    }
  }, [mapStyle]);

  const handleZoomIn = () => mapRef.current?.zoomIn();
  const handleZoomOut = () => mapRef.current?.zoomOut();
  const handleRecenter = () =>
    mapRef.current?.flyTo(INITIAL_CENTER, INITIAL_ZOOM, { duration: 0.7 });

  return (
    <div className="duri-leaflet-map isolate relative rounded-3xl overflow-hidden border border-sand-line shadow-editorial bg-ink/10 min-h-[420px] sm:min-h-[450px] flex-1">
      {/* Interactive Leaflet Map Canvas */}
      <div
        ref={containerRef}
        className="w-full h-full min-h-[420px] sm:min-h-[450px] z-0"
        aria-label="Interactive map of Apartment Duri in Pefkochori, Halkidiki"
      />

      {/* Top-Left: Satellite / Street Segmented Pill */}
      <div
        role="group"
        aria-label="Map style"
        className="absolute top-3.5 left-3.5 z-[800] inline-flex items-center p-1 rounded-full bg-white/92 backdrop-blur-md border border-sand-line shadow-lg"
      >
        <button
          type="button"
          onClick={() => setMapStyle('satellite')}
          aria-pressed={mapStyle === 'satellite'}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
            mapStyle === 'satellite'
              ? 'bg-aegean text-white shadow-sm'
              : 'text-ink/75 hover:text-aegean'
          }`}
        >
          <Layers size={13} aria-hidden="true" />
          Satellite
        </button>
        <button
          type="button"
          onClick={() => setMapStyle('street')}
          aria-pressed={mapStyle === 'street'}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
            mapStyle === 'street'
              ? 'bg-aegean text-white shadow-sm'
              : 'text-ink/75 hover:text-aegean'
          }`}
        >
          <MapIcon size={13} aria-hidden="true" />
          Map
        </button>
      </div>

      {/* Top-Right: Custom Minimal Zoom & Recenter Controls */}
      <div className="absolute top-3.5 right-3.5 z-[800] flex flex-col gap-1.5">
        <div className="flex flex-col rounded-2xl bg-white/92 backdrop-blur-md border border-sand-line shadow-lg overflow-hidden">
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Zoom in map"
            className="p-2.5 text-ink hover:bg-sand-soft hover:text-aegean transition-colors cursor-pointer border-b border-sand-line/70"
          >
            <Plus size={16} />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Zoom out map"
            className="p-2.5 text-ink hover:bg-sand-soft hover:text-aegean transition-colors cursor-pointer"
          >
            <Minus size={16} />
          </button>
        </div>

        <button
          type="button"
          onClick={handleRecenter}
          aria-label="Recenter map on Apartment Duri"
          title="Recenter on Apartment Duri"
          className="p-2.5 rounded-2xl bg-white/92 backdrop-blur-md border border-sand-line text-ink hover:bg-sand-soft hover:text-aegean shadow-lg transition-colors cursor-pointer"
        >
          <LocateFixed size={16} />
        </button>
      </div>

      {/* Bottom-Right: Open in Google Maps CTA */}
      <a
        href={GOOGLE_MAPS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-3.5 right-3.5 z-[800] inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/95 hover:bg-aegean text-ink hover:text-white text-xs sm:text-sm font-semibold shadow-lg border border-sand-line transition-colors"
      >
        <MapPin size={15} aria-hidden="true" />
        Google Maps
        <ExternalLink size={13} aria-hidden="true" />
      </a>
    </div>
  );
};

export default PefkochoriMap;
