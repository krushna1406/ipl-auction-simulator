import React, { useState } from 'react';
import { Trophy, Users, LayoutDashboard, RefreshCw, Archive, Gavel, Menu, X } from 'lucide-react';

const tabs = [
  { key: 'auction', label: 'Auction', icon: Gavel },
  { key: 'squads', label: 'Squads', icon: Users },
  { key: 'unsold', label: 'Unsold', icon: Archive },
  { key: 'dashboard', label: 'Stats', icon: LayoutDashboard },
];

const Navbar = ({ activeTab, setActiveTab, onReset }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-white/[0.04]"
         style={{ background: 'rgba(6, 13, 30, 0.82)', backdropFilter: 'blur(24px) saturate(1.6)', WebkitBackdropFilter: 'blur(24px) saturate(1.6)' }}>
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Brand */}
          <button
            onClick={() => setActiveTab('auction')}
            className="flex items-center gap-3 group cursor-pointer bg-transparent border-none"
          >
            <div className="relative">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shadow-md"
                   style={{ background: 'linear-gradient(135deg, #1a3a6e 0%, #2d1854 100%)' }}>
                <Trophy className="w-4 h-4 text-amber-300" />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#060d1e]" />
            </div>
            <div className="text-left">
              <span className="text-[15px] font-extrabold text-white tracking-tight block leading-none">
                IPL Auction
              </span>
              <span className="text-[10px] text-slate-500 font-medium tracking-wide">
                Simulator • 2026
              </span>
            </div>
          </button>

          {/* Desktop Tabs */}
          <div className="hidden md:flex items-center gap-0.5 bg-white/[0.03] rounded-xl p-1 border border-white/[0.04]">
            {tabs.map(({ key, label, icon: Icon }) => {
              const isActive = activeTab === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-semibold transition-all duration-250 cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {isActive && (
                    <div className="absolute inset-0 bg-white/[0.08] rounded-lg border border-white/[0.06]"
                         style={{ animation: 'scale-in 0.2s cubic-bezier(0.22,1,0.36,1)' }} />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Right section */}
          <div className="flex items-center gap-2">
            <button
              onClick={onReset}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold text-red-400/80 hover:text-red-300 border border-red-900/20 hover:border-red-800/40 hover:bg-red-950/20 transition-all duration-200 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Reset
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.05] transition cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        {mobileOpen && (
          <div className="md:hidden pb-4 pt-2 border-t border-white/[0.04] animate-fade-up">
            <div className="flex flex-col gap-1">
              {tabs.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => { setActiveTab(key); setMobileOpen(false); }}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                    activeTab === key
                      ? 'bg-white/[0.07] text-white'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.03]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
              <div className="border-t border-white/[0.04] mt-2 pt-2">
                <button
                  onClick={() => { onReset(); setMobileOpen(false); }}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-950/20 transition cursor-pointer w-full"
                >
                  <RefreshCw className="w-4 h-4" />
                  Reset Simulation
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
