export type GamePhase = 'IDLE' | 'SHOWING' | 'HIDING' | 'SHUFFLING' | 'GUESSING' | 'REVEAL';

export interface Pokemon {
  id: string;
  name: string;
  color: string;
  icon: string; // Emoji or SVG path identifier
}

export interface Ball {
  id: number;
  label: string;
  positionSlot: number; // 0, 1, or 2 (visual position on screen)
  hasPokemon: boolean;
}

export interface GameState {
  phase: GamePhase;
  score: number;
  streak: number;
  balls: Ball[];
  currentPokemon: Pokemon | null;
  message: string;
  lastPointsEarned: number;
}