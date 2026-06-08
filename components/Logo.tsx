
import React from 'react';

export const Logo: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={`flex items-center space-x-3 ${className}`}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-green-400">
            <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12.5 17H9V7H12.5C14.43 7 16 8.57 16 10.5C16 12.43 14.43 14 12.5 14H11V12H12.5C13.33 12 14 11.33 14 10.5C14 9.67 13.33 9 12.5 9H11V15H12.5C13.88 15 15 13.88 15 12.5V11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span className="text-2xl font-bold text-green-300">Rai AI</span>
    </div>
  );
};
