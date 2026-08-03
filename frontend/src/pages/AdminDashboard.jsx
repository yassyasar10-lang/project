import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import AnimatedTabs from '../components/ui/AnimatedTabs';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  ShieldAlert,
  Users,
  Layers,
  CheckCircle,
  Database,
  Trash2,
  UserCheck,
  TrendingUp,
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState('analytics'); // analytics, users, items

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const resStats = await axios.get('/api/admin/stats');
      if (resStats.data.success) setStats(resStats.data.stats);

      const resAnalytics = await axios.get('/api/admin/analytics');
      if (resAnalytics.data.success) setAnalytics(resAnalytics.data.analytics);

      const resUsers = await axios.get('/api/admin/users');
      if (resUsers.data.success) setUsers(resUsers.data.users);
    } catch (err) {
      console.error('Fetch admin details error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePromoteDemote = async (userId, currentRole) => {
    try {
      const newRole = currentRole === 'admin' ? 'user' : 'admin';
      const res = await axios.put(`/api/admin/users/${userId}/role`, { role: newRole });
      if (res.data.success) {
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
        );
      }
    } catch (err) {
      console.error('Update user role error:', err);
    }
  };

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6'];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[50vh] text-slate-400">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mr-2" />
        <span className="text-xs">Loading administration panel...</span>
      </div>
    );
  }

  // Format Recharts data
  const categoryData = analytics?.categoryStats?.map((c) => ({
    name: c._id,
    value: c.count,
  })) || [];

  const trendData = [
    { month: 'Jan', Lost: 4, Found: 5 },
    { month: 'Feb', Lost: 12, Found: 8 },
    { month: 'Mar', Lost: 15, Found: 14 },
    { month: 'Apr', Lost: 8, Found: 10 },
    { month: 'May', Lost: 22, Found: 18 },
    { month: 'Jun', Lost: 30, Found: 25 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-905 dark:text-white tracking-tight flex items-center space-x-2">
          <ShieldAlert className="w-8 h-8 text-indigo-500" />
          <span>Administration Console</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Global platform stats, user role allocation, and database moderation.
        </p>
      </div>

      {/* Admin stats widgets */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Registered Users', val: stats.totalUsers, icon: Users, color: 'text-indigo-500 bg-indigo-500/10' },
            { label: 'Reported Objects', val: stats.totalItems, icon: Database, color: 'text-amber-500 bg-amber-500/10' },
            { label: 'Total Claims Received', val: stats.totalClaims, icon: Layers, color: 'text-rose-500 bg-rose-500/10' },
            { label: 'Resolutions Success Rate', val: `${stats.resolutionRate}%`, icon: CheckCircle, color: 'text-emerald-500 bg-emerald-500/10' },
          ].map((w, i) => {
            const Icon = w.icon;
            return (
              <div key={i} className="glass-card rounded-[24px] p-5 border border-slate-200/50 dark:border-slate-800/50 shadow flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{w.label}</span>
                  <h3 className="text-2xl font-extrabold text-slate-955 dark:text-white">{w.val}</h3>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${w.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Console Nav SubTabs */}
      <div className="max-w-md">
        <AnimatedTabs
          tabs={[
            { id: 'analytics', label: 'Platform Analytics' },
            { id: 'users', label: 'User Roles Moderation' },
          ]}
          activeTab={activeSubTab}
          onChange={setActiveSubTab}
        />
      </div>

      {/* SubTab Panels Contents */}
      <div className="mt-8">
        <AnimatePresence mode="wait">
          {activeSubTab === 'analytics' ? (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              {/* Trend chart */}
              <div className="glass-card rounded-[32px] p-6 border border-slate-200/50 dark:border-slate-800/50 shadow">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-6 flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-indigo-500" />
                  <span>Lost & Found Monthly Reports Trend</span>
                </h3>

                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData}>
                      <defs>
                        <linearGradient id="colorLost" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorFound" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="month" stroke="#888888" fontSize={11} tickLine={false} />
                      <YAxis stroke="#888888" fontSize={11} tickLine={false} />
                      <Tooltip />
                      <Area type="monotone" dataKey="Lost" stroke="#ef4444" fillOpacity={1} fill="url(#colorLost)" strokeWidth={2} />
                      <Area type="monotone" dataKey="Found" stroke="#10b981" fillOpacity={1} fill="url(#colorFound)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Category breakdown pie chart */}
              <div className="glass-card rounded-[32px] p-6 border border-slate-200/50 dark:border-slate-800/50 shadow flex flex-col justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Category Distribution Breakdown</h3>
                
                <div className="flex flex-col sm:flex-row items-center justify-around h-60">
                  <div className="h-44 w-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryData.length > 0 ? categoryData : [{ name: 'Placeholder', value: 100 }]}
                          innerRadius={55}
                          outerRadius={75}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {categoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Legends */}
                  <div className="space-y-1.5 text-left self-start sm:self-auto pt-4 sm:pt-0">
                    {categoryData.slice(0, 5).map((entry, i) => (
                      <div key={i} className="flex items-center space-x-2 text-xs font-semibold">
                        <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                        <span className="text-slate-650 dark:text-slate-350">{entry.name}: {entry.value} reports</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="users"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="glass-card rounded-[32px] overflow-hidden border border-slate-200/50 dark:border-slate-800/50 shadow"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-505 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-6 py-4">User Details</th>
                      <th className="px-6 py-4">Email Address</th>
                      <th className="px-6 py-4">Current Role</th>
                      <th className="px-6 py-4">Karma balance</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/50 dark:divide-slate-850">
                    {users.map((u) => (
                      <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors">
                        <td className="px-6 py-4 flex items-center space-x-3 font-semibold text-slate-900 dark:text-white">
                          <img src={u.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                          <span>{u.name}</span>
                        </td>
                        <td className="px-6 py-4 text-slate-500">{u.email}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded font-extrabold uppercase text-[9px] ${
                            u.role === 'admin' ? 'bg-indigo-500/10 text-indigo-500' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-bold text-amber-500">⭐ {u.karmaPoints}</td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handlePromoteDemote(u._id, u.role)}
                            className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center space-x-1"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Toggle Role</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
