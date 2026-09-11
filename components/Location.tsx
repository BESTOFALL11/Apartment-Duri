import React, { useRef } from 'react';
import { MapPin, ExternalLink } from 'lucide-react';
import { motion, useScroll, useTransform } from 'framer-motion';

const Location: React.FC = () => {
  const mapUrl = "https://www.google.com/maps/search/?api=1&query=Apartment+Duri+Halkidiki";
  const containerRef = useRef(null);

  return (
    <section id="location" ref={containerRef} className="py-32 md:py-48 relative z-10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center">

          {/* Map Preview - Overlapping layout on large screens */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="lg:w-7/12 w-full relative z-0"
          >
            <div className="relative rounded-[3rem] overflow-hidden aspect-square md:aspect-video lg:aspect-[4/3] shadow-soft border border-white/60 group">
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-110"
                style={{ backgroundImage: 'url("images/Location.jpeg")' }}
              >
                <div className="absolute inset-0 bg-slate-100/10 group-hover:bg-slate-100/0 transition-colors" />
              </div>

              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-primary opacity-75"></span>
                  <div className="relative inline-flex rounded-full h-16 w-16 bg-white items-center justify-center text-brand-primary shadow-xl">
                    <MapPin size={32} fill="currentColor" />
                  </div>
                </div>
              </div>

              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-0 z-10"
                aria-label="Open Map"
              ></a>
            </div>
          </motion.div>

          {/* Text Content - Negative margin to overlap on desktop */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="lg:w-6/12 w-full lg:-ml-20 relative z-10 mt-10 lg:mt-0"
          >
            <div className="glass-card p-8 md:p-16 rounded-[2.5rem] shadow-lg">
              <span className="text-brand-primary font-bold tracking-widest text-xs uppercase mb-4 block">
                The Neighborhood
              </span>
              <h2 className="text-4xl md:text-5xl font-serif text-brand-text mb-6">
                In the Heart of Halkidiki
              </h2>
              <p className="text-slate-600 text-lg leading-relaxed mb-8 font-light">
                Apartment Duri is perfectly situated to offer you the best of the Aegean.
                Just steps away from the crystal-clear waters and a short walk to local tavernas,
                cafes, and shops.
              </p>

              <ul className="space-y-3.5 mb-10">
                {[
                  "Direct beach access within 100m walking distance",
                  "Close to traditional Greek tavernas & cafes",
                  "Supermarket just 50m away for easy groceries",
                  "Quiet residential setting with easy street parking"
                ].map((item, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="flex items-center text-slate-700 font-medium text-sm md:text-base group/item"
                  >
                    <span className="h-2.5 w-2.5 rounded-full bg-brand-primary mr-3.5 shadow-glow-sm flex-shrink-0 group-hover/item:scale-125 transition-transform"></span>
                    <span>{item}</span>
                  </motion.li>
                ))}
              </ul>

              <motion.a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center px-8 py-4 bg-brand-dark text-white rounded-full font-bold text-base md:text-lg transition-all hover:bg-brand-primary shadow-lg hover:shadow-glow group cursor-pointer"
              >
                <MapPin className="mr-2.5 text-sky-400 group-hover:text-white transition-colors" size={20} />
                <span>Open in Google Maps</span>
                <ExternalLink className="ml-2.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" size={16} />
              </motion.a>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default Location;