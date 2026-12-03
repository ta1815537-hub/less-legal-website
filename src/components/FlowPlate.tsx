import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';

interface FlowPlateProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
  duration?: number;
  id?: string;
}

/**
 * Reliable, non-blocking smooth plate scroll flow wrapper.
 * Ensures elements never stay hidden at opacity 0 on load or fast scroll.
 */
export const FlowPlate: React.FC<FlowPlateProps> = ({
  children,
  className = '',
  delay = 0,
  yOffset = 16,
  duration = 0.45,
  id,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      setRevealed(true);
      return;
    }

    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setRevealed(true);
      return;
    }

    const checkRect = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.top <= vh + 90) {
        setRevealed(true);
        return true;
      }
      return false;
    };

    if (checkRect()) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0, rootMargin: '90px 0px 90px 0px' }
    );

    io.observe(el);

    const onScroll = () => {
      if (checkRect()) {
        io.disconnect();
        window.removeEventListener('scroll', onScroll);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <motion.div
      ref={ref}
      id={id}
      data-flow-managed="true"
      initial={false}
      animate={
        revealed
          ? { opacity: 1, y: 0 }
          : { opacity: 0.08, y: yOffset }
      }
      transition={{
        duration,
        delay: revealed ? Math.min(delay, 0.14) : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
