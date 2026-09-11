import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Showcase from './components/Showcase';
import Marquee from './components/Marquee';
import Amenities from './components/Amenities';
import Location from './components/Location';
import Booking from './components/Booking';
import Footer from './components/Footer';
import Weather from './components/Weather';
import Reviews from './components/Reviews';

import { PHONE_NUMBER } from './constants';
import { MessageCircle } from 'lucide-react';

const App: React.FC = () => {
  const scrollToBook = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const element = document.getElementById('book');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const whatsappUrl = `https://wa.me/${PHONE_NUMBER.replace(/[^0-9]/g, '')}`;

  return (
    <div className="min-h-screen font-sans selection:bg-brand-primary selection:text-white">
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Showcase />
        <Amenities />
        <Reviews />
        <Location />
        <Booking />
      </main>
      <Footer />
      <Weather />

      {/* Floating Action Pill for Mobile */}
      <div className="fixed bottom-5 right-4 z-40 md:hidden flex items-center gap-2 bg-white/90 backdrop-blur-xl p-1.5 rounded-full shadow-2xl border border-white/60">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center w-10 h-10 bg-emerald-500 text-white rounded-full shadow-md active:scale-95 transition-transform"
          aria-label="Chat on WhatsApp"
        >
          <MessageCircle size={20} />
        </a>
        <a
          href="#book"
          onClick={scrollToBook}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-brand-primary to-sky-500 text-white font-bold text-xs uppercase tracking-wider rounded-full shadow-md active:scale-95 transition-transform cursor-pointer"
        >
          <span>Book Now</span>
          <span className="text-sky-200">✦</span>
        </a>
      </div>
    </div>
  );
};

export default App;