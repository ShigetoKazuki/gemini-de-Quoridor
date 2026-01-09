import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Users, AlertTriangle, Info } from 'lucide-react';
import { BOARD_SIZE, INITIAL_WALLS_2P, INITIAL_WALLS_4P, PLAYER_CONFIGS } from './constants';
import { Player, Wall, PendingAction, WallOrientation, Direction } from './types';
import { getValidMoves, hasPathToGoal } from './utils/gameLogic';
import Board from './components/Board';
import ControlPanel from './components/ControlPanel';

export default function App() {
  const [numPlayers, setNumPlayers] = useState<2 | 4>(2);
  const [players, setPlayers] = useState<Player[]>([]);
  const [walls, setWalls] = useState<Wall[]>([]); 
  const [turn, setTurn] = useState(0);
  const [winner, setWinner] = useState<number | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [showRules, setShowRules] = useState(false);

  // Initialize Game
  const initGame = useCallback((n: 2 | 4) => {
    const configs = PLAYER_CONFIGS[n];
    const initialWalls = n === 2 ? INITIAL_WALLS_2P : INITIAL_WALLS_4P;
    
    // Deep copy configs and add mutable state
    const newPlayers: Player[] = configs.map(cfg => ({ 
      ...cfg, 
      r: cfg.start.r, 
      c: cfg.start.c, 
      wallsLeft: initialWalls 
    }));
    
    setPlayers(newPlayers);
    setWalls([]);
    setTurn(0);
    setWinner(null);
    setPendingAction(null);
    setErrorMsg("");
  }, []);

  useEffect(() => { initGame(numPlayers); }, [numPlayers, initGame]);

  // --- Actions ---

  const handleMoveInput = (r: number, c: number) => {
    if (winner !== null || players.length === 0) return;
    const currentPlayer = players[turn];
    const validMoves = getValidMoves(currentPlayer, players, walls);
    
    if (validMoves.some(m => m.r === r && m.c === c)) {
        setPendingAction({ type: 'move', r, c });
        setErrorMsg("");
    }
  };

  const handleGapClick = (r: number, c: number, type: WallOrientation) => {
    if (winner !== null || players.length === 0) return;
    const currentPlayer = players[turn];
    if (currentPlayer.wallsLeft <= 0) {
        showError("No walls left!");
        return;
    }

    // Basic overlap check
    let isInvalid = false;
    // Check direct overlap
    if (walls.some(w => w.r === r && w.c === c)) isInvalid = true;
    
    // Check overlap with existing horizontal walls (cannot place H if it overlaps another H or crosses a V center)
    if (type === 'h') {
       if (walls.some(w => w.type === 'h' && w.r === r && (w.c === c || w.c === c - 1 || w.c === c + 1))) isInvalid = true;
    } 
    if (type === 'v') {
       if (walls.some(w => w.type === 'v' && w.c === c && (w.r === r || w.r === r - 1 || w.r === r + 1))) isInvalid = true;
    }

    if (isInvalid) {
        showError("Cannot place here");
        return;
    }

    // Toggle orientation if clicking same spot
    if (pendingAction?.type === 'wall' && pendingAction.r === r && pendingAction.c === c) {
        const newType = pendingAction.orientation === 'h' ? 'v' : 'h';
        setPendingAction({ type: 'wall', r, c, orientation: newType });
    } else {
        setPendingAction({ type: 'wall', r, c, orientation: type });
    }
    setErrorMsg("");
  };

  const handleWallNudge = ({ dr, dc }: Direction) => {
    if (!pendingAction || pendingAction.type !== 'wall') return;
    const { r, c, orientation } = pendingAction;
    const newR = r + dr;
    const newC = c + dc;

    // Bounds check
    if (newR < 0 || newR >= BOARD_SIZE - 1 || newC < 0 || newC >= BOARD_SIZE - 1) return;

    // Validation check for new position
    let isInvalid = false;
    if (walls.some(w => w.r === newR && w.c === newC)) isInvalid = true;
    if (orientation === 'h') {
        if (walls.some(w => w.type === 'h' && w.r === newR && (w.c === newC - 1 || w.c === newC + 1))) isInvalid = true;
    } else {
        if (walls.some(w => w.type === 'v' && w.c === newC && (w.r === newR - 1 || w.r === newR + 1))) isInvalid = true;
    }

    if (!isInvalid) {
        setPendingAction({ ...pendingAction, r: newR, c: newC });
    } else {
        showError("Blocked");
    }
  };

  const confirmAction = () => {
    if (!pendingAction) return;

    if (pendingAction.type === 'move') {
        const { r, c } = pendingAction;
        const nextPlayers = [...players];
        nextPlayers[turn] = { ...nextPlayers[turn], r, c };
        setPlayers(nextPlayers);
        
        const p = nextPlayers[turn];
        if ((p.goalRow !== undefined && r === p.goalRow) || (p.goalCol !== undefined && c === p.goalCol)) {
            setWinner(turn);
        } else {
            setTurn((turn + 1) % numPlayers);
        }
    } else if (pendingAction.type === 'wall') {
        const { r, c, orientation } = pendingAction;
        const newWalls = [...walls, { r, c, type: orientation }];
        
        // Pathfinding Check: All players must still have a path to their goal
        const allCanWin = players.every(p => hasPathToGoal(p, newWalls));
        if (!allCanWin) {
            showError("Cannot block all paths!");
            return; 
        }

        setWalls(newWalls);
        const nextPlayers = [...players];
        nextPlayers[turn] = { ...nextPlayers[turn], wallsLeft: nextPlayers[turn].wallsLeft - 1 };
        setPlayers(nextPlayers);
        setTurn((turn + 1) % numPlayers);
    }
    setPendingAction(null);
  };

  const showError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(""), 1500);
  };

  if (players.length === 0) return <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-500">Loading Game...</div>;

  const currentPlayer = players[turn];
  const activePlayerConfig = PLAYER_CONFIGS[numPlayers][turn];
  
  // Board transformation to orient towards active player
  const boardTransform = activePlayerConfig.boardOffset || '';

  const validMoves = currentPlayer && winner === null ? getValidMoves(currentPlayer, players, walls) : [];

  // Responsive board sizing logic
  // Adjusted for smartphones: 40vh ensures there is space for top/bottom panels.
  // The control panels are approx 150-180px high on mobile if fully expanded with d-pad.
  const boardSizeStyle = numPlayers === 2
    ? { width: 'min(85vw, 40vh)', height: 'min(85vw, 40vh)' } 
    : { width: 'min(50vw, 40vh)', height: 'min(50vw, 40vh)' };

  return (
    <div className="fixed inset-0 bg-[#3e4a59] overflow-hidden font-sans touch-none select-none flex items-center justify-center">
      
      {/* --- Top Left UI --- */}
      <div className="absolute top-4 left-4 z-20 flex flex-col gap-2 pointer-events-auto">
         <div className="flex bg-slate-800/80 backdrop-blur rounded-lg p-1 shadow-lg border border-white/10">
            <button 
                onClick={() => setNumPlayers(2)} 
                className={`px-3 py-2 text-xs font-bold rounded flex items-center gap-1 transition-all ${numPlayers === 2 ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
            >
                <Users size={14}/> 2P
            </button>
            <button 
                onClick={() => setNumPlayers(4)} 
                className={`px-3 py-2 text-xs font-bold rounded flex items-center gap-1 transition-all ${numPlayers === 4 ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
            >
                <Users size={14}/> 4P
            </button>
         </div>
         <button onClick={() => initGame(numPlayers)} className="bg-slate-800/80 text-white p-3 rounded-lg shadow-lg hover:bg-slate-700 active:scale-95 transition-all border border-white/10 w-fit">
            <RefreshCw size={18}/>
         </button>
         <button onClick={() => setShowRules(!showRules)} className="bg-slate-800/80 text-white p-3 rounded-lg shadow-lg hover:bg-slate-700 active:scale-95 transition-all border border-white/10 w-fit">
            <Info size={18}/>
         </button>
      </div>

      {/* Rules Modal */}
      {showRules && (
        <div className="absolute inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-white/10">
                <h2 className="text-xl font-bold mb-4 text-slate-800">How to Play</h2>
                <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 mb-6">
                    <li>Be the first to reach the opposite side of the board.</li>
                    <li>On your turn, either move your piece OR place a wall.</li>
                    <li>Walls block movement. You cannot jump over walls.</li>
                    <li>You cannot completely block an opponent from reaching their goal.</li>
                    <li>Pass the device to the active player!</li>
                </ul>
                <button onClick={() => setShowRules(false)} className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg active:scale-95 transition-transform">
                    Got it
                </button>
            </div>
        </div>
      )}

      {/* Error Toast */}
      {errorMsg && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[100] bg-red-500/90 text-white px-6 py-3 rounded-full shadow-2xl font-bold animate-in fade-in zoom-in duration-200 pointer-events-none whitespace-nowrap flex items-center gap-2 border-2 border-red-400">
            <AlertTriangle size={20} className="text-white" />
            {errorMsg}
        </div>
      )}

      {/* --- Game Board Container --- */}
      <div 
        className={`
            relative
            transition-transform duration-700 cubic-bezier(0.34, 1.56, 0.64, 1) 
            ${boardTransform}
        `}
        style={boardSizeStyle}
      >
         <Board 
            players={players} 
            walls={walls} 
            pendingAction={pendingAction} 
            turn={turn}
            validMoves={validMoves}
            onMoveInput={handleMoveInput}
            onGapClick={handleGapClick}
         />
      </div>

      <ControlPanel 
        player={players[winner !== null ? winner : turn]}
        numPlayers={numPlayers}
        pendingAction={pendingAction}
        onConfirm={confirmAction}
        onCancel={() => setPendingAction(null)}
        onRotate={() => {
             if (pendingAction?.type === 'wall') {
                 const newType = pendingAction.orientation === 'h' ? 'v' : 'h';
                 setPendingAction({ ...pendingAction, orientation: newType });
             }
        }}
        onWallNudge={handleWallNudge}
        onReset={() => initGame(numPlayers)}
        isWinner={winner !== null}
      />

    </div>
  );
}