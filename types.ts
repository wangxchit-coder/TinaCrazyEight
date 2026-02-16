
export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
}

export type PlayerType = 'player' | 'ai';

export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  CHOOSING_SUIT = 'CHOOSING_SUIT',
  GAME_OVER = 'GAME_OVER'
}

export interface GameStatus {
  winner: PlayerType | null;
  message: string;
}
