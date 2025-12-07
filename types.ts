export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER'
}

export interface Fruit {
  id: number;
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  emoji: string;
  speed: number;
  scoreValue: number;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  emoji: string;
  life: number; // 0-1 opacity/life
  dx: number;
  dy: number;
}
