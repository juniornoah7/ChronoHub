import React, { useState, useRef, useEffect, useCallback } from 'react';
import { getColorClasses } from '../colorUtils';

// Define the shape of an interval
interface Interval {
  id: number;
  name: string;
  duration: number; // in milliseconds
}

// Helper to format time
const formatTime = (time: number): string => {
    const totalSeconds = Math.ceil(time / 1000);
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
};

const IntervalTimerTool: React.FC<{ color: string }> = ({ color }) => {
    // --- STATE ---
    
    // Setup state
    const [intervals, setIntervals] = useState<Interval[]>([
        { id: 1, name: 'Work', duration: 25 * 60 * 1000 },
        { id: 2, name: 'Rest', duration: 5 * 60 * 1000 },
    ]);
    const [rounds, setRounds] = useState(4);

    // Timer state
    const [isRunning, setIsRunning] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [currentIntervalIndex, setCurrentIntervalIndex] = useState(0);
    const [currentRound, setCurrentRound] = useState(1);
    const [timeLeft, setTimeLeft] = useState(intervals[0]?.duration || 0);
    
    // Refs for animation and audio
    const timerRef = useRef<number | null>(null);
    const endTimeRef = useRef<number>(0);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // --- EFFECTS ---

    // Initialize audio
    useEffect(() => {
        audioRef.current = new Audio('https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg');
    }, []);

    // --- LOGIC ---
    
    const advanceInterval = useCallback(() => {
        audioRef.current?.play();
        
        const nextIntervalIndex = currentIntervalIndex + 1;
        // Check if there are more intervals in the current round
        if (nextIntervalIndex < intervals.length) {
            setCurrentIntervalIndex(nextIntervalIndex);
            setTimeLeft(intervals[nextIntervalIndex].duration);
            endTimeRef.current = performance.now() + intervals[nextIntervalIndex].duration;
        } else {
            // End of round, check if there are more rounds
            const nextRound = currentRound + 1;
            if (nextRound <= rounds) {
                setCurrentRound(nextRound);
                setCurrentIntervalIndex(0);
                setTimeLeft(intervals[0].duration);
                endTimeRef.current = performance.now() + intervals[0].duration;
            } else {
                // All rounds are finished
                setIsRunning(false);
                setIsFinished(true);
                if (timerRef.current) cancelAnimationFrame(timerRef.current);
            }
        }
    }, [currentIntervalIndex, currentRound, intervals, rounds]);


    const animate = useCallback(() => {
        const newTimeLeft = Math.max(0, endTimeRef.current - performance.now());
        setTimeLeft(newTimeLeft);

        if (newTimeLeft > 0) {
            timerRef.current = requestAnimationFrame(animate);
        } else {
            advanceInterval();
            if (isRunning) { 
                 timerRef.current = requestAnimationFrame(animate);
            }
        }
    }, [advanceInterval, isRunning]);

    // --- HANDLERS ---

    const handleStart = () => {
        if (intervals.length === 0 || rounds <= 0) return;
        
        setCurrentIntervalIndex(0);
        setCurrentRound(1);
        setIsFinished(false);
        const firstIntervalDuration = intervals[0].duration;
        setTimeLeft(firstIntervalDuration);
        
        setIsRunning(true);
        endTimeRef.current = performance.now() + firstIntervalDuration;
        timerRef.current = requestAnimationFrame(animate);
    };

    const handlePause = () => {
        setIsRunning(false);
        if (timerRef.current) {
            cancelAnimationFrame(timerRef.current);
        }
    };

    const handleResume = () => {
        setIsRunning(true);
        endTimeRef.current = performance.now() + timeLeft;
        timerRef.current = requestAnimationFrame(animate);
    };

    const handleReset = () => {
        setIsRunning(false);
        setIsFinished(false);
        if (timerRef.current) {
            cancelAnimationFrame(timerRef.current);
        }
        setCurrentIntervalIndex(0);
        setCurrentRound(1);
        setTimeLeft(intervals[0]?.duration || 0);
    };

    const handleAddInterval = () => {
        const newInterval: Interval = {
            id: Date.now(),
            name: `Interval ${intervals.length + 1}`,
            duration: 60 * 1000, // default to 1 minute
        };
        setIntervals([...intervals, newInterval]);
    };
    
    const handleRemoveInterval = (id: number) => {
        setIntervals(intervals.filter(i => i.id !== id));
    };

    const handleIntervalNameChange = (id: number, name: string) => {
        setIntervals(intervals.map(i => (i.id === id ? { ...i, name } : i)));
    };
    
    const handleDurationChange = (id: number, type: 'minutes' | 'seconds', value: string) => {
        const numericValue = parseInt(value, 10) || 0;
        setIntervals(intervals.map(i => {
            if (i.id !== id) return i;
            
            let currentMinutes = Math.floor(i.duration / 60000);
            let currentSeconds = (i.duration % 60000) / 1000;
            
            if (type === 'minutes') {
                currentMinutes = numericValue;
            } else {
                currentSeconds = numericValue;
            }
            
            const newDuration = (currentMinutes * 60000) + (currentSeconds * 1000);
            return { ...i, duration: newDuration };
        }));
    };
    
    // --- RENDER ---
    
    const colorClasses = getColorClasses(color);

    const currentInterval = intervals[currentIntervalIndex];

    if (isRunning || isFinished) {
        return (
            <div className="flex flex-col items-center p-6 sm:p-8 bg-white/50 dark:bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-900/10 dark:border-gray-700 transition-colors duration-300">
                {isFinished ? (
                    <>
                        <h2 className={`text-4xl font-bold ${colorClasses.text} mb-4`}>Workout Complete!</h2>
                        <button onClick={handleReset} className={`px-8 py-3 w-36 text-lg font-semibold rounded-lg transition-all duration-200 transform-gpu hover:scale-105 ${colorClasses.bg} ${colorClasses.hoverBg} ${colorClasses.shadow} text-white`}>
                            Reset
                        </button>
                    </>
                ) : (
                    <>
                        <div className="text-center mb-4">
                            <p className={`text-2xl font-semibold ${colorClasses.text}`}>{currentInterval?.name || 'Interval'}</p>
                            <p className="text-slate-500 dark:text-gray-400">Round {currentRound} / {rounds}</p>
                        </div>

                        <div className="font-orbitron text-7xl sm:text-8xl md:text-9xl font-bold text-slate-900 dark:text-gray-100 tracking-tighter mb-6 w-full text-center">
                            {formatTime(timeLeft)}
                        </div>

                        <div className="flex justify-center gap-4 w-full">
                            <button 
                                onClick={isRunning ? handlePause : handleResume} 
                                className={`px-8 py-3 w-36 text-lg font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 transform-gpu hover:scale-105 ${colorClasses.ring} ${colorClasses.bg} ${colorClasses.hoverBg} ${colorClasses.shadow} text-white`}
                            >
                                {isRunning ? 'Pause' : 'Resume'}
                            </button>
                            <button 
                                onClick={handleReset} 
                                className="px-8 py-3 w-36 text-lg font-semibold rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300 transition-all duration-200 transform-gpu hover:scale-105"
                            >
                                Reset
                            </button>
                        </div>
                    </>
                )}
            </div>
        );
    }
    
    // Setup view
    return (
        <div className="flex flex-col p-6 sm:p-8 bg-white/50 dark:bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-900/10 dark:border-gray-700 transition-colors duration-300">
            <h2 className={`text-3xl font-semibold ${colorClasses.text} mb-6 tracking-wider text-center`}>Interval Timer</h2>
            
            <div className="mb-4">
                <label htmlFor="rounds-input" className="block text-slate-600 dark:text-gray-300 mb-2 text-center">Rounds</label>
                <input
                    id="rounds-input"
                    type="number"
                    min="1"
                    value={rounds}
                    onChange={(e) => setRounds(Math.max(1, parseInt(e.target.value) || 1))}
                    className={`bg-slate-100 dark:bg-gray-800/50 text-slate-900 dark:text-gray-100 text-lg p-3 rounded-lg w-full text-center outline-none focus:ring-2 ${colorClasses.ring}`}
                />
            </div>

            <div className="w-full max-h-60 overflow-y-auto mb-4 pr-2 space-y-2">
                {intervals.map((interval) => {
                     const minutes = Math.floor(interval.duration / 60000);
                     const seconds = (interval.duration % 60000) / 1000;
                    return (
                        <div key={interval.id} className="flex flex-wrap items-center gap-2 bg-slate-100 dark:bg-gray-800/50 p-2 rounded-lg">
                            <input
                                type="text"
                                value={interval.name}
                                onChange={(e) => handleIntervalNameChange(interval.id, e.target.value)}
                                placeholder="Interval Name"
                                className={`flex-grow bg-transparent text-slate-900 dark:text-gray-100 text-lg p-1 rounded outline-none focus:ring-1 ${colorClasses.ring}`}
                            />
                             <input
                                type="number"
                                min="0"
                                value={minutes}
                                onChange={(e) => handleDurationChange(interval.id, 'minutes', e.target.value)}
                                className={`w-16 bg-transparent text-slate-900 dark:text-gray-100 text-lg p-1 rounded text-center outline-none focus:ring-1 ${colorClasses.ring}`}
                             />
                            <span className="text-slate-500 dark:text-gray-500">:</span>
                             <input
                                type="number"
                                min="0"
                                max="59"
                                value={seconds}
                                onChange={(e) => handleDurationChange(interval.id, 'seconds', e.target.value)}
                                className={`w-16 bg-transparent text-slate-900 dark:text-gray-100 text-lg p-1 rounded text-center outline-none focus:ring-1 ${colorClasses.ring}`}
                             />
                            <button onClick={() => handleRemoveInterval(interval.id)} className="text-slate-500 hover:text-rose-600 dark:text-gray-500 dark:hover:text-rose-500 p-2 rounded-full" aria-label="Remove Interval">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                    )
                })}
            </div>

            <button onClick={handleAddInterval} className="w-full py-2 mb-6 text-slate-600 dark:text-gray-300 bg-slate-200 dark:bg-gray-800 hover:bg-slate-300 dark:hover:bg-gray-700 rounded-lg transition-colors transform-gpu hover:scale-105">
                + Add Interval
            </button>
            
            <button
                onClick={handleStart}
                disabled={intervals.length === 0 || rounds <= 0}
                className={`w-full py-3 text-lg font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 transform-gpu hover:scale-105 ${colorClasses.ring} ${colorClasses.bg} ${colorClasses.hoverBg} ${colorClasses.shadow} text-white disabled:opacity-50 disabled:cursor-not-allowed`}
            >
                Start
            </button>
        </div>
    );
};

export default IntervalTimerTool;