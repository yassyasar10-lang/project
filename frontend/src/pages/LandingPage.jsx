import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Compass, PlusCircle, CheckCircle, Search, Users, Trophy, Award, Sparkles } from 'lucide-react';
import axios from 'axios';
import Hero3DCanvas from '../components/three/Hero3DCanvas';
import ItemCard from '../components/cards/ItemCard';
import ItemCardSkeleton from '../components/cards/ItemCardSkeleton';
import AnimatedCounter from '../components/ui/AnimatedCounter';
import MarqueeTicker from '../components/ui/MarqueeTicker';
import ScrollReveal from '../components/ui/ScrollReveal';



export default function LandingPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalResolved: 242,
    activeSearches: 85,
    successRate: 94,
  });

  const words = ["keys", "phone", "wallet", "bag"];
  const [wordIdx, setWordIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setWordIdx((prev) => (prev + 1) % words.length);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const { scrollY, scrollYProgress } = useScroll();
  const yParallax = useTransform(scrollY, [0, 600], [0, 110]);

  // Background parallax scale, translate, and fade animations
  const bgScale = useTransform(scrollYProgress, [0, 0.45], [1, 1.15]);
  const bgOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);
  const bgY = useTransform(scrollYProgress, [0, 0.45], [0, 80]);

  useEffect(() => {
    const fetchRecentItems = async () => {
      try {
        const res = await axios.get('/api/items?limit=3');
        if (res.data.success) {
          setItems(res.data.items);
        }
      } catch (err) {
        console.error('Fetch recent items error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentItems();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
  };

  const wordVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } }
  };

  return (
    <div className="min-h-screen space-y-24 pb-20 relative overflow-hidden">
      
      {/* Animated Motion Video Cyber Search Background with Scroll Link Parallax */}
      <motion.div
        style={{
          scale: bgScale,
          opacity: bgOpacity,
          y: bgY,
        }}
        className="absolute top-0 left-0 w-full h-[95vh] pointer-events-none -z-20 overflow-hidden"
      >
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover opacity-40 dark:opacity-25"
        >
          <source src="https://videos.pexels.com/video-files/3129671/3129671-hd_1920_1080_30fps.mp4" type="video/mp4" />
        </video>
      </motion.div>

      {/* Cinematic dark/gradient overlay for text readability */}
      <div className="absolute top-0 left-0 w-full h-[95vh] bg-gradient-to-b from-slate-950/70 via-slate-900/40 to-slate-50 dark:to-slate-950 pointer-events-none -z-10" />

      {/* Living Drifting Gradient Background Blobs */}
      <div className="absolute inset-0 top-0 overflow-hidden h-[120vh] pointer-events-none -z-10">
        <motion.div
          animate={{
            scale: [1, 1.2, 0.85, 1],
            x: [0, 60, -40, 0],
            y: [0, -60, 40, 0],
            rotate: [0, 90, 180, 360],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-[-10%] left-[-15%] w-[600px] h-[600px] bg-gradient-to-tr from-brand-500/20 to-indigo-650/15 rounded-full filter blur-[110px]"
        />
        <motion.div
          animate={{
            scale: [1, 0.85, 1.15, 1],
            x: [0, -50, 50, 0],
            y: [0, 50, -50, 0],
            rotate: [0, -90, -180, -360],
          }}
          transition={{
            duration: 22,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1.5,
          }}
          className="absolute top-[15%] right-[-15%] w-[700px] h-[700px] bg-gradient-to-tr from-indigo-500/20 to-sky-400/20 rounded-full filter blur-[130px]"
        />
      </div>

      {/* Hero Section */}
      <section className="relative pt-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Text */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6 text-left"
          >
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-xs font-bold border border-cyan-500/20 backdrop-blur-sm uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
              <span>AI-Powered Lost & Found Scanning Grid</span>
            </div>

            <motion.h1
              initial="hidden"
              animate="visible"
              variants={{
                visible: { transition: { staggerChildren: 0.08 } }
              }}
              className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-905 dark:text-white leading-tight font-sans uppercase"
            >
              {"Misplaced,".split(" ").map((word, i) => (
                <motion.span key={i} variants={wordVariants} className="inline-block mr-2">
                  {word}
                </motion.span>
              ))}
              <span className="animate-shimmer-sweep inline-block mr-2">
                {"Not Forgotten.".split(" ").map((word, i) => (
                  <motion.span key={i} variants={wordVariants} className="inline-block">
                    {word}
                  </motion.span>
                ))}
              </span>
            </motion.h1>

            <div className="text-base text-slate-700 dark:text-slate-205 max-w-lg leading-relaxed font-semibold">
              Reconnecting you with your lost{" "}
              <span className="inline-block min-w-[70px] relative">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={words[wordIdx]}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="text-cyan-600 dark:text-cyan-400 font-extrabold uppercase"
                  >
                    {words[wordIdx]}
                  </motion.span>
                </AnimatePresence>
              </span>{" "}
              in seconds. Deploying neural categorization grids and verification networks to retrieve what matters.
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  to="/browse"
                  className="flex items-center space-x-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-550 via-brand-600 to-indigo-650 hover:from-cyan-500 hover:to-indigo-600 text-white font-bold animate-gradient-shift premium-glow-btn shadow-lg shadow-cyan-500/20 transition-all text-sm"
                >
                  <Compass className="w-5 h-5" />
                  <span>Search Lost Objects</span>
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  to="/report"
                  className="flex items-center space-x-2 px-6 py-3.5 rounded-2xl border border-slate-350 dark:border-slate-700 text-slate-800 dark:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/80 backdrop-blur font-bold hover:shadow-md transition-all text-sm"
                >
                  <PlusCircle className="w-5 h-5" />
                  <span>Report Found Item</span>
                </Link>
              </motion.div>
            </div>
          </motion.div>

          {/* Right Active Cyber Scan HUD Widget */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ y: yParallax }}
            transition={{ duration: 0.8 }}
            className="w-full relative aspect-square max-w-[450px] mx-auto rounded-[32px] border border-cyan-500/20 bg-slate-950/70 backdrop-blur-md p-6 flex flex-col justify-between overflow-hidden shadow-2xl shadow-cyan-500/10"
          >
            {/* Grid layout */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#083344_1px,transparent_1px),linear-gradient(to_bottom,#083344_1px,transparent_1px)] bg-[size:32px_32px] opacity-20 pointer-events-none" />

            {/* Sweep scanner line */}
            <motion.div
              animate={{ y: ["0%", "100%", "0%"] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
              className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-lg shadow-cyan-400/50 pointer-events-none"
            />

            <div className="flex justify-between items-center z-10">
              <span className="text-[11px] font-extrabold tracking-widest text-cyan-400 uppercase flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                Active scan
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                SYS_COORD: 40.7128° N, 74.0060° W
              </span>
            </div>

            {/* Pulsing radar scanner circles */}
            <div className="relative flex-1 flex items-center justify-center my-6 z-10">
              <motion.div
                animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute w-52 h-52 rounded-full border-2 border-dashed border-cyan-500/30"
              />
              <motion.div
                animate={{ scale: [1.2, 0.85, 1.2], opacity: [0.4, 0.8, 0.4] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute w-36 h-36 rounded-full border border-indigo-500/40"
              />
              <div className="w-20 h-20 rounded-full bg-cyan-500/10 flex items-center justify-center border border-cyan-400/30 shadow-inner">
                <Sparkles className="w-8 h-8 text-cyan-400 animate-pulse" />
              </div>
            </div>

            {/* Scan diagnostics summary */}
            <div className="space-y-2 z-10 border-t border-slate-800/80 pt-3">
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>Match Success Probability:</span>
                <span className="text-cyan-400 font-extrabold">98.4%</span>
              </div>
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>Geospatial Radar Scan:</span>
                <span className="text-indigo-400 font-extrabold uppercase">Complete</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Marquee Ticker */}
      <MarqueeTicker
        items={
          items.length > 0
            ? items.map(
                (item) =>
                  `Recently ${item.type === 'lost' ? 'Lost' : 'Found'}: ${item.title} (${item.category})`
              )
            : [
                "iPhone 15 Pro Max reported lost near Library",
                "Leather wallet found at Student Center",
                "Red Backpack reported lost in Science Lab",
                "Set of keys found near cafeteria",
                "MacBook Pro returned to owner",
                "Lost glasses recovered near gym lockers"
              ]
        }
      />

      {/* Stats Counter Section */}
      <ScrollReveal>
        <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="glass-card rounded-[32px] p-8 sm:p-10 border border-slate-200/50 dark:border-slate-800/50 grid grid-cols-1 md:grid-cols-3 gap-8 text-center relative overflow-hidden shadow-2xl">
            <div className="space-y-1">
              <h3 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                <AnimatedCounter value={stats.totalResolved} />
              </h3>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                Items Returned
              </p>
            </div>
            <div className="space-y-1 border-y md:border-y-0 md:border-x border-slate-200/60 dark:border-slate-800/60 py-6 md:py-0">
              <h3 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                <AnimatedCounter value={stats.activeSearches} />
              </h3>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                Active Reports
              </p>
            </div>
            <div className="space-y-1">
              <h3 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                <AnimatedCounter value={stats.successRate} />%
              </h3>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                Auto-Match Rate
              </p>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* How it Works Section */}
      <ScrollReveal>
        <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12 relative overflow-hidden py-6 rounded-[32px]">
          {/* Subtle animated background shapes to carry motion throughout the page */}
          <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden opacity-30">
            <motion.div
              animate={{
                x: [-15, 15, -15],
                y: [-25, 25, -25],
                scale: [1, 1.12, 1],
              }}
              transition={{
                duration: 12,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute -top-1/4 -left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[80px]"
            />
            <motion.div
              animate={{
                x: [15, -15, 15],
                y: [25, -25, 25],
                scale: [1.12, 1, 1.12],
              }}
              transition={{
                duration: 15,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 2,
              }}
              className="absolute -bottom-1/4 -right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[80px]"
            />
          </div>
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-sans">
              How FindIt Works
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Recovering your properties in three simple steps.
            </p>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            <motion.div variants={itemVariants} className="glass-card rounded-3xl p-6 text-center space-y-4">
              <div className="w-14 h-14 bg-rose-500/10 text-rose-500 rounded-2xl flex items-center justify-center mx-auto shadow-md">
                <Search className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">1. Report Your Object</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Submit a detailed description, select coordinates on our map picker, and upload image files.
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="glass-card rounded-3xl p-6 text-center space-y-4">
              <div className="w-14 h-14 bg-brand-500/10 text-brand-500 rounded-2xl flex items-center justify-center mx-auto shadow-md">
                <Sparkles className="w-7 h-7 animate-pulse" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">2. Auto-Match Matching</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Our backend calculates category matching, title similarity, and distance radius proximity.
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="glass-card rounded-3xl p-6 text-center space-y-4">
              <div className="w-14 h-14 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center mx-auto shadow-md">
                <CheckCircle className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">3. Claim & Verify</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Verify identity securely via proof upload and receive points & Good Samaritan badges.
              </p>
            </motion.div>
          </motion.div>
        </section>
      </ScrollReveal>

      {/* Featured Items Showcase */}
      <ScrollReveal>
        <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
          <div className="flex items-center justify-between">
            <div className="text-left">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Recently Reported Items
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Browse recently lost and found items.
              </p>
            </div>
            <Link
              to="/browse"
              className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline"
            >
              See All Items →
            </Link>
          </div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={{
              visible: { transition: { staggerChildren: 0.12 } }
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {loading ? (
              Array(3)
                .fill(0)
                .map((_, i) => <ItemCardSkeleton key={i} />)
            ) : items.length === 0 ? (
              <div className="col-span-full py-16 text-center text-slate-440 dark:text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
                No recent items reported.
              </div>
            ) : (
              items.map((item) => (
                <motion.div
                  key={item._id}
                  variants={{
                    hidden: { opacity: 0, y: 25 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
                  }}
                >
                  <ItemCard item={item} />
                </motion.div>
              ))
            )}
          </motion.div>
        </section>
      </ScrollReveal>

      {/* Gamification Samaritan Showcase */}
      <ScrollReveal>
        <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center bg-slate-900 text-white rounded-[32px] p-8 sm:p-12 relative overflow-hidden shadow-2xl">
            {/* Subtle Background Glows */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/10 rounded-full blur-[100px]" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-[100px]" />

            <div className="space-y-6 text-left relative z-10">
              <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center shadow-inner">
                <Trophy className="w-6 h-6 animate-bounce" />
              </div>
              <h2 className="text-3xl font-extrabold text-white tracking-tight font-sans">
                Become a Good Samaritan
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed max-w-md">
                Help your peers recover their belongings and gain karma points. Redeem points to earn verified helper badges and climb the leaderboards.
              </p>
              <div className="flex space-x-4">
                <div className="flex items-center space-x-2 text-xs font-semibold text-amber-400">
                  <Award className="w-4.5 h-4.5" />
                  <span>Good Samaritan Badges</span>
                </div>
                <div className="flex items-center space-x-2 text-xs font-semibold text-brand-400">
                  <Users className="w-4.5 h-4.5" />
                  <span>Community Driven</span>
                </div>
              </div>
            </div>

            <div className="flex justify-center items-center">
              <Link
                to="/leaderboard"
                className="flex items-center space-x-3 px-8 py-5 rounded-2xl bg-white text-slate-950 font-bold hover:shadow-xl hover:scale-105 active:scale-95 transition-all text-sm"
              >
                <span>View Leaderboard</span>
                <Trophy className="w-5 h-5 text-amber-500" />
              </Link>
            </div>
          </div>
        </section>
      </ScrollReveal>

    </div>
  );
}
