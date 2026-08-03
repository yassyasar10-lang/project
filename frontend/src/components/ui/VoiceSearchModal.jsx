import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, X, AlertTriangle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function VoiceSearchModal({ isOpen, onClose }) {
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      startListening();
    } else {
      stopListening();
    }
    return () => stopListening();
  }, [isOpen]);

  const startListening = () => {
    setError('');
    setTranscript('');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError('Web Speech API is not supported in this browser. Please try Chrome, Edge, or Safari.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        const current = event.resultIndex;
        const resultTranscript = event.results[current][0].transcript;
        setTranscript(resultTranscript);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setError('Microphone access blocked. Please enable microphone permissions in your browser settings.');
        } else {
          setError(`Speech recognition encountered an error: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
      recognitionRef.current = recognition;
    } catch (e) {
      setError('Failed to initialize speech recognition.');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.abort();
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const handleSearchSubmit = () => {
    if (transcript.trim()) {
      navigate(`/browse?search=${encodeURIComponent(transcript.trim())}`);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="w-full max-w-md glass-card bg-slate-900 border border-slate-800 text-white rounded-3xl p-6 relative overflow-hidden shadow-2xl z-10"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold tracking-tight text-brand-400 flex items-center space-x-2">
              <Mic className="w-5 h-5" />
              <span>Voice Search Engine</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">Speak clearly to search for lost or found items.</p>

            <div className="my-10 flex flex-col items-center justify-center space-y-6">
              {/* Mic Visual Waveform */}
              <div className="relative">
                {isListening && (
                  <>
                    <span className="absolute -inset-4 rounded-full bg-brand-500/20 animate-ping" />
                    <span className="absolute -inset-8 rounded-full bg-brand-500/10 animate-pulse" />
                  </>
                )}
                <button
                  onClick={isListening ? stopListening : startListening}
                  className={`w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl transition-all duration-300 ${
                    isListening
                      ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-500/25 scale-105'
                      : 'bg-brand-600 hover:bg-brand-500 shadow-brand-500/25'
                  }`}
                >
                  <Mic className="w-8 h-8" />
                </button>
              </div>

              <div className="text-center w-full px-4">
                {isListening ? (
                  <p className="text-sm font-semibold text-brand-400 animate-pulse">Listening...</p>
                ) : (
                  <p className="text-sm font-semibold text-slate-400">Click microphone to listen</p>
                )}

                {/* Real-time transcript box */}
                <div className="mt-4 min-h-[60px] bg-slate-950/60 border border-slate-800 rounded-2xl p-4 flex items-center justify-center text-center">
                  {transcript ? (
                    <span className="text-base font-medium text-slate-100 italic">"{transcript}"</span>
                  ) : (
                    <span className="text-sm text-slate-500 italic">No speech detected yet</span>
                  )}
                </div>
              </div>
            </div>

            {/* Error handling */}
            {error && (
              <div className="flex items-start space-x-2.5 p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-xs mb-6">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex space-x-3 mt-4">
              <button
                type="button"
                onClick={startListening}
                disabled={isListening}
                className="flex-1 py-2.5 rounded-xl border border-slate-700 font-bold text-sm text-slate-300 hover:bg-slate-800 transition-colors"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={handleSearchSubmit}
                disabled={!transcript}
                className="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-40 disabled:hover:bg-brand-600 font-bold text-sm text-white flex items-center justify-center space-x-1.5 shadow-lg shadow-brand-500/20 transition-all"
              >
                <span>Search</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
