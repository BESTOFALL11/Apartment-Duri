import {
  Wifi,
  Wind,
  Tv,
  Utensils,
  Sun,
  Key,
  Users,
  Car,
  Heart,
  Waves,
  ShieldCheck,
  Shirt,
} from 'lucide-react';
import { Room, Amenity, Review } from './types';

export const APP_NAME = 'Apartment Duri';
export const PHONE_NUMBER = '+30 699 710 0234';
export const PHONE_DIGITS = '306997100234';
export const EMAIL_ADDRESS = 'duriceka3@gmail.com';
export const BOOKING_COM_URL = 'https://www.booking.com/hotel/gr/apartment-duri.html';
export const APARTMENT_COORDS = { lat: 39.99062, lng: 23.60732 };
export const BEACH_COORDS = { lat: 39.99245, lng: 23.60745 };
export const SUPERMARKET_COORDS = { lat: 39.99043, lng: 23.60815 };

export const GOOGLE_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Apartment+Duri+Pefkochori+Halkidiki';

export const asset = (relativePath: string): string => {
  const base = import.meta.env.BASE_URL || '/';
  const clean = relativePath.replace(/^\/+/, '');
  return `${base.endsWith('/') ? base : `${base}/`}${clean}`;
};

const roomPhoto = (name: string, alt: string, portrait = false) => ({
  src: asset(`images/${name}.webp`),
  smSrc: asset(`images/${name}-sm.webp`),
  alt,
  portrait,
});

export const ROOMS: Room[] = [
  {
    id: 'living',
    tag: '01 · Lounge',
    title: 'Bright Open-Plan Living',
    description:
      'Step into a cool, sun-lit living room designed for easy Mediterranean days. Unwind on the generous L-shaped sofa (converts smoothly into a bed for extra guests), watch satellite channels on the flat-screen TV, or step directly out onto the shaded terrace.',
    images: [
      roomPhoto('Living_Room1', 'Bright living area with grey L-shaped sofa bed and flat-screen TV'),
      roomPhoto('Living_Room2', 'Open-plan living room flowing into the modern kitchen and dining bar'),
      roomPhoto('Living_Room3', 'Living room view connecting cleanly to the master bedroom'),
      roomPhoto('Living_Room5', 'Wall-mounted flat-screen TV, accent lighting, and high dining bar'),
    ],
    features: ['Convertible Sofa Bed', 'Flat-Screen TV', 'Air Conditioning', 'Balcony Access'],
  },
  {
    id: 'balcony',
    tag: '02 · Outdoor Terrace',
    title: 'Shaded Private Balcony',
    description:
      'Your private tiled terrace overlooks the lively main road of Pefkochori — with a supermarket right across the street and the beach just a minute away. Furnished with a four-seat dining table, retractable sun awning, frosted privacy glass, and sliding insect screens.',
    images: [
      roomPhoto('Balcony1', 'Private tiled balcony with four-seat dining table and retractable awning'),
      roomPhoto('Balcony2', 'Shaded outdoor dining area with frosted privacy divider and street view'),
      roomPhoto('Balcony3', 'Full-length private balcony overlooking Pefkochori main road'),
      roomPhoto('Balcony4', 'Sunny view from the balcony dining table toward the Pefkochori hills'),
    ],
    features: ['Retractable Awning', '4-Seat Outdoor Table', 'Privacy Divider', 'Insect Screens'],
  },
  {
    id: 'bedroom',
    tag: '03 · Rest & Quiet',
    title: 'Soundproof Master Bedroom',
    description:
      'Sleep deeply after sun-filled beach days. Insulated soundproof windows keep the room serene, paired with a comfortable double bed, crisp linens, a second wall-mounted flat-screen TV integrated into the built-in wardrobe, and bedside charging sockets.',
    images: [
      roomPhoto('Bedroom', 'Soundproof master bedroom with double bed, crisp white linens, and fresh towels'),
      roomPhoto('Bedroom2', 'Master bedroom showing bright curtained window and bedside table with socket'),
      roomPhoto('Bedroom3', 'Floor-to-ceiling built-in wardrobe with integrated second flat-screen TV'),
    ],
    features: ['Soundproof Windows', 'Large Double Bed', '2nd Flat-Screen TV', 'Built-in Wardrobe'],
  },
  {
    id: 'kitchen',
    tag: '04 · Cook & Dine',
    title: 'Full Modern Kitchen',
    description:
      'Everything you need for relaxed breakfasts or family dinners at home — far beyond a basic kitchenette. Equipped with a full built-in oven, ceramic cooktop, fridge-freezer, capsule espresso machine, electric kettle, cookware, and a sleek 4-seat dining bar.',
    images: [
      roomPhoto('Kitchen', 'Modern oak kitchen with built-in oven, ceramic cooktop, espresso machine, and fridge'),
      roomPhoto('Kitchen2', 'Kitchen and private entrance door alongside the four-seat dining bar'),
      roomPhoto('Kitchen3', 'High-top dining table with four cushioned stools and wall-mounted AC unit'),
    ],
    features: ['Built-in Oven & Cooktop', 'Espresso Machine', 'Fridge & Freezer', '4-Seat Dining Bar'],
  },
  {
    id: 'bath',
    tag: '05 · Refresh',
    title: 'Marble-Tiled Bathroom',
    description:
      'Spotless, bright, and thoughtfully stocked. Finished in white marble-effect tiles with an overhead rain shower, natural ventilation window, fresh cotton towels, hairdryer, and complimentary toiletries.',
    images: [
      roomPhoto('Bathroom2', 'Clean white marble-tiled bathroom with modern sink and toiletries'),
      roomPhoto('Bathroom3', 'Overhead rain shower head and natural ventilation window in marble-tiled bathroom', true),
      roomPhoto('Bathroom1', 'Bathroom interior with illuminated mirror and overhead rain shower reflection', true),
    ],
    features: ['Overhead Rain Shower', 'Fresh Cotton Towels', 'Hairdryer', 'Free Toiletries'],
  },
];

