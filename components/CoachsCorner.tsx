import React, { useState } from 'react';
import { generateAiAnalysis } from '../services/geminiService';
import type { Player, Match } from '../types';

interface CoachsCornerProps {
    players: Player[];
    schedule: Match[];
    currentDay: number;
    allMatchesTodayFinished: boolean;
}

const BrainIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-sky-400 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 2-1-2-.257-.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 1 1 0 000-2zM8 4a1 1 0 100 2 1 1 0 000-2zm2 5a1 1 0 00-1 1v1a1 1 0 102 0v-1a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
);

const CoachsCorner: React.FC<CoachsCornerProps> = ({ players, schedule, currentDay, allMatchesTodayFinished }) => {
    const [analysis, setAnalysis] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleGetAnalysis = async () => {
        setIsLoading(true);
        setError(null);
        setAnalysis('');
        try {
            const result = await generateAiAnalysis(players, schedule, currentDay);
            setAnalysis(result);
        } catch (err) {
            setError('An unexpected error occurred while fetching analysis.');
        } finally {
            setIsLoading(false);
        }
    };

    const showButton = currentDay > 0 && allMatchesTodayFinished;

    return (
        <div className="bg-slate-800 rounded-lg p-6 shadow-lg">
            <h2 className="text-2xl font-bold mb-4 text-sky-400 flex items-center"><BrainIcon />Coach's Corner</h2>
            {showButton && (
                 <div className="mb-4">
                    <button
                        onClick={handleGetAnalysis}
                        disabled={isLoading}
                        className="bg-teal-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-500 transition-all duration-300 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Analyzing...' : `Get AI Analysis for Day ${currentDay}`}
                    </button>
                </div>
            )}
           
            {isLoading && (
                <div className="flex items-center justify-center h-24">
                    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-teal-500"></div>
                </div>
            )}
            {error && <div className="text-red-400 bg-red-500/10 p-3 rounded-md">{error}</div>}
            {analysis && (
                <div className="bg-slate-900/70 rounded-md p-4">
                    <p className="text-slate-300 whitespace-pre-wrap font-mono">{analysis}</p>
                </div>
            )}
             {!analysis && !isLoading && !error && (
                <p className="text-slate-400">
                    {currentDay > 0 && allMatchesTodayFinished
                        ? "Click the button to get an AI-powered summary of today's action."
                        : "Finish the day's matches to unlock the AI analysis."
                    }
                </p>
             )}
        </div>
    );
};

export default CoachsCorner;