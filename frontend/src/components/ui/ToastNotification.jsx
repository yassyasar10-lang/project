import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';

export default function ToastNotification() {
  const { toastMessage, setToastMessage } = useNotifications();
  const navigate = useNavigate();

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.9 }}
          className="fixed top-20 right-6 z-50 max-w-sm w-full glass-card border border-brand-500/50 bg-slate-900/90 text-white rounded-2xl p-4 shadow-2xl backdrop-blur-xl flex items-start space-x-3 cursor-pointer"
          onClick={() => {
            if (toastMessage.relatedItem) {
              navigate(`/items/${toastMessage.relatedItem}`);
            }
            setToastMessage(null);
          }}
        >
          <div className="p-2.5 bg-brand-500/20 text-brand-400 rounded-xl flex-shrink-0 mt-0.5">
            <Bell className="w-5 h-5 animate-bounce" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-brand-300 flex items-center justify-between">
              <span>{toastMessage.title}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-60 ml-2" />
            </h4>
            <p className="text-xs text-slate-300 mt-1 line-clamp-2">{toastMessage.message}</p>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setToastMessage(null);
            }}
            className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
