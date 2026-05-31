import React, { useState, useEffect } from 'react';
import { getTeams, getTeamSquad } from '../api';
import { Shield, ChevronDown, ChevronUp, DollarSign, Users, Award, X } from 'lucide-react';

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

  useEffect(() => {
    fetchTeamsData();
  }, []);

  const handleSelectTeam = async (team) => {
    if (selectedTeam && selectedTeam._id === team._id) {
      // Close squad if clicked again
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

  const closeSquadModal = () => {
    setSelectedTeam(null);
    setSquadData([]);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-ipl-gold"></div>
        <span className="ml-3 font-semibold text-slate-300">Loading Squads...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      
      {/* Page Header */}
      <div className="mb-8 text-center md:text-left">
        <h2 className="text-2xl font-black text-white tracking-tight flex items-center justify-center md:justify-start gap-2">
          <Users className="w-6 h-6 text-ipl-gold" />
          IPL Franchise Squads
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Monitor remaining budgets, squad sizes, and detailed player rosters across all 10 franchises.
        </p>
      </div>

      {/* Teams Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {teams.map((t) => {
          const totalSpent = Number((120.00 - t.remainingPurse).toFixed(2));
          const isCurrentlySelected = selectedTeam?._id === t._id;

          return (
            <div
              key={t._id}
              onClick={() => handleSelectTeam(t)}
              className={`bg-slate-900/60 border rounded-3xl p-5 hover:border-slate-700 hover:bg-slate-900 transition-all duration-300 cursor-pointer relative overflow-hidden flex flex-col justify-between h-48 shadow-lg group ${
                isCurrentlySelected 
                  ? 'border-yellow-400/70 shadow-yellow-500/5' 
                  : 'border-slate-800/80'
              }`}
            >
              {/* Top Accent Strip */}
              <div 
                className="absolute left-0 top-0 bottom-0 w-1.5" 
                style={{ backgroundColor: t.primaryColor }}
              />

              {/* Franchise Details */}
              <div className="flex justify-between items-start pl-1">
                <div>
                  <h3 className="font-extrabold text-lg text-white group-hover:text-yellow-300 transition duration-300 leading-tight">
                    {t.name}
                  </h3>
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black block mt-0.5">
                    {t.code}
                  </span>
                </div>
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white text-sm shadow-md"
                  style={{ 
                    backgroundImage: `linear-gradient(135deg, ${t.primaryColor} 0%, ${t.secondaryColor} 100%)` 
                  }}
                >
                  {t.code}
                </div>
              </div>

              {/* Budget Progress Indicator */}
              <div className="my-3 pl-1">
                <div className="flex justify-between text-xs font-semibold mb-1 text-slate-400">
                  <span>Spent: {totalSpent.toFixed(2)} Cr</span>
                  <span>Purse: {t.remainingPurse.toFixed(2)} Cr</span>
                </div>
                <div className="w-full bg-slate-950/80 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-500" 
                    style={{ 
                      width: `${(totalSpent / 120.00) * 100}%`,
                      backgroundColor: t.primaryColor 
                    }}
                  />
                </div>
              </div>

              {/* Roster & Interaction Info */}
              <div className="flex justify-between items-center pt-2 pl-1 border-t border-slate-950">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <Users className="w-4 h-4 text-slate-500" />
                  <span className="text-xs">
                    Roster Size: <strong className="text-white font-extrabold">{t.playersPurchased}</strong>
                  </span>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 group-hover:text-slate-300 transition duration-300 flex items-center gap-1">
                  View Squad
                  {isCurrentlySelected ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Expanded Squad Table (Renders when a team is clicked) */}
      {selectedTeam && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden transition-all duration-300">
          
          {/* Modal Header */}
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center font-black text-white text-xs border border-slate-700 shadow"
                style={{ backgroundColor: selectedTeam.primaryColor }}
              >
                {selectedTeam.code}
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-white leading-tight">
                  {selectedTeam.name} Squad List
                </h3>
                <p className="text-xs text-slate-400">
                  Total Purchases: {selectedTeam.playersPurchased} players | Purse Left: {selectedTeam.remainingPurse.toFixed(2)} Cr
                </p>
              </div>
            </div>
            <button 
              onClick={closeSquadModal}
              className="p-2 bg-slate-950/60 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white rounded-xl transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Table Content */}
          {loadingSquad ? (
            <div className="py-12 flex justify-center items-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-ipl-gold"></div>
            </div>
          ) : squadData.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 font-extrabold text-xs uppercase tracking-wider">
                    <th className="py-3 px-4">Player Name</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Nationality</th>
                    <th className="py-3 px-4 text-right">Acquired Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {squadData.map((player) => (
                    <tr key={player._id} className="hover:bg-slate-950/30 text-slate-300 font-medium text-sm transition">
                      <td className="py-3.5 px-4 font-bold text-white">{player.name}</td>
                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2.5 py-0.5 bg-slate-850 border border-slate-700/40 rounded-lg text-xs font-semibold">
                          {player.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">{player.nationality}</td>
                      <td className="py-3.5 px-4 text-right font-black text-yellow-400 neon-text-gold">
                        {player.soldPrice.toFixed(2)} Cr
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-500 bg-slate-950/20 border border-dashed border-slate-800 rounded-2xl">
              <Shield className="w-12 h-12 text-slate-700 mx-auto mb-3" />
              <p className="font-semibold text-slate-400">Squad Roster is Empty</p>
              <p className="text-xs text-slate-600 mt-1 max-w-[280px] mx-auto">
                No players have been purchased by {selectedTeam.name} in this session yet. Go to the Auction Room to place bids.
              </p>
            </div>
          )}

        </div>
      )}

    </div>
  );
};

export default Squads;
