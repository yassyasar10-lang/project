import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function AnimatedInput({
  label,
  icon: Icon,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  className = '',
  ...props
}) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
          {label}
        </label>
      )}
      <motion.div
        animate={{
          borderColor: isFocused ? '#6366f1' : 'rgba(226, 232, 240, 0.6)',
          boxShadow: isFocused ? '0 0 0 2px rgba(99, 102, 241, 0.2)' : 'none',
        }}
        transition={{ duration: 0.2 }}
        className={`relative flex items-center bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-xl overflow-hidden ${className}`}
      >
        {Icon && (
          <motion.div
            animate={{
              scale: isFocused ? 1.1 : 1,
              color: isFocused ? '#6366f1' : '#94a3b8',
            }}
            className="absolute left-4 flex items-center justify-center pointer-events-none"
          >
            <Icon className="w-4 h-4" />
          </motion.div>
        )}
        <input
          type={type}
          required={required}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={`w-full bg-transparent py-3 pr-4 text-xs outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 ${
            Icon ? 'pl-11' : 'pl-4'
          }`}
          {...props}
        />
      </motion.div>
    </div>
  );
}
