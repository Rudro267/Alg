import React, { useState, useEffect, useCallback } from 'react';
import type { Player, Match, MatchResult, Round } from './types';
import { generateRustAlgorithm } from './services/geminiService';

import PlayerSetup from './components/PlayerSetup';
import Scoreboard from './components/Scoreboard';
import Schedule from './components/Schedule';
import AlgorithmDisplay from './components/AlgorithmDisplay';
import FullSchedule from './components/FullSchedule';
import CoachsCorner from './components/CoachsCorner';


const generateRoundRobinSchedule = (players: Player[]): Round[] => {
    const schedule: Round[] = [];
    if (players.length !== 7) return schedule;

    const localPlayers = [...players];
    const dummyPlayer: Player = { id: -1, name: "BYE", wins: 0, losses: 0, draws: 0, points: 0 };
    localPlayers.push(dummyPlayer);

    const numPlayers = localPlayers.length;
    const numRounds = numPlayers - 1;
    const half = numPlayers / 2;

    for (let round = 0; round < numRounds; round++) {
        const roundMatches: Match[] = [];
        let byePlayerThisRound: Player | null = null;
        
        for (let i = 0; i < half; i++) {
            const player1 = localPlayers[i];
            const player2 = localPlayers[numPlayers - 1 - i];

            if (player1.id === -1) {
                byePlayerThisRound = player2;
            } else if (player2.id === -1) {
                byePlayerThisRound = player1;
            } else {
                // Ensure player1 and player2 are always consistent for a given pair
                const [p1, p2] = [player1, player2].sort((a,b) => a.id - b.id);
                roundMatches.push({
                    id: Number(`${round}${i}`),
                    player1: p1,
                    player2: p2,
                    result: 'pending',
                });
            }
        }

        if(byePlayerThisRound) {
            schedule.push({ matches: roundMatches, byePlayer: byePlayerThisRound });
        }

        // Rotate players, keeping player at index 0 fixed
        const lastPlayer = localPlayers.pop()!;
        localPlayers.splice(1, 0, lastPlayer);
    }
    return schedule;
};


const App: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>(() =>
    Array.from({ length: 7 }, (_, i) => ({
      id: i + 1,
      name: `Player ${i + 1}`,
      wins: 0,
      losses: 0,
      draws: 0,
      points: 0,
    }))
  );
  const [schedule, setSchedule] = useState<Match[]>([]);
  const [byePlayer, setByePlayer] = useState<Player | null>(null);
  const [fullSchedule, setFullSchedule] = useState<Round[]>([]);
  const [currentDay, setCurrentDay] = useState<number>(0);

  const [rustCode, setRustCode] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAlgorithm = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const code = await generateRustAlgorithm();
      setRustCode(code);
    } catch (err) {
      setError('An unexpected error occurred while fetching the algorithm.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlgorithm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePlayerNameChange = (id: number, name: string) => {
    setPlayers((prevPlayers) =>
      prevPlayers.map((p) => (p.id === id ? { ...p, name } : p))
    );
  };

  const allPlayerNamesSet = players.every(p => p.name.trim() !== '' && !p.name.startsWith('Player '));

  useEffect(() => {
    if (allPlayerNamesSet) {
        const generatedSchedule = generateRoundRobinSchedule(players);
        setFullSchedule(generatedSchedule);
    } else {
        setFullSchedule([]);
        setCurrentDay(0);
        setSchedule([]);
        setByePlayer(null);
    }
  }, [allPlayerNamesSet, players]);
  
  const handleAdvanceDay = () => {
    if (currentDay >= fullSchedule.length) return;

    const nextRoundData = fullSchedule[currentDay];
    setSchedule(nextRoundData.matches);
    setByePlayer(nextRoundData.byePlayer);
    setCurrentDay(prev => prev + 1);
  };

  const handleMatchResult = (matchId: number, result: MatchResult) => {
    const match = schedule.find(m => m.id === matchId);
    if (!match) return;

    setSchedule(prev => prev.map(m => m.id === matchId ? {...m, result} : m));

    setPlayers(prevPlayers => {
        const newPlayers = [...prevPlayers];
        const p1 = newPlayers.find(p => p.id === match.player1.id)!;
        const p2 = newPlayers.find(p => p.id === match.player2.id)!;

        switch(result) {
            case 'p1_win':
                p1.wins += 1;
                p1.points += 1;
                p2.losses += 1;
                break;
            case 'p2_win':
                p2.wins += 1;
                p2.points += 1;
                p1.losses += 1;
                break;
            case 'draw':
                p1.draws += 1;
                p1.points += 0.5;
                p2.draws += 1;
                p2.points += 0.5;
                break;
        }
        return newPlayers;
    });
  };

  const allMatchesTodayFinished = schedule.length > 0 && schedule.every(m => m.result !== 'pending');
  const tournamentOver = currentDay >= 7 && allMatchesTodayFinished;
  
  const getButtonState = () => {
      if (!allPlayerNamesSet) {
          return { text: "Enter all custom player names to start", disabled: true };
      }
      if (tournamentOver) {
          return { text: "Tournament Finished!", disabled: true };
      }
      if (schedule.length === 0 || allMatchesTodayFinished) {
          return { text: `Generate Matches for Day ${currentDay + 1}`, disabled: false };
      }
      return { text: `Finish Day ${currentDay} Matches`, disabled: true };
  };

  const buttonState = getButtonState();

  return (
    <div className="container mx-auto p-4 md:p-8">
        <header className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-sky-400">Chess Tournament Organizer</h1>
            <p className="text-slate-400 mt-2">Manage your 7-player tournament with ease.</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="flex flex-col gap-8">
                <PlayerSetup players={players} onPlayerNameChange={handlePlayerNameChange} />
                <div className="text-center">
                    <button 
                        onClick={handleAdvanceDay}
                        disabled={buttonState.disabled}
                        className="bg-sky-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-sky-500 transition-all duration-300 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed shadow-lg hover:shadow-sky-500/50"
                    >
                       {buttonState.text}
                    </button>
                </div>
                <Schedule schedule={schedule} onMatchResult={handleMatchResult} byePlayerName={byePlayer?.name || null} />
                <CoachsCorner
                    players={players}
                    schedule={schedule}
                    currentDay={currentDay}
                    allMatchesTodayFinished={allMatchesTodayFinished}
                />
            </div>
            <div className="flex flex-col gap-8">
                <Scoreboard players={players} />
                <FullSchedule fullSchedule={fullSchedule} currentDay={currentDay} />
                <AlgorithmDisplay rustCode={rustCode} isLoading={isLoading} error={error} />
            </div>
        </main>
    </div>
  );
};

export default App;