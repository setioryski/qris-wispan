import React from 'react';
import { ChevronLeftIcon, GithubIcon } from './icons';

interface HeaderProps {
    title: string;
    onBack?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ title, onBack }) => {
  return (
    <header className="flex items-center justify-center p-6 bg-blue-500 text-white text-center relative">
      {onBack && (
         <button onClick={onBack} className="absolute left-4 p-2 text-white hover:bg-white/20 rounded-full">
            <ChevronLeftIcon className="text-xl" />
         </button>
      )}
      <h1 className="text-2xl font-bold">{title}</h1>
      <a 
        href="https://github.com/dika-wahyudi" 
        target="_blank" 
        rel="noopener noreferrer"
        className="absolute right-4 p-2 text-white hover:bg-white/20 rounded-full"
        aria-label="GitHub Repository"
      >
          <GithubIcon className="text-2xl" />
      </a>
    </header>
  );
};