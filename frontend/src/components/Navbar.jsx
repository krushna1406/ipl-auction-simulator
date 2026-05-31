import React from 'react';
import { Trophy, Users, LayoutDashboard, RefreshCw, Archive, Gavel } from 'lucide-react';

const tabs = [
  { key: 'auction', label: 'Auction Room', icon: Gavel },
  { key: 'squads', label: 'Teams & Squads', icon: Users },
  { key: 'unsold', label: 'Unsold', icon: Archive },
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
];

const Navbar = ({ activeTab, setActiveTab, onReset }) => {
  return (
    <nav className="sticky top-0 z-50 glass border-b border-white/5 shadow-2xl shadow-black/30">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-3 flex flex-col md:flex-row justify-between items-center gap-3">

        {/* ── Brand ── */}
        <div
          className="flex items-center gap-3 cursor-pointer group select-none"
          onClick={() => setActiveTab('auction')}
        >
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ipl-blue via-indigo-600 to-ipl-gold flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-shadow duration-300">
              <Trophy className="w-5 h-5 text-yellow-300" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-ipl-darkBlue animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-widest bg-gradient-to-r from-yellow-300 via-amber-200 to-white bg-clip-text text-transparent leading-tight">
              IPL AUCTION
            </h1>
            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-[0.25em]">
              Simulator 2026
            </p>
          </div>
        </div>

        {/* ── Navigation Tabs ── */}
        <div className="flex items-center gap-1 bg-slate-950/50 p-1 rounded-2xl border border-white/5">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all duration-300 cursor-pointer ${
                activeTab === key
                  ? 'bg-gradient-to-r from-ipl-blue to-indigo-600 text-white shadow-lg shadow-blue-600/25'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* ── Reset Button ── */}
        <button
          onClick={onReset}
          className="flex items-center gap-2 bg-red-950/30 hover:bg-red-900/60 text-red-300 hover:text-red-100 px-4 py-2.5 rounded-xl text-xs font-bold border border-red-900/30 hover:border-red-700/50 transition-all duration-300 cursor-pointer btn-press"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

      </div>
    </nav>
  );
};

export default Navbar;
