import React from 'react';
import { useI18n } from './i18n/I18nProvider';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Facts from './components/Facts';
import Apartment from './components/Apartment';
import Hosts from './components/Hosts';
import Reviews from './components/Reviews';
import Location from './components/Location';
import Booking from './components/Booking';
import Footer from './components/Footer';
import MobileBookBar from './components/MobileBookBar';
import FloatingWeather from './components/FloatingWeather';

const App: React.FC = () => {
  const { t } = useI18n();

  return (
    <div className="min-h-screen bg-sand font-sans text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-aegean focus:px-5 focus:py-2.5 focus:font-semibold focus:text-white"
      >
        {t.skip}
      </a>

      <Navbar />

      <main id="main">
        <Hero />
        <Facts />
        <Apartment />
        <Hosts />
        <Reviews />
        <Location />
        <Booking />
      </main>

      <Footer />
      <MobileBookBar />
      <FloatingWeather />
    </div>
  );
};

export default App;
