import React from 'react';
import { motion } from 'motion/react';

export const EASING_SPRING = [0.16, 1, 0.3, 1] as const;

interface ScrollRevealProps {
  children: React.ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right';
  delay?: number;
  className?: string;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  direction = 'up',
  delay = 0,
  className = ''
}) => {
  const getInitial = () => {
    switch (direction) {
      case 'up': return { opacity: 0.25, y: 12 };
      case 'down': return { opacity: 0.25, y: -12 };
      case 'left': return { opacity: 0.25, x: 12 };
      case 'right': return { opacity: 0.25, x: -12 };
    }
  };

  return (
    <motion.div
      initial={getInitial()}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0 }}
      transition={{ duration: 0.36, delay: Math.min(delay, 0.12), ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
