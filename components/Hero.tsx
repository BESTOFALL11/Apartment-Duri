import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const Hero: React.FC = () => {
  const ref = useRef(null);
  const { scrollY } = useScroll();
  // Reduced parallax intensity for better performance
  const y = useTransform(scrollY, [0, 500], [0, 100]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);
  const textY = useTransform(scrollY, [0, 300], [0, 50]);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" }
    },
  };

  return (
    <div ref={ref} className="relative h-screen w-full overflow-hidden flex items-center justify-center">
      {/* Background Image Layer */}
      <motion.div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url("images/Pefkochori_Panorama.jpg")',
          y
        }}
      >
        {/* Dark gradient overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/50 to-black/70" />
      </motion.div>

      <motion.div
        style={{ y: textY, opacity }}
        className="relative z-10 px-4 sm:px-6 lg:px-8 max-w-5xl w-full text-center pt-24 md:pt-28"
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants}>
            <span
              className="inline-flex items-center gap-2 py-2 px-5 rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-xs sm:text-sm font-bold tracking-[0.2em] mb-6 sm:mb-8 uppercase text-white shadow-lg relative overflow-hidden"
              style={{ textShadow: '0 2px 4px rgba(0,0,0,0.4)' }}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
              </span>
              Pefkochori, Halkidiki, Greece
            </span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-serif font-bold text-white mb-6 leading-[0.95] tracking-tight"
            style={{
              textShadow: '0 4px 24px rgba(0,0,0,0.6), 0 2px 8px rgba(0,0,0,0.4)'
            }}
          >
            Apartment <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-sky-200 to-teal-200 font-extrabold">Duri</span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="max-w-2xl mx-auto text-white/95 text-lg sm:text-xl md:text-2xl font-medium mb-10 md:mb-12 leading-relaxed"
            style={{ textShadow: '0 2px 10px rgba(0,0,0,0.6)' }}
          >
            Your beachfront sanctuary with panoramic sea views, soundproof comfort, and modern luxury in the heart of Halkidiki.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 sm:gap-5 justify-center items-center">
            <motion.a
              href="#book"
              onClick={(e) => scrollToSection(e, 'book')}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.96 }}
              className="w-full sm:w-auto px-9 py-4 bg-white text-slate-900 rounded-full font-bold text-base md:text-lg transition-all hover:bg-sky-400 hover:text-white shadow-xl hover:shadow-glow cursor-pointer relative overflow-hidden group"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                Book Your Stay
                <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </span>
            </motion.a>
            <motion.a
              href="#showcase"
              onClick={(e) => scrollToSection(e, 'showcase')}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.96 }}
              className="w-full sm:w-auto px-9 py-4 bg-white/15 backdrop-blur-md border border-white/40 text-white rounded-full font-bold text-base md:text-lg transition-all hover:bg-white hover:text-slate-900 shadow-xl cursor-pointer"
            >
              Explore Spaces
            </motion.a>
          </motion.div>

          {/* Scroll Down Indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, y: [0, 8, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, delay: 1.5, ease: "easeInOut" }}
            className="mt-14 md:mt-16 flex justify-center"
          >
            <a
              href="#showcase"
              onClick={(e) => scrollToSection(e, 'showcase')}
              aria-label="Scroll down to spaces"
              className="group cursor-pointer p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white/80 hover:text-white transition-all hover:scale-110 shadow-md"
            >
              <ChevronDown size={28} />
            </a>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Hero;