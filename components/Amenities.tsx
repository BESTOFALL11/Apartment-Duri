import React from 'react';
import { motion } from 'framer-motion';
import { AMENITIES } from '../constants';

const Amenities: React.FC = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: "easeOut" },
    },
  };

  return (
    <section id="amenities" className="py-16 md:py-32 relative overflow-hidden z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-12 md:mb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-brand-primary font-bold tracking-widest text-xs uppercase mb-3 block">Premium Comfort</span>
            <h2 className="text-4xl md:text-6xl font-serif text-brand-dark">
              Amenities
            </h2>
          </motion.div>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {AMENITIES.map((item, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ y: -4, scale: 1.01 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="group p-6 md:p-8 rounded-2xl md:rounded-[2rem] bg-white/90 backdrop-blur-sm border border-slate-200/60 shadow-sm hover:shadow-xl hover:shadow-sky-500/5 hover:border-sky-300/60 transition-all duration-300 relative overflow-hidden cursor-default"
            >
              {/* Hover Gradient Background */}
              <div className="absolute inset-0 bg-gradient-to-br from-sky-100/40 via-white/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

              <div className="relative z-10">
                <div className="h-14 w-14 rounded-2xl bg-sky-50 group-hover:bg-brand-primary flex items-center justify-center text-brand-primary group-hover:text-white mb-5 transition-all duration-300 border border-sky-100/80 shadow-sm group-hover:shadow-glow-sm group-hover:scale-105">
                  <item.icon size={28} strokeWidth={1.75} />
                </div>
                <h3 className="text-lg md:text-xl font-bold mb-2.5 text-brand-dark tracking-wide group-hover:text-brand-primary transition-colors">
                  {item.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed font-light">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Amenities;