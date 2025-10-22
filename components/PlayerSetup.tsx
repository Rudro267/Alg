
import React from 'react';
import type { Player } from '../types';

interface PlayerSetupProps {
  players: Player[];
  onPlayerNameChange: (id: number, name: string) => void;
}

const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
    </svg>
);

const PlayerSetup: React.FC<PlayerSetupProps> = ({ players, onPlayerNameChange }) => {
  return (
    <div className="bg-slate-800 rounded-lg p-6 shadow-lg">
      <h2 className="text-2xl font-bold mb-4 text-sky-400">Enter Players</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {players.map((player) => (
          <div key={player.id} className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <UserIcon />
            </div>
            <input
              type="text"
              value={player.name}
              onChange={(e) => onPlayerNameChange(player.id, e.target.value)}
              placeholder={`Player ${player.id}`}
              className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-3 focus:ring-sky-500 focus:border-sky-500 transition"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default PlayerSetup;
