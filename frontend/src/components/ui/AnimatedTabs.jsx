import React from 'react';
import { motion } from 'framer-motion';

export default function AnimatedTabs({ tabs, activeTab, onChange, className = "" }) {
  return (
    <div className={`flex space-x-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl ${className}`}>
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`relative flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold w-full transition-colors duration-200 z-10 ${
              isActive
                ? 'text-slate-950 dark:text-white'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="tabUnderline"
                className="absolute inset-0 bg-white dark:bg-slate-800 rounded-xl shadow-sm -z-10"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            {Icon && <Icon className="w-4 h-4" />}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
