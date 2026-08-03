import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import {
  Search,
  Mic,
  Bell,
  Sun,
  Moon,
  PlusCircle,
  MapPin,
  Compass,
  Trophy,
  User,
  LogOut,
  ShieldCheck,
  CheckCheck,
  Trash2,
  ChevronDown,
  Sparkles,
  Menu,
  X,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationContext';
import VoiceSearchModal from '../ui/VoiceSearchModal';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll } = useNotifications();

  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showVoiceSearch, setShowVoiceSearch] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [mobileMenuStack, setMobileMenuStack] = useState(['main']);
  const [navDirection, setNavDirection] = useState(1); // 1 = forward, -1 = backward


  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 20);
  });

  // Close menus on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifMenu(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { name: 'Browse Items', path: '/browse', icon: Compass },
    { name: 'Map View', path: '/map', icon: MapPin },
    { name: 'Leaderboard', path: '/leaderboard', icon: Trophy },
  ];

  const dropdownContainerVariants = {
    hidden: { opacity: 0, y: 15, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: 'spring',
        duration: 0.4,
        staggerChildren: 0.05,
        delayChildren: 0.05
      }
    },
    exit: {
      opacity: 0,
      y: 10,
      scale: 0.95,
      transition: { duration: 0.2 }
    }
  };

  const dropdownItemVariants = {
    hidden: { opacity: 0, x: -10 },
    visible: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  return (
    <>
      <motion.nav
        animate={{
          height: isScrolled ? '70px' : '88px',
          backgroundColor: isScrolled
            ? isDark
              ? 'rgba(15, 23, 42, 0.75)'
              : 'rgba(255, 255, 255, 0.75)'
            : 'rgba(255, 255, 255, 0)',
          backdropFilter: isScrolled ? 'blur(16px)' : 'blur(0px)',
          borderBottomColor: isScrolled
            ? isDark
              ? 'rgba(30, 41, 59, 0.5)'
              : 'rgba(226, 232, 240, 0.8)'
            : 'rgba(255, 255, 255, 0)'
        }}
        transition={{ type: 'spring', stiffness: 200, damping: 25 }}
        className="sticky top-0 z-40 border-b w-full flex items-center transition-shadow duration-300"
        style={{
          boxShadow: isScrolled ? '0 10px 30px -10px rgba(0, 0, 0, 0.1)' : 'none'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="flex items-center justify-between">
            
            {/* Brand Logo */}
            <Link to="/" className="flex items-center space-x-3 group">
              <motion.div
                whileHover={{ scale: 1.08, rotate: 5 }}
                whileTap={{ scale: 0.95 }}
                className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-brand-600 via-indigo-500 to-sky-400 flex items-center justify-center text-white shadow-lg shadow-brand-500/30 transition-transform duration-300"
              >
                <Sparkles className="w-6 h-6 animate-pulse" />
              </motion.div>
              <div className="flex flex-col">
                <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-brand-600 via-indigo-500 to-sky-400 bg-clip-text text-transparent font-sans">
                  FindIt
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 dark:text-slate-500 -mt-1">
                  Lost & Found AI
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.path;
                return (
                  <motion.div
                    key={link.path}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                  >
                    <Link
                      to={link.path}
                      className="relative flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 group"
                    >
                      {isActive && (
                        <motion.div
                          layoutId="activeNavTab"
                          className="absolute inset-0 bg-brand-500/10 dark:bg-brand-500/15 rounded-xl -z-10"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                      <Icon className={`w-4 h-4 transition-colors duration-250 ${isActive ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500 group-hover:text-brand-500'}`} />
                      <span className={`transition-colors duration-250 ${isActive ? 'text-brand-600 dark:text-brand-400 font-semibold' : 'text-slate-600 dark:text-slate-350 group-hover:text-brand-500'}`}>
                        {link.name}
                      </span>
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            {/* Right Action Icons & Controls */}
            <div className="flex items-center space-x-3">
              
              {/* Voice Search Button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowVoiceSearch(true)}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:text-brand-500 dark:hover:text-brand-400 hover:bg-slate-200 dark:hover:bg-slate-700/60 transition-colors relative group"
                title="Voice Search"
              >
                <Mic className="w-5 h-5" />
                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-semibold bg-slate-900 text-white px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                  Voice Search
                </span>
              </motion.button>

              {/* Report Item Action Button */}
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  to="/report"
                  className="hidden sm:flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 via-indigo-650 to-indigo-750 hover:from-brand-500 hover:to-indigo-600 text-white font-semibold text-sm shadow-md shadow-brand-500/20 transition-all duration-200 animate-gradient-shift premium-glow-btn"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Report Item</span>
                </Link>
              </motion.div>

              {/* Theme Toggle Button */}
              <motion.button
                whileHover={{ scale: 1.05, rotate: 15 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleTheme}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700/60 transition-colors"
                title="Toggle Dark/Light Mode"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {isDark ? (
                    <motion.div
                      key="sun"
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0, rotate: 90 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Sun className="w-5 h-5 text-amber-400" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="moon"
                      initial={{ scale: 0, rotate: 90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0, rotate: -90 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Moon className="w-5 h-5 text-slate-700" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>

              {/* Notification Bell & Dropdown */}
              {user && (
                <div className="relative" ref={notifRef}>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowNotifMenu(!showNotifMenu)}
                    className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700/60 transition-colors relative"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <motion.span
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[11px] font-bold flex items-center justify-center"
                      >
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </motion.span>
                    )}
                  </motion.button>

                  {/* Dropdown Panel */}
                  <AnimatePresence>
                    {showNotifMenu && (
                      <motion.div
                        variants={dropdownContainerVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="absolute right-0 mt-3 w-80 sm:w-96 glass-card rounded-2xl p-4 shadow-2xl border border-slate-200 dark:border-slate-800 z-50 overflow-hidden"
                      >
                        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                          <div className="flex items-center space-x-2">
                            <h3 className="font-bold text-slate-900 dark:text-white text-base">Notifications</h3>
                            {unreadCount > 0 && (
                              <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-brand-500/20 text-brand-600 dark:text-brand-400">
                                {unreadCount} new
                              </span>
                            )}
                          </div>
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={markAllAsRead}
                              className="text-xs text-brand-600 dark:text-brand-400 hover:underline flex items-center space-x-1"
                              title="Mark all as read"
                            >
                              <CheckCheck className="w-3.5 h-3.5" />
                              <span>Mark Read</span>
                            </button>
                            <button
                              onClick={clearAll}
                              className="text-xs text-rose-500 hover:underline flex items-center space-x-1"
                              title="Clear all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Notifications Scroll List */}
                        <div className="mt-3 max-h-80 overflow-y-auto space-y-2 pr-1">
                          {notifications.length === 0 ? (
                            <div className="py-8 text-center text-slate-400 text-sm">
                              No notifications yet
                            </div>
                          ) : (
                            notifications.map((notif) => (
                              <motion.div
                                key={notif._id}
                                variants={dropdownItemVariants}
                                onClick={() => {
                                  markAsRead(notif._id);
                                  if (notif.relatedItem) {
                                    navigate(`/items/${notif.relatedItem._id || notif.relatedItem}`);
                                    setShowNotifMenu(false);
                                  }
                                }}
                                className={`p-3 rounded-xl transition-all duration-200 cursor-pointer flex items-start space-x-3 ${
                                  !notif.isRead
                                    ? 'bg-brand-500/10 dark:bg-brand-500/15 border border-brand-500/20'
                                    : 'hover:bg-slate-100 dark:hover:bg-slate-800/50'
                                }`}
                              >
                                <div className="p-2 rounded-lg bg-brand-500/20 text-brand-500 flex-shrink-0 mt-0.5">
                                  <Bell className="w-4 h-4" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                    {notif.title}
                                  </h4>
                                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
                                    {notif.message}
                                  </p>
                                  <span className="text-[10px] text-slate-400 mt-1 block">
                                    {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>
                              </motion.div>
                            ))
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* User Profile Dropdown or Auth Action Buttons */}
              {user ? (
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="flex items-center space-x-2.5 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <img
                      src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                      alt={user.name}
                      className="w-9 h-9 rounded-full object-cover ring-2 ring-brand-500/50"
                    />
                    <div className="hidden lg:flex flex-col text-left">
                      <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                        {user.name}
                      </span>
                      <span className="text-[10px] font-semibold text-amber-500 flex items-center space-x-1">
                        <span>⭐ {user.karmaPoints || 0} Karma</span>
                      </span>
                    </div>
                    <ChevronDown className="w-4 h-4 text-slate-400 hidden lg:block" />
                  </button>

                  {/* Profile Dropdown Menu */}
                  <AnimatePresence>
                    {showProfileMenu && (
                      <motion.div
                        variants={dropdownContainerVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="absolute right-0 mt-3 w-56 glass-card rounded-2xl p-2 shadow-2xl border border-slate-200 dark:border-slate-800 z-50"
                      >
                        <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800">
                          <p className="text-xs font-bold text-slate-900 dark:text-white">{user.name}</p>
                          <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                        </div>

                        <div className="py-1">
                          <motion.div variants={dropdownItemVariants}>
                            <Link
                              to="/dashboard"
                              onClick={() => setShowProfileMenu(false)}
                              className="flex items-center space-x-2.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                            >
                              <User className="w-4 h-4 text-brand-500" />
                              <span>My Dashboard</span>
                            </Link>
                          </motion.div>

                          {isAdmin && (
                            <motion.div variants={dropdownItemVariants}>
                              <Link
                                to="/admin"
                                onClick={() => setShowProfileMenu(false)}
                                className="flex items-center space-x-2.5 px-3 py-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/10 rounded-xl transition-colors"
                              >
                                <ShieldCheck className="w-4 h-4" />
                                <span>Admin Panel</span>
                              </Link>
                            </motion.div>
                          )}
                        </div>

                        <div className="pt-1 border-t border-slate-200 dark:border-slate-800">
                          <motion.div variants={dropdownItemVariants}>
                            <button
                              onClick={() => {
                                logout();
                                setShowProfileMenu(false);
                                navigate('/');
                              }}
                              className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors text-left"
                            >
                              <LogOut className="w-4 h-4" />
                              <span>Log Out</span>
                            </button>
                          </motion.div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Link
                    to="/login"
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    Log In
                  </Link>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link
                      to="/register"
                      className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition-all"
                    >
                      Register
                    </Link>
                  </motion.div>
                </div>
              )}

              {/* Mobile Hamburger Toggle Button */}
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setShowMobileMenu(!showMobileMenu);
                  setMobileMenuStack(['main']);
                }}
                className="md:hidden p-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700/60 transition-colors z-50 relative"
                title="Toggle Menu"
              >
                {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </motion.button>

            </div>
          </div>
        </div>
      </motion.nav>

      {/* Nested Mobile Navigation Drawer */}
      <AnimatePresence>
        {showMobileMenu && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 top-[70px] bg-slate-950/60 backdrop-blur-sm z-30 md:hidden"
            onClick={() => setShowMobileMenu(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="absolute right-0 top-0 bottom-0 w-80 max-w-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Sliding Navigation Container */}
              <div className="flex-1 relative overflow-hidden">
                <AnimatePresence mode="wait" custom={navDirection}>
                  {mobileMenuStack[mobileMenuStack.length - 1] === 'main' && (
                    <motion.div
                      key="main"
                      custom={navDirection}
                      initial={{ x: navDirection > 0 ? 100 : -100, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: navDirection > 0 ? -100 : 100, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-6 flex flex-col"
                    >
                      <h3 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 dark:text-slate-500">
                        Menu
                      </h3>

                      <div className="space-y-2">
                        {/* Nested Menu Item Trigger */}
                        <button
                          onClick={() => {
                            setNavDirection(1);
                            setMobileMenuStack([...mobileMenuStack, 'browse']);
                          }}
                          className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-sm text-left"
                        >
                          <span className="flex items-center space-x-2">
                            <Compass className="w-4 h-4 text-brand-500" />
                            <span>Browse Items</span>
                          </span>
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        </button>

                        <Link
                          to="/map"
                          onClick={() => setShowMobileMenu(false)}
                          className="flex items-center space-x-2 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-sm"
                        >
                          <MapPin className="w-4 h-4 text-brand-500" />
                          <span>Map View</span>
                        </Link>

                        <Link
                          to="/leaderboard"
                          onClick={() => setShowMobileMenu(false)}
                          className="flex items-center space-x-2 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-sm"
                        >
                          <Trophy className="w-4 h-4 text-brand-500" />
                          <span>Leaderboard</span>
                        </Link>

                        {user && (
                          <button
                            onClick={() => {
                              setNavDirection(1);
                              setMobileMenuStack([...mobileMenuStack, 'dashboard']);
                            }}
                            className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-sm text-left"
                          >
                            <span className="flex items-center space-x-2">
                              <User className="w-4 h-4 text-brand-500" />
                              <span>My Account</span>
                            </span>
                            <ChevronRight className="w-4 h-4 text-slate-400" />
                          </button>
                        )}
                      </div>

                      <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                        <Link
                          to="/report"
                          onClick={() => setShowMobileMenu(false)}
                          className="flex items-center justify-center space-x-2 p-3.5 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold animate-gradient-shift premium-glow-btn text-xs shadow-md shadow-brand-500/20"
                        >
                          <PlusCircle className="w-4 h-4" />
                          <span>Report Lost/Found Item</span>
                        </Link>
                      </div>
                    </motion.div>
                  )}

                  {mobileMenuStack[mobileMenuStack.length - 1] === 'browse' && (
                    <motion.div
                      key="browse"
                      custom={navDirection}
                      initial={{ x: navDirection > 0 ? 100 : -100, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: navDirection > 0 ? -100 : 100, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-6"
                    >
                      {/* Back Button */}
                      <button
                        onClick={() => {
                          setNavDirection(-1);
                          setMobileMenuStack(mobileMenuStack.slice(0, -1));
                        }}
                        className="flex items-center space-x-1.5 text-xs font-bold text-brand-555 hover:text-brand-600"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>

                      <h3 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 dark:text-slate-500">
                        Browse Options
                      </h3>

                      <div className="space-y-1">
                        <Link
                          to="/browse"
                          onClick={() => setShowMobileMenu(false)}
                          className="block p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-sm"
                        >
                          All Items
                        </Link>
                        <Link
                          to="/browse?type=lost"
                          onClick={() => setShowMobileMenu(false)}
                          className="block p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-750 dark:text-slate-200 font-bold text-sm"
                        >
                          Lost Items
                        </Link>
                        <Link
                          to="/browse?type=found"
                          onClick={() => setShowMobileMenu(false)}
                          className="block p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-750 dark:text-slate-200 font-bold text-sm"
                        >
                          Found Items
                        </Link>
                      </div>
                    </motion.div>
                  )}

                  {mobileMenuStack[mobileMenuStack.length - 1] === 'dashboard' && (
                    <motion.div
                      key="dashboard"
                      custom={navDirection}
                      initial={{ x: navDirection > 0 ? 100 : -100, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: navDirection > 0 ? -100 : 100, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-6"
                    >
                      {/* Back Button */}
                      <button
                        onClick={() => {
                          setNavDirection(-1);
                          setMobileMenuStack(mobileMenuStack.slice(0, -1));
                        }}
                        className="flex items-center space-x-1.5 text-xs font-bold text-brand-555 hover:text-brand-600"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>

                      <h3 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 dark:text-slate-500">
                        My Account
                      </h3>

                      <div className="space-y-1">
                        <Link
                          to="/dashboard"
                          onClick={() => setShowMobileMenu(false)}
                          className="block p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-sm"
                        >
                          User Dashboard
                        </Link>
                        {isAdmin && (
                          <Link
                            to="/admin"
                            onClick={() => setShowMobileMenu(false)}
                            className="block p-3 rounded-xl hover:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold text-sm"
                          >
                            Admin moderations
                          </Link>
                        )}
                        <button
                          onClick={() => {
                            logout();
                            setShowMobileMenu(false);
                            navigate('/');
                          }}
                          className="w-full text-left p-3 rounded-xl hover:bg-rose-500/10 text-rose-500 font-bold text-sm"
                        >
                          Log Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Theme toggle & Session actions */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Theme mode
                </span>
                <button
                  onClick={toggleTheme}
                  className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700/60 transition-colors"
                >
                  {isDark ? (
                    <Sun className="w-4 h-4 text-amber-400" />
                  ) : (
                    <Moon className="w-4 h-4 text-slate-700" />
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voice Search Modal */}
      <VoiceSearchModal isOpen={showVoiceSearch} onClose={() => setShowVoiceSearch(false)} />
    </>
  );
}

