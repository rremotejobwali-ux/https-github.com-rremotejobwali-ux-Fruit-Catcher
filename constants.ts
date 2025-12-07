export const BASKET_WIDTH_PERCENT = 18; // Width of basket in %
export const BASKET_HEIGHT_PERCENT = 8;
export const BASKET_Y_POSITION = 85; // Fixed Y position of basket (from top)

export const MAX_MISSES = 5;
export const INITIAL_SPAWN_RATE = 1000; // ms
export const MIN_SPAWN_RATE = 300; // ms

export const FRUIT_TYPES = [
  { emoji: '🍎', speed: 0.3, score: 1 },
  { emoji: '🍌', speed: 0.4, score: 2 },
  { emoji: '🍇', speed: 0.35, score: 1 },
  { emoji: '🍊', speed: 0.45, score: 3 },
  { emoji: '🍉', speed: 0.25, score: 1 },
  { emoji: '🍓', speed: 0.5, score: 5 },
  { emoji: '🍍', speed: 0.55, score: 5 },
];

// Difficulty scaling
export const SPEED_INCREMENT = 0.02;
export const SPAWN_RATE_DECREMENT = 20;
