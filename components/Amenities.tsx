import React from 'react';
import { m } from 'framer-motion';
import { AMENITIES } from '../constants';

const Amenities: React.FC = () => {
  return (
    <section
      id="amenities"
      className="py-16 md:py-24 bg-sand-soft/70 border-y border-sand-line/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <m.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-12 md:mb-16"
        >
          <span className="text-aegean font-semibold tracking-[0.22em] text-xs uppercase block mb-3">
            Everything Included
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-semibold text-ink tracking-tight mb-4">
            Thoughtful Amenities
          </h2>
          <p className="text-muted text-base sm:text-lg">
            Equipped for effortless beach weekends and relaxed two-week family holidays alike.
          </p>
        </m.div>

        {/* 12 items: 4 balanced rows of 3 on desktop, 6 rows of 2 on tablet */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {AMENITIES.map((item, idx) => (
            <m.div
              key={item.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-30px' }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.24) }}
              className="group bg-white border border-sand-line/90 rounded-2xl p-6 shadow-card hover:border-aegean/35 hover:shadow-editorial transition-all duration-200"
            >
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-2xl bg-aegean-mist text-aegean group-hover:bg-aegean group-hover:text-white flex items-center justify-center shrink-0 transition-colors duration-200">
                  <item.icon size={22} strokeWidth={1.7} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-ink mb-1.5 group-hover:text-aegean transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            </m.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Amenities;
