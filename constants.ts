import { Pokemon } from './types';

export const WORD_LIST = [
  '地', '化', '趣', '風', '箏', 
  '升', '神', '奇', '跑', '跳'
];

export const POKEMONS: Pokemon[] = [
  { id: 'pikachu', name: '皮卡丘', color: 'text-yellow-500', icon: '⚡' },
  { id: 'charmander', name: '小火龍', color: 'text-red-500', icon: '🔥' },
  { id: 'squirtle', name: '傑尼龜', color: 'text-blue-500', icon: '💧' },
];

export const SHUFFLE_DURATION_MS = 3500;
export const SHUFFLE_INTERVAL_MS = 500;
export const ANIMATION_SPEED_CLASS = 'duration-500';
