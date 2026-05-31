import React, { useState } from 'react';
import Navbar from './components/Navbar';
import AuctionEngine from './components/AuctionEngine';
import Squads from './components/Squads';
import Dashboard from './components/Dashboard';
import UnsoldPlayers from './components/UnsoldPlayers';
import { resetSimulation } from './api';

function App() {
  const [activeTab, setActiveTab] = useState('auction');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleReset = async () => {
    const confirmReset = window.confirm(
      'Are you sure you want to reset the IPL Auction? This will clear all bids, squads, and purchase histories, setting all 50+ players back to Available with full franchise budgets (120 Cr).'
    );
    if (!confirmReset) return;

    try {
      await resetSimulation();
      setRefreshTrigger(prev => prev + 1);
      // Force navigation back to the auction room on reset
      setActiveTab('auction');
    } catch (error) {
      console.error('Error resetting simulation:', error);
      alert('Failed to reset the simulation. Check that the backend server is running.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-stadium-gradient">
      
      {/* Top Navigation */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onReset={handleReset} 
      />

      {/* Main Container */}
      <main className="flex-grow">
        {activeTab === 'auction' && (
          <AuctionEngine refreshTrigger={refreshTrigger} />
        )}
        {activeTab === 'squads' && (
          <Squads />
        )}
        {activeTab === 'unsold' && (
          <UnsoldPlayers />
        )}
        {activeTab === 'dashboard' && (
          <Dashboard />
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-900 bg-slate-950/20 text-center text-xs text-slate-500 font-bold uppercase tracking-widest mt-8">
        IPL Auction Simulator © 2026 • Built with MERN Stack
      </footer>

    </div>
  );
}

export default App;
