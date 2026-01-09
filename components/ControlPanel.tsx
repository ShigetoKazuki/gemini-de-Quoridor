import React from 'react';
import { 
  RotateCcw, Check, X, 
  ArrowUp, ArrowDown, ArrowLeft, ArrowRight,
  BrickWall, MousePointerClick, Trophy
} from 'lucide-react';
import { Player, PendingAction, Direction } from '../types';

interface ControlPanelProps {
  player: Player;
  numPlayers: number;
  pendingAction: PendingAction | null;
  isWinner: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  onRotate: () => void;
  onWallNudge: (d: Direction) => void;
  onReset: () => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ 
    player, numPlayers, 
    pendingAction, 
    onConfirm, onCancel, onRotate, onWallNudge, 
    onReset, isWinner 
}) => {
  
  const getDirectionMap = (pid: number, total: number): Record<string, Direction> => {
    // Adjust D-Pad directions based on player rotation to make "Up" always mean "Away from user"
    if (total === 2) {
        if (pid === 0) return { up: {dr: -1, dc: 0}, down: {dr: 1, dc: 0}, left: {dr: 0, dc: -1}, right: {dr: 0, dc: 1} };
        if (pid === 1) return { up: {dr: 1, dc: 0}, down: {dr: -1, dc: 0}, left: {dr: 0, dc: 1}, right: {dr: 0, dc: -1} }; 
    }
    // 4 Players
    if (pid === 0) return { up: {dr: -1, dc: 0}, down: {dr: 1, dc: 0}, left: {dr: 0, dc: -1}, right: {dr: 0, dc: 1} };
    if (pid === 1) return { up: {dr: 0, dc: 1}, down: {dr: 0, dc: -1}, left: {dr: -1, dc: 0}, right: {dr: 1, dc: 0} }; 
    if (pid === 2) return { up: {dr: 1, dc: 0}, down: {dr: -1, dc: 0}, left: {dr: 0, dc: 1}, right: {dr: 0, dc: -1} }; 
    if (pid === 3) return { up: {dr: 0, dc: -1}, down: {dr: 0, dc: 1}, left: {dr: 1, dc: 0}, right: {dr: -1, dc: 0} }; 
    return {};
  };

  const dirMap = getDirectionMap(player.id, numPlayers);

  const NudgeBtn = ({ d, icon: Icon }: { d: string, icon: React.ElementType }) => (
    <button 
        className="w-8 h-8 bg-slate-700/80 hover:bg-slate-600 rounded flex items-center justify-center active:scale-95 transition-all text-white disabled:opacity-30 disabled:pointer-events-none"
        onClick={() => onWallNudge(dirMap[d])}
        disabled={!pendingAction || pendingAction.type !== 'wall'}
    >
        <Icon size={16} />
    </button>
  );

  return (
    <div className={`fixed z-50 ${player.positionClass} ${player.rotateClass} transition-all duration-500 ease-in-out origin-center pointer-events-auto`}>
      <div className="bg-slate-900/90 backdrop-blur-md p-2 rounded-xl shadow-2xl border border-white/10 flex flex-col items-center gap-1 w-48">
        
        {/* Status Header */}
        <div className="flex items-center justify-between w-full text-white px-1 mb-0.5">
            <div className="flex items-center gap-1.5">
                <div className={`w-3 h-3 rounded-full ${player.color} shadow ring-1 ring-white/50`}></div>
                <span className="font-bold text-xs tracking-wider uppercase truncate max-w-[80px]">{player.label}</span>
            </div>
            <div className="flex items-center gap-1 text-[10px] bg-black/40 px-2 py-0.5 rounded-full border border-white/10">
                <BrickWall size={10} className="text-amber-500" /> 
                <span className="font-mono text-sm font-bold">{player.wallsLeft}</span>
            </div>
        </div>

        {isWinner ? (
            <div className="text-center py-2 flex flex-col items-center animate-in zoom-in duration-300">
                <Trophy size={32} className="text-yellow-400 mb-1 drop-shadow-lg" />
                <div className="text-white font-bold text-lg mb-2">VICTORY!</div>
                <button 
                  onClick={onReset} 
                  className="bg-white text-slate-900 px-4 py-1.5 rounded-full text-xs font-bold shadow-lg hover:bg-gray-100 active:scale-95 transition-transform"
                >
                  Play Again
                </button>
            </div>
        ) : (
            <>
                {/* --- Action Controls --- */}
                {!pendingAction ? (
                    // Default State
                    <div className="flex flex-col items-center justify-center py-2 text-slate-400 gap-1 w-full bg-slate-800/50 rounded-lg border border-white/5">
                         <div className="animate-pulse flex gap-1.5 items-center">
                             <MousePointerClick size={16} />
                             <span className="text-[10px] font-medium tracking-wide">YOUR TURN</span>
                         </div>
                         <p className="text-[9px] opacity-60">Tap board to move/place</p>
                    </div>
                ) : (
                    // Confirmation Mode
                    <div className="w-full flex flex-col gap-1.5">
                        
                        {/* --- Wall Adjustment D-Pad --- */}
                        {pendingAction.type === 'wall' && (
                            <div className="flex justify-center items-center gap-1 bg-slate-800/50 p-1.5 rounded-lg border border-white/5">
                                <div className="grid grid-cols-3 gap-0.5">
                                    <div />
                                    <NudgeBtn d="up" icon={ArrowUp} />
                                    <div />
                                    <NudgeBtn d="left" icon={ArrowLeft} />
                                    <div className="w-8 h-8 flex items-center justify-center">
                                        <BrickWall size={14} className="text-slate-500" />
                                    </div>
                                    <NudgeBtn d="right" icon={ArrowRight} />
                                    <div />
                                    <NudgeBtn d="down" icon={ArrowDown} />
                                    <div />
                                </div>
                                <div className="ml-1 pl-1 border-l border-white/10">
                                     <button onClick={onRotate} className="h-full w-10 bg-blue-600 active:bg-blue-500 hover:bg-blue-500 text-white rounded-md flex flex-col items-center justify-center gap-0.5 font-bold text-[8px] shadow-md transition-colors">
                                        <RotateCcw size={14} />
                                        <span>ROT</span>
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* --- Confirm / Cancel Buttons --- */}
                        <div className="flex gap-1.5 mt-0.5">
                            <button onClick={onCancel} className="flex-1 bg-slate-700 hover:bg-slate-600 active:bg-slate-500 text-white py-2 rounded-lg flex items-center justify-center gap-1 font-bold shadow-lg border-b-2 border-slate-900 active:border-b-0 active:translate-y-0.5 transition-all">
                                <X size={16} />
                            </button>
                            <button onClick={onConfirm} className="flex-[2] bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-white py-2 rounded-lg flex items-center justify-center gap-1.5 font-bold text-sm shadow-lg border-b-2 border-emerald-700 active:border-b-0 active:translate-y-0.5 transition-all">
                                <Check size={18} /> 
                                <span className="text-xs">OK</span>
                            </button>
                        </div>
                    </div>
                )}
            </>
        )}
      </div>
    </div>
  );
};

export default ControlPanel;