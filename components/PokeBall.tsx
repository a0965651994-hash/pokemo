import React from 'react';
import { Ball, GamePhase, Pokemon } from '../types';

interface PokeBallProps {
  ball: Ball;
  phase: GamePhase;
  pokemon: Pokemon | null;
  onClick: (ballId: number) => void;
  isCorrect?: boolean;
}

const PokeBall: React.FC<PokeBallProps> = ({ ball, phase, pokemon, onClick, isCorrect }) => {
  // Calculate horizontal position based on slot (0, 1, 2)
  // We use percentage to be responsive: 16.6% (center of first third), 50%, 83.3%
  const positions = ['left-[10%] sm:left-[15%]', 'left-[50%] -translate-x-1/2', 'right-[10%] sm:right-[15%]'];
  const currentPositionClass = positions[ball.positionSlot] || positions[1];

  const canClick = phase === 'GUESSING';
  
  // Dynamic styles for interaction
  const cursorClass = canClick ? 'cursor-pointer hover:scale-105 active:scale-95' : 'cursor-default';
  const glowClass = canClick ? 'hover:drop-shadow-[0_0_15px_rgba(255,215,0,0.6)]' : '';

  // Reveal logic
  const showPokemon = (phase === 'SHOWING' || phase === 'REVEAL') && ball.hasPokemon;
  const isOpen = showPokemon;

  return (
    <div 
      className={`absolute top-1/4 w-24 h-40 sm:w-32 sm:h-48 flex flex-col items-center transition-all ease-in-out duration-500 ${currentPositionClass} ${cursorClass} ${glowClass}`}
      onClick={() => canClick && onClick(ball.id)}
    >
      {/* Pokémon Container (Behind the ball or peeking out) */}
      <div 
        className={`absolute top-0 transition-all duration-500 z-0 ${isOpen ? '-translate-y-12 sm:-translate-y-16 opacity-100 scale-100' : 'translate-y-0 opacity-0 scale-50'}`}
      >
        {pokemon && ball.hasPokemon && (
           <div className={`text-6xl sm:text-7xl filter drop-shadow-lg ${pokemon.color}`}>
             {pokemon.icon}
           </div>
        )}
      </div>

      {/* The Ball Itself */}
      <div className={`relative w-24 h-24 sm:w-32 sm:h-32 z-10 transition-transform duration-500 ${isOpen ? 'translate-y-4' : ''}`}>
        {/* Shadow */}
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-4 bg-black/20 rounded-full blur-sm"></div>

        {/* Top Half (Red) */}
        <div 
          className={`absolute w-full h-1/2 bg-gradient-to-br from-red-500 to-red-600 rounded-t-full border-4 border-black box-border transition-transform duration-500 origin-bottom ${isOpen ? '-rotate-[20deg] -translate-y-2' : ''}`}
        ></div>

        {/* Bottom Half (White) */}
        <div className="absolute bottom-0 w-full h-1/2 bg-gradient-to-br from-white to-gray-100 rounded-b-full border-4 border-black box-border"></div>

        {/* Center Black Line */}
        <div className="absolute top-1/2 left-0 w-full h-2 bg-black -translate-y-1/2"></div>

        {/* Center Button (The latch) */}
        <div className="absolute top-1/2 left-1/2 w-8 h-8 sm:w-10 sm:h-10 bg-white border-4 border-black rounded-full -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
            <div className={`w-3 h-3 sm:w-4 sm:h-4 rounded-full border border-gray-300 ${isOpen ? 'bg-green-400 animate-pulse' : 'bg-white'}`}></div>
        </div>
      </div>

      {/* The Word Label Box */}
      <div className={`mt-4 sm:mt-6 w-full bg-white border-2 border-slate-800 rounded-lg p-2 shadow-lg flex justify-center items-center transition-colors duration-300
        ${phase === 'REVEAL' && ball.hasPokemon ? 'bg-green-100 border-green-600 scale-110' : ''}
        ${phase === 'REVEAL' && !ball.hasPokemon && isCorrect === false ? 'bg-gray-200 opacity-50' : ''}
      `}>
        <span className="text-2xl sm:text-4xl font-bold text-slate-800 font-sans">{ball.label}</span>
      </div>
    </div>
  );
};

export default PokeBall;
