import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/navbar/Navbar';
import ToastNotification from './components/ui/ToastNotification';
import LoadingIntro from './components/ui/LoadingIntro';
import LandingPage from './pages/LandingPage';
import BrowsePage from './pages/BrowsePage';
import DetailPage from './pages/DetailPage';
import ReportPage from './pages/ReportPage';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import LeaderboardPage from './pages/LeaderboardPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { useAuth } from './context/AuthContext';

function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1.0] }}
    >
      {children}
    </motion.div>
  );
}

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated && isAdmin ? children : <Navigate to="/" replace />;
}

export default function App() {
  const location = useLocation();
  const [showLoading, setShowLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <AnimatePresence>
        {showLoading && <LoadingIntro />}
      </AnimatePresence>

      {/* Dynamic Navbar */}
      <Navbar />

      {/* Real-time Socket Notification Banner */}
      <ToastNotification />

      {/* Main Pages Content */}
      <main className="flex-grow overflow-hidden">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageTransition><LandingPage /></PageTransition>} />
            <Route path="/browse" element={<PageTransition><BrowsePage /></PageTransition>} />
            <Route path="/items/:id" element={<PageTransition><DetailPage /></PageTransition>} />
            <Route path="/leaderboard" element={<PageTransition><LeaderboardPage /></PageTransition>} />
            <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
            <Route path="/register" element={<PageTransition><RegisterPage /></PageTransition>} />
            
            {/* Protected Routes */}
            <Route
              path="/report"
              element={
                <ProtectedRoute>
                  <PageTransition>
                    <ReportPage />
                  </PageTransition>
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <PageTransition>
                    <UserDashboard />
                  </PageTransition>
                </ProtectedRoute>
              }
            />

            {/* Admin Moderation Console */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <PageTransition>
                    <AdminDashboard />
                  </PageTransition>
                </AdminRoute>
              }
            />

            {/* 404 Route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </main>

      {/* Glass Footer */}
      <footer className="py-8 bg-white/40 dark:bg-slate-950/40 backdrop-blur border-t border-slate-200/50 dark:border-slate-800/40 text-center text-xs text-slate-450 dark:text-slate-500 font-medium">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="font-extrabold tracking-tight bg-gradient-to-r from-brand-600 to-indigo-650 bg-clip-text text-transparent text-sm">
              FindIt
            </span>
            <span>&bull; Lost & Found Tracking Platform &copy; 2026</span>
          </div>
          <div className="flex space-x-4">
            <Link to="/browse" className="hover:underline">Catalog</Link>
            <Link to="/leaderboard" className="hover:underline">Samaritans</Link>
            <Link to="/report" className="hover:underline">File Report</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

