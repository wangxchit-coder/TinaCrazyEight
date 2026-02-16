
import { Card, Suit, Rank } from '../types';
import { SUITS, RANKS } from '../constants.tsx';

export const createDeck = (): Card[] => {
  const deck: Card[] = [];
  SUITS.forEach(suit => {
    RANKS.forEach(rank => {
      deck.push({ id: `${rank}-${suit}`, suit, rank });
    });
  });
  return deck;
};

export const shuffle = (deck: Card[]): Card[] => {
  const newDeck = [...deck];
  for (let i = newDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
  }
  return newDeck;
};

export const isValidMove = (card: Card, topCard: Card, activeSuit: Suit): boolean => {
  if (card.rank === '8') return true;
  return card.suit === activeSuit || card.rank === topCard.rank;
};

export const getAiMove = (hand: Card[], topCard: Card, activeSuit: Suit): Card | null => {
  // 1. Try to find a match that isn't an 8 first
  const normalMatches = hand.filter(c => c.rank !== '8' && (c.suit === activeSuit || c.rank === topCard.rank));
  if (normalMatches.length > 0) {
    // Basic AI strategy: play the card of a suit they have most of
    return normalMatches[Math.floor(Math.random() * normalMatches.length)];
  }

  // 2. Play an 8 if available
  const eights = hand.filter(c => c.rank === '8');
  if (eights.length > 0) return eights[0];

  return null;
};

export const getBestSuit = (hand: Card[]): Suit => {
  const counts: Record<Suit, number> = { hearts: 0, diamonds: 0, clubs: 0, spades: 0 };
  hand.forEach(c => counts[c.suit]++);
  
  let max = -1;
  let bestSuit: Suit = 'spades';
  (Object.keys(counts) as Suit[]).forEach(s => {
    if (counts[s] > max) {
      max = counts[s];
      bestSuit = s;
    }
  });
  return bestSuit;
};
