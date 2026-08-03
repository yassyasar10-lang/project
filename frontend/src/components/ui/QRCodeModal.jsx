import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Printer, Download, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function QRCodeModal({ isOpen, onClose, item }) {
  if (!item) return null;

  const qrValue = `${window.location.origin}/items/${item._id}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="w-full max-w-sm glass-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 relative overflow-hidden shadow-2xl z-10 text-center"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center justify-center space-x-2">
              <QrCode className="w-5 h-5 text-brand-500" />
              <span>Printable Tag QR Code</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Print this tag and attach it to your physical lost/found item box.
            </p>

            {/* Printable Tag Area */}
            <div id="printable-tag" className="my-8 p-6 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl flex flex-col items-center justify-center space-y-4 mx-auto w-fit shadow-inner">
              <div className="bg-white p-3.5 rounded-xl shadow-md">
                <QRCodeSVG value={qrValue} size={150} level="H" includeMargin={true} />
              </div>
              <div className="text-center">
                <h4 className="text-xs font-extrabold text-slate-950 dark:text-white uppercase tracking-wider">{item.title}</h4>
                <p className="text-[10px] text-slate-500 font-medium mt-0.5">Item Ref: {item.qrCode || item._id}</p>
                <div className="text-[9px] uppercase font-bold text-brand-500 tracking-widest mt-2 border border-brand-500/20 px-2 py-0.5 rounded-md bg-brand-500/5">
                  Scan to View Status
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handlePrint}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 font-bold text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center justify-center space-x-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print Tag</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
