import React from 'react';
import { LazyMotion, MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import HighlightsBar from './components/HighlightsBar';
import Showcase from './components/Showcase';
import Amenities from './components/Amenities';
import Reviews from './components/Reviews';
import Location from './components/Location';
import Booking from './components/Booking';
import Footer from './components/Footer';
import Weather from './components/Weather';

const loadMotionFeatures = () =>
  import('./motionFeatures').then((mod) => mod.default);

const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadMotionFeatures} strict>
        <div className="min-h-screen bg-sand text-ink font-sans">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-aegean focus:text-white focus:font-semibold focus:shadow-lg"
          >
            Skip to content
          </a>

          <Navbar />

          <main id="main-content">
            <Hero />
            <HighlightsBar />
            <Showcase />
            <Amenities />
            <Reviews />
            <Location />
            <Booking />
          </main>

          <Footer />
          <Weather />
        </div>
      </LazyMotion>
    </MotionConfig>
  );
};

export default App;
