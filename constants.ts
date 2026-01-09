import { PlayerConfig } from './types';

export const BOARD_SIZE = 9;
export const INITIAL_WALLS_2P = 10;
export const INITIAL_WALLS_4P = 5;

export const PLAYER_CONFIGS: Record<number, PlayerConfig[]> = {
  2: [
    { 
      id: 0, 
      color: 'bg-red-500', 
      start: { r: 8, c: 4 }, 
      goalRow: 0, 
      label: 'Player 1', 
      positionClass: 'bottom-2 left-1/2 -translate-x-1/2', 
      rotateClass: 'rotate-0', 
      boardOffset: '' 
    },
    { 
      id: 1, 
      color: 'bg-blue-500', 
      start: { r: 0, c: 4 }, 
      goalRow: 8, 
      label: 'Player 2', 
      positionClass: 'top-2 left-1/2 -translate-x-1/2', 
      rotateClass: 'rotate-180', 
      boardOffset: '' 
    },
  ],
  4: [
    { 
      id: 0, 
      color: 'bg-red-500', 
      start: { r: 8, c: 4 }, 
      goalRow: 0, 
      label: 'P1', 
      positionClass: 'bottom-2 left-1/2 -translate-x-1/2', 
      rotateClass: 'rotate-0', 
      boardOffset: '' 
    },
    { 
      id: 1, 
      color: 'bg-blue-500', 
      start: { r: 4, c: 0 }, 
      goalCol: 8, 
      label: 'P2', 
      positionClass: 'left-2 top-1/2 -translate-y-1/2', 
      rotateClass: 'rotate-90', 
      boardOffset: '' 
    },
    { 
      id: 2, 
      color: 'bg-green-500', 
      start: { r: 0, c: 4 }, 
      goalRow: 8, 
      label: 'P3', 
      positionClass: 'top-2 left-1/2 -translate-x-1/2', 
      rotateClass: 'rotate-180', 
      boardOffset: '' 
    },
    { 
      id: 3, 
      color: 'bg-yellow-500', 
      start: { r: 4, c: 8 }, 
      goalCol: 0, 
      label: 'P4', 
      positionClass: 'right-2 top-1/2 -translate-y-1/2', 
      rotateClass: '-rotate-90', 
      boardOffset: '' 
    },
  ]
};