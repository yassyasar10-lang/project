import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  FileText,
  Bookmark,
  CheckCircle,
  Inbox,
  AlertCircle,
  Award,
  ChevronRight,
  TrendingUp,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/cards/ItemCard';
import AnimatedTabs from '../components/ui/AnimatedTabs';
import ScrollReveal from '../components/ui/ScrollReveal';


export default function UserDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('reports'); // reports, claims, saved

  const [myItems, setMyItems] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  // Verification claims list for items user posted
  const [receivedClaims, setReceivedClaims] = useState({});
  const [expandedItemClaims, setExpandedItemClaims] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch my items
      const resItems = await axios.get('/api/items');
      if (resItems.data.success) {
        const ownedItems = resItems.data.items.filter(
          (item) => item.reportedBy?._id === user._id
        );
        setMyItems(ownedItems);

        // For each item, fetch received claims
        for (const item of ownedItems) {
          if (item.status !== 'returned') {
            const resC = await axios.get(`/api/claims/item/${item._id}`);
            if (resC.data.success && resC.data.claims.length > 0) {
              setReceivedClaims((prev) => ({
                ...prev,
                [item._id]: resC.data.claims,
              }));
            }
          }
        }
      }

      // Fetch my claims
      const resClaims = await axios.get('/api/claims/user');
      if (resClaims.data.success) {
        setMyClaims(resClaims.data.claims);
      }
    } catch (err) {
      console.error('Fetch dashboard details error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClaimDecision = async (claimId, itemId, decision) => {
    try {
      const res = await axios.put(`/api/claims/${claimId}/status`, {
        status: decision,
        reviewerNotes: decision === 'approved' ? 'Claim verified. Arrangement completed.' : 'Verification proof is insufficient.',
      });

      if (res.data.success) {
        // Refresh
        fetchDashboardData();
        setExpandedItemClaims(null);
      }
    } catch (err) {
      console.error('Claim action error:', err);
    }
  };

  const savedItems = user?.savedItems || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left">
      
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-905 dark:text-white tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Monitor your reports, pending claims, and community points.
          </p>
        </div>
      </div>

      {/* Stats Board & Karma/Badges panel */}
      <ScrollReveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Karma points */}
          <div className="glass-card rounded-[32px] p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-lg flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Karma Balance</span>
              <h3 className="text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight">
                {user?.karmaPoints || 0}
              </h3>
              <p className="text-[10px] text-amber-500 font-semibold flex items-center space-x-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Good Samaritan Level</span>
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold text-lg shadow-inner">
              ⭐
            </div>
          </div>

          {/* Total reports */}
          <div className="glass-card rounded-[32px] p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-lg flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Reports</span>
              <h3 className="text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight">
                {myItems.length}
              </h3>
              <p className="text-[10px] text-slate-500">Lost or found objects posted</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center font-bold text-lg shadow-inner">
              📁
            </div>
          </div>

          {/* Badges Count */}
          <div className="glass-card rounded-[32px] p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-lg flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Earned Badges</span>
              <h3 className="text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight">
                {user?.badges?.length || 0}
              </h3>
              <p className="text-[10px] text-slate-500">Verified helper badges</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold text-lg shadow-inner">
              🏆
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Badges Ribbon Showcase */}
      {user?.badges && user.badges.length > 0 && (
        <ScrollReveal>
          <div className="glass-card rounded-[32px] p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-md">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center space-x-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>Helper Badges Ribbon</span>
            </h3>
            <div className="flex flex-wrap gap-4">
              {user.badges.map((b, i) => (
                <div key={i} className="flex items-center space-x-3 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-850 rounded-2xl shadow-inner">
                  <span className="text-2xl">{b.icon}</span>
                  <div className="text-left">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{b.title}</h4>
                    <p className="text-[10px] text-slate-500">{b.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* Dashboard Nav Tabs */}
      <div className="max-w-md">
        <AnimatedTabs
          tabs={[
            { id: 'reports', label: 'My Reports', icon: FileText },
            { id: 'claims', label: 'My Claims', icon: Inbox },
            { id: 'saved', label: 'Bookmarks', icon: Bookmark },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {/* Tab Panels Contents */}
      <div className="mt-8">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex justify-center items-center py-16 text-slate-400"
            >
              <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mr-2" />
              <span className="text-xs">Loading dashboard content...</span>
            </motion.div>
          ) : activeTab === 'reports' ? (
            <motion.div
              key="reports"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              {myItems.length === 0 ? (
                <div className="py-16 text-center text-slate-450 border border-dashed border-slate-200 dark:border-slate-850 rounded-[32px]">
                  No reported lost or found items yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {myItems.map((item) => (
                    <div key={item._id} className="relative group">
                      <ItemCard item={item} />
                      
                      {/* Overlay for pending verification claims received */}
                      {receivedClaims[item._id] && receivedClaims[item._id].length > 0 && (
                        <button
                          onClick={() => setExpandedItemClaims(expandedItemClaims === item._id ? null : item._id)}
                          className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-[10px] tracking-wider uppercase shadow-lg shadow-rose-500/20 flex items-center space-x-1 z-10"
                        >
                          <Inbox className="w-3.5 h-3.5" />
                          <span>{receivedClaims[item._id].length} Claims Received</span>
                        </button>
                      )}

                      {/* Received Claims Modal overlay per item */}
                      {expandedItemClaims === item._id && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
                          <div className="w-full max-w-lg glass-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl relative">
                            <button
                              onClick={() => setExpandedItemClaims(null)}
                              className="absolute top-4 right-4 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400"
                            >
                              ✕
                            </button>
                            <h3 className="text-lg font-bold mb-4">Claims filed for: {item.title}</h3>
                            
                            <div className="space-y-4 max-h-96 overflow-y-auto">
                              {receivedClaims[item._id].map((c) => (
                                <div key={c._id} className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-2xl text-left space-y-3">
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-xs">{c.claimant?.name}</span>
                                    <span className="text-[10px] text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                                  </div>
                                  <p className="text-xs text-slate-650 dark:text-slate-350">{c.proofDescription}</p>
                                  
                                  <div className="flex space-x-2 pt-2">
                                    <button
                                      onClick={() => handleClaimDecision(c._id, item._id, 'rejected')}
                                      className="flex-1 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 rounded-xl font-bold text-xs text-slate-700 dark:text-slate-300"
                                    >
                                      Reject Claim
                                    </button>
                                    <button
                                      onClick={() => handleClaimDecision(c._id, item._id, 'approved')}
                                      className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold text-xs"
                                    >
                                      Approve Claim
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : activeTab === 'claims' ? (
            <motion.div
              key="claims"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              {myClaims.length === 0 ? (
                <div className="py-16 text-center text-slate-450 border border-dashed border-slate-200 dark:border-slate-850 rounded-[32px]">
                  No claims submitted yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {myClaims.map((c) => (
                    <div key={c._id} className="glass-card rounded-[32px] p-5 border border-slate-200/60 dark:border-slate-800/60 shadow flex items-center justify-between">
                      <div className="space-y-2 text-left min-w-0 flex-1 pr-4">
                        <h4 className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                          {c.item?.title}
                        </h4>
                        <p className="text-xs text-slate-500 truncate">{c.proofDescription}</p>
                        <div className="flex items-center space-x-2">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                            c.status === 'approved'
                              ? 'bg-emerald-500/10 text-emerald-500'
                              : c.status === 'rejected'
                              ? 'bg-rose-500/10 text-rose-500'
                              : 'bg-amber-500/10 text-amber-500'
                          }`}>
                            {c.status}
                          </span>
                          <span className="text-[10px] text-slate-400">Filed: {new Date(c.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <Link
                        to={`/items/${c.item?._id}`}
                        className="p-3 bg-brand-500/10 hover:bg-brand-500/20 text-brand-650 dark:text-brand-400 rounded-2xl flex-shrink-0"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="saved"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              {savedItems.length === 0 ? (
                <div className="py-16 text-center text-slate-450 border border-dashed border-slate-200 dark:border-slate-850 rounded-[32px]">
                  No bookmarked items.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {myItems
                    .filter((item) => savedItems.includes(item._id))
                    .map((item) => (
                      <ItemCard key={item._id} item={item} />
                    ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
