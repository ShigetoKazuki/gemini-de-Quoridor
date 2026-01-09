export type Position = {
  r: number;
  c: number;
};

export type WallOrientation = 'h' | 'v';

export type Wall = Position & {
  type: WallOrientation;
};

export type PlayerConfig = {
  id: number;
  color: string;
  start: Position;
  goalRow?: number;
  goalCol?: number;
  label: string;
  positionClass: string;
  rotateClass: string;
  boardOffset: string;
};

export type Player = PlayerConfig & Position & {
  wallsLeft: number;
};

export type PendingAction = 
  | { type: 'move'; r: number; c: number }
  | { type: 'wall'; r: number; c: number; orientation: WallOrientation };

export type Direction = { dr: number; dc: number };
