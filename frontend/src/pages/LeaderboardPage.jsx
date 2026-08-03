import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trophy, Award, Users, ShieldAlert, Star } from 'lucide-react';

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await axios.get('/api/items/leaderboard');
      if (res.data.success) {
        setLeaderboard(res.data.leaderboard);
      }
    } catch (err) {
      console.error('Fetch leaderboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[50vh] text-slate-400">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mr-2" />
        <span className="text-xs">Loading Samaritan leaderboard...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8 text-left">
      
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="w-14 h-14 bg-amber-500/10 text-amber-500 rounded-3xl flex items-center justify-center mx-auto shadow-md">
          <Trophy className="w-7 h-7 animate-bounce" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-905 dark:text-white tracking-tight">
          Good Samaritans Leaderboard
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Honoring community members returning lost properties and building solidarity.
        </p>
      </div>

      {/* Top 3 Podium layout */}
      {leaderboard.length >= 3 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 items-end">
          
          {/* Rank 2 Podium */}
          <div className="glass-card rounded-[32px] p-6 text-center border border-slate-200/50 dark:border-slate-800/50 shadow flex flex-col items-center order-2 md:order-1 h-[240px] justify-between">
            <div className="space-y-2">
              <span className="text-2xl">🥈</span>
              <img src={leaderboard[1].avatar} alt="" className="w-16 h-16 rounded-full object-cover ring-4 ring-slate-300 mx-auto" />
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white truncate">{leaderboard[1].name}</h3>
            </div>
            <div className="space-y-1">
              <span className="text-base font-extrabold text-slate-950 dark:text-white">⭐ {leaderboard[1].karmaPoints}</span>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Karma Points</p>
            </div>
          </div>

          {/* Rank 1 Podium (Tallest) */}
          <div className="glass-card rounded-[32px] p-6 text-center border-2 border-amber-500/50 dark:border-amber-500/40 shadow-2xl flex flex-col items-center order-1 md:order-2 h-[280px] justify-between relative bg-gradient-to-t from-amber-500/5 to-transparent">
            <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-3xl animate-pulse">👑</span>
            <div className="space-y-2">
              <span className="text-2xl">🥇</span>
              <img src={leaderboard[0].avatar} alt="" className="w-20 h-20 rounded-full object-cover ring-4 ring-amber-400 mx-auto" />
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white truncate">{leaderboard[0].name}</h3>
            </div>
            <div className="space-y-1">
              <span className="text-xl font-extrabold text-amber-500">⭐ {leaderboard[0].karmaPoints}</span>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Karma Points</p>
            </div>
          </div>

          {/* Rank 3 Podium */}
          <div className="glass-card rounded-[32px] p-6 text-center border border-slate-200/50 dark:border-slate-800/50 shadow flex flex-col items-center order-3 h-[220px] justify-between">
            <div className="space-y-2">
              <span className="text-2xl">🥉</span>
              <img src={leaderboard[2].avatar} alt="" className="w-16 h-16 rounded-full object-cover ring-4 ring-amber-700 mx-auto" />
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white truncate">{leaderboard[2].name}</h3>
            </div>
            <div className="space-y-1">
              <span className="text-base font-extrabold text-slate-955 dark:text-white">⭐ {leaderboard[2].karmaPoints}</span>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Karma Points</p>
            </div>
          </div>

        </div>
      )}

      {/* Leaderboard Table list */}
      <div className="glass-card rounded-[32px] overflow-hidden border border-slate-200/55 dark:border-slate-800/50 shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Global Rank</th>
                <th className="px-6 py-4">Samaritan Profile</th>
                <th className="px-6 py-4">Ribbon Badges</th>
                <th className="px-6 py-4 text-right">Total Karma points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/50 dark:divide-slate-850">
              {leaderboard.map((u, index) => (
                <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors">
                  <td className="px-6 py-4 font-extrabold text-slate-505 dark:text-slate-400">
                    #{index + 1}
                  </td>
                  <td className="px-6 py-4 flex items-center space-x-3.5 font-bold text-slate-900 dark:text-white">
                    <img src={u.avatar} alt="" className="w-8 h-8 rounded-full object-cover ring-1 ring-brand-500/20" />
                    <span>{u.name}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1">
                      {u.badges?.slice(0, 3).map((b, i) => (
                        <span key={i} title={b.title} className="cursor-help text-lg">
                          {b.icon}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right font-extrabold text-amber-500">
                    ⭐ {u.karmaPoints}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
