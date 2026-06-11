import React, { useState, useEffect } from 'react';
import { getPlayers, getTeams } from '../api';
import { BarChart3, Award, TrendingUp, Trophy, ShoppingBag, Users, RefreshCw, ArrowUpRight, Minus } from 'lucide-react';

const Dashboard = () => {
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [stats, setStats] = useState({
    totalSold: 0,
    totalUnsold: 0,
    totalSpent: 0,
    highestBuy: null,
    avgPrice: 0
  });
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    try {
      setLoading(true);
      const playersRes = await getPlayers();
      const teamsRes = await getTeams();

      setPlayers(playersRes);
      setTeams(teamsRes);

      const soldPlayers = playersRes.filter(p => p.soldStatus === 'Sold');
      const unsoldPlayers = playersRes.filter(p => p.soldStatus === 'Unsold');

      let totalSpentAmount = 0;
      let highestPrice = 0;
      let highestPlayer = null;

      soldPlayers.forEach(p => {
        totalSpentAmount += p.soldPrice;
        if (p.soldPrice > highestPrice) {
          highestPrice = p.soldPrice;
          highestPlayer = p;
        }
      });

      setStats({
        totalSold: soldPlayers.length,
        totalUnsold: unsoldPlayers.length,
        totalSpent: Number(totalSpentAmount.toFixed(2)),
        highestBuy: highestPlayer,
        avgPrice: soldPlayers.length > 0 ? Number((totalSpentAmount / soldPlayers.length).toFixed(2)) : 0
      });

      setLoading(false);
    } catch (error) {
      console.error('Error loading stats:', error);
      setLoading(false);
    }
  };

  useEffect(() => { loadStats(); }, []);

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-[65vh] gap-4">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border border-amber-400/30" style={{ animation: 'pulse-ring 1.8s ease-out infinite' }} />
          <div className="absolute inset-2 rounded-full border-2 border-t-amber-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
        </div>
        <p className="text-sm text-slate-400 font-medium">Loading analytics…</p>
      </div>
    );
  }

  const topBuys = [...players]
    .filter(p => p.soldStatus === 'Sold')
    .sort((a, b) => b.soldPrice - a.soldPrice)
    .slice(0, 5);

  // Sort teams by spending for the chart
  const sortedTeams = [...teams].sort((a, b) => (120 - a.remainingPurse) - (120 - b.remainingPurse)).reverse();

  const metricCards = [
    {
      label: 'Players Sold',
      value: stats.totalSold,
      sub: `of ${players.length} total`,
      icon: ShoppingBag,
      color: '#4f46e5',
      bgTint: 'rgba(79,70,229,0.06)',
      borderTint: 'rgba(79,70,229,0.12)',
    },
    {
      label: 'Unsold',
      value: stats.totalUnsold,
      sub: 'awaiting re-entry',
      icon: Minus,
      color: '#d97706',
      bgTint: 'rgba(217,119,6,0.06)',
      borderTint: 'rgba(217,119,6,0.12)',
    },
    {
      label: 'Capital Spent',
      value: `${stats.totalSpent.toFixed(1)}`,
      unit: 'Cr',
      sub: `avg: ${stats.avgPrice.toFixed(2)} Cr`,
      icon: TrendingUp,
      color: '#059669',
      bgTint: 'rgba(5,150,105,0.06)',
      borderTint: 'rgba(5,150,105,0.12)',
    },
    {
      label: 'Record Buy',
      value: stats.highestBuy ? `${stats.highestBuy.soldPrice.toFixed(1)}` : '—',
      unit: stats.highestBuy ? 'Cr' : '',
      sub: stats.highestBuy ? `${stats.highestBuy.name} → ${stats.highestBuy.boughtByTeam?.code}` : 'No sales yet',
      icon: Trophy,
      color: '#ca8a04',
      bgTint: 'rgba(202,138,4,0.06)',
      borderTint: 'rgba(202,138,4,0.12)',
    },
  ];

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-8 animate-fade-up">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-7">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(180, 83, 9, 0.06)', border: '1px solid rgba(180, 83, 9, 0.1)' }}>
              <BarChart3 className="w-4 h-4 text-amber-600" />
            </div>
            Auction Analytics
          </h2>
          <p className="text-slate-400 text-sm mt-1.5 ml-[42px]">Live spending data, records, and franchise comparisons.</p>
        </div>
        <button
          onClick={loadStats}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-medium text-slate-500 hover:text-slate-700 transition cursor-pointer"
          style={{ border: '1px solid rgba(0, 0, 0, 0.08)', background: '#ffffff' }}
        >
          <RefreshCw className="w-3 h-3" />
          Refresh
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6 stagger-children">
        {metricCards.map(({ label, value, unit, sub, icon: Icon, color, bgTint, borderTint }) => (
          <div key={label}
               className="rounded-xl p-4 relative overflow-hidden dot-grid shadow-sm"
               style={{ background: '#ffffff', border: '1px solid rgba(0, 0, 0, 0.06)' }}>
            <div className="relative z-10">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-3"
                   style={{ background: bgTint, border: `1px solid ${borderTint}` }}>
                <Icon className="w-4 h-4" style={{ color }} />
              </div>
              <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">{label}</span>
              <div className="mt-0.5 flex items-baseline gap-1">
                <span className="text-2xl font-extrabold text-slate-800">{value}</span>
                {unit && <span className="text-sm font-medium text-slate-400">{unit}</span>}
              </div>
              <p className="text-[10px] text-slate-400 font-medium mt-1 truncate">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts area */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">

        {/* Spending Breakdown */}
        <div className="lg:col-span-3 rounded-xl p-5 shadow-sm"
             style={{ background: '#ffffff', border: '1px solid rgba(0, 0, 0, 0.06)' }}>
          <h3 className="text-sm font-bold text-slate-700 mb-5 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-amber-500" />
            Franchise Spending
          </h3>

          <div className="space-y-3">
            {sortedTeams.map((t, i) => {
              const spent = Number((120.00 - t.remainingPurse).toFixed(2));
              const pct = ((spent / 120.00) * 100);

              return (
                <div key={t._id} style={{ animation: `fade-up 0.4s cubic-bezier(0.22,1,0.36,1) ${i * 50}ms both` }}>
                  <div className="flex justify-between items-center text-[11px] mb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-sm shrink-0" style={{ backgroundColor: t.primaryColor }} />
                      <span className="text-slate-600 font-medium truncate">{t.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500 shrink-0 font-medium">
                      <span>{spent.toFixed(1)} Cr</span>
                      <span className="text-[9px] text-slate-400">({pct.toFixed(0)}%)</span>
                    </div>
                  </div>

                  <div className="w-full h-2 rounded-sm overflow-hidden bg-slate-100">
                    <div className="h-full rounded-sm progress-animate"
                         style={{ width: `${pct}%`, backgroundColor: t.primaryColor, opacity: 0.8 }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 pt-3 text-center text-[10px] text-slate-400 font-medium"
               style={{ borderTop: '1px solid rgba(0, 0, 0, 0.04)' }}>
            Budget cap: 120.00 Cr per franchise
          </div>
        </div>

        {/* Top 5 Buys */}
        <div className="lg:col-span-2 rounded-xl p-5 flex flex-col shadow-sm"
             style={{ background: '#ffffff', border: '1px solid rgba(0, 0, 0, 0.06)' }}>
          <h3 className="text-sm font-bold text-slate-700 mb-5 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" />
            Top Acquisitions
          </h3>

          {topBuys.length > 0 ? (
            <div className="flex-1 space-y-1 stagger-children">
              {topBuys.map((p, idx) => (
                <div key={p._id}
                     className="flex items-center justify-between rounded-lg px-3 py-2.5 group table-row-hover"
                     style={{ background: '#f8fafc', border: '1px solid rgba(0, 0, 0, 0.03)' }}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`text-[11px] font-bold w-5 text-center ${idx === 0 ? 'text-amber-500' : idx === 1 ? 'text-slate-500' : idx === 2 ? 'text-amber-700' : 'text-slate-400'}`}>
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <span className="text-[13px] font-semibold text-slate-700 group-hover:text-amber-700 transition-colors truncate block">{p.name}</span>
                      <span className="text-[9px] text-slate-400 font-medium">{p.role} · {p.boughtByTeam?.code}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-2">
                    <span className="text-[13px] font-bold text-amber-600 flex items-center gap-0.5">
                      ₹{p.soldPrice.toFixed(2)}
                      <ArrowUpRight className="w-3 h-3 text-amber-400" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center items-center text-center py-10">
              <Award className="w-10 h-10 text-slate-200 mb-3" />
              <p className="text-sm text-slate-500 font-medium">No acquisitions yet</p>
              <p className="text-[11px] text-slate-400 mt-1 max-w-[180px]">
                Top buys will be ranked here once auctions begin.
              </p>
            </div>
          )}

          <div className="mt-auto pt-3 text-center text-[10px] text-slate-400 font-medium"
               style={{ borderTop: '1px solid rgba(0, 0, 0, 0.04)' }}>
            Ranked by winning bid value
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
