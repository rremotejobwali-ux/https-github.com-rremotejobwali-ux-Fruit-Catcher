import React, { useState } from 'react';
import { Game } from './components/Game';
import { Button } from './components/Button';
import { GameState } from './types';
import { Play, RotateCcw, Trophy, ShoppingBasket } from 'lucide-react';

export default function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [finalScore, setFinalScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('fruit-catcher-highscore');
    return saved ? parseInt(saved, 10) : 0;
  });

  const startGame = () => {
    setGameState(GameState.PLAYING);
  };

  const handleGameOver = (score: number) => {
    setFinalScore(score);
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('fruit-catcher-highscore', score.toString());
    }
    setGameState(GameState.GAME_OVER);
  };

  return (
    <div className="w-full h-screen bg-slate-900 flex items-center justify-center overflow-hidden">
      <div className="relative w-full max-w-2xl h-full sm:h-[90vh] bg-white sm:rounded-3xl shadow-2xl overflow-hidden border-4 border-slate-800">
        
        {/* Start Screen */}
        {gameState === GameState.START && (
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 flex flex-col items-center justify-center text-white z-50 p-6 space-y-8">
            <div className="bg-white/10 p-8 rounded-full mb-4 animate-bounce">
              <ShoppingBasket size={80} className="text-yellow-300" />
            </div>
            <h1 className="text-5xl md:text-6xl font-black tracking-tight text-center drop-shadow-lg">
              FRUIT<br /><span className="text-yellow-300">CATCHER</span>
            </h1>
            
            <div className="bg-white/20 backdrop-blur-md rounded-xl p-6 text-center max-w-md">
               <p className="text-lg mb-4">Move your basket to catch the falling fruit!</p>
               <div className="flex items-center justify-center gap-4 text-sm font-semibold opacity-90">
                 <span className="bg-black/30 px-3 py-1 rounded">Mouse</span>
                 <span className="bg-black/30 px-3 py-1 rounded">Touch</span>
                 <span className="bg-black/30 px-3 py-1 rounded">Arrows</span>
               </div>
            </div>

            <Button onClick={startGame} className="flex items-center gap-3 text-xl px-12 py-4">
              <Play fill="currentColor" /> PLAY NOW
            </Button>
            
            {highScore > 0 && (
              <div className="flex items-center gap-2 text-yellow-200 mt-4">
                <Trophy size={20} /> High Score: {highScore}
              </div>
            )}
          </div>
        )}

        {/* Game Screen */}
        {gameState === GameState.PLAYING && (
          <Game onGameOver={handleGameOver} />
        )}

        {/* Game Over Screen */}
        {gameState === GameState.GAME_OVER && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center text-white z-50 p-6 space-y-6 animate-in fade-in duration-300">
            <h2 className="text-5xl font-black text-red-500 drop-shadow-md mb-2">GAME OVER</h2>
            
            <div className="bg-white/10 p-8 rounded-2xl border border-white/20 w-full max-w-sm text-center">
              <div className="text-sm text-gray-300 uppercase tracking-widest mb-1">Score</div>
              <div className="text-6xl font-bold text-white mb-6">{finalScore}</div>
              
              {finalScore === highScore && finalScore > 0 && (
                <div className="inline-block bg-yellow-400 text-yellow-900 px-4 py-1 rounded-full font-bold text-sm mb-4 animate-pulse">
                  NEW HIGH SCORE! 🏆
                </div>
              )}
              
              <div className="flex flex-col gap-2 border-t border-white/10 pt-4">
                <div className="flex justify-between text-gray-400">
                   <span>Best Score</span>
                   <span className="text-white font-mono">{highScore}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-4">
               <Button onClick={startGame} className="flex items-center gap-2">
                 <RotateCcw size={20} /> Try Again
               </Button>
               <Button variant="secondary" onClick={() => setGameState(GameState.START)}>
                 Home
               </Button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}