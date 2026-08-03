import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Calendar, Heart, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ItemCard({ item }) {
  const { user, toggleSaveItem } = useAuth();
  const [isSaved, setIsSaved] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (user && user.savedItems) {
      setIsSaved(user.savedItems.includes(item._id));
    }
  }, [user, item._id]);

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    const saved = await toggleSaveItem(item._id);
    setIsSaved(saved);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'returned':
        return 'bg-emerald-500 text-white';
      case 'claimed':
        return 'bg-indigo-500 text-white';
      case 'matched':
        return 'bg-amber-500 text-white';
      default:
        return item.type === 'lost' ? 'bg-rose-500 text-white' : 'bg-teal-500 text-white';
    }
  };

  const imageUrl = item.images && item.images[0]
    ? item.images[0].startsWith('http')
      ? item.images[0]
      : `${window.location.origin.replace(':3000', ':5000')}${item.images[0]}`
    : 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 15 }}
      whileHover={{ y: -6 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      transition={{ duration: 0.3 }}
      className="glass-card glass-card-hover rounded-3xl overflow-hidden relative flex flex-col h-[400px] cursor-pointer group"
    >
      {/* Item Image and Badges */}
      <div className="h-44 w-full relative overflow-hidden bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
        <motion.img
          src={imageUrl}
          alt={item.title}
          animate={{ scale: isHovered ? 1.08 : 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="w-full h-full object-cover"
          loading="lazy"
        />

        {/* Type pill */}
        <motion.span
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
          className={`absolute top-4 left-4 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider shadow ${getStatusColor(item.status)}`}
        >
          {item.status === 'returned' ? 'Returned' : item.type === 'lost' ? 'Lost' : 'Found'}
        </motion.span>

        {/* Bookmark Heart Button */}
        {user && (
          <button
            onClick={handleSave}
            className={`absolute top-4 right-4 p-2 rounded-xl backdrop-blur-md shadow-md border transition-all duration-300 z-10 ${
              isSaved
                ? 'bg-rose-500 border-rose-500 text-white scale-110'
                : 'bg-white/70 dark:bg-slate-800/70 border-white/20 dark:border-slate-700/20 text-slate-700 dark:text-slate-300 hover:bg-rose-500 hover:text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        )}

        {/* Category Badge overlay */}
        <span className="absolute bottom-3 left-4 bg-slate-900/60 dark:bg-slate-950/60 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
          {item.category}
        </span>
      </div>

      {/* Card Contents */}
      <div className="p-5 flex-1 flex flex-col justify-between relative overflow-hidden">
        <div className="space-y-2">
          <Link to={`/items/${item._id}`} className="block">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white line-clamp-1 hover:text-brand-500 dark:hover:text-brand-400 transition-colors">
              {item.title}
            </h3>
          </Link>
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        </div>

        {/* Footer Details */}
        <div className="pt-3 border-t border-slate-200/50 dark:border-slate-800/50 space-y-2">
          <div className="flex items-center text-slate-600 dark:text-slate-400 text-xs space-x-1.5">
            <MapPin className="w-3.5 h-3.5 text-brand-500 flex-shrink-0" />
            <span className="truncate">{item.location?.address || 'Unspecified Location'}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center text-slate-500 text-[11px] space-x-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>{new Date(item.dateLostFound).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>
            
            <Link
              to={`/items/${item._id}`}
              className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 flex items-center space-x-0.5"
            >
              <span>Details →</span>
            </Link>
          </div>
        </div>

        {/* Sliding Details Overlay on Hover */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.35, ease: [0.25, 0.8, 0.25, 1] }}
              className="absolute inset-0 bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md p-6 flex flex-col justify-between z-20 text-white"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-brand-400">
                    Quick View
                  </span>
                  <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded-full font-bold">
                    {item.category}
                  </span>
                </div>
                <h4 className="text-base font-extrabold text-white line-clamp-1">{item.title}</h4>
                <p className="text-xs text-slate-350 line-clamp-4 leading-relaxed font-normal">
                  {item.description}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-800">
                <div className="flex items-center space-x-2 text-xs text-slate-400">
                  <MapPin className="w-3.5 h-3.5 text-brand-450 flex-shrink-0" />
                  <span className="truncate">{item.location?.address || 'Unspecified'}</span>
                </div>
                <Link
                  to={`/items/${item._id}`}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-650 hover:from-brand-500 hover:to-indigo-600 text-center text-xs font-bold text-white transition-all shadow-lg shadow-brand-550/20 block"
                >
                  View Full Details
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
