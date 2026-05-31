import React, { useState, useEffect, useRef } from 'react';
import { getCurrentPlayer, placeBid, finalizeSold, markUnsold, getTeams, getAuctionHistory } from '../api';
import { Gavel, Globe, CheckCircle2, XCircle, ArrowRight, Sparkles, Clock, Zap, ChevronRight } from 'lucide-react';

const roleEmoji = (role) => {
  const map = { 'Batsman': '🏏', 'Bowler': '🎯', 'All-Rounder': '⭐', 'Wicketkeeper': '🧤' };
  return map[role] || '🏏';
};

const AuctionEngine = ({ refreshTrigger }) => {
  const [player, setPlayer] = useState(null);
  const [bidSession, setBidSession] = useState(null);
  const [teams, setTeams] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [bidKey, setBidKey] = useState(0);
  const historyRef = useRef(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const playerRes = await getCurrentPlayer();
      if (playerRes.player) {
        setPlayer(playerRes.player);
        setBidSession(playerRes.bidSession);
      } else {
        setPlayer(null);
        setBidSession(null);
      }
      const teamsRes = await getTeams();
      setTeams(teamsRes);
      const historyRes = await getAuctionHistory();
      setHistory(historyRes);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError('Could not connect to the auction server. Is the backend running?');
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [refreshTrigger]);

  useEffect(() => {
    if (historyRef.current) {
      historyRef.current.scrollTop = 0;
    }
  }, [history]);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3200);
  };

  const handleBid = async (teamId) => {
    try {
      const res = await placeBid(player._id, teamId);
      setBidSession(res.bidSession);
      setBidKey(k => k + 1);
      const teamsRes = await getTeams();
      setTeams(teamsRes);
      const biddingTeam = teams.find(t => t._id === teamId);
      showToast(`${biddingTeam?.code} bids ₹${res.bidSession.currentHighestBid.toFixed(2)} Cr`, 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Bid failed', 'error');
    }
  };

  const handleSold = async () => {
    if (!bidSession || !bidSession.highestBidder) return;
    try {
      const res = await finalizeSold(player._id);
      showToast(res.message, 'success');
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not finalize', 'error');
    }
  };

  const handleUnsold = async () => {
    try {
      const res = await markUnsold(player._id);
      showToast(res.message, 'warning');
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not mark unsold', 'error');
    }
  };

  /* ── Loading State ── */
  if (loading && !player) {
    return (
      <div className="flex flex-col justify-center items-center h-[75vh] gap-5">
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-full border border-amber-500/20" style={{ animation: 'pulse-ring 1.8s ease-out infinite' }} />
          <div className="absolute inset-0 rounded-full border border-amber-500/10" style={{ animation: 'pulse-ring 1.8s ease-out infinite 0.4s' }} />
          <div className="absolute inset-2 rounded-full border-2 border-t-amber-400 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
        </div>
        <p className="text-sm text-slate-500 font-medium">Loading auction room…</p>
      </div>
    );
  }

  /* ── Error State ── */
  if (error) {
    return (
      <div className="max-w-sm mx-auto my-20 text-center animate-fade-up">
        <div className="w-16 h-16 rounded-2xl bg-red-950/30 flex items-center justify-center mx-auto mb-5 border border-red-900/20">
          <XCircle className="w-7 h-7 text-red-400" />
        </div>
        <h3 className="text-lg font-bold text-white mb-2">Connection failed</h3>
        <p className="text-slate-400 text-sm leading-relaxed mb-6">{error}</p>
        <button onClick={loadData} className="px-5 py-2.5 bg-white/[0.06] hover:bg-white/[0.1] text-white rounded-xl text-sm font-medium transition cursor-pointer border border-white/[0.06]">
          Try again
        </button>
      </div>
    );
  }

  const hasBids = bidSession?.currentHighestBid > 0;

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-6 animate-fade-up">

      {/* Toast */}
      {toast.show && (
        <div className={`fixed top-20 right-5 z-[100] flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-2xl border animate-toast-in max-w-xs ${
          toast.type === 'success' ? 'bg-emerald-950/90 border-emerald-800/30 text-emerald-200' :
          toast.type === 'info' ? 'bg-blue-950/90 border-blue-800/30 text-blue-200' :
          toast.type === 'warning' ? 'bg-amber-950/90 border-amber-800/30 text-amber-200' :
          'bg-red-950/90 border-red-800/30 text-red-200'
        }`} style={{ backdropFilter: 'blur(16px)' }}>
          {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
          {toast.type === 'info' && <Zap className="w-4 h-4 text-blue-400 shrink-0" />}
          {toast.type === 'warning' && <XCircle className="w-4 h-4 text-amber-400 shrink-0" />}
          {toast.type === 'error' && <XCircle className="w-4 h-4 text-red-400 shrink-0" />}
          <span className="text-[13px] font-medium">{toast.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

        {/* ═══ Main Area ═══ */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-5">

          {player ? (
            <>
              {/* ── Player Card ── */}
              <div className="player-spotlight relative rounded-2xl overflow-hidden border border-white/[0.04]"
                   style={{ background: 'linear-gradient(135deg, #0b1628 0%, #0d1a32 40%, #091120 100%)' }}>
                <div className="absolute inset-0 bg-gold-glow" />

                <div className="relative z-10 p-5 sm:p-7">
                  <div className="flex flex-col md:flex-row gap-6 items-stretch">

                    {/* Left — Player Profile */}
                    <div className="w-full md:w-72 shrink-0 rounded-xl p-5 flex flex-col items-center text-center relative animate-scale-in"
                         style={{ background: 'rgba(8, 15, 30, 0.6)', border: '1px solid rgba(255,255,255,0.04)' }}>

                      {/* Colored top edge from highest bidder */}
                      <div className="absolute inset-x-0 top-0 h-0.5 rounded-t-xl transition-colors duration-500"
                           style={{ backgroundColor: bidSession?.highestBidder?.primaryColor || 'transparent' }} />

                      {/* Nationality chip */}
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider mb-4 ${
                        player.nationality === 'Indian'
                          ? 'bg-orange-500/8 text-orange-400/90 border border-orange-500/10'
                          : 'bg-sky-500/8 text-sky-400/90 border border-sky-500/10'
                      }`}>
                        <Globe className="w-2.5 h-2.5" />
                        {player.nationality}
                      </span>

                      {/* Avatar */}
                      <div className="relative w-24 h-24 mb-4 animate-float">
                        <div className="absolute inset-0 rounded-full"
                             style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.08) 0%, transparent 70%)' }} />
                        <div className="absolute inset-1 rounded-full flex items-center justify-center"
                             style={{ background: 'linear-gradient(135deg, #0c1527, #131f38)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <span className="text-3xl">{roleEmoji(player.role)}</span>
                        </div>
                        {bidSession?.highestBidder && (
                          <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full border-2 border-[#0b1628] flex items-center justify-center text-[9px] font-bold text-white shadow-lg animate-scale-in"
                               style={{ backgroundColor: bidSession.highestBidder.primaryColor }}>
                            {bidSession.highestBidder.code}
                          </div>
                        )}
                      </div>

                      {/* Name & Role */}
                      <h2 className="text-xl font-bold text-white tracking-tight leading-snug">{player.name}</h2>
                      <p className="text-[11px] text-slate-500 font-medium uppercase tracking-widest mt-0.5">{player.role}</p>

                      {/* Price strip */}
                      <div className="w-full mt-5 rounded-lg p-3 flex justify-between items-center"
                           style={{ background: 'rgba(6, 13, 30, 0.7)', border: '1px solid rgba(255,255,255,0.03)' }}>
                        <div>
                          <span className="text-[9px] text-slate-600 font-medium uppercase tracking-wider block">Base</span>
                          <span className="text-sm font-bold text-slate-300">{player.basePrice.toFixed(2)} Cr</span>
                        </div>
                        <div className="w-px h-6 bg-white/[0.04]" />
                        <div className="text-right">
                          <span className="text-[9px] text-slate-600 font-medium uppercase tracking-wider block">Current</span>
                          <span key={bidKey} className={`text-sm font-bold transition-colors duration-300 ${hasBids ? 'text-amber-400' : 'text-slate-500'}`}
                                style={hasBids ? { animation: 'count-up 0.3s cubic-bezier(0.22,1,0.36,1)' } : {}}>
                            {hasBids ? `${bidSession.currentHighestBid.toFixed(2)} Cr` : '—'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right — Bidding Panel */}
                    <div className="flex-1 flex flex-col justify-between min-w-0 gap-4">

                      {/* Header */}
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider">Bidding Panel</span>
                        {hasBids && (
                          <span className="flex items-center gap-1.5 text-[10px] text-red-400 font-medium uppercase tracking-wider">
                            <span className="relative flex h-2 w-2">
                              <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 animate-ping" />
                              <span className="relative inline-flex h-2 w-2 rounded-full bg-red-400" />
                            </span>
                            Live
                          </span>
                        )}
                      </div>

                      {/* Leading Bid Display */}
                      <div className="rounded-xl p-4 relative overflow-hidden"
                           style={{ background: 'rgba(15, 23, 42, 0.4)', border: '1px solid rgba(255,255,255,0.04)' }}>
                        {bidSession?.highestBidder ? (
                          <div className="flex items-center gap-3.5">
                            <div className="w-11 h-11 rounded-lg flex items-center justify-center font-bold text-white text-[11px] shrink-0 shadow-md"
                                 style={{ backgroundColor: bidSession.highestBidder.primaryColor }}>
                              {bidSession.highestBidder.code}
                            </div>
                            <div className="min-w-0">
                              <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Leading</span>
                              <h4 className="text-base font-bold text-white truncate leading-tight">{bidSession.highestBidder.name}</h4>
                              <span key={bidKey} className="text-lg font-extrabold text-amber-400 bid-bounce">
                                ₹{bidSession.currentHighestBid.toFixed(2)} Cr
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center py-1">
                            <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Opening at</span>
                            <h4 className="text-2xl font-extrabold text-amber-400 mt-0.5 font-display italic">
                              ₹{player.basePrice.toFixed(2)} Cr
                            </h4>
                            <p className="text-slate-600 text-xs mt-1">Select a franchise to open bidding</p>
                          </div>
                        )}
                      </div>

                      {/* Next Bid + Increment */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-lg p-3" style={{ background: 'rgba(6, 13, 30, 0.5)', border: '1px solid rgba(255,255,255,0.03)' }}>
                          <span className="text-[9px] text-slate-600 font-medium uppercase tracking-wider block">Next Bid</span>
                          <span className="text-base font-bold text-white">₹{bidSession?.nextBid?.toFixed(2)} Cr</span>
                        </div>
                        <div className="rounded-lg p-3" style={{ background: 'rgba(6, 13, 30, 0.5)', border: '1px solid rgba(255,255,255,0.03)' }}>
                          <span className="text-[9px] text-slate-600 font-medium uppercase tracking-wider block">Increment</span>
                          <span className="text-sm font-semibold text-slate-400">
                            {bidSession?.currentHighestBid === 0 ? 'Base Price' :
                              bidSession.currentHighestBid < 1.00 ? '₹5 Lakhs' :
                              bidSession.currentHighestBid < 2.00 ? '₹10 Lakhs' :
                              bidSession.currentHighestBid < 5.00 ? '₹20 Lakhs' : '₹50 Lakhs'}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3 mt-auto">
                        <button
                          onClick={handleSold}
                          disabled={!bidSession?.highestBidder}
                          className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold uppercase tracking-wide text-[13px] transition-all duration-300 btn-press ${
                            bidSession?.highestBidder
                              ? 'text-slate-950 shadow-lg cursor-pointer hover:shadow-xl'
                              : 'bg-white/[0.03] text-slate-600 border border-white/[0.04] cursor-not-allowed'
                          }`}
                          style={bidSession?.highestBidder ? { background: 'linear-gradient(135deg, #f59e0b, #d97706)', boxShadow: '0 8px 32px -8px rgba(245, 158, 11, 0.3)' } : {}}
                        >
                          <Gavel className="w-4 h-4" />
                          Sold!
                        </button>
                        <button
                          onClick={handleUnsold}
                          className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-slate-400 hover:text-white text-[13px] transition-all duration-200 cursor-pointer btn-press"
                          style={{ border: '1px solid rgba(255,255,255,0.06)', background: 'transparent' }}
                          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          <XCircle className="w-4 h-4 text-red-400/70" />
                          Unsold
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Franchise Grid ── */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-amber-500/70" />
                    Select Franchise
                  </span>
                  <span className="text-[10px] text-slate-600 font-medium">
                    {teams.filter(t => t.remainingPurse >= (bidSession?.nextBid || player.basePrice)).length} / {teams.length} can bid
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 stagger-children">
                  {teams.map((t) => {
                    const isLeading = bidSession?.highestBidder?._id === t._id;
                    const canAfford = t.remainingPurse >= (bidSession?.nextBid || player.basePrice);

                    return (
                      <button
                        key={t._id}
                        onClick={() => handleBid(t._id)}
                        disabled={!canAfford}
                        className={`group relative rounded-xl p-3 flex flex-col justify-between text-left transition-all duration-300 overflow-hidden min-h-[88px] ${
                          isLeading
                            ? 'leading-pulse cursor-pointer'
                            : canAfford
                              ? 'card-hover cursor-pointer'
                              : 'opacity-25 cursor-not-allowed grayscale'
                        }`}
                        style={{
                          background: isLeading ? 'rgba(212,175,55,0.06)' : 'rgba(12, 21, 39, 0.5)',
                          border: isLeading ? '1px solid rgba(212,175,55,0.25)' : '1px solid rgba(255,255,255,0.04)',
                        }}
                      >
                        {/* Left color accent */}
                        <div className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-xl transition-all duration-300"
                             style={{ backgroundColor: t.primaryColor, opacity: isLeading ? 1 : 0.6 }} />

                        {isLeading && (
                          <div className="absolute top-1.5 right-1.5 text-[7px] font-bold uppercase px-1.5 py-0.5 rounded-md tracking-wider text-amber-900"
                               style={{ background: 'rgba(245,158,11,0.8)' }}>
                            Leading
                          </div>
                        )}

                        <div className="pl-2">
                          <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: t.primaryColor }} />
                            <span className="font-bold text-[13px] text-white">{t.code}</span>
                          </div>
                          <span className="text-[9px] text-slate-500 font-medium truncate block mt-0.5 leading-tight">{t.name}</span>
                        </div>

                        <div className="mt-2.5 pt-2 border-t border-white/[0.04] flex justify-between items-end pl-2">
                          <div>
                            <span className="text-[8px] text-slate-600 font-medium uppercase block">Purse</span>
                            <span className="text-[11px] font-bold text-slate-300">{t.remainingPurse.toFixed(1)}</span>
                          </div>
                          {canAfford && (
                            <span className="text-[8px] font-semibold text-amber-500/60 group-hover:text-amber-400 flex items-center gap-0.5 transition-colors duration-200">
                              Bid <ChevronRight className="w-2.5 h-2.5" />
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            /* ── Auction Complete ── */
            <div className="relative rounded-2xl overflow-hidden min-h-[60vh] flex items-center justify-center"
                 style={{ background: 'linear-gradient(135deg, #0b1628 0%, #0d1a32 40%, #091120 100%)', border: '1px solid rgba(255,255,255,0.04)' }}>
              <div className="absolute inset-0 bg-gold-glow opacity-40" />
              <div className="relative z-10 text-center px-6 animate-fade-up">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
                     style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.15)' }}>
                  <CheckCircle2 className="w-8 h-8 text-amber-400" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2 font-display">Auction Complete</h2>
                <p className="text-slate-400 max-w-xs mx-auto text-sm leading-relaxed mb-6">
                  All players have been auctioned. Check the squads, review stats, or reset to run another round.
                </p>
                <button onClick={loadData}
                        className="px-6 py-2.5 bg-white/[0.06] hover:bg-white/[0.1] text-white font-medium rounded-xl text-sm transition cursor-pointer border border-white/[0.06]">
                  Reload
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ═══ Sidebar — Auction Feed ═══ */}
        <div className="lg:col-span-4 xl:col-span-3">
          <div className="rounded-2xl p-4 max-h-[82vh] sticky top-20 flex flex-col"
               style={{ background: 'rgba(12, 21, 39, 0.5)', border: '1px solid rgba(255,255,255,0.04)' }}>

            <div className="flex items-center justify-between mb-3 pb-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75 animate-ping" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500" />
                </span>
                Sold Feed
              </span>
              <span className="text-[10px] text-slate-600 font-medium">{history.length} sold</span>
            </div>

            <div ref={historyRef} className="flex-1 overflow-y-auto space-y-2 pr-0.5">
              {history.length > 0 ? (
                history.map((h, i) => (
                  <div
                    key={h._id}
                    className="rounded-lg p-2.5 relative overflow-hidden transition-all duration-200 hover:bg-white/[0.02]"
                    style={{
                      background: 'rgba(15, 23, 42, 0.3)',
                      border: '1px solid rgba(255,255,255,0.03)',
                      animation: `fade-up 0.4s cubic-bezier(0.22,1,0.36,1) ${i * 40}ms both`
                    }}
                  >
                    <div className="absolute left-0 top-0 bottom-0 w-[2px]" style={{ backgroundColor: h.winningTeam?.primaryColor || '#475569' }} />

                    <div className="flex justify-between items-start pl-2 mb-1">
                      <div className="min-w-0">
                        <h4 className="font-semibold text-[12px] text-white truncate leading-tight">{h.player?.name}</h4>
                        <span className="text-[9px] text-slate-500 font-medium">{h.player?.role}</span>
                      </div>
                      <span className="text-[8px] font-bold uppercase px-1.5 py-0.5 rounded text-white shrink-0 ml-2"
                            style={{ backgroundColor: h.winningTeam?.primaryColor || '#475569' }}>
                        {h.winningTeam?.code}
                      </span>
                    </div>

                    <div className="flex justify-between items-center pt-1.5 border-t border-white/[0.03] pl-2">
                      <span className="text-[9px] text-slate-600 font-medium">Sold for</span>
                      <span className="text-[12px] font-bold text-amber-400">{h.finalPrice.toFixed(2)} Cr</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col justify-center items-center py-16 text-center">
                  <Clock className="w-7 h-7 text-slate-700 mb-2" />
                  <p className="text-[11px] text-slate-500 font-medium">No sales yet</p>
                  <p className="text-[10px] text-slate-600 mt-0.5 max-w-[160px]">
                    Sold players will appear here in real time.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuctionEngine;
