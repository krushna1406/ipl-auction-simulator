import React, { useState, useEffect } from 'react';
import { getTeams, getTeamSquad } from '../api';
import { Users, ChevronRight, X, Shield } from 'lucide-react';

const Squads = () => {
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [squadData, setSquadData] = useState([]);
  const [loadingSquad, setLoadingSquad] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchTeamsData = async () => {
    try {
      setLoading(true);
      const res = await getTeams();
      setTeams(res);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching teams:', error);
      setLoading(false);
    }
  };

  useEffect(() => { fetchTeamsData(); }, []);

  const handleSelectTeam = async (team) => {
    if (selectedTeam && selectedTeam._id === team._id) {
      setSelectedTeam(null);
      setSquadData([]);
      return;
    }
    try {
      setLoadingSquad(true);
      setSelectedTeam(team);
      const res = await getTeamSquad(team._id);
      setSquadData(res.squad);
      setLoadingSquad(false);
    } catch (error) {
      console.error('Error fetching team squad:', error);
      setLoadingSquad(false);
    }
  };

  const roleEmoji = (role) => {
    const map = { 'Batsman': '🏏', 'Bowler': '🎯', 'All-Rounder': '⭐', 'Wicketkeeper': '🧤' };
    return map[role] || '🏏';
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-[65vh] gap-4">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border border-amber-400/30" style={{ animation: 'pulse-ring 1.8s ease-out infinite' }} />
          <div className="absolute inset-2 rounded-full border-2 border-t-amber-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
        </div>
        <p className="text-sm text-slate-400 font-medium">Loading squads…</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-8 animate-fade-up">

      {/* Header */}
      <div className="mb-7">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(180, 83, 9, 0.06)', border: '1px solid rgba(180, 83, 9, 0.1)' }}>
            <Users className="w-4 h-4 text-amber-600" />
          </div>
          Franchise Squads
        </h2>
        <p className="text-slate-400 text-sm mt-1.5 ml-[42px]">
          Tap any franchise to view their full roster and spending breakdown.
        </p>
      </div>

      {/* Teams Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 stagger-children mb-6">
        {teams.map((t) => {
          const totalSpent = Number((120.00 - t.remainingPurse).toFixed(2));
          const spentPct = (totalSpent / 120.00) * 100;
          const isSelected = selectedTeam?._id === t._id;

          return (
            <button
              key={t._id}
              onClick={() => handleSelectTeam(t)}
              className={`group relative rounded-xl p-4 text-left transition-all duration-300 cursor-pointer overflow-hidden ${
                isSelected ? 'ring-1 ring-amber-400/40' : ''
              }`}
              style={{
                background: isSelected ? 'rgba(180, 83, 9, 0.03)' : '#ffffff',
                border: isSelected ? '1px solid rgba(180, 83, 9, 0.15)' : '1px solid rgba(0, 0, 0, 0.06)',
                boxShadow: isSelected ? '0 2px 8px rgba(180, 83, 9, 0.06)' : '0 1px 3px rgba(0, 0, 0, 0.04)',
              }}
            >
              {/* Left accent */}
              <div className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-xl transition-opacity duration-300"
                   style={{ backgroundColor: t.primaryColor, opacity: isSelected ? 1 : 0.5 }} />

              <div className="pl-2">
                {/* Top row */}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-[15px] text-slate-700 leading-tight group-hover:text-amber-700 transition-colors duration-200">{t.name}</h3>
                    <span className="text-[10px] text-slate-400 font-medium tracking-wider">{t.code}</span>
                  </div>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold text-white shrink-0 shadow-sm"
                       style={{ background: `linear-gradient(135deg, ${t.primaryColor}, ${t.secondaryColor})` }}>
                    {t.code}
                  </div>
                </div>

                {/* Budget bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-[10px] font-medium text-slate-400 mb-1">
                    <span>Spent: {totalSpent.toFixed(1)} Cr</span>
                    <span>Left: {t.remainingPurse.toFixed(1)} Cr</span>
                  </div>
                  <div className="w-full h-1 rounded-full overflow-hidden bg-slate-100">
                    <div className="h-full rounded-full progress-animate" style={{ width: `${spentPct}%`, backgroundColor: t.primaryColor }} />
                  </div>
                </div>

                {/* Bottom row */}
                <div className="flex justify-between items-center pt-2" style={{ borderTop: '1px solid rgba(0, 0, 0, 0.04)' }}>
                  <span className="text-[11px] text-slate-400 font-medium">
                    <strong className="text-slate-700">{t.playersPurchased}</strong> players
                  </span>
                  <span className="text-[10px] text-slate-400 group-hover:text-amber-600 font-medium flex items-center gap-0.5 transition-colors duration-200">
                    {isSelected ? 'Close' : 'View'} <ChevronRight className={`w-3 h-3 transition-transform duration-200 ${isSelected ? 'rotate-90' : ''}`} />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Squad Detail Panel */}
      {selectedTeam && (
        <div className="rounded-2xl p-5 animate-scale-in relative overflow-hidden shadow-sm"
             style={{ background: '#ffffff', border: '1px solid rgba(0, 0, 0, 0.06)' }}>

          {/* Subtle color tint from team */}
          <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
               style={{ background: `radial-gradient(ellipse at 30% 0%, ${selectedTeam.primaryColor}, transparent 60%)` }} />

          {/* Header */}
          <div className="relative z-10 flex justify-between items-center mb-5 pb-4" style={{ borderBottom: '1px solid rgba(0, 0, 0, 0.05)' }}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-white text-[10px] shadow"
                   style={{ backgroundColor: selectedTeam.primaryColor }}>
                {selectedTeam.code}
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">{selectedTeam.name}</h3>
                <p className="text-[11px] text-slate-400 font-medium">
                  {selectedTeam.playersPurchased} acquired · {selectedTeam.remainingPurse.toFixed(2)} Cr remaining
                </p>
              </div>
            </div>
            <button
              onClick={() => { setSelectedTeam(null); setSquadData([]); }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Content */}
          <div className="relative z-10">
            {loadingSquad ? (
              <div className="py-10 flex justify-center">
                <div className="w-8 h-8 rounded-full border-2 border-t-amber-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
              </div>
            ) : squadData.length > 0 ? (
              <div className="space-y-1.5 stagger-children">
                {squadData.map((p) => (
                  <div key={p._id}
                       className="flex items-center justify-between rounded-lg px-3.5 py-2.5 table-row-hover"
                       style={{ background: '#f8fafc', border: '1px solid rgba(0, 0, 0, 0.03)' }}>
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-lg">{roleEmoji(p.role)}</span>
                      <div className="min-w-0">
                        <span className="text-[13px] font-semibold text-slate-700 truncate block">{p.name}</span>
                        <span className="text-[10px] text-slate-400 font-medium">{p.role} · {p.nationality}</span>
                      </div>
                    </div>
                    <span className="text-[13px] font-bold text-amber-600 shrink-0 ml-3">
                      ₹{p.soldPrice.toFixed(2)} Cr
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-14 text-center">
                <Shield className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                <p className="text-sm text-slate-500 font-medium">Empty roster</p>
                <p className="text-[11px] text-slate-400 mt-1 max-w-[240px] mx-auto">
                  No players acquired yet. Head to the auction room to start bidding.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Squads;
