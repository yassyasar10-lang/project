import React from 'react';
import { motion } from 'framer-motion';

export default function ScrollReveal({ children, duration = 0.7, delay = 0, y = 40, x = 0, scale = 1 }) {
  // Graceful fallback for prefers-reduced-motion
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (isReducedMotion) {
    return <section>{children}</section>;
  }

  return (
    <motion.section
      initial={{ opacity: 0, y, x, scale }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.section>
  );
}
