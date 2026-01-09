import React from 'react';
import { User, Check } from 'lucide-react';
import { Player, Wall, Position, PendingAction } from '../types';
import { BOARD_SIZE } from '../constants';
import { getPlayerAt } from '../utils/gameLogic';

interface BoardProps {
  players: Player[];
  walls: Wall[];
  pendingAction: PendingAction | null;
  turn: number;
  validMoves: Position[];
  onMoveInput: (r: number, c: number) => void;
  onGapClick: (r: number, c: number, type: 'h' | 'v') => void;
}

const Board: React.FC<BoardProps> = ({ 
  players, walls, pendingAction, turn, validMoves, onMoveInput, onGapClick 
}) => {
  
  const isCellValidMove = (r: number, c: number) => validMoves.some(m => m.r === r && m.c === c);

  // Constants for styling
  const GAP_SIZE = 12; // 12px thick walls
  const GAP_CLASS = 'gap-[12px]'; // Matches GAP_SIZE

  return (
    <div className={`bg-[#453225] rounded shadow-2xl p-[12px] w-full h-full relative grid grid-rows-9 ${GAP_CLASS} select-none ring-4 ring-[#2c1810]`}>
      {Array.from({ length: BOARD_SIZE }).map((_, r) => (
        <div key={`row-${r}`} className={`grid grid-cols-9 ${GAP_CLASS} h-full`}>
          {Array.from({ length: BOARD_SIZE }).map((_, c) => {
            const isPlayerHere = getPlayerAt(r, c, players);
            const isValidMove = isCellValidMove(r, c);
            const isPendingMove = pendingAction?.type === 'move' && pendingAction.r === r && pendingAction.c === c;
            
            const isPendingWallH = pendingAction?.type === 'wall' && pendingAction.orientation === 'h' && pendingAction.r === r && pendingAction.c === c;
            const isPendingWallV = pendingAction?.type === 'wall' && pendingAction.orientation === 'v' && pendingAction.r === r && pendingAction.c === c;

            // Determine Goal Cells for subtle coloring
            let isGoalCell = false;
            players.forEach(p => { 
                if ((p.goalRow === r) || (p.goalCol === c)) {
                    isGoalCell = true;
                } 
            });

            // Base Cell Style
            let cellClass = "bg-[#dcb386]"; // Basic wood color
            if (isGoalCell) cellClass = "bg-[#cda070]"; // Slightly darker for goal
            if (isPendingMove) cellClass = "bg-emerald-200 ring-inset ring-4 ring-emerald-500";
            
            const activePlayerId = players[turn]?.id;
            const isMyTurnHere = isPlayerHere && isPlayerHere.id === activePlayerId;

            return (
              <div key={`cell-${r}-${c}`} className="relative w-full h-full z-10">
                {/* Cell Content */}
                <div 
                  onClick={() => onMoveInput(r, c)}
                  className={`
                    w-full h-full rounded-[4px] flex items-center justify-center transition-all duration-200
                    ${cellClass}
                    ${isValidMove ? 'cursor-pointer hover:bg-emerald-100 hover:ring-4 hover:ring-emerald-400' : ''}
                    shadow-[inset_0_-2px_4px_rgba(0,0,0,0.1)]
                  `}
                >
                  {/* Valid Move Indicator */}
                  {isValidMove && !isPlayerHere && !isPendingMove && (
                    <div className="w-3 h-3 bg-emerald-600/40 rounded-full animate-pulse" />
                  )}

                  {/* Player Token */}
                  {isPlayerHere && (
                    <div className={`
                        w-[70%] h-[70%] rounded-full shadow-[0_4px_6px_rgba(0,0,0,0.4)] 
                        ${isPlayerHere.color} border-[3px] border-white 
                        flex items-center justify-center 
                        transition-all duration-300 transform
                        ${isMyTurnHere && !pendingAction ? 'animate-bounce' : ''}
                        ${pendingAction?.type === 'move' && activePlayerId === isPlayerHere.id ? 'opacity-40 scale-90 grayscale' : ''}
                    `}>
                      <User className="text-white w-[60%] h-[60%]" strokeWidth={2.5} />
                    </div>
                  )}

                  {/* Pending Move Indicator */}
                  {isPendingMove && <Check className="text-emerald-700 w-1/2 h-1/2 animate-bounce" strokeWidth={3} />}
                </div>

                {/* --- Wall Click Areas (Gaps) --- */}
                
                {/* Vertical Gap (Right of cell) */}
                {c < BOARD_SIZE - 1 && (
                  <div 
                    className="absolute top-0 z-30 cursor-pointer group flex justify-center"
                    style={{ 
                        right: `-${GAP_SIZE}px`, 
                        width: `${GAP_SIZE}px`, 
                        height: '100%' 
                    }}
                    onClick={() => r < BOARD_SIZE - 1 && onGapClick(r, c, 'v')}
                  >
                    {/* Hover Effect for Wall Placement */}
                    {!pendingAction && !walls.some(w => w.r === r && w.c === c && w.type === 'v') && (
                        <div className="hidden group-hover:block w-full h-full bg-white/40 rounded-sm" />
                    )}

                    {/* Placed Vertical Wall */}
                    {walls.some(w => w.type === 'v' && w.r === r && w.c === c) && (
                      <div 
                        className="absolute top-0 bg-white shadow-[2px_2px_4px_rgba(0,0,0,0.5)] rounded-[2px] pointer-events-none z-20"
                        style={{ width: '100%', height: `calc(200% + ${GAP_SIZE}px)` }} 
                      />
                    )}

                    {/* Pending Vertical Wall */}
                    {isPendingWallV && (
                      <div 
                        className="absolute top-0 bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.6)] rounded-[2px] pointer-events-none z-40 animate-pulse ring-1 ring-yellow-200" 
                        style={{ width: '100%', height: `calc(200% + ${GAP_SIZE}px)` }} 
                      />
                    )}
                  </div>
                )}

                {/* Horizontal Gap (Bottom of cell) */}
                {r < BOARD_SIZE - 1 && (
                  <div 
                    className="absolute left-0 z-30 cursor-pointer group flex flex-col justify-center"
                    style={{ 
                        bottom: `-${GAP_SIZE}px`, 
                        height: `${GAP_SIZE}px`, 
                        width: '100%' 
                    }}
                    onClick={() => c < BOARD_SIZE - 1 && onGapClick(r, c, 'h')}
                  >
                     {/* Hover Effect */}
                     {!pendingAction && !walls.some(w => w.r === r && w.c === c && w.type === 'h') && (
                        <div className="hidden group-hover:block w-full h-full bg-white/40 rounded-sm" />
                    )}

                    {/* Placed Horizontal Wall */}
                    {walls.some(w => w.type === 'h' && w.r === r && w.c === c) && (
                      <div 
                        className="absolute left-0 bg-white shadow-[2px_2px_4px_rgba(0,0,0,0.5)] rounded-[2px] pointer-events-none z-20"
                        style={{ height: '100%', width: `calc(200% + ${GAP_SIZE}px)` }}
                       />
                    )}

                    {/* Pending Horizontal Wall */}
                    {isPendingWallH && (
                      <div 
                        className="absolute left-0 bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.6)] rounded-[2px] pointer-events-none z-40 animate-pulse ring-1 ring-yellow-200"
                        style={{ height: '100%', width: `calc(200% + ${GAP_SIZE}px)` }}
                      />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default Board;