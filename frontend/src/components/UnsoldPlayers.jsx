import React, { useState, useEffect } from 'react';
import { getUnsoldPlayers } from '../api';
import { HelpCircle, Archive, Globe, Tag } from 'lucide-react';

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

  useEffect(() => {
    fetchUnsold();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-ipl-gold"></div>
        <span className="ml-3 font-semibold text-slate-300">Loading Unsold Catalog...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      
      {/* Header */}
      <div className="mb-8 text-center md:text-left">
        <h2 className="text-2xl font-black text-white tracking-tight flex items-center justify-center md:justify-start gap-2">
          <Archive className="w-6 h-6 text-ipl-gold" />
          Unsold Players Register
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Catalog of players who received no bids during their auction session. These players can be re-entered into subsequent pools.
        </p>
      </div>

      {/* Roster Listing */}
      {unsoldList.length > 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 font-extrabold text-xs uppercase tracking-wider">
                  <th className="py-3 px-4">Player Name</th>
                  <th className="py-3 px-4">Role Type</th>
                  <th className="py-3 px-4">Nationality</th>
                  <th className="py-3 px-4 text-right">Base Price (Cr)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {unsoldList.map((player) => (
                  <tr key={player._id} className="hover:bg-slate-950/30 text-slate-300 font-medium text-sm transition">
                    <td className="py-3.5 px-4 font-bold text-white">{player.name}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-0.5 bg-slate-850 border border-slate-700/40 rounded-lg text-xs font-semibold">
                        {player.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 flex items-center gap-1.5 mt-1 border-0">
                      <Globe className="w-3.5 h-3.5 text-slate-500" />
                      {player.nationality}
                    </td>
                    <td className="py-3.5 px-4 text-right font-black text-slate-200">
                      {player.basePrice.toFixed(2)} Cr
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="py-20 text-center text-slate-500 bg-slate-900/40 border border-slate-800 rounded-3xl shadow-xl flex flex-col justify-center items-center">
          <div className="bg-slate-950/60 p-4 border border-slate-850 rounded-full w-fit mb-4">
            <Archive className="w-10 h-10 text-slate-655" />
          </div>
          <p className="font-semibold text-slate-400 text-lg">No Unsold Players</p>
          <p className="text-xs text-slate-600 mt-1 max-w-[320px] mx-auto leading-relaxed">
            All players presented in the auction room so far have been successfully acquired by franchises.
          </p>
        </div>
      )}

    </div>
  );
};

export default UnsoldPlayers;
