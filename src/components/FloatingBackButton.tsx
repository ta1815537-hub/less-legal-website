import React from 'react';
import { ArrowLeft } from './icons/XmlIcons';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';

interface FloatingBackButtonProps {
  visible: boolean;
  onBack: () => void;
}

export const FloatingBackButton: React.FC<FloatingBackButtonProps> = ({ visible, onBack }) => {
  const { pick } = useLanguage();
  const label = pick('Go Back', 'वापस जाएं', 'ফিরে যান');

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.7, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.7, y: 18 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-20 sm:bottom-8 left-4 sm:left-6 z-40 select-none"
        >
          {/* Ambient Multi-Color Animated Shadow Halo (Sapphire -> Cyan -> Indigo) */}
          <motion.div
            aria-hidden="true"
            animate={{
              scale: [1, 1.16, 1],
              opacity: [0.45, 0.78, 0.45],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: 5.5,
              repeat: Infinity,
              ease: 'linear',
            }}
            className="pointer-events-none absolute -inset-1.5 rounded-full bg-gradient-to-tr from-[#2563EB] via-[#06B6D4] to-[#6366F1] blur-md"
          />

          {/* Tactile Premium Orb Button */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.09, y: -2 }}
            whileTap={{ scale: 0.91 }}
            onClick={onBack}
            aria-label={label}
            title={label}
            className="relative w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full p-[2px] bg-gradient-to-tr from-[#2563EB] via-[#0EA5E9] to-[#4F46E5] shadow-[0_14px_30px_-4px_rgba(37,99,235,0.48),0_6px_16px_-2px_rgba(6,182,212,0.34)] cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <span className="w-full h-full rounded-full bg-gradient-to-b from-[#0F172A] to-[#1E293B] group-hover:from-[#1E3A8A] group-hover:to-[#0284C7] transition-all duration-300 flex items-center justify-center text-white">
              <ArrowLeft className="w-5 h-5 transition-transform duration-200 group-hover:-translate-x-1" />
            </span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
