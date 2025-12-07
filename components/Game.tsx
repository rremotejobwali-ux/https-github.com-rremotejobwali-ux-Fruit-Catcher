import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Fruit, GameState, Particle } from '../types';
import { 
  BASKET_WIDTH_PERCENT, 
  BASKET_Y_POSITION, 
  FRUIT_TYPES, 
  MAX_MISSES, 
  INITIAL_SPAWN_RATE,
  MIN_SPAWN_RATE,
  SPEED_INCREMENT,
  SPAWN_RATE_DECREMENT,
  BASKET_HEIGHT_PERCENT
} from '../constants';
import { ShoppingBasket, Heart } from 'lucide-react';

interface GameProps {
  onGameOver: (score: number) => void;
}

export const Game: React.FC<GameProps> = ({ onGameOver }) => {
  // Game State
  const [basketX, setBasketX] = useState(50); // Center percentage
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState(0);
  const [fruits, setFruits] = useState<Fruit[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);

  // Refs for loop optimization (to avoid stale closures in interval/frame)
  const scoreRef = useRef(0);
  const missedRef = useRef(0);
  const fruitsRef = useRef<Fruit[]>([]);
  const lastSpawnTime = useRef(0);
  const spawnRate = useRef(INITIAL_SPAWN_RATE);
  const difficultyMultiplier = useRef(1);
  const requestRef = useRef<number>();
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync refs with state for UI rendering
  useEffect(() => {
    scoreRef.current = score;
    missedRef.current = missed;
  }, [score, missed]);

  // Input Handling: Mouse/Touch Move
  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    // Constrain within 0 to 100 percent, accounting for basket width half
    let percent = (x / rect.width) * 100;
    
    // Clamp so basket stays fully on screen (mostly)
    const halfBasket = BASKET_WIDTH_PERCENT / 2;
    if (percent < halfBasket) percent = halfBasket;
    if (percent > 100 - halfBasket) percent = 100 - halfBasket;
    
    setBasketX(percent);
  }, []);

  const onMouseMove = (e: React.MouseEvent) => handleMove(e.clientX);
  const onTouchMove = (e: React.TouchEvent) => handleMove(e.touches[0].clientX);

  // Input Handling: Keyboard
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setBasketX(prev => {
        let newX = prev;
        if (e.key === 'ArrowLeft') newX -= 5;
        if (e.key === 'ArrowRight') newX += 5;
        
        const halfBasket = BASKET_WIDTH_PERCENT / 2;
        if (newX < halfBasket) return halfBasket;
        if (newX > 100 - halfBasket) return 100 - halfBasket;
        return newX;
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Particle System
  const spawnParticles = (x: number, y: number, emoji: string) => {
    const newParticles: Particle[] = [];
    for (let i = 0; i < 5; i++) {
      newParticles.push({
        id: Math.random(),
        x,
        y,
        emoji,
        life: 1.0,
        dx: (Math.random() - 0.5) * 1, // Random spread X
        dy: (Math.random() - 1) * 1,   // Upward burst Y
      });
    }
    setParticles(prev => [...prev, ...newParticles]);
  };

  // Main Game Loop
  const updateGame = useCallback((time: number) => {
    // 1. Spawning Logic
    if (time - lastSpawnTime.current > spawnRate.current) {
      const type = FRUIT_TYPES[Math.floor(Math.random() * FRUIT_TYPES.length)];
      const newFruit: Fruit = {
        id: time,
        x: Math.random() * 90 + 5, // Avoid extreme edges
        y: -10, // Start above screen
        emoji: type.emoji,
        speed: type.speed * difficultyMultiplier.current,
        scoreValue: type.score
      };
      
      fruitsRef.current.push(newFruit);
      lastSpawnTime.current = time;
      
      // Increase difficulty slightly
      if (spawnRate.current > MIN_SPAWN_RATE) {
        spawnRate.current -= SPAWN_RATE_DECREMENT * 0.1;
      }
      difficultyMultiplier.current += 0.001; 
    }

    // 2. Update Fruits Position
    const currentFruits = fruitsRef.current;
    const remainingFruits: Fruit[] = [];
    let newScore = scoreRef.current;
    let newMissed = missedRef.current;
    let scoreChanged = false;
    let missedChanged = false;

    // We define basket collision box
    // Basket X is center, so left is basketX - width/2
    const basketLeft = basketX - (BASKET_WIDTH_PERCENT / 2);
    const basketRight = basketX + (BASKET_WIDTH_PERCENT / 2);
    const basketTop = BASKET_Y_POSITION;
    const basketBottom = BASKET_Y_POSITION + BASKET_HEIGHT_PERCENT;

    for (const fruit of currentFruits) {
      // Move fruit
      fruit.y += fruit.speed;

      // Collision Detection
      // Simple AABB (Axis-Aligned Bounding Box) logic in percentages
      // Fruit is approx 5% width/height for hit area calculation
      const fruitSize = 5; 
      const fruitLeft = fruit.x - fruitSize / 2;
      const fruitRight = fruit.x + fruitSize / 2;
      const fruitBottom = fruit.y + fruitSize;

      let caught = false;

      // Check if fruit is at basket level
      if (fruitBottom >= basketTop && fruit.y < basketBottom) {
        // Check horizontal overlap
        if (fruitRight > basketLeft && fruitLeft < basketRight) {
            caught = true;
            newScore += fruit.scoreValue;
            scoreChanged = true;
            spawnParticles(fruit.x, fruit.y, fruit.emoji);
        }
      }

      if (caught) {
        // Fruit removed (not added to remaining)
        continue;
      }

      // Check Missed
      if (fruit.y > 105) { // Below screen
        newMissed += 1;
        missedChanged = true;
        // Fruit removed
        continue;
      }

      remainingFruits.push(fruit);
    }

    fruitsRef.current = remainingFruits;

    // Update Particles
    setParticles(prev => prev.filter(p => p.life > 0).map(p => ({
      ...p,
      x: p.x + p.dx,
      y: p.y + p.dy,
      life: p.life - 0.05
    })));

    // State Updates
    if (scoreChanged) setScore(newScore);
    if (missedChanged) {
      setMissed(newMissed);
      if (newMissed >= MAX_MISSES) {
        onGameOver(newScore);
        return; // Stop loop
      }
    }
    
    // Always update fruit visual state
    setFruits([...fruitsRef.current]);

    requestRef.current = requestAnimationFrame(updateGame);
  }, [basketX, onGameOver]);

  // Start Loop
  useEffect(() => {
    requestRef.current = requestAnimationFrame(updateGame);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [updateGame]);

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full overflow-hidden bg-gradient-to-b from-sky-300 to-sky-100 cursor-none touch-none"
      onMouseMove={onMouseMove}
      onTouchMove={onTouchMove}
    >
      {/* HUD */}
      <div className="absolute top-4 left-4 z-20 flex gap-4">
        <div className="bg-white/80 backdrop-blur-sm px-4 py-2 rounded-xl shadow-lg border border-white/50 text-slate-800 font-bold text-xl">
          Score: <span className="text-pink-600">{score}</span>
        </div>
      </div>
      
      <div className="absolute top-4 right-4 z-20 flex gap-1">
        {Array.from({ length: MAX_MISSES }).map((_, i) => (
          <Heart 
            key={i} 
            className={`w-8 h-8 transition-colors duration-300 ${i < (MAX_MISSES - missed) ? 'text-red-500 fill-red-500' : 'text-gray-400 fill-gray-300'}`} 
          />
        ))}
      </div>

      {/* Guide Text for first few seconds */}
      {score < 5 && (
        <div className="absolute top-1/4 left-1/2 transform -translate-x-1/2 text-slate-600/50 text-2xl font-bold animate-pulse pointer-events-none select-none text-center">
          Move Basket to Catch!
        </div>
      )}

      {/* Particles */}
      {particles.map(p => (
        <div
          key={p.id}
          className="absolute text-2xl pointer-events-none"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            opacity: p.life,
            transform: `scale(${p.life})`
          }}
        >
          {p.emoji}
        </div>
      ))}

      {/* Fruits */}
      {fruits.map(fruit => (
        <div
          key={fruit.id}
          className="absolute text-4xl transform -translate-x-1/2 -translate-y-1/2 pointer-events-none drop-shadow-md"
          style={{
            left: `${fruit.x}%`,
            top: `${fruit.y}%`,
          }}
        >
          {fruit.emoji}
        </div>
      ))}

      {/* Basket */}
      <div 
        className="absolute transform -translate-x-1/2 pointer-events-none transition-transform duration-75"
        style={{
          left: `${basketX}%`,
          top: `${BASKET_Y_POSITION}%`,
          width: `${BASKET_WIDTH_PERCENT}%`,
          height: `${BASKET_HEIGHT_PERCENT}%`,
        }}
      >
         <div className="w-full h-full relative">
            <ShoppingBasket className="w-full h-full text-amber-700" strokeWidth={1.5} />
            {/* Basket Net/Interior styling */}
            <div className="absolute top-2 left-2 right-2 bottom-2 bg-amber-200/50 rounded-b-xl -z-10 border-2 border-amber-700/20 border-dashed"></div>
         </div>
      </div>

      {/* Ground */}
      <div className="absolute bottom-0 w-full h-[10%] bg-gradient-to-t from-green-500 to-green-400 border-t-4 border-green-600"></div>
    </div>
  );
};