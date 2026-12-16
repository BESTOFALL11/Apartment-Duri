import type { LucideIcon } from 'lucide-react';
import {
  AirVent,
  BedDouble,
  Coffee,
  CookingPot,
  DoorOpen,
  Shirt,
  SquareParking,
  Tv,
  VolumeX,
  WashingMachine,
  Wifi,
  Wind,
} from 'lucide-react';

/* ─────────────────────────────────────────────────────────────
 * Things only you can fill in. Everything on the page adapts.
 * ───────────────────────────────────────────────────────────── */

/** Your first names, e.g. 'Maria & Nikos'. Shown under the note from the hosts. Leave '' to hide. */
export const HOST_NAMES = '';

/** A friendly photo of you, e.g. 'images/hosts.webp' (put the file in public/images). Leave '' to hide. */
export const HOST_PHOTO = '';

/**
 * Nightly prices in euros. Leave empty to hide the price list.
 * Example: [{ fromMonth: 6, toMonth: 6, price: 60 }, { fromMonth: 7, toMonth: 8, price: 80 }]
 */
export const RATES: { fromMonth: number; toMonth: number; price: number }[] = [];

/**
 * Booking.com sends every unavailable night as "CLOSED". A closed block this long is almost
 * always a season that isn't open for online booking yet (not real guests), so the calendar
 * shows it as "Ask us" and lets visitors pick those dates for an inquiry.
 */
export const LONG_CLOSURE_NIGHTS = 45;

/* ─────────────────────────────────────────────────────────────
 * Contact & links
 * ───────────────────────────────────────────────────────────── */

export const PHONE_NUMBER = '+30 699 710 0234';
export const PHONE_DIGITS = '306997100234';
export const EMAIL_ADDRESS = 'duriceka3@gmail.com';
export const BOOKING_COM_URL = 'https://www.booking.com/hotel/gr/apartment-duri.html';
export const GOOGLE_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Apartment+Duri+Pefkochori+Halkidiki';
export const COORDS = { lat: 39.99062, lon: 23.60732 };

export const asset = (relativePath: string): string => {
  const base = import.meta.env.BASE_URL || '/';
  return `${base.endsWith('/') ? base : `${base}/`}${relativePath.replace(/^\/+/, '')}`;
};

/* ─────────────────────────────────────────────────────────────
 * Photos (captions live in the language files)
 * ───────────────────────────────────────────────────────────── */

export type RoomId = 'living' | 'balcony' | 'kitchen' | 'bedroom' | 'bath';
export type PhotoId =
  | 'living1' | 'living2' | 'living3' | 'living4' | 'living5'
  | 'balcony1' | 'balcony2' | 'balcony3' | 'balcony4'
  | 'kitchen1' | 'kitchen2' | 'kitchen3'
  | 'bedroom1' | 'bedroom2' | 'bedroom3'
  | 'bath1' | 'bath2' | 'bath3';

export interface Photo {
  id: PhotoId;
  room: RoomId;
  src: string;
  smSrc: string;
}

const photo = (id: PhotoId, room: RoomId, file: string): Photo => ({
  id,
  room,
  src: asset(`images/${file}.webp`),
  smSrc: asset(`images/${file}-sm.webp`),
});

export const ROOM_ORDER: RoomId[] = ['living', 'balcony', 'kitchen', 'bedroom', 'bath'];

export const PHOTOS: Photo[] = [
  photo('living1', 'living', 'Living_Room1'),
  photo('living2', 'living', 'Living_Room4'),
  photo('living3', 'living', 'Living_Room2'),
  photo('living4', 'living', 'Living_Room3'),
  photo('living5', 'living', 'Living_Room5'),
  photo('balcony1', 'balcony', 'Balcony1'),
  photo('balcony2', 'balcony', 'Balcony2'),
  photo('balcony3', 'balcony', 'Balcony3'),
  photo('balcony4', 'balcony', 'Balcony4'),
  photo('kitchen1', 'kitchen', 'Kitchen'),
  photo('kitchen2', 'kitchen', 'Kitchen2'),
  photo('kitchen3', 'kitchen', 'Kitchen3'),
  photo('bedroom1', 'bedroom', 'Bedroom'),
  photo('bedroom2', 'bedroom', 'Bedroom2'),
  photo('bedroom3', 'bedroom', 'Bedroom3'),
  photo('bath1', 'bath', 'Bathroom2'),
  photo('bath2', 'bath', 'Bathroom3'),
  photo('bath3', 'bath', 'Bathroom1'),
];

