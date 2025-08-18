import React from 'react';
import { ChevronLeftIcon, GithubIcon, SettingsIcon } from './icons';

interface HeaderProps {
    title: string;
    onBack?: () => void;
    onNavigateToSettings?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ title, onBack, onNavigateToSettings }) => {
  return (
    <header className="flex items-center justify-between p-4 border-b border-zinc-200">
      {onBack ? (
         <button onClick={onBack} className="p-2 text-zinc-600 hover:text-zinc-900">
            <ChevronLeftIcon />
         </button>
      ) : (
        // Use settings button if it exists, otherwise a placeholder
        onNavigateToSettings ? (
            <button onClick={onNavigateToSettings} className="p-2 text-zinc-600 hover:text-zinc-900" aria-label="Settings">
                <SettingsIcon className="h-6 w-6" />
            </button>
        ) : <div className="w-9 h-9"></div>
      )}
      <h1 className="text-lg font-semibold text-zinc-800">{title}</h1>
      {onBack ? (
         <div className="w-9 h-9"></div> // Placeholder for spacing
      ) : (
        <a 
          href="https://github.com/dika-wahyudi" 
          target="_blank" 
          rel="noopener noreferrer"
          className="p-2 text-zinc-600 hover:text-zinc-900"
          aria-label="GitHub Repository"
        >
            <GithubIcon className="h-6 w-6" />
        </a>
      )}
    </header>
  );
};