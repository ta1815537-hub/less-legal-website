import React, { useState, useEffect } from 'react';
import { ArrowUp } from './icons/XmlIcons';
import { motion, AnimatePresence } from 'motion/react';

export const ScrollToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 280);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.7, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.7, y: 20 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ scale: 1.08, translateY: -3 }}
          whileTap={{ scale: 0.92 }}
          onClick={scrollToTop}
          aria-label="Scroll to top of page"
          title="Go to top"
          className="fixed bottom-36 sm:bottom-24 right-4 sm:right-6 z-40 p-3 rounded-2xl bg-white/95 hover:bg-[#1DB96E] text-[#111827] hover:text-white border border-slate-200/90 hover:border-[#1DB96E] shadow-[0_8px_24px_rgba(15,23,42,0.12)] backdrop-blur-md cursor-pointer transition-colors duration-200 flex items-center justify-center group"
        >
          <ArrowUp className="w-4 h-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
        </motion.button>
      )}
    </AnimatePresence>
  );
};
