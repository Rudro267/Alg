
import React from 'react';
import type { Player } from '../types';

interface ScoreboardProps {
  players: Player[];
}

const TrophyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-400 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path d="M11 3a1 1 0 100 2h2.586l-2.293 2.293a1 1 0 000 1.414L15.586 13H13a1 1 0 100 2h4a1 1 0 001-1V9a1 1 0 10-2 0v2.586l-4.293-4.293A1 1 0 0011 7.414V5a1 1 0 10-2 0v2.414a1 1 0 00.293.707l4.293 4.293L7.707 8.121A1 1 0 006.293 9.536L11 14.243l4.707-4.707a1 1 0 10-1.414-1.414L11 11.414l-2.293-2.293A1 1 0 007.293 10H5a1 1 0 100-2h2.586l2.293-2.293A1 1 0 0011 5.414V3z" />
        <path d="M15 17a1 1 0 11-2 0 1 1 0 012 0zM7 17a1 1 0 11-2 0 1 1 0 012 0z" />
    </svg>
);


const Scoreboard: React.FC<ScoreboardProps> = ({ players }) => {
  const sortedPlayers = [...players].sort((a, b) => b.points - a.points || b.wins - a.wins);

  const getRankColor = (index: number) => {
    switch (index) {
        case 0: return 'bg-amber-500/20 text-amber-300';
        case 1: return 'bg-slate-500/20 text-slate-300';
        case 2: return 'bg-orange-600/20 text-orange-400';
        default: return 'bg-slate-700/50';
    }
  }

  return (
    <div className="bg-slate-800 rounded-lg p-6 shadow-lg">
      <h2 className="text-2xl font-bold mb-4 text-sky-400 flex items-center"><TrophyIcon />Point Table</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b border-slate-600 text-slate-400">
            <tr>
              <th className="p-3">Rank</th>
              <th className="p-3">Player</th>
              <th className="p-3 text-center">W</th>
              <th className="p-3 text-center">L</th>
              <th className="p-3 text-center">D</th>
              <th className="p-3 text-center">Points</th>
            </tr>
          </thead>
          <tbody>
            {sortedPlayers.map((player, index) => (
              <tr key={player.id} className={`border-b border-slate-700 last:border-b-0 ${getRankColor(index)}`}>
                <td className="p-3 font-bold">{index + 1}</td>
                <td className="p-3 font-semibold">{player.name || `Player ${player.id}`}</td>
                <td className="p-3 text-center text-green-400">{player.wins}</td>
                <td className="p-3 text-center text-red-400">{player.losses}</td>
                <td className="p-3 text-center text-yellow-400">{player.draws}</td>
                <td className="p-3 text-center font-bold text-sky-400">{player.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Scoreboard;
