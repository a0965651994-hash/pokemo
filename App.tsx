import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameState, Ball, Pokemon } from './types';
import { WORD_LIST, POKEMONS, SHUFFLE_DURATION_MS, SHUFFLE_INTERVAL_MS } from './constants';
import PokeBall from './components/PokeBall';
import { RefreshCcw, Trophy, Star, Volume2 } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    phase: 'IDLE',
    score: 0,
    streak: 0,
    balls: [],
    currentPokemon: null,
    message: '準備好了嗎？',
    lastPointsEarned: 0,
  });

  const [hasUserGuessed, setHasUserGuessed] = useState(false);
  const shuffleTimerRef = useRef<number | null>(null);
  const totalShuffleTimeRef = useRef<number>(0);

  // Initialize Sound using Web Audio API
  const playSound = useCallback((type: 'win' | 'pop' | 'shuffle' | 'wrong') => {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;

    const ctx = new AudioContext();
    const now = ctx.currentTime;

    const createOscillator = (freq: number, type: OscillatorType, duration: number, startTime: number = now) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      return { osc, gain };
    };

    switch (type) {
      case 'pop':
        const { osc: popOsc, gain: popGain } = createOscillator(800, 'sine', 0.1);
        popGain.gain.setValueAtTime(0.1, now);
        popGain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        popOsc.frequency.exponentialRampToValueAtTime(400, now + 0.1);
        popOsc.start(now);
        popOsc.stop(now + 0.1);
        break;

      case 'shuffle':
        const { osc: shufOsc, gain: shufGain } = createOscillator(300, 'triangle', 0.15);
        shufGain.gain.setValueAtTime(0.05, now);
        shufGain.gain.linearRampToValueAtTime(0, now + 0.15);
        shufOsc.frequency.linearRampToValueAtTime(600, now + 0.15);
        shufOsc.start(now);
        shufOsc.stop(now + 0.15);
        break;

      case 'win':
        // C Major Arpeggio: C4, E4, G4, C5
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
          const startTime = now + i * 0.1;
          const { osc, gain } = createOscillator(freq, 'sine', 0.3, startTime);
          gain.gain.setValueAtTime(0.1, startTime);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.3);
          osc.start(startTime);
          osc.stop(startTime + 0.3);
        });
        break;

      case 'wrong':
        const { osc: failOsc, gain: failGain } = createOscillator(150, 'sawtooth', 0.4);
        failGain.gain.setValueAtTime(0.1, now);
        failGain.gain.linearRampToValueAtTime(0, now + 0.4);
        failOsc.frequency.linearRampToValueAtTime(50, now + 0.4);
        failOsc.start(now);
        failOsc.stop(now + 0.4);
        break;
    }
  }, []);

  const getRandomWords = (count: number) => {
    const shuffled = [...WORD_LIST].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  };

  const initializeRound = () => {
    const selectedWords = getRandomWords(3);
    const targetBallIndex = Math.floor(Math.random() * 3);
    const randomPokemon = POKEMONS[Math.floor(Math.random() * POKEMONS.length)];

    const newBalls: Ball[] = [0, 1, 2].map((id) => ({
      id,
      label: selectedWords[id],
      positionSlot: id,
      hasPokemon: id === targetBallIndex,
    }));

    setGameState((prev) => ({
      ...prev,
      phase: 'SHOWING',
      balls: newBalls,
      currentPokemon: randomPokemon,
      message: `${randomPokemon.name} 藏在哪個字裡？`,
      lastPointsEarned: 0,
    }));

    playSound('pop');

    // Sequence: Showing -> Hiding -> Shuffling
    setTimeout(() => {
      setGameState((prev) => ({ ...prev, phase: 'HIDING', message: '躲起來了...' }));
      
      setTimeout(() => {
        startShuffling();
      }, 1000);
    }, 2000);
  };

  const startShuffling = () => {
    setGameState((prev) => ({ ...prev, phase: 'SHUFFLING', message: '仔細看喔！' }));
    playSound('shuffle');
    totalShuffleTimeRef.current = 0;

    const performSwap = () => {
      setGameState((prev) => {
        const slots = [0, 1, 2];
        const indexA = Math.floor(Math.random() * slots.length);
        let indexB = Math.floor(Math.random() * slots.length);
        while (indexA === indexB) {
          indexB = Math.floor(Math.random() * slots.length);
        }

        // Deep copy balls
        const newBalls = prev.balls.map(b => ({...b}));
        
        // Find balls in the selected slots
        const ballA = newBalls.find(b => b.positionSlot === slots[indexA]);
        const ballB = newBalls.find(b => b.positionSlot === slots[indexB]);

        if (ballA && ballB) {
          const tempSlot = ballA.positionSlot;
          ballA.positionSlot = ballB.positionSlot;
          ballB.positionSlot = tempSlot;
        }

        return { ...prev, balls: newBalls };
      });
      // Play shuffle sound on every significant swap cluster or just start
      // To avoid chaos, we play a softer sound here or rely on the loop start
    };

    // Initial Swap
    performSwap();

    // Set Interval
    shuffleTimerRef.current = window.setInterval(() => {
      totalShuffleTimeRef.current += SHUFFLE_INTERVAL_MS;
      if (totalShuffleTimeRef.current >= SHUFFLE_DURATION_MS) {
        stopShuffling();
      } else {
        performSwap();
        playSound('shuffle'); // Play sound on each swap
      }
    }, SHUFFLE_INTERVAL_MS);
  };

  const stopShuffling = () => {
    if (shuffleTimerRef.current) {
      clearInterval(shuffleTimerRef.current);
      shuffleTimerRef.current = null;
    }
    setGameState((prev) => ({ ...prev, phase: 'GUESSING', message: '猜猜看，他在哪裡？' }));
  };

  const handleBallClick = (ballId: number) => {
    if (gameState.phase !== 'GUESSING' || hasUserGuessed) return;

    setHasUserGuessed(true);
    const clickedBall = gameState.balls.find((b) => b.id === ballId);
    
    if (!clickedBall) return;

    if (clickedBall.hasPokemon) {
      // Correct!
      const points = Math.floor(Math.random() * 3) + 1; // 1 to 3 points
      playSound('win');
      setGameState((prev) => ({
        ...prev,
        phase: 'REVEAL',
        score: prev.score + points,
        streak: prev.streak + 1,
        message: `答對了！加 ${points} 分！`,
        lastPointsEarned: points,
      }));
    } else {
      // Incorrect
      playSound('wrong');
      setGameState((prev) => ({
        ...prev,
        phase: 'REVEAL',
        streak: 0,
        message: `哎呀，猜錯了！是「${prev.balls.find(b => b.hasPokemon)?.label}」才對。`,
        lastPointsEarned: 0,
      }));
    }
  };

  const handleNextRound = () => {
    setHasUserGuessed(false);
    initializeRound();
  };

  useEffect(() => {
    return () => {
      if (shuffleTimerRef.current) clearInterval(shuffleTimerRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-100 to-green-100 flex flex-col items-center select-none overflow-hidden">
      
      {/* Header / Scoreboard */}
      <header className="w-full max-w-4xl p-4 flex justify-between items-center z-50">
        <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-full shadow-md">
          <Trophy className="text-yellow-500 w-6 h-6" />
          <span className="font-bold text-xl text-slate-700">{gameState.score} 分</span>
        </div>
        
        <h1 className="hidden sm:block text-2xl font-bold text-slate-700 tracking-wider">
          神奇寶貝躲貓貓
        </h1>

        <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-full shadow-md">
          <Star className="text-orange-400 w-6 h-6" />
          <span className="font-bold text-xl text-slate-700">連對: {gameState.streak}</span>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="flex-1 w-full max-w-4xl relative flex flex-col items-center justify-center">
        
        {/* Helper Message */}
        <div className={`mb-8 transition-all duration-300 transform ${gameState.phase === 'SHUFFLING' ? 'scale-110' : 'scale-100'}`}>
          <div className="bg-white/80 backdrop-blur-sm px-8 py-4 rounded-2xl shadow-lg border-2 border-blue-200">
            <h2 className="text-2xl sm:text-3xl font-bold text-center text-slate-800">
              {gameState.message}
            </h2>
          </div>
        </div>

        {/* Game Container */}
        <div className="relative w-full h-[400px] flex justify-center">
          {/* Start Screen Overlay */}
          {gameState.phase === 'IDLE' && (
             <div className="absolute inset-0 flex items-center justify-center z-40">
                <button 
                  onClick={initializeRound}
                  className="bg-yellow-400 hover:bg-yellow-300 text-slate-900 text-2xl font-bold py-4 px-12 rounded-full shadow-[0_6px_0_rgb(180,83,9)] hover:shadow-[0_4px_0_rgb(180,83,9)] active:shadow-none active:translate-y-1 transition-all flex items-center gap-3 animate-bounce"
                >
                  <span className="text-3xl">🎮</span> 開始遊戲
                </button>
             </div>
          )}

          {/* Balls Layer */}
          <div className="w-full h-full relative max-w-2xl mx-auto">
            {gameState.balls.map((ball) => (
              <PokeBall 
                key={ball.id} 
                ball={ball} 
                phase={gameState.phase} 
                pokemon={gameState.currentPokemon}
                onClick={handleBallClick}
                isCorrect={gameState.balls.find(b => b.hasPokemon)?.id === ball.id && hasUserGuessed}
              />
            ))}
          </div>
        </div>

        {/* Next Round Button / Result Actions */}
        {gameState.phase === 'REVEAL' && (
          <div className="mt-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
             <button 
                onClick={handleNextRound}
                className="bg-blue-500 hover:bg-blue-400 text-white text-xl font-bold py-3 px-8 rounded-full shadow-[0_4px_0_rgb(29,78,216)] active:shadow-none active:translate-y-1 transition-all flex items-center gap-2"
              >
                <RefreshCcw className="w-6 h-6" />
                下一題
              </button>
          </div>
        )}
      </main>

      {/* Footer Instructions */}
      <footer className="w-full p-4 text-center text-slate-500 text-sm">
        <p>觀察文字和寶貝球的移動，找出躲起來的寶可夢！</p>
        <div className="flex justify-center gap-4 mt-2">
            {WORD_LIST.map(char => (
                <span key={char} className="bg-white/50 px-2 rounded">{char}</span>
            ))}
        </div>
      </footer>

      {/* Victory Particles (Simple CSS implementation) */}
      {gameState.phase === 'REVEAL' && gameState.lastPointsEarned > 0 && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
             {[...Array(20)].map((_, i) => (
                <div 
                  key={i}
                  className="absolute animate-ping opacity-75"
                  style={{
                    left: `${50 + (Math.random() * 40 - 20)}%`,
                    top: `${40 + (Math.random() * 40 - 20)}%`,
                    animationDuration: `${0.5 + Math.random()}s`,
                    fontSize: '2rem'
                  }}
                >
                  ✨
                </div>
             ))}
        </div>
      )}
    </div>
  );
};

export default App;