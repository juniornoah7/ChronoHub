import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { getColorClasses } from '../colorUtils';

const formatTime = (time: number): string => {
    const totalSeconds = Math.ceil(time / 1000);
    const hours = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const minutes = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
};

const CountdownTool: React.FC<{color: string}> = ({ color }) => {
    const [duration, setDuration] = useState(300000); // 5 minutes
    const [timeLeft, setTimeLeft] = useState(duration);
    const [isRunning, setIsRunning] = useState(false);
    const [inputHours, setInputHours] = useState('00');
    const [inputMinutes, setInputMinutes] = useState('05');
    const [inputSeconds, setInputSeconds] = useState('00');

    const timerRef = useRef<number | null>(null);
    const endTimeRef = useRef<number>(0);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        audioRef.current = new Audio('https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg');
    }, []);

    const updateDurationFromInputs = useCallback(() => {
        const hours = parseInt(inputHours, 10) || 0;
        const minutes = parseInt(inputMinutes, 10) || 0;
        const seconds = parseInt(inputSeconds, 10) || 0;
        const newDuration = (hours * 3600 + minutes * 60 + seconds) * 1000;
        setDuration(newDuration);
        if (!isRunning) {
            setTimeLeft(newDuration);
        }
    }, [inputHours, inputMinutes, inputSeconds, isRunning]);

    useEffect(() => {
        updateDurationFromInputs();
    }, [updateDurationFromInputs]);

    const animate = useCallback(() => {
        const newTimeLeft = Math.max(0, endTimeRef.current - performance.now());
        setTimeLeft(newTimeLeft);

        if (newTimeLeft > 0) {
            timerRef.current = requestAnimationFrame(animate);
        } else {
            setIsRunning(false);
            setTimeLeft(0);
            audioRef.current?.play();
        }
    }, []);

    const start = () => {
        setIsRunning(true);
        endTimeRef.current = performance.now() + timeLeft;
        timerRef.current = requestAnimationFrame(animate);
    };

    const stop = () => {
        setIsRunning(false);
        if (timerRef.current) {
            cancelAnimationFrame(timerRef.current);
        }
    };

    const reset = () => {
        setIsRunning(false);
        if (timerRef.current) {
            cancelAnimationFrame(timerRef.current);
        }
        setTimeLeft(duration);
    };
    
    const handleInputChange = (setter: React.Dispatch<React.SetStateAction<string>>, value: string, max: number) => {
        const numValue = parseInt(value, 10);
        if (value === '' || (numValue >= 0 && numValue <= max)) {
            setter(value);
        }
    };

    const progress = useMemo(() => (duration > 0 ? (timeLeft / duration) * 100 : 0), [timeLeft, duration]);
    const radius = 90;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (progress / 100) * circumference;

    const colorClasses = getColorClasses(color);

    return (
        <div className="flex flex-col items-center p-6 sm:p-8 bg-white/50 dark:bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-900/10 dark:border-gray-700 transition-colors duration-300">
            <h2 className={`text-3xl font-semibold ${colorClasses.text} mb-6 tracking-wider`}>Countdown Timer</h2>

            <div className="relative w-64 h-64 mb-6">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                    <circle className="text-slate-200 dark:text-gray-800/50" strokeWidth="10" stroke="currentColor" fill="transparent" r={radius} cx="100" cy="100"/>
                    <circle 
                        className={colorClasses.stroke}
                        strokeWidth="10" 
                        strokeDasharray={circumference} 
                        strokeDashoffset={offset} 
                        strokeLinecap="round" 
                        stroke="currentColor" 
                        fill="transparent" 
                        r={radius} 
                        cx="100" 
                        cy="100"
                        style={{ transition: 'stroke-dashoffset 0.3s' }}
                    />
                </svg>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-6xl sm:text-7xl font-bold text-slate-900 dark:text-gray-100 tracking-tighter leading-none">
                    {formatTime(timeLeft)}
                </div>
            </div>

            {!isRunning && timeLeft === duration ? (
                 <div className="flex items-center justify-center gap-2 mb-6 text-5xl sm:text-6xl text-slate-700 dark:text-gray-400">
                    <input type="text" value={inputHours} onChange={e => handleInputChange(setInputHours, e.target.value, 99)} className={`w-20 bg-transparent text-center outline-none ${colorClasses.ring} rounded-md`} onBlur={e => setInputHours(e.target.value.padStart(2, '0'))} />:
                    <input type="text" value={inputMinutes} onChange={e => handleInputChange(setInputMinutes, e.target.value, 59)} className={`w-20 bg-transparent text-center outline-none ${colorClasses.ring} rounded-md`} onBlur={e => setInputMinutes(e.target.value.padStart(2, '0'))} />:
                    <input type="text" value={inputSeconds} onChange={e => handleInputChange(setInputSeconds, e.target.value, 59)} className={`w-20 bg-transparent text-center outline-none ${colorClasses.ring} rounded-md`} onBlur={e => setInputSeconds(e.target.value.padStart(2, '0'))} />
                </div>
            ) : <div className="h-[60px] mb-6"></div>}

            <div className="flex flex-wrap justify-center gap-4 w-full">
                <button 
                    onClick={isRunning ? stop : start} 
                    className={`px-8 py-3 w-36 text-lg font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 transform-gpu hover:scale-105 ${colorClasses.ring} ${colorClasses.bg} ${colorClasses.hoverBg} ${colorClasses.shadow} text-white`}
                >
                    {isRunning ? 'Pause' : (timeLeft < duration ? 'Resume' : 'Start')}
                </button>
                <button 
                    onClick={reset} 
                    className="px-8 py-3 w-36 text-lg font-semibold rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300 transition-all duration-200 transform-gpu hover:scale-105"
                >
                    Reset
                </button>
            </div>
        </div>
    );
};

export default CountdownTool;