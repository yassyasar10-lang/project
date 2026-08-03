import React from 'react';
import { motion } from 'framer-motion';

export default function MarqueeTicker({ items = [] }) {
  if (items.length === 0) return null;
  // Duplicate array multiple times to ensure seamless infinite looping
  const loopItems = [...items, ...items, ...items, ...items];

  return (
    <div className="relative w-full overflow-hidden bg-gradient-to-r from-brand-600/5 via-indigo-650/10 to-brand-600/5 border-y border-slate-200/50 dark:border-slate-800/40 py-3.5 select-none">
      <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-slate-50 dark:from-slate-950 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-slate-50 dark:from-slate-950 to-transparent z-10 pointer-events-none" />
      
      <motion.div
        className="flex whitespace-nowrap gap-12 w-max"
        animate={{ x: [0, -1000] }}
        transition={{
          ease: "linear",
          duration: 35,
          repeat: Infinity,
        }}
      >
        {loopItems.map((text, idx) => (
          <div key={idx} className="flex items-center space-x-3 text-xs font-bold tracking-wide uppercase text-slate-650 dark:text-slate-350">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-md shadow-emerald-500/50" />
            <span>{text}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
