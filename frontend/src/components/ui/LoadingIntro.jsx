import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Cpu, Globe } from 'lucide-react';

const PHRASES = [
  { text: "Initializing AI matching engines...", icon: Cpu },
  { text: "Scanning regional lost & found records...", icon: Sparkles },
  { text: "Reconnecting communities & Good Samaritans...", icon: Globe }
];

export default function LoadingIntro() {
  const [currentPhrase, setCurrentPhrase] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPhrase((prev) => (prev + 1) % PHRASES.length);
    }, 600);
    return () => clearInterval(interval);
  }, []);

  const ActiveIcon = PHRASES[currentPhrase].icon;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6, ease: "easeInOut" } }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 text-white overflow-hidden"
    >
      {/* Animated premium background blobs */}
      <motion.div
        animate={{
          scale: [1, 1.2, 0.9, 1],
          x: [0, 40, -30, 0],
          y: [0, -50, 30, 0],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-600/25 rounded-full filter blur-[100px] pointer-events-none"
      />
      <motion.div
        animate={{
          scale: [1, 0.9, 1.1, 1],
          x: [0, -50, 40, 0],
          y: [0, 40, -40, 0],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1,
        }}
        className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-650/25 rounded-full filter blur-[100px] pointer-events-none"
      />

      <div className="z-10 flex flex-col items-center space-y-8 text-center px-6 max-w-lg">
        {/* Glow Logo Spinner */}
        <div className="relative">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-brand-600 via-indigo-500 to-sky-400 p-[3px] shadow-2xl shadow-brand-500/30"
          >
            <div className="w-full h-full bg-slate-950 rounded-[21px] flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-brand-400" />
            </div>
          </motion.div>
          <div className="absolute inset-0 bg-brand-500/20 blur-xl rounded-full -z-10 animate-pulse" />
        </div>

        {/* Dynamic Phrases Carousel */}
        <div className="h-16 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPhrase}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="flex items-center space-x-3"
            >
              <ActiveIcon className="w-5 h-5 text-brand-400 animate-pulse flex-shrink-0" />
              <span className="text-sm font-semibold tracking-wide bg-gradient-to-r from-slate-100 to-slate-350 bg-clip-text text-transparent">
                {PHRASES[currentPhrase].text}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Loading track line */}
        <div className="w-48 h-1 bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            initial={{ left: "-100%" }}
            animate={{ left: "100%" }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative h-full w-1/2 bg-gradient-to-r from-brand-500 to-sky-400 rounded-full"
          />
        </div>
      </div>
    </motion.div>
  );
}
