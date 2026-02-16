
import React from 'react';
import { Card, Suit } from '../types';
import { SUIT_SYMBOLS, SUIT_COLORS } from '../constants.tsx';

// Added style property to allow inline styling for stacked card animations and positioning
interface PlayingCardProps {
  card: Card;
  isHidden?: boolean;
  onClick?: () => void;
  isPlayable?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const PlayingCard: React.FC<PlayingCardProps> = ({ 
  card, 
  isHidden = false, 
  onClick, 
  isPlayable = false,
  className = "",
  style 
}) => {
  if (isHidden) {
    return (
      <div 
        // Applying the style prop to the container to fix the TS error in App.tsx
        className={`w-16 h-24 sm:w-24 sm:h-36 rounded-lg bg-indigo-700 border-2 border-indigo-400 flex items-center justify-center shadow-lg transform transition-transform duration-300 hover:-translate-y-2 ${className}`}
        style={style}
      >
        <div className="w-full h-full p-2 flex items-center justify-center">
            <div className="w-full h-full border border-indigo-300/30 rounded-md bg-indigo-800 flex items-center justify-center">
                <i className="fas fa-crown text-indigo-200 opacity-20 text-3xl"></i>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      onClick={onClick}
      // Applying the style prop to the container to fix the TS error in App.tsx
      className={`
        w-16 h-24 sm:w-24 sm:h-36 rounded-lg bg-white border-2 flex flex-col justify-between p-1 sm:p-2 cursor-pointer shadow-md select-none relative group transition-all duration-300
        ${isPlayable ? 'border-yellow-400 hover:scale-110 ring-4 ring-yellow-400/20' : 'border-slate-300 grayscale-[0.3] opacity-90'}
        ${className}
      `}
      style={style}
    >
      <div className={`flex flex-col items-start leading-none ${SUIT_COLORS[card.suit]}`}>
        <span className="font-bold text-lg sm:text-xl">{card.rank}</span>
        <span className="text-sm sm:text-lg">{SUIT_SYMBOLS[card.suit]}</span>
      </div>
      
      <div className={`absolute inset-0 flex items-center justify-center pointer-events-none ${SUIT_COLORS[card.suit]}`}>
         <span className="text-3xl sm:text-5xl opacity-10">{SUIT_SYMBOLS[card.suit]}</span>
      </div>

      <div className={`flex flex-col items-end leading-none self-end rotate-180 ${SUIT_COLORS[card.suit]}`}>
        <span className="font-bold text-lg sm:text-xl">{card.rank}</span>
        <span className="text-sm sm:text-lg">{SUIT_SYMBOLS[card.suit]}</span>
      </div>
    </div>
  );
};

export default PlayingCard;
