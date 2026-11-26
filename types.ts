import { LucideIcon } from 'lucide-react';

export interface RoomImage {
  src: string;
  smSrc: string;
  alt: string;
  portrait?: boolean;
}

export interface Room {
  id: string;
  tag: string;
  title: string;
  description: string;
  images: RoomImage[];
  features: string[];
}

export interface Amenity {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface Review {
  name: string;
  country: string;
  rating: number;
  text: string;
  date: string;
}

export interface BookingRange {
  id: string;
  startDate: string; // YYYY-MM-DD (inclusive first night)
  endDate: string; // YYYY-MM-DD (inclusive last occupied night)
  checkoutDate?: string; // YYYY-MM-DD (morning checkout day)
  kind: 'booked' | 'closed' | 'manual';
  source: 'booking.com' | 'manual';
}

export interface SelectedDateRange {
  checkIn: string | null; // YYYY-MM-DD
  checkOut: string | null; // YYYY-MM-DD
  nights: number;
}
