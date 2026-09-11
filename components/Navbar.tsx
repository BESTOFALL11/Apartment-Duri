import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { APP_NAME } from '../constants';

const navItems = [
  { id: 'showcase', label: 'Showcase' },
  { id: 'amenities', label: 'Amenities' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'location', label: 'Location' },
];

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      // Determine active section
      const sections = ['showcase', 'amenities', 'reviews', 'location', 'book'];
      const scrollPosition = window.scrollY + 200;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setIsOpen(false);
    setTimeout(() => {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const navClasses = `fixed w-full z-50 transition-all duration-500 ${
    scrolled
      ? 'glass-nav py-3.5 shadow-md shadow-slate-900/5'
      : 'bg-white/75 backdrop-blur-md py-5 border-b border-white/40'
  }`;

  return (
    <>
      {/* Top Scroll Progress Indicator */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-sky-500 via-brand-primary to-teal-400 origin-left z-[70]"
        style={{ scaleX }}
      />

      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={navClasses}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center">
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="group flex items-center gap-2 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-primary to-sky-400 flex items-center justify-center text-white font-bold text-base shadow-sm group-hover:shadow-glow-sm transition-all duration-300">
                  D
                </div>
                <span className="text-xl md:text-2xl font-serif font-bold tracking-tight text-brand-dark group-hover:text-brand-primary transition-colors">
                  {APP_NAME}
                </span>
              </a>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex space-x-1 items-center bg-slate-100/60 p-1.5 rounded-full border border-slate-200/50 backdrop-blur-sm">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => scrollToSection(item.id)}
                    className={`relative px-4 py-1.5 text-xs font-bold tracking-wider uppercase rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-600 hover:text-brand-primary'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeNavPill"
                        className="absolute inset-0 bg-brand-primary rounded-full shadow-sm"
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Book Now Button */}
            <div className="hidden md:block">
              <motion.button
                onClick={() => scrollToSection('book')}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="relative group px-6 py-2.5 rounded-full font-bold text-sm tracking-wide text-white overflow-hidden bg-gradient-to-r from-brand-primary to-sky-500 shadow-md shadow-brand-primary/20 hover:shadow-glow transition-all duration-300 cursor-pointer"
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  Book Now
                  <span className="inline-block transition-transform duration-300 group-hover:translate-x-0.5">→</span>
                </span>
                <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </motion.button>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-xl text-slate-800 hover:bg-slate-100/80 transition-colors cursor-pointer"
                aria-label="Toggle menu"
              >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="md:hidden border-t border-slate-100 overflow-hidden bg-white/95 backdrop-blur-xl shadow-xl"
            >
              <div className="px-4 py-4 space-y-1.5">
                {navItems.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className={`block w-full text-left px-4 py-3 text-sm font-bold rounded-xl transition-all ${
                        isActive
                          ? 'bg-brand-primary/10 text-brand-primary font-extrabold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => scrollToSection('book')}
                  className="w-full text-center px-5 py-3 mt-2 bg-gradient-to-r from-brand-primary to-sky-500 text-white font-bold text-sm rounded-xl shadow-md cursor-pointer hover:opacity-95 transition-all"
                >
                  Book Your Stay
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </>
  );
};

export default Navbar;