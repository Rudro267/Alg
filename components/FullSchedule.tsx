import React, { useRef, useState, useEffect } from 'react';
import type { Round } from '../types';

// This is to inform TypeScript about the global variables from the CDN scripts
declare global {
    interface Window {
        html2canvas: any;
        jspdf: any;
    }
}

interface FullScheduleProps {
  fullSchedule: Round[];
  currentDay: number;
}

const ListIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-sky-400 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
    </svg>
);

const ExportIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V8z" clipRule="evenodd" />
    </svg>
);


const FullSchedule: React.FC<FullScheduleProps> = ({ fullSchedule, currentDay }) => {
  const scheduleContainerRef = useRef<HTMLDivElement>(null);
  const [librariesLoaded, setLibrariesLoaded] = useState(false);

  useEffect(() => {
    // Check if libraries are already available
    if (window.html2canvas && window.jspdf) {
        setLibrariesLoaded(true);
        return;
    }

    // If not, set an interval to check for them
    const intervalId = setInterval(() => {
        if (window.html2canvas && window.jspdf) {
            setLibrariesLoaded(true);
            clearInterval(intervalId);
        }
    }, 500);

    // Cleanup interval on component unmount
    return () => clearInterval(intervalId);
  }, []);


  const handleExportPdf = () => {
    const { jsPDF } = window.jspdf;
    const input = scheduleContainerRef.current;
    if (!input) return;

    window.html2canvas(input, { 
      scale: 2,
      backgroundColor: '#1e293b',
      // Key fix: use the element's scrollHeight to capture the full content
      height: input.scrollHeight,
      windowHeight: input.scrollHeight,
    }).then((canvas: HTMLCanvasElement) => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'px',
            format: [canvas.width, canvas.height]
        });
        pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
        pdf.save('chess-tournament-schedule.pdf');
    });
  };

  if (fullSchedule.length === 0) {
    return (
        <div className="bg-slate-800 rounded-lg p-6 shadow-lg">
            <h2 className="text-2xl font-bold mb-4 text-sky-400 flex items-center"><ListIcon />Full Tournament Schedule</h2>
            <p className="text-slate-400">Enter all player names to generate the full tournament schedule.</p>
        </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-lg p-6 shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-sky-400 flex items-center"><ListIcon />Full Tournament Schedule</h2>
        <button
            onClick={handleExportPdf}
            disabled={!librariesLoaded}
            className="bg-indigo-600 text-white font-bold py-2 px-3 rounded-lg hover:bg-indigo-500 transition-all duration-300 flex items-center text-sm disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed"
        >
            <ExportIcon />
            {librariesLoaded ? 'Export PDF' : 'Loading...'}
        </button>
      </div>
      <div ref={scheduleContainerRef} className="max-h-[26rem] overflow-y-auto pr-2">
        <div className="space-y-4 p-1">
            {fullSchedule.map((round, index) => (
                <div key={index} className={`p-3 rounded-lg transition-all border ${currentDay === index + 1 ? 'border-sky-500 bg-sky-900/40' : 'border-transparent bg-slate-700/50'}`}>
                <h3 className={`font-bold text-lg mb-2 ${currentDay === index + 1 ? 'text-sky-300' : 'text-slate-300'}`}>Day {index + 1}</h3>
                <ul className="space-y-1 text-sm text-slate-200">
                    {round.matches.map(match => (
                    <li key={match.id}>
                        <span>{match.player1.name}</span>
                        <span className="text-slate-500 mx-1">vs</span>
                        <span>{match.player2.name}</span>
                    </li>
                    ))}
                    <li className="text-slate-400 italic pt-1">{round.byePlayer.name} has a bye.</li>
                </ul>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default FullSchedule;