export const AMENITIES: Amenity[] = [
  {
    icon: Waves,
    title: '100m to the Beach',
    description: 'Just a one-minute stroll to Pefkochori’s sandy shoreline and crystal-clear Aegean sea.',
  },
  {
    icon: Heart,
    title: 'Warm Family Hosts',
    description: 'Consistently praised by guests for thoughtful Greek hospitality, quick replies, and local tips.',
  },
  {
    icon: ShieldCheck,
    title: 'Soundproof Windows',
    description: 'Insulated glazing ensures peaceful, quiet sleep right in the center of Pefkochori.',
  },
  {
    icon: Wind,
    title: 'Air Conditioning',
    description: 'Modern inverter cooling and heating for effortless comfort during warm summer afternoons.',
  },
  {
    icon: Utensils,
    title: 'Full Kitchen & Espresso',
    description: 'Built-in oven, ceramic cooktop, fridge-freezer, capsule espresso machine, kettle, and dining bar.',
  },
  {
    icon: Sun,
    title: 'Shaded Private Terrace',
    description: 'Spacious balcony with retractable sun awning, privacy screen, and 4-seat dining set.',
  },
  {
    icon: Shirt,
    title: 'Washing Machine & Iron',
    description: 'In-apartment laundry and ironing essentials — a favorite for families and week-long stays.',
  },
  {
    icon: Wifi,
    title: 'Fast Free WiFi',
    description: 'Reliable high-speed wireless internet covering the entire apartment and terrace.',
  },
  {
    icon: Tv,
    title: 'Two Flat-Screen TVs',
    description: 'Satellite flat-screen TVs in both the living room and the master bedroom.',
  },
  {
    icon: Key,
    title: 'Private Entrance',
    description: 'Independent first-floor entry accessed directly via your own exterior marble staircase.',
  },
  {
    icon: Users,
    title: 'Sleeps up to 4 Guests',
    description: 'Ideal for couples or families with a master double bed and a full convertible sofa bed.',
  },
  {
    icon: Car,
    title: 'Free Nearby Parking',
    description: 'Easy free street parking available directly in front of and beside the building.',
  },
];

export const REVIEWS: Review[] = [
  {
    name: 'Kalina',
    country: 'Bulgaria',
    rating: 9.0,
    text: 'Superb studio apartment. Super close to the beach and a supermarket. It has a big balcony to chill at for a lazy evening. A kitchen with everything you need, iron, hair dryer and a washing machine. The hosts are a lovely family — they made us feel safe and at home. Fully recommend!',
    date: 'August 2024',
  },
  {
    name: 'Bojan',
    country: 'United States',
    rating: 10.0,
    text: 'Very good location. Minute to the beach, just what we were looking for. We will go again.',
    date: 'July 2025',
  },
  {
    name: 'Pantelija',
    country: 'Serbia',
    rating: 10.0,
    text: 'The owners are very kind. Everything is clean and tidy. Recommendation for the facility.',
    date: 'September 2024',
  },
  {
    name: 'Dalibor',
    country: 'Serbia',
    rating: 10.0,
    text: 'Lovely spot, close to beautiful beach, not far from the center. Very kind hosts, wonderful people! Clean, almost brand new apartment!',
    date: 'July 2023',
  },
  {
    name: 'Milos',
    country: 'Serbia',
    rating: 10.0,
    text: 'Clean, comfortable, hosts always available. Apartment in excellent location — 100m from the beach, 50m from the supermarket. Excellent for vacation with small children. Highly recommend!',
    date: 'June 2025',
  },
  {
    name: 'Ilic',
    country: 'Germany',
    rating: 9.0,
    text: 'The accommodation was really good and comfortable, close to the beach, there was always parking in front of the building, the sound insulation is super. In any case, everything was super!',
    date: 'June 2024',
  },
];

export const AVERAGE_RATING = (
  REVIEWS.reduce((acc, r) => acc + r.rating, 0) / REVIEWS.length
).toFixed(1);
