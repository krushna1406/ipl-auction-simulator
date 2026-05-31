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
      'Reset the entire auction? All bids, squads, and purchase histories will be cleared. All 53 players will be set back to Available with full 120 Cr budgets.'
    );
    if (!confirmReset) return;

    try {
      await resetSimulation();
      setRefreshTrigger(prev => prev + 1);
      setActiveTab('auction');
    } catch (error) {
      console.error('Error resetting simulation:', error);
      alert('Reset failed — check that the backend server is running.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-stadium-gradient">

      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onReset={handleReset}
      />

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

      <footer className="py-5 text-center mt-auto"
              style={{ borderTop: '1px solid rgba(255,255,255,0.03)' }}>
        <p className="text-[11px] text-slate-600 font-medium">
          IPL Auction Simulator · Built with React, Node.js & MongoDB
        </p>
      </footer>
    </div>
  );
}

export default App;
