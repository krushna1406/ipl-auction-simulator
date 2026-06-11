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
    <nav className="sticky top-0 z-50"
         style={{
           background: 'rgba(255, 255, 255, 0.82)',
           backdropFilter: 'blur(24px) saturate(1.6)',
           WebkitBackdropFilter: 'blur(24px) saturate(1.6)',
           borderBottom: '1px solid rgba(0, 0, 0, 0.06)',
           boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)'
         }}>
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Brand */}
          <button
            onClick={() => setActiveTab('auction')}
            className="flex items-center gap-3 group cursor-pointer bg-transparent border-none"
          >
            <div className="relative">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shadow-sm"
                   style={{ background: 'linear-gradient(135deg, #1e40af 0%, #6d28d9 100%)' }}>
                <Trophy className="w-4 h-4 text-amber-200" />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
            </div>
            <div className="text-left">
              <span className="text-[15px] font-extrabold text-slate-800 tracking-tight block leading-none">
                IPL Auction
              </span>
              <span className="text-[10px] text-slate-400 font-medium tracking-wide">
                Simulator • 2026
              </span>
            </div>
          </button>

          {/* Desktop Tabs */}
          <div className="hidden md:flex items-center gap-0.5 bg-slate-100/80 rounded-xl p-1 border border-slate-200/60">
            {tabs.map(({ key, label, icon: Icon }) => {
              const isActive = activeTab === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-semibold transition-all duration-250 cursor-pointer ${
                    isActive
                      ? 'text-slate-800'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {isActive && (
                    <div className="absolute inset-0 bg-white rounded-lg border border-slate-200/60 shadow-sm"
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
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold text-red-500/80 hover:text-red-600 border border-red-200/60 hover:border-red-300 hover:bg-red-50/60 transition-all duration-200 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Reset
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        {mobileOpen && (
          <div className="md:hidden pb-4 pt-2 animate-fade-up" style={{ borderTop: '1px solid rgba(0,0,0,0.05)' }}>
            <div className="flex flex-col gap-1">
              {tabs.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => { setActiveTab(key); setMobileOpen(false); }}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                    activeTab === key
                      ? 'bg-slate-100 text-slate-800'
                      : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
              <div className="mt-2 pt-2" style={{ borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                <button
                  onClick={() => { onReset(); setMobileOpen(false); }}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition cursor-pointer w-full"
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
