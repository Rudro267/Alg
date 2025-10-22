
import React, { useState } from 'react';

interface AlgorithmDisplayProps {
  rustCode: string;
  isLoading: boolean;
  error: string | null;
}

const CodeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-sky-400 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 01-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);

const ClipboardIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
        <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
    </svg>
);

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
    </svg>
);

const AlgorithmDisplay: React.FC<AlgorithmDisplayProps> = ({ rustCode, isLoading, error }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(rustCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-800 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-sky-400 flex items-center p-6 border-b border-slate-700">
        <CodeIcon /> AI-Generated Rust Algorithm
      </h2>
      <div className="relative p-6">
        {isLoading && (
          <div className="flex items-center justify-center h-64">
             <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-sky-500"></div>
          </div>
        )}
        {error && <div className="text-red-400 bg-red-500/10 p-4 rounded-md">{error}</div>}
        {!isLoading && !error && rustCode && (
          <>
            <button
              onClick={handleCopy}
              className="absolute top-8 right-8 bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-2 rounded-md transition duration-200 flex items-center"
            >
              {copied ? <CheckIcon/> : <ClipboardIcon/>}
            </button>
            <pre className="bg-slate-900/70 rounded-md p-4 overflow-x-auto text-sm">
              <code className="language-rust text-sky-300">{rustCode}</code>
            </pre>
          </>
        )}
      </div>
    </div>
  );
};

export default AlgorithmDisplay;
