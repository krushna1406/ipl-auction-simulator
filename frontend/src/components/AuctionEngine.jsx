import React, { useState, useEffect, useRef } from 'react';
import { getCurrentPlayer, placeBid, finalizeSold, markUnsold, getTeams, getAuctionHistory } from '../api';
import { Gavel, User, Globe, CheckCircle2, XCircle, ArrowRight, Shield, Sparkles, Clock, IndianRupee, Zap } from 'lucide-react';

const AuctionEngine = ({ refreshTrigger }) => {
  const [player, setPlayer] = useState(null);
  const [bidSession, setBidSession] = useState(null);
  const [teams, setTeams] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [animateBid, setAnimateBid] = useState(false);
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
      setError('Failed to load auction data. Ensure backend is running.');
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [refreshTrigger]);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3500);
  };

  const handleBid = async (teamId) => {
    try {
      const res = await placeBid(player._id, teamId);
      setBidSession(res.bidSession);
      setAnimateBid(true);
      setTimeout(() => setAnimateBid(false), 600);
      const teamsRes = await getTeams();
      setTeams(teamsRes);
      const biddingTeam = teams.find(t => t._id === teamId);
      showToast(`${biddingTeam?.name} bids ${res.bidSession.currentHighestBid.toFixed(2)} Cr!`, 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to place bid', 'error');
    }
  };

  const handleSold = async () => {
    if (!bidSession || !bidSession.highestBidder) return;
    try {
      const res = await finalizeSold(player._id);
      showToast(res.message, 'success');
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to finalize sale', 'error');
    }
  };

  const handleUnsold = async () => {
    try {
      const res = await markUnsold(player._id);
      showToast(res.message, 'warning');
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to mark as unsold', 'error');
    }
  };

  // Role to emoji helper
  const roleIcon = (role) => {
    switch(role) {
      case 'Batsman': return '🏏';
      case 'Bowler': return '🎯';
      case 'All-Rounder': return '⭐';
      case 'Wicketkeeper': return '🧤';
      default: return '🏏';
    }
  };

  if (loading && !player) {
    return (
      <div className="flex flex-col justify-center items-center h-[70vh] gap-4">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-2 border-ipl-gold/20 animate-ping" />
          <div className="absolute inset-2 rounded-full border-2 border-t-ipl-gold border-r-transparent border-b-transparent border-l-transparent animate-spin" />
        </div>
        <span className="font-semibold text-slate-400 text-sm tracking-wide">Loading Auction Room...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto my-16 glass rounded-2xl p-8 text-center animate-scale-in">
        <div className="w-14 h-14 rounded-full bg-red-950/50 flex items-center justify-center mx-auto mb-4 border border-red-900/30">
          <XCircle className="w-7 h-7 text-red-400" />
        </div>
        <h3 className="text-lg font-bold text-red-200">Connection Error</h3>
        <p className="text-slate-400 mt-2 text-sm leading-relaxed">{error}</p>
        <button onClick={loadData} className="mt-5 px-6 py-2.5 bg-red-900/50 hover:bg-red-800/70 text-white rounded-xl text-sm font-bold transition cursor-pointer btn-press border border-red-800/30">
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-6 animate-fade-up">

      {/* ── Toast ── */}
      {toast.show && (
        <div className={`fixed top-20 right-6 z-[100] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl border animate-toast-in backdrop-blur-xl ${
          toast.type === 'success' ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-200' :
          toast.type === 'info' ? 'bg-blue-950/80 border-blue-500/30 text-blue-200' :
          toast.type === 'warning' ? 'bg-amber-950/80 border-amber-500/30 text-amber-200' :
          'bg-red-950/80 border-red-500/30 text-red-200'
        }`}>
          {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
          {toast.type === 'info' && <Zap className="w-4 h-4 text-blue-400 shrink-0" />}
          {toast.type === 'warning' && <XCircle className="w-4 h-4 text-amber-400 shrink-0" />}
          {toast.type === 'error' && <XCircle className="w-4 h-4 text-red-400 shrink-0" />}
          <span className="font-semibold text-sm">{toast.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* ═══════ Main Bidding Arena ═══════ */}
        <div className="lg:col-span-9 flex flex-col gap-6">

          {player ? (
            <>
              {/* ── Player Spotlight Card ── */}
              <div className="player-spotlight relative rounded-3xl overflow-hidden shadow-2xl border border-white/5">
                {/* Layered background */}
                <div className="absolute inset-0 bg-gradient-to-br from-ipl-navy via-ipl-darkBlue to-slate-950" />
                <div className="absolute inset-0 bg-gold-glow" />

                <div className="relative z-10 p-6 md:p-8">
                  <div className="flex flex-col md:flex-row gap-8 items-center md:items-stretch">

                    {/* Left: Player Profile Card */}
                    <div className="w-full md:w-[320px] shrink-0 glass rounded-2xl p-6 flex flex-col items-center text-center justify-between relative overflow-hidden animate-scale-in">
                      {/* Top accent bar */}
                      <div
                        className="absolute inset-x-0 top-0 h-1 transition-colors duration-500"
                        style={{ backgroundColor: bidSession?.highestBidder?.primaryColor || '#475569' }}
                      />

                      <div className="w-full">
                        {/* Nationality badge */}
                        <div className="flex justify-center mb-5">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                            player.nationality === 'Indian'
                              ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
                              : 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                          }`}>
                            <Globe className="w-3 h-3" />
                            {player.nationality}
                          </span>
                        </div>

                        {/* Avatar */}
                        <div className="relative mx-auto mb-5 w-28 h-28 animate-float">
                          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-ipl-gold/20 to-ipl-blue/20 animate-glow-pulse" />
                          <div className="absolute inset-1 rounded-full bg-slate-900 border border-slate-700/50 flex items-center justify-center">
                            <span className="text-4xl">{roleIcon(player.role)}</span>
                          </div>
                          {bidSession?.highestBidder && (
                            <div
                              className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full border-3 border-ipl-darkBlue flex items-center justify-center text-[10px] font-black text-white shadow-lg animate-scale-in"
                              style={{ backgroundColor: bidSession.highestBidder.primaryColor }}
                            >
                              {bidSession.highestBidder.code}
                            </div>
                          )}
                        </div>

                        {/* Name & Role */}
                        <h2 className="text-2xl font-black tracking-tight text-white mb-0.5">{player.name}</h2>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">{player.role}</p>
                      </div>

                      {/* Price bar */}
                      <div className="w-full mt-6 bg-slate-950/60 rounded-xl p-3.5 border border-white/5 flex justify-between items-center">
                        <div>
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Base Price</span>
                          <span className="text-base font-black text-slate-200">{player.basePrice.toFixed(2)} Cr</span>
                        </div>
                        <div className="w-px h-8 bg-slate-800" />
                        <div className="text-right">
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Current Bid</span>
                          <span className={`text-base font-black transition-all duration-300 ${animateBid ? 'text-yellow-300 scale-110' : 'text-yellow-400'} neon-text-gold`}>
                            {bidSession?.currentHighestBid > 0 ? `${bidSession.currentHighestBid.toFixed(2)} Cr` : '—'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Auction Board */}
                    <div className="flex-1 flex flex-col justify-between min-w-0 gap-5">

                      {/* Status Header */}
                      <div className="flex items-center justify-between">
                        <h3 className="text-[10px] uppercase tracking-[0.3em] text-slate-500 font-black flex items-center gap-2">
                          <Shield className="w-3.5 h-3.5 text-ipl-gold" />
                          Bidding Panel
                        </h3>
                        {bidSession?.currentHighestBid > 0 && (
                          <span className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1 rounded-full font-black uppercase tracking-wider animate-pulse flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                            Live
                          </span>
                        )}
                      </div>

                      {/* Highest Bidder Display */}
                      <div className="glass-light rounded-2xl p-5 relative overflow-hidden">
                        {bidSession?.highestBidder ? (
                          <div className="flex items-center gap-4">
                            <div
                              className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-white text-xs shrink-0 shadow-lg"
                              style={{ backgroundColor: bidSession.highestBidder.primaryColor }}
                            >
                              {bidSession.highestBidder.code}
                            </div>
                            <div className="min-w-0">
                              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Leading Bid</span>
                              <h4 className="text-lg font-black text-white truncate">{bidSession.highestBidder.name}</h4>
                              <span className="text-yellow-400 text-xl font-black neon-text-gold">{bidSession.currentHighestBid.toFixed(2)} Cr</span>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center py-2">
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Opening Bid</span>
                            <h4 className="text-3xl font-black text-yellow-400 mt-1 neon-text-gold">{player.basePrice.toFixed(2)} Cr</h4>
                            <p className="text-slate-500 text-xs mt-1">Select a team below to begin bidding</p>
                          </div>
                        )}
                      </div>

                      {/* Next Bid Info */}
                      <div className="flex gap-4">
                        <div className="flex-1 bg-slate-950/40 rounded-xl p-3.5 border border-white/5">
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block mb-0.5">Next Bid</span>
                          <span className="text-xl font-black text-white">{bidSession?.nextBid?.toFixed(2)} Cr</span>
                        </div>
                        <div className="flex-1 bg-slate-950/40 rounded-xl p-3.5 border border-white/5">
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block mb-0.5">Increment</span>
                          <span className="text-sm font-bold text-slate-300">
                            {bidSession?.currentHighestBid === 0 ? 'Base Price' :
                              bidSession.currentHighestBid < 1.00 ? '₹5 Lakhs' :
                              bidSession.currentHighestBid < 2.00 ? '₹10 Lakhs' :
                              bidSession.currentHighestBid < 5.00 ? '₹20 Lakhs' : '₹50 Lakhs'}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3">
                        <button
                          onClick={handleSold}
                          disabled={!bidSession?.highestBidder}
                          className={`flex-1 flex items-center justify-center gap-2.5 py-4 rounded-2xl font-black uppercase tracking-wider text-sm transition-all duration-300 btn-press ${
                            bidSession?.highestBidder
                              ? 'bg-gradient-to-r from-yellow-500 via-amber-500 to-yellow-600 text-slate-950 shadow-lg shadow-yellow-500/25 hover:shadow-yellow-500/40 cursor-pointer'
                              : 'bg-slate-800/50 text-slate-600 border border-slate-800/50 cursor-not-allowed'
                          }`}
                        >
                          <Gavel className="w-5 h-5" />
                          Sold!
                        </button>
                        <button
                          onClick={handleUnsold}
                          className="flex-1 flex items-center justify-center gap-2.5 py-4 rounded-2xl font-bold border border-slate-700/40 hover:border-slate-600/60 hover:bg-white/[0.03] text-slate-300 hover:text-white uppercase tracking-wider text-sm transition-all duration-300 cursor-pointer btn-press"
                        >
                          <XCircle className="w-4 h-4 text-red-400" />
                          Unsold
                        </button>
                      </div>

                    </div>
                  </div>
                </div>
              </div>

              {/* ── Teams Bidding Grid ── */}
              <div>
                <h3 className="text-[10px] uppercase tracking-[0.3em] text-slate-500 font-black mb-4 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-ipl-gold" />
                  Select Franchise to Place Bid
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {teams.map((t) => {
                    const isLeading = bidSession?.highestBidder?._id === t._id;
                    const canAfford = t.remainingPurse >= (bidSession?.nextBid || player.basePrice);

                    return (
                      <button
                        key={t._id}
                        onClick={() => handleBid(t._id)}
                        disabled={!canAfford}
                        className={`group relative rounded-2xl p-3.5 flex flex-col justify-between text-left transition-all duration-300 cursor-pointer overflow-hidden min-h-[100px] btn-press ${
                          isLeading
                            ? 'glass border border-yellow-400/50 leading-pulse'
                            : canAfford
                              ? 'glass border-white/5 hover:border-white/10 card-hover'
                              : 'bg-slate-950/40 border border-slate-900/50 opacity-35 cursor-not-allowed grayscale'
                        }`}
                      >
                        {/* Team color accent */}
                        <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl" style={{ backgroundColor: t.primaryColor }} />

                        {isLeading && (
                          <div className="absolute top-2 right-2 bg-yellow-400 text-slate-950 font-black text-[7px] uppercase px-1.5 py-0.5 rounded-full shadow tracking-wider">
                            Leading
                          </div>
                        )}

                        <div className="pl-1.5">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: t.primaryColor }} />
                            <span className="font-black text-sm text-white">{t.code}</span>
                          </div>
                          <span className="text-[9px] text-slate-500 font-semibold truncate block mt-0.5">{t.name}</span>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-white/5 flex justify-between items-end pl-1.5">
                          <div>
                            <span className="text-[7px] text-slate-600 font-bold uppercase tracking-widest block">Purse</span>
                            <span className="text-[11px] font-black text-slate-300">{t.remainingPurse.toFixed(1)} Cr</span>
                          </div>
                          {canAfford && (
                            <span className="text-[8px] font-black text-yellow-400/80 group-hover:text-slate-950 bg-yellow-400/10 group-hover:bg-yellow-400 px-2 py-1 rounded-lg transition-all duration-300 flex items-center gap-0.5">
                              Bid <ArrowRight className="w-2.5 h-2.5" />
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
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/5 min-h-[55vh] flex items-center justify-center">
              <div className="absolute inset-0 bg-gradient-to-br from-ipl-navy via-ipl-darkBlue to-slate-950" />
              <div className="absolute inset-0 bg-gold-glow opacity-50" />
              <div className="relative z-10 text-center px-6 animate-fade-up">
                <div className="w-20 h-20 rounded-full glass border border-ipl-gold/30 flex items-center justify-center mx-auto mb-6 animate-glow-pulse">
                  <CheckCircle2 className="w-10 h-10 text-yellow-400" />
                </div>
                <h2 className="text-3xl font-black text-white mb-2">Auction Complete!</h2>
                <p className="text-slate-400 max-w-sm mx-auto text-sm leading-relaxed mb-6">
                  All players have been presented. View squads, check the dashboard, or reset for another round.
                </p>
                <button onClick={loadData} className="px-8 py-3 bg-gradient-to-r from-ipl-blue to-indigo-600 text-white font-bold rounded-xl text-sm shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 transition-all duration-300 cursor-pointer btn-press">
                  Reload
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ═══════ Live History Sidebar ═══════ */}
        <div className="lg:col-span-3 flex flex-col glass rounded-3xl p-5 shadow-xl max-h-[85vh] sticky top-20">

          <h3 className="text-[10px] uppercase tracking-[0.3em] text-slate-500 font-black mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            Auction Feed
          </h3>

          <div ref={historyRef} className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {history.length > 0 ? (
              history.map((h, i) => (
                <div
                  key={h._id}
                  className="glass-light rounded-xl p-3 relative overflow-hidden hover:border-white/10 transition-all duration-300"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <div className="absolute left-0 top-0 bottom-0 w-0.5 rounded-l" style={{ backgroundColor: h.winningTeam?.primaryColor }} />

                  <div className="flex justify-between items-start pl-2 mb-1.5">
                    <div className="min-w-0">
                      <h4 className="font-bold text-[11px] text-white truncate">{h.player?.name}</h4>
                      <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">{h.player?.role}</span>
                    </div>
                    <span
                      className="text-[8px] font-black uppercase px-1.5 py-0.5 rounded-md text-white shrink-0 ml-2"
                      style={{ backgroundColor: h.winningTeam?.primaryColor }}
                    >
                      {h.winningTeam?.code}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-1.5 border-t border-white/5 pl-2">
                    <span className="text-[8px] text-slate-600 font-semibold">Sold For</span>
                    <span className="text-[11px] font-black text-yellow-400">{h.finalPrice.toFixed(2)} Cr</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col justify-center items-center py-16 text-center">
                <Clock className="w-8 h-8 text-slate-700 mb-3" />
                <p className="text-[11px] text-slate-500 font-semibold">No sales recorded yet</p>
                <p className="text-[9px] text-slate-600 mt-1 max-w-[140px]">
                  Bid on players and click Sold to see updates here.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuctionEngine;