/** Both the mosaic and the plan use the same responsive image for each room. */
export const ROOM_COVERS = ROOM_ORDER.map((room, index) => {
  const photos = PHOTOS.filter((photo) => photo.room === room);
  const cover = photos[0];
  return {
    room,
    id: cover.id,
    count: photos.length,
    image: {
      src: index === 0 ? cover.src : cover.smSrc,
      srcSet: `${cover.smSrc} 720w, ${cover.src} 1280w`,
      sizes: index === 0 ? '(min-width: 768px) 50vw, 100vw' : '(min-width: 768px) 25vw, 50vw',
    },
  };
});

export const ENTRANCE_PHOTO = {
  src: asset('images/Outside1.webp'),
  smSrc: asset('images/Outside1-sm.webp'),
};

export const HERO_IMAGE = {
  small: asset('images/hero-1024.webp'),
  large: asset('images/hero-1920.webp'),
};

/* ─────────────────────────────────────────────────────────────
 * Amenities (labels live in the language files)
 * ───────────────────────────────────────────────────────────── */

export type AmenityId =
  | 'ac' | 'wifi' | 'kitchen' | 'coffee' | 'washer' | 'iron'
  | 'tv' | 'hairdryer' | 'linen' | 'soundproof' | 'entrance' | 'parking';

export const AMENITIES: { id: AmenityId; icon: LucideIcon }[] = [
  { id: 'ac', icon: AirVent },
  { id: 'wifi', icon: Wifi },
  { id: 'kitchen', icon: CookingPot },
  { id: 'coffee', icon: Coffee },
  { id: 'washer', icon: WashingMachine },
  { id: 'iron', icon: Shirt },
  { id: 'tv', icon: Tv },
  { id: 'hairdryer', icon: Wind },
  { id: 'linen', icon: BedDouble },
  { id: 'soundproof', icon: VolumeX },
  { id: 'entrance', icon: DoorOpen },
  { id: 'parking', icon: SquareParking },
];

/* ─────────────────────────────────────────────────────────────
 * Reviews, as published (in English) on Booking.com
 * ───────────────────────────────────────────────────────────── */

export interface Review {
  name: string;
  /** ISO country code; the name is translated automatically. */
  country: string;
  rating: number;
  text: string;
  /** YYYY-MM */
  date: string;
  /** Already quoted in the hosts section (hosts.quote), so it is left out of the review grid. */
  featured?: boolean;
}

export const REVIEWS: Review[] = [
  {
    name: 'Bojan',
    country: 'US',
    rating: 10,
    text: 'Very good location. Minute to the beach, just what we were looking for. We will go again.',
    date: '2025-07',
  },
  {
    name: 'Milos',
    country: 'RS',
    rating: 10,
    text: 'Clean, comfortable, hosts always available. Apartment in excellent location, 100m from the beach, 50m from the supermarket. Excellent for vacation with small children. Highly recommend!',
    date: '2025-06',
  },
  {
    name: 'Pantelija',
    country: 'RS',
    rating: 10,
    text: 'The owners are very kind. Everything is clean and tidy. Recommendation for the facility.',
    date: '2024-09',
  },
  {
    name: 'Kalina',
    country: 'BG',
    rating: 9,
    text: 'Superb studio apartment. Super close to the beach and a supermarket. It has a big balcony to chill at for a lazy evening. A kitchen with everything you need, iron, hair dryer and a washing machine. The hosts are a lovely family. They made us feel safe and at home. Fully recommend!',
    date: '2024-08',
    featured: true,
  },
  {
    name: 'Ilic',
    country: 'DE',
    rating: 9,
    text: 'The accommodation was really good and comfortable, close to the beach, there was always parking in front of the building, the sound insulation is super. In any case, everything was super!',
    date: '2024-06',
  },
  {
    name: 'Dalibor',
    country: 'RS',
    rating: 10,
    text: 'Lovely spot, close to beautiful beach, not far from the center. Very kind hosts, wonderful people! Clean, almost brand new apartment!',
    date: '2023-07',
  },
];

/** Only the reviews we publish here, including the one quoted in Hosts. */
export const SELECTED_REVIEW_AVERAGE = REVIEWS.length
  ? REVIEWS.reduce((total, review) => total + review.rating, 0) / REVIEWS.length
  : null;
