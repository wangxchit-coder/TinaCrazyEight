
import React from 'react';
import { Suit, Rank } from './types';

export const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
export const RANKS: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

// Changed JSX.Element to React.ReactElement to resolve "Cannot find namespace 'JSX'" error
export const SUIT_SYMBOLS: Record<Suit, React.ReactElement> = {
  hearts: <span className="text-red-500">♥</span>,
  diamonds: <span className="text-red-500">♦</span>,
  clubs: <span className="text-slate-200">♣</span>,
  spades: <span className="text-slate-200">♠</span>
};

export const SUIT_COLORS: Record<Suit, string> = {
  hearts: 'text-red-500',
  diamonds: 'text-red-500',
  clubs: 'text-slate-200',
  spades: 'text-slate-200'
};
