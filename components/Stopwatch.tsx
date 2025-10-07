import React, { useState, useRef, useCallback } from 'react';
import { getColorClasses } from '../colorUtils';

const formatTime = (time: number): string => {
    const milliseconds = Math.floor((time % 1000) / 10).toString().padStart(2, '0');
    const seconds = Math.floor((time / 1000) % 60).toString().padStart(2, '0');
    const minutes = Math.floor((time / (1000 * 60)) % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}.${milliseconds}`;
};

const StopwatchTool: React.FC<{color: string}> = ({ color }) => {
    const [time, setTime] = useState(0);
    const [laps, setLaps] = useState<number[]>([]);
    const [isRunning, setIsRunning] = useState(false);
    
    const timerRef = useRef<number | null>(null);
    const startTimeRef = useRef<number>(0);

    const start = useCallback(() => {
        setIsRunning(true);
        startTimeRef.current = performance.now() - time;
        timerRef.current = requestAnimationFrame(animate);
    }, [time]);

    const animate = useCallback((timestamp: number) => {
        setTime(timestamp - startTimeRef.current);
        timerRef.current = requestAnimationFrame(animate);
    }, []);
    
    const stop = useCallback(() => {
        setIsRunning(false);
        if (timerRef.current) {
            cancelAnimationFrame(timerRef.current);
        }
    }, []);

    const reset = useCallback(() => {
        setIsRunning(false);
        if (timerRef.current) {
            cancelAnimationFrame(timerRef.current);
        }
        setTime(0);
        setLaps([]);
    }, []);

    const lap = useCallback(() => {
        if (isRunning) {
            setLaps(prevLaps => [...prevLaps, time]);
        }
    }, [isRunning, time]);

    const colorClasses = getColorClasses(color);

    return (
        <div className="flex flex-col items-center p-6 sm:p-8 bg-white/50 dark:bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-900/10 dark:border-gray-700 transition-colors duration-300">
            <h2 className={`text-3xl font-semibold ${colorClasses.text} mb-4 tracking-wider`}>Stopwatch</h2>
            
            <div className="font-orbitron text-7xl sm:text-8xl md:text-9xl font-bold text-slate-900 dark:text-gray-100 tracking-tighter mb-6 w-full text-center">
                {formatTime(time)}
            </div>

            <div className="flex flex-wrap justify-center gap-4 w-full mb-6">
                <button 
                    onClick={isRunning ? stop : start} 
                    className={`px-8 py-3 w-32 text-lg font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 transform-gpu hover:scale-105 ${colorClasses.ring} ${colorClasses.bg} ${colorClasses.hoverBg} ${colorClasses.shadow} text-white`}
                >
                    {isRunning ? 'Stop' : 'Start'}
                </button>
                <button 
                    onClick={lap} 
                    disabled={!isRunning} 
                    className="px-8 py-3 w-32 text-lg font-semibold rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform-gpu hover:scale-105"
                >
                    Lap
                </button>
                 <button 
                    onClick={reset} 
                    className="px-8 py-3 w-32 text-lg font-semibold rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300 transition-all duration-200 transform-gpu hover:scale-105"
                >
                    Reset
                </button>
            </div>
            
            {laps.length > 0 && (
                <div className="w-full max-h-48 overflow-y-auto mt-4 border-t border-slate-300 dark:border-gray-800 pt-4">
                    <ul className="space-y-2 text-center">
                        {laps.map((lapTime, index) => {
                            const previousLap = index > 0 ? laps[index - 1] : 0;
                            const lapDuration = lapTime - previousLap;
                            return (
                                <li key={index} className="flex justify-between items-center bg-slate-100/50 dark:bg-gray-800/50 rounded-md px-4 py-2 font-orbitron text-lg">
                                    <span className="text-slate-500 dark:text-gray-500">Lap {index + 1}</span>
                                    <span className={`${colorClasses.text} font-semibold`}>{formatTime(lapDuration)}</span>
                                    <span className="text-slate-800 dark:text-gray-200">{formatTime(lapTime)}</span>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default StopwatchTool;