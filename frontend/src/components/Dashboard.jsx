import React, { useState, useEffect } from 'react';
import { getPlayers, getTeams } from '../api';
import { LayoutDashboard, Award, TrendingUp, HelpCircle, Trophy, ShoppingBag, PieChart, Users, RefreshCw } from 'lucide-react';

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

      // Calculations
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

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-ipl-gold"></div>
        <span className="ml-3 font-semibold text-slate-300">Loading Dashboard...</span>
      </div>
    );
  }

  // Get top 5 most expensive players
  const topBuys = [...players]
    .filter(p => p.soldStatus === 'Sold')
    .sort((a, b) => b.soldPrice - a.soldPrice)
    .slice(0, 5);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
        <div className="text-center md:text-left">
          <h2 className="text-2xl font-black text-white tracking-tight flex items-center justify-center md:justify-start gap-2">
            <LayoutDashboard className="w-6 h-6 text-ipl-gold" />
            Auction Insights & Analytics
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Real-time financial reviews, franchise budgets, and record player transactions.
          </p>
        </div>
        <button
          onClick={loadStats}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-xl text-sm font-semibold transition cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh Stats
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        
        {/* Total Sold */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-5 shadow-lg relative overflow-hidden">
          <div className="bg-indigo-950/40 p-2.5 rounded-2xl w-fit border border-indigo-900/30 text-indigo-400 mb-4">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Players Sold</span>
          <div className="text-3xl font-black text-white mt-1">{stats.totalSold}</div>
          <p className="text-[10px] text-slate-400 mt-1 font-semibold uppercase tracking-wider">
            Total active pool: {players.length} players
          </p>
        </div>

        {/* Total Unsold */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-5 shadow-lg relative overflow-hidden">
          <div className="bg-amber-950/40 p-2.5 rounded-2xl w-fit border border-amber-900/30 text-amber-500 mb-4">
            <HelpCircle className="w-5 h-5" />
          </div>
          <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Players Unsold</span>
          <div className="text-3xl font-black text-white mt-1">{stats.totalUnsold}</div>
          <p className="text-[10px] text-slate-400 mt-1 font-semibold uppercase tracking-wider">
            Eligible for re-auction
          </p>
        </div>

        {/* Total Capital Spent */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-5 shadow-lg relative overflow-hidden">
          <div className="bg-emerald-950/40 p-2.5 rounded-2xl w-fit border border-emerald-900/30 text-emerald-400 mb-4">
            <TrendingUp className="w-5 h-5" />
          </div>
          <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Total Capital Flow</span>
          <div className="text-3xl font-black text-white mt-1">{stats.totalSpent.toFixed(2)} Cr</div>
          <p className="text-[10px] text-slate-400 mt-1 font-semibold uppercase tracking-wider">
            Avg price: {stats.avgPrice.toFixed(2)} Cr
          </p>
        </div>

        {/* Record Buy */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-5 shadow-lg relative overflow-hidden col-span-1 sm:col-span-2 lg:col-span-1">
          <div className="bg-yellow-950/40 p-2.5 rounded-2xl w-fit border border-yellow-900/30 text-yellow-500 mb-4">
            <Trophy className="w-5 h-5 text-yellow-300" />
          </div>
          <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Highest Bidder Mark</span>
          {stats.highestBuy ? (
            <div>
              <div className="text-2xl font-black text-yellow-400 neon-text-gold mt-1">
                {stats.highestBuy.soldPrice.toFixed(2)} Cr
              </div>
              <p className="text-xs text-slate-300 font-bold mt-0.5 truncate">
                {stats.highestBuy.name}
              </p>
              <p className="text-[9px] text-slate-400 font-medium uppercase tracking-wider mt-0.5">
                Acquired by <span className="text-white font-extrabold">{stats.highestBuy.boughtByTeam?.code}</span>
              </p>
            </div>
          ) : (
            <div className="text-slate-500 text-sm mt-3 font-semibold italic">
              No sales logged yet
            </div>
          )}
        </div>

      </div>

      {/* Main Charts & Tables Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Left: Team Spending (3 cols) */}
        <div className="lg:col-span-3 bg-slate-900/40 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-md font-extrabold text-white mb-6 flex items-center gap-2">
              <PieChart className="w-5 h-5 text-ipl-gold" />
              Franchise Spending Analytics
            </h3>

            <div className="space-y-4">
              {teams.map((t) => {
                const spent = Number((120.00 - t.remainingPurse).toFixed(2));
                const percentage = ((spent / 120.00) * 100).toFixed(0);

                return (
                  <div key={t._id} className="relative">
                    <div className="flex justify-between items-center text-xs mb-1.5 font-bold">
                      <div className="flex items-center gap-2">
                        <span 
                          className="w-2.5 h-2.5 rounded-full border border-slate-700" 
                          style={{ backgroundColor: t.primaryColor }}
                        />
                        <span className="text-slate-200">{t.name} ({t.code})</span>
                      </div>
                      <div className="text-slate-300">
                        {spent.toFixed(2)} Cr <span className="text-slate-500 font-medium text-[10px]">({percentage}%)</span>
                      </div>
                    </div>
                    
                    <div className="w-full bg-slate-950/80 h-3.5 rounded-lg overflow-hidden border border-slate-900 flex">
                      <div 
                        className="h-full rounded-l transition-all duration-500" 
                        style={{ 
                          width: `${percentage}%`,
                          backgroundColor: t.primaryColor 
                        }}
                      />
                      <div className="flex-1 bg-slate-950/60" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-900 text-center text-xs text-slate-500">
            Total spending cap is capped at <strong>120.00 Cr</strong> per franchise.
          </div>
        </div>

        {/* Right: Top 5 Purchases (2 cols) */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-md font-extrabold text-white mb-6 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-400" />
              Top 5 Premium Buys
            </h3>

            {topBuys.length > 0 ? (
              <div className="divide-y divide-slate-800/80">
                {topBuys.map((player, idx) => (
                  <div key={player._id} className="py-3.5 flex justify-between items-center group">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 bg-slate-950/80 text-yellow-400 border border-slate-800 rounded-xl flex items-center justify-center text-xs font-black">
                        #{idx + 1}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-200 group-hover:text-yellow-300 transition duration-300">
                          {player.name}
                        </h4>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                          {player.role} • {player.boughtByTeam?.code}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-black text-yellow-400 neon-text-gold">
                        {player.soldPrice.toFixed(2)} Cr
                      </div>
                      <span className="text-[8px] text-slate-500 font-bold block uppercase mt-0.5">
                        Base: {player.basePrice.toFixed(2)} Cr
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-20 text-center text-slate-500">
                <Award className="w-12 h-12 text-slate-800 mx-auto mb-3" />
                <p className="font-semibold text-slate-400">Leaderboard is Empty</p>
                <p className="text-xs text-slate-650 mt-1 max-w-[200px] mx-auto">
                  Premium buys will appear here once players are auctioned off.
                </p>
              </div>
            )}
          </div>

          <div className="text-[10px] text-slate-500 leading-normal text-center mt-6">
            Ranked by total winning bid value. Ties resolved chronologically.
          </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
