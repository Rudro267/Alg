import React, { useRef, useState, useEffect } from 'react';
import type { Round } from '../types';

// This is to inform TypeScript about the global variables that will be loaded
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
  const [libsState, setLibsState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');

  useEffect(() => {
    // Don't load libraries if there's no schedule to export
    if (libsState !== 'idle' || fullSchedule.length === 0) return;

    if (window.html2canvas && window.jspdf) {
        setLibsState('ready');
        return;
    }

    setLibsState('loading');

    const loadScript = (src: string): Promise<void> => {
        return new Promise((resolve, reject) => {
            if (document.querySelector(`script[src="${src}"]`)) {
                resolve();
                return;
            }
            const script = document.createElement('script');
            script.src = src;
            script.async = true;
            script.onload = () => resolve();
            script.onerror = (err) => reject(new Error(`Failed to load script: ${src}\n${err}`));
            document.body.appendChild(script);
        });
    };

    Promise.all([
        loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'),
        loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')
    ]).then(() => {
        // Poll to ensure libraries have attached to the window object
        let checks = 0;
        const interval = setInterval(() => {
            checks++;
            if (window.html2canvas && window.jspdf) {
                setLibsState('ready');
                clearInterval(interval);
            } else if (checks > 10) { // Give up after 2 seconds
                console.error("PDF libraries loaded but not initialized on window object.");
                setLibsState('error');
                clearInterval(interval);
            }
        }, 200);
    }).catch(error => {
        console.error(error);
        setLibsState('error');
    });

  }, [libsState, fullSchedule.length]);


  const handleExportPdf = () => {
    if (libsState !== 'ready' || !scheduleContainerRef.current) {
        console.error("Export function called but libraries are not ready.");
        return;
    }
    const { jsPDF } = window.jspdf;
    const input = scheduleContainerRef.current;

    window.html2canvas(input, { 
      scale: 2,
      backgroundColor: '#1e293b', // bg-slate-800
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

  const getButtonState = () => {
    switch(libsState) {
        case 'loading':
        case 'idle':
            return { text: 'Loading...', disabled: true };
        case 'error':
            return { text: 'Export Failed', disabled: true };
        case 'ready':
            return { text: 'Export PDF', disabled: false };
    }
  };

  if (fullSchedule.length === 0) {
    return (
        <div className="bg-slate-800 rounded-lg p-6 shadow-lg">
            <h2 className="text-2xl font-bold mb-4 text-sky-400 flex items-center"><ListIcon />Full Tournament Schedule</h2>
            <p className="text-slate-400">Enter all player names to generate the full tournament schedule.</p>
        </div>
    );
  }
  
  const buttonState = getButtonState();

  return (
    <div className="bg-slate-800 rounded-lg p-6 shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-sky-400 flex items-center"><ListIcon />Full Tournament Schedule</h2>
        <button
            onClick={handleExportPdf}
            disabled={buttonState.disabled}
            className="bg-indigo-600 text-white font-bold py-2 px-3 rounded-lg hover:bg-indigo-500 transition-all duration-300 flex items-center text-sm disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed"
        >
            <ExportIcon />
            {buttonState.text}
        </button>
      </div>
       {libsState === 'error' && <p className="text-xs text-red-400 text-right -mt-2 mb-2">Could not load PDF libraries. Please refresh.</p>}
      <div className="max-h-[26rem] overflow-y-auto pr-2">
        <div ref={scheduleContainerRef} className="space-y-4 p-1">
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