import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ROOM_COVERS, type RoomId } from '../data';
import { useI18n } from '../i18n/I18nProvider';
import './floor-plan.css';

// Coordinates in the illustration, not room dimensions. The kitchen and living room are open plan.
const rooms: { id: RoomId; x: number; y: number; w: number; h: number }[] = [
  { id: 'bedroom', x: 20, y: 20, w: 290, h: 160 },
  { id: 'bath', x: 310, y: 20, w: 186, h: 160 },
  { id: 'living', x: 20, y: 180, w: 312, h: 184 },
  { id: 'kitchen', x: 332, y: 180, w: 288, h: 184 },
  { id: 'balcony', x: 20, y: 364, w: 600, h: 100 },
];

const RoomDrawing = () => (
  <svg viewBox="0 0 640 480" fill="none" stroke="currentColor" strokeWidth="2.5"
    strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    {/* Balcony, shaded table and four chairs */}
    <path d="M20 364v98h600v-98M28 364v89h584v-89" />
    <path d="M40 377h560M40 394h560M40 411h560M40 428h560M40 445h560" opacity=".15" />
    <g className="furnishings">
      <rect x="60" y="393" width="100" height="34" rx="5" />
      {[70, 124].map((x) => (
        <path key={x} d={`M${x} 393v-14h26v14m-26 34v14h26v-14`} />
      ))}
      <circle cx="567" cy="411" r="23" />
      <path d="M567 411q-24 2-14-12 14 2 14 12 0-21 13-13 3 12-13 13 19 0 10 12-12 0-10-12-6 20-15 10-2-11 15-10" />
    </g>

    {/* Private bedroom and wardrobe */}
    <g className="furnishings">
      <rect x="35" y="52" width="156" height="112" rx="5" />
      <rect x="44" y="61" width="25" height="40" rx="5" />
      <rect x="44" y="115" width="25" height="40" rx="5" />
      <path d="M83 52v112M96 52v112M249 20v74h61m-61-38h61" />
      <rect x="37" y="29" width="25" height="19" rx="2" />
      <circle cx="49" cy="38" r="5" />
    </g>
    {/* Shower, basin and WC */}
    <g className="furnishings">
      <path d="M416 20v81h80m-10-72-60 62m0-62 60 62" />
      <circle cx="456" cy="60" r="6" />
      <rect x="325" y="32" width="60" height="35" rx="5" />
      <ellipse cx="355" cy="50" rx="20" ry="11" />
      <path d="M490 128h-31a14 14 0 0 0 0 28h31zm-18 0v28" />
    </g>
    {/* Corner sofa, coffee table and TV */}
    <g className="furnishings">
      <path d="M36 194h188v54H91v75H36z" />
      <path d="M48 323V206h176m-135 0v42m69-42v42M48 258h43" />
      <ellipse cx="145" cy="307" rx="39" ry="22" />
      <rect x="237" y="342" width="86" height="15" rx="2" />
      <path d="M247 349h66" />
    </g>
    {/* Kitchen counter, sink, hob and breakfast bar */}
    <g className="furnishings">
      <path d="M554 147v217h66V147zM554 206h66M554 290h66" />
      <rect x="567" y="220" width="39" height="55" rx="5" />
      <path d="M610 248h-18" />
      {[571, 601].map((cx) => (
        <g key={cx}><circle cx={cx} cy="310" r="10" /><circle cx={cx} cy="339" r="10" /></g>
      ))}
      <rect x="368" y="303" width="123" height="28" rx="2" />
      <path d="M380 303v-18h30v18m38 0v-18h30v18m-98 28v18h30v-18m38 0v18h30v-18" />
    </g>
    {/* Door swings and windows */}
    <path d="M235 180v-63a63 63 0 0 1 63 63m35 0a62 62 0 0 1 62-62v62m161-38a60 60 0 0 1-60 60v-60" />
    <path d="M17 56v81m6-81v81m66 224h130m-130 6h130m311-224h26" />
    <path className="plan-walls" strokeWidth="8" d="M20 56V20h476v122m60 0h64v222H219m-130 0H20V137m0 43h215m63 0h35m62 0h101m-186 0V20" />
  </svg>
);

const FloorPlan: React.FC<{ active: boolean; onOpenRoom: (room: RoomId) => void }> = ({ active, onOpenRoom }) => {
  const { t } = useI18n();
  const [room, setRoom] = useState<RoomId>('living');

  return (
    <div
      inert={!active}
      className="floor-plan relative grid min-w-0 overflow-hidden rounded-[1.75rem] border border-sand-line bg-surface [grid-area:1/1] md:grid-cols-[1.35fr_1fr]"
    >
      <div className="flex flex-col items-center justify-center bg-sand-soft px-2 py-2.5 sm:px-5 sm:py-7">
        <p className="text-center text-sm font-medium text-muted">
          <strong className="mr-2 font-serif text-lg text-ink">{t.facts.area.value}</strong>
          {t.apartment.planNote}
        </p>
        <div className="plan-drawing" role="group" aria-label={t.apartment.plan}>
          <RoomDrawing />
          {rooms.map(({ id, x, y, w, h }) => (
            <button
              key={id}
              type="button"
              aria-pressed={room === id}
              aria-controls="room-preview"
              onClick={() => setRoom(id)}
              style={{ left: `${x / 6.4}%`, top: `${y / 4.8}%`, width: `${w / 6.4}%`, height: `${h / 4.8}%` }}
            >
              <span>{t.rooms[id].title}</span>
            </button>
          ))}
        </div>
        <p className="text-center text-sm text-muted">{t.apartment.chooseRoom}</p>
      </div>
      <div id="room-preview" className="flex flex-col" aria-live="polite" aria-atomic="true">
        <button
          type="button"
          className="group flex grow cursor-zoom-in flex-col text-left"
          onClick={() => onOpenRoom(room)}
        >
          <span className="plan-covers relative min-h-[clamp(8rem,32vw,10rem)] w-full grow overflow-hidden sm:min-h-64">
            {ROOM_COVERS.map(({ id, room: name, image }) => (
              <img
                key={id}
                {...image}
                alt={t.photos[id]}
                aria-hidden={room !== name}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 size-full object-cover"
              />
            ))}
          </span>
          <span className="plan-captions grid w-full p-3.5 sm:p-7">
            {ROOM_COVERS.map(({ room: name, count }) => (
              <span key={name} aria-hidden={room !== name} className="[grid-area:1/1]">
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-serif text-xl font-medium sm:text-2xl">{t.rooms[name].title}</span>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-accent">
                    {t.photosCount(count)} <ArrowUpRight size={16} aria-hidden="true" />
                  </span>
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-muted sm:text-base">{t.rooms[name].text}</span>
              </span>
            ))}
          </span>
        </button>
      </div>
    </div>
  );
};

export default FloorPlan;
