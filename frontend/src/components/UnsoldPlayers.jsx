import React, { useState, useEffect } from 'react';
import { getUnsoldPlayers } from '../api';
import { Archive, Globe, RefreshCw } from 'lucide-react';

const UnsoldPlayers = () => {
  const [unsoldList, setUnsoldList] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUnsold = async () => {
    try {
      setLoading(true);
      const res = await getUnsoldPlayers();
      setUnsoldList(res);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching unsold players:', error);
      setLoading(false);
    }
  };

  useEffect(() => { fetchUnsold(); }, []);

  const roleEmoji = (role) => {
    const map = { 'Batsman': '🏏', 'Bowler': '🎯', 'All-Rounder': '⭐', 'Wicketkeeper': '🧤' };
    return map[role] || '🏏';
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-[65vh] gap-4">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border border-amber-500/20" style={{ animation: 'pulse-ring 1.8s ease-out infinite' }} />
          <div className="absolute inset-2 rounded-full border-2 border-t-amber-400 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
        </div>
        <p className="text-sm text-slate-500 font-medium">Loading unsold register…</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-8 animate-fade-up">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-7">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.12)' }}>
              <Archive className="w-4 h-4 text-amber-400" />
            </div>
            Unsold Players
          </h2>
          <p className="text-slate-500 text-sm mt-1.5 ml-[42px]">
            Players who went unsold during their session. Eligible for re-auction in future rounds.
          </p>
        </div>
        <button
          onClick={fetchUnsold}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-medium text-slate-400 hover:text-white transition cursor-pointer"
          style={{ border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(12, 21, 39, 0.5)' }}
        >
          <RefreshCw className="w-3 h-3" />
          Refresh
        </button>
      </div>

      {/* Content */}
      {unsoldList.length > 0 ? (
        <div className="rounded-xl overflow-hidden"
             style={{ background: 'rgba(12, 21, 39, 0.5)', border: '1px solid rgba(255,255,255,0.04)' }}>

          {/* Count badge */}
          <div className="px-5 py-3 flex items-center justify-between"
               style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <span className="text-[11px] text-slate-500 font-medium">
              Showing <strong className="text-white">{unsoldList.length}</strong> unsold players
            </span>
            <div className="flex gap-4 text-[10px] text-slate-600 font-medium">
              <span>{unsoldList.filter(p => p.nationality === 'Indian').length} Indian</span>
              <span>{unsoldList.filter(p => p.nationality === 'Overseas').length} Overseas</span>
            </div>
          </div>

          {/* Player list */}
          <div className="divide-y divide-white/[0.03]">
            {unsoldList.map((player, i) => (
              <div key={player._id}
                   className="flex items-center justify-between px-5 py-3 table-row-hover"
                   style={{ animation: `fade-up 0.4s cubic-bezier(0.22,1,0.36,1) ${i * 30}ms both` }}>
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-lg shrink-0">{roleEmoji(player.role)}</span>
                  <div className="min-w-0">
                    <span className="text-[13px] font-semibold text-white block truncate">{player.name}</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-slate-500 font-medium">{player.role}</span>
                      <span className="text-slate-700">·</span>
                      <span className={`text-[10px] font-medium flex items-center gap-1 ${
                        player.nationality === 'Indian' ? 'text-orange-400/70' : 'text-sky-400/70'
                      }`}>
                        <Globe className="w-2.5 h-2.5" />
                        {player.nationality}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-3">
                  <span className="text-[12px] font-bold text-slate-300">₹{player.basePrice.toFixed(2)} Cr</span>
                  <span className="text-[9px] text-slate-600 font-medium block">base price</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-xl py-20 text-center"
             style={{ background: 'rgba(12, 21, 39, 0.4)', border: '1px solid rgba(255,255,255,0.04)' }}>
          <div className="w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4"
               style={{ background: 'rgba(6, 13, 30, 0.6)', border: '1px solid rgba(255,255,255,0.04)' }}>
            <Archive className="w-6 h-6 text-slate-700" />
          </div>
          <p className="text-sm text-slate-400 font-medium">No unsold players</p>
          <p className="text-[11px] text-slate-600 mt-1.5 max-w-[280px] mx-auto leading-relaxed">
            Every player presented so far has been successfully acquired by a franchise.
          </p>
        </div>
      )}
    </div>
  );
};

export default UnsoldPlayers;
