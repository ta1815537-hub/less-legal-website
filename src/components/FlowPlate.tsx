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
 * Clears transform layer once settled so all inner typography stays crisp without GPU blur.
 */
export const FlowPlate: React.FC<FlowPlateProps> = ({
  children,
  className = '',
  delay = 0,
  yOffset = 12,
  duration = 0.38,
  id,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      setRevealed(true);
      setSettled(true);
      return;
    }

    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      setSettled(true);
      return;
    }

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setRevealed(true);
      setSettled(true);
      return;
    }

    const checkRect = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.top <= vh + 110) {
        setRevealed(true);
        return true;
      }
      return false;
    };

    if (checkRect()) {
      setSettled(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0, rootMargin: '110px 0px 110px 0px' }
    );

    io.observe(el);

    const onScroll = () => {
      if (checkRect()) {
        io.disconnect();
        window.removeEventListener('scroll', onScroll);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // Safety guarantee: never leave any section faded past 1.2s if container scroll triggers slowly
    const safetyTimer = setTimeout(() => {
      const rect = el.getBoundingClientRect();
      if (rect.top < (window.innerHeight || 800) * 1.4) {
        setRevealed(true);
      }
    }, 900);

    return () => {
      clearTimeout(safetyTimer);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  if (settled) {
    return (
      <div id={id} data-flow-managed="true" className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      id={id}
      data-flow-managed="true"
      initial={false}
      animate={
        revealed
          ? { opacity: 1, y: 0 }
          : { opacity: 0.22, y: yOffset }
      }
      transition={{
        duration,
        delay: revealed ? Math.min(delay, 0.12) : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      onAnimationComplete={() => {
        if (revealed) setSettled(true);
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
