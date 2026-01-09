import { BOARD_SIZE } from '../constants';
import { Player, Wall, Position } from '../types';

export const isWallBlocking = (r: number, c: number, r2: number, c2: number, walls: Wall[]): boolean => {
  if (c === c2) {
    // Vertical move, blocked by horizontal wall
    const rowMin = Math.min(r, r2);
    // A horizontal wall at (rowMin, c) blocks movement between (rowMin, c) and (rowMin+1, c)
    // It also blocks if the wall is at (rowMin, c-1) because walls are 2 units wide
    return walls.some(w => w.type === 'h' && w.r === rowMin && (w.c === c || w.c === c - 1));
  }
  if (r === r2) {
    // Horizontal move, blocked by vertical wall
    const colMin = Math.min(c, c2);
    return walls.some(w => w.type === 'v' && w.c === colMin && (w.r === r || w.r === r - 1));
  }
  return false;
};

export const getPlayerAt = (r: number, c: number, players: Player[]): Player | undefined => 
  players.find(p => p.r === r && p.c === c);

export const getValidMoves = (player: Player, allPlayers: Player[], walls: Wall[]): Position[] => {
  const moves: Position[] = [];
  const directions = [{ dr: -1, dc: 0 }, { dr: 1, dc: 0 }, { dr: 0, dc: -1 }, { dr: 0, dc: 1 }];

  directions.forEach(({ dr, dc }) => {
    const nr = player.r + dr;
    const nc = player.c + dc;

    // Board boundaries
    if (nr < 0 || nr >= BOARD_SIZE || nc < 0 || nc >= BOARD_SIZE) return;

    // Wall blocking immediate step
    if (isWallBlocking(player.r, player.c, nr, nc, walls)) return;

    const neighbor = getPlayerAt(nr, nc, allPlayers);
    if (neighbor) {
      // Jump logic
      const jumpR = nr + dr;
      const jumpC = nc + dc;
      let canJumpStraight = true;

      // Check boundaries and walls for straight jump
      if (
        jumpR < 0 || jumpR >= BOARD_SIZE || 
        jumpC < 0 || jumpC >= BOARD_SIZE || 
        isWallBlocking(nr, nc, jumpR, jumpC, walls) || 
        getPlayerAt(jumpR, jumpC, allPlayers)
      ) {
        canJumpStraight = false;
      }

      if (canJumpStraight) {
        moves.push({ r: jumpR, c: jumpC });
      } else {
        // Diagonal jump if straight jump is blocked
        const diagonals: {dr: number, dc: number}[] = [];
        if (dr !== 0) { // Moving vertically, check horizontal diagonals
          diagonals.push({ dr: 0, dc: -1 });
          diagonals.push({ dr: 0, dc: 1 });
        } else { // Moving horizontally, check vertical diagonals
          diagonals.push({ dr: -1, dc: 0 });
          diagonals.push({ dr: 1, dc: 0 });
        }

        diagonals.forEach(d => {
            const diagR = nr + d.dr;
            const diagC = nc + d.dc;
            if (
              diagR >= 0 && diagR < BOARD_SIZE && 
              diagC >= 0 && diagC < BOARD_SIZE &&
              !isWallBlocking(nr, nc, diagR, diagC, walls) && 
              !getPlayerAt(diagR, diagC, allPlayers)
            ) {
                moves.push({ r: diagR, c: diagC });
            }
        });
      }
    } else {
      moves.push({ r: nr, c: nc });
    }
  });
  return moves;
};

export const hasPathToGoal = (player: Player, walls: Wall[]): boolean => {
  const queue = [{ r: player.r, c: player.c }];
  const visited = new Set<string>();
  visited.add(`${player.r},${player.c}`);

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) break;
    const { r, c } = current;

    if (player.goalRow !== undefined && r === player.goalRow) return true;
    if (player.goalCol !== undefined && c === player.goalCol) return true;

    const directions = [{ dr: -1, dc: 0 }, { dr: 1, dc: 0 }, { dr: 0, dc: -1 }, { dr: 0, dc: 1 }];
    for (const { dr, dc } of directions) {
      const nr = r + dr;
      const nc = c + dc;

      if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
        if (!isWallBlocking(r, c, nr, nc, walls)) {
          const key = `${nr},${nc}`;
          if (!visited.has(key)) {
            visited.add(key);
            queue.push({ r: nr, c: nc });
          }
        }
      }
    }
  }
  return false;
};
