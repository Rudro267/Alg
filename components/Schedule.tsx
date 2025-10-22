
import React from 'react';
import type { Match, MatchResult } from '../types';

interface ScheduleProps {
  schedule: Match[];
  onMatchResult: (matchId: number, result: MatchResult) => void;
  byePlayerName: string | null;
}

const CalendarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-sky-400 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
    </svg>
);


const Schedule: React.FC<ScheduleProps> = ({ schedule, onMatchResult, byePlayerName }) => {
  if (schedule.length === 0) {
    return null;
  }

  const getResultText = (match: Match) => {
    switch(match.result) {
        case 'p1_win': return `${match.player1.name} wins`;
        case 'p2_win': return `${match.player2.name} wins`;
        case 'draw': return 'Draw';
        default: return '';
    }
  }

  return (
    <div className="bg-slate-800 rounded-lg p-6 shadow-lg">
      <h2 className="text-2xl font-bold mb-4 text-sky-400 flex items-center"><CalendarIcon/>Today's Matches</h2>
      <div className="space-y-4">
        {schedule.map((match) => (
          <div key={match.id} className="bg-slate-700/50 p-4 rounded-lg flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="font-semibold text-lg text-center md:text-left">
              <span className="text-white">{match.player1.name}</span>
              <span className="text-slate-400 mx-2">vs</span>
              <span className="text-white">{match.player2.name}</span>
            </div>
            {match.result === 'pending' ? (
              <div className="flex items-center gap-2 flex-wrap justify-center">
                <button onClick={() => onMatchResult(match.id, 'p1_win')} className="btn-sm bg-sky-600 hover:bg-sky-500 transition text-white font-bold py-1 px-3 rounded text-sm">{match.player1.name.split(' ')[0]} Wins</button>
                <button onClick={() => onMatchResult(match.id, 'p2_win')} className="btn-sm bg-sky-600 hover:bg-sky-500 transition text-white font-bold py-1 px-3 rounded text-sm">{match.player2.name.split(' ')[0]} Wins</button>
                <button onClick={() => onMatchResult(match.id, 'draw')} className="btn-sm bg-slate-600 hover:bg-slate-500 transition text-white font-bold py-1 px-3 rounded text-sm">Draw</button>
              </div>
            ) : (
              <p className="font-bold text-emerald-400">{getResultText(match)}</p>
            )}
          </div>
        ))}
        {byePlayerName && (
             <div className="bg-slate-700/50 p-4 rounded-lg text-center">
                <p className="font-semibold text-slate-400">{byePlayerName} has a bye today.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default Schedule;
