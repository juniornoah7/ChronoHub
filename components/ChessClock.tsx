import React, { useState, useRef, useCallback, useEffect } from 'react';
import { getColorClasses } from '../colorUtils';

type GameState = 'setup' | 'running' | 'paused' | 'finished';
type Player = 1 | 2;

const formatTime = (time: number): string => {
    const totalSeconds = Math.max(0, Math.ceil(time / 1000));
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
};

const ChessClockTool: React.FC<{ color: string }> = ({ color }) => {
    const [gameState, setGameState] = useState<GameState>('setup');
    const [initialMinutes, setInitialMinutes] = useState('5');
    const [initialSeconds, setInitialSeconds] = useState('0');
    
    const [player1Time, setPlayer1Time] = useState(300000);
    const [player2Time, setPlayer2Time] = useState(300000);
    const [activePlayer, setActivePlayer] = useState<Player | null>(null);
    const [winner, setWinner] = useState<Player | null>(null);

    const timerRef = useRef<number | null>(null);
    const endTimeRef = useRef<number>(0);

    const animate = useCallback(() => {
        const now = performance.now();
        const timeLeft = endTimeRef.current - now;

        if (activePlayer === 1) {
            setPlayer1Time(timeLeft);
        } else if (activePlayer === 2) {
            setPlayer2Time(timeLeft);
        }

        if (timeLeft <= 0) {
            setGameState('finished');
            setWinner(activePlayer === 1 ? 2 : 1);
            if (activePlayer === 1) setPlayer1Time(0); else setPlayer2Time(0);
            if(timerRef.current) cancelAnimationFrame(timerRef.current);
            // Optionally play a sound here
        } else {
            timerRef.current = requestAnimationFrame(animate);
        }
    }, [activePlayer]);
    
    const stopTimer = useCallback(() => {
         if (timerRef.current) {
            cancelAnimationFrame(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    const startTimer = useCallback((player: Player) => {
        const duration = player === 1 ? player1Time : player2Time;
        endTimeRef.current = performance.now() + duration;
        setActivePlayer(player);
        timerRef.current = requestAnimationFrame(animate);
    }, [player1Time, player2Time, animate]);

    const handleStartGame = () => {
        const minutes = parseInt(initialMinutes, 10) || 0;
        const seconds = parseInt(initialSeconds, 10) || 0;
        const totalTime = (minutes * 60 + seconds) * 1000;
        
        if (totalTime <= 0) return;

        setPlayer1Time(totalTime);
        setPlayer2Time(totalTime);
        setWinner(null);
        setGameState('running');
        startTimer(1); // Player 1 (White) starts
    };
    
    const handlePlayerTap = (player: Player) => {
        if (gameState !== 'running' || player !== activePlayer) return;

        stopTimer();
        
        const nextPlayer = player === 1 ? 2 : 1;
        startTimer(nextPlayer);
    };

    const handlePause = () => {
        if (gameState !== 'running') return;
        stopTimer();
        setGameState('paused');
    };
    
    const handleResume = () => {
        if (gameState !== 'paused') return;
        setGameState('running');
        if(activePlayer) startTimer(activePlayer);
    };

    const handleReset = () => {
        stopTimer();
        setGameState('setup');
        setActivePlayer(null);
        setWinner(null);
    };
    
    const colorClasses = getColorClasses(color);

    if (gameState === 'setup') {
        return (
            <div className="flex flex-col items-center p-6 sm:p-8 bg-white/50 dark:bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-900/10 dark:border-gray-700 transition-colors duration-300">
                <h2 className={`text-3xl font-semibold ${colorClasses.text} mb-6 tracking-wider`}>Chess Clock Setup</h2>
                <div className="flex items-center justify-center gap-2 mb-8 font-orbitron text-4xl text-slate-700 dark:text-gray-300">
                    <input type="number" min="0" value={initialMinutes} onChange={e => setInitialMinutes(e.target.value)} className={`w-20 bg-slate-100 dark:bg-gray-800/50 text-center outline-none ${colorClasses.ring} rounded-md p-2`} />
                    <span className="text-3xl">:</span>
                    <input type="number" min="0" max="59" value={initialSeconds} onChange={e => setInitialSeconds(e.target.value)} className={`w-20 bg-slate-100 dark:bg-gray-800/50 text-center outline-none ${colorClasses.ring} rounded-md p-2`} />
                </div>
                <button onClick={handleStartGame} className={`px-10 py-4 text-xl font-semibold rounded-lg transition-all duration-200 transform-gpu hover:scale-105 ${colorClasses.bg} ${colorClasses.hoverBg} ${colorClasses.shadow} text-white`}>
                    Start Game
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col w-full h-full max-w-4xl">
            <div className="flex-1 flex flex-col-reverse sm:flex-row gap-2">
                {/* Player 2 */}
                <button 
                    onClick={() => handlePlayerTap(2)}
                    disabled={gameState !== 'running' || activePlayer !== 2}
                    className={`flex-1 rounded-lg transition-all duration-200 flex flex-col justify-center items-center text-slate-900 dark:text-white ${activePlayer === 2 && gameState === 'running' ? 'bg-slate-300 dark:bg-gray-700' : 'bg-slate-200 dark:bg-gray-800'} ${winner === 1 ? 'bg-green-500 text-white' : ''} ${winner === 2 ? 'bg-red-500 text-white' : ''} transition-colors duration-300`}
                >
                    {winner === 1 && <div className="text-5xl font-bold">Winner</div>}
                    {winner === 2 && <div className="text-5xl font-bold">Time's Up!</div>}
                    <div className="font-orbitron font-bold text-8xl sm:text-9xl">{formatTime(player2Time)}</div>
                </button>
                {/* Player 1 */}
                 <button 
                    onClick={() => handlePlayerTap(1)}
                    disabled={gameState !== 'running' || activePlayer !== 1}
                    className={`flex-1 rounded-lg transition-all duration-200 flex flex-col justify-center items-center text-slate-900 dark:text-white ${activePlayer === 1 && gameState === 'running' ? 'bg-slate-300 dark:bg-gray-700' : 'bg-slate-200 dark:bg-gray-800'} ${winner === 2 ? 'bg-green-500 text-white' : ''} ${winner === 1 ? 'bg-red-500 text-white' : ''} transition-colors duration-300`}
                >
                     {winner === 2 && <div className="text-5xl font-bold">Winner</div>}
                     {winner === 1 && <div className="text-5xl font-bold">Time's Up!</div>}
                    <div className="font-orbitron font-bold text-8xl sm:text-9xl">{formatTime(player1Time)}</div>
                </button>
            </div>
            <div className="flex justify-center items-center gap-4 py-4">
                 {gameState === 'running' && <button onClick={handlePause} className="px-6 py-2 text-lg font-semibold rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300 transition-all duration-200 transform-gpu hover:scale-105">Pause</button>}
                 {gameState === 'paused' && <button onClick={handleResume} className={`px-6 py-2 text-lg font-semibold rounded-lg ${colorClasses.bg} ${colorClasses.hoverBg} text-white transition-all duration-200 transform-gpu hover:scale-105 ${colorClasses.shadow}`}>Resume</button>}
                 {(gameState === 'paused' || gameState === 'finished') && <button onClick={handleReset} className="px-6 py-2 text-lg font-semibold rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300 transition-all duration-200 transform-gpu hover:scale-105">{gameState === 'finished' ? 'New Game' : 'Reset'}</button>}
            </div>
        </div>
    );
};

export default ChessClockTool;