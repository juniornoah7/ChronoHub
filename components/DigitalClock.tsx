import React, { useState, useEffect } from 'react';

const DigitalClockTool: React.FC = () => {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timerId = setInterval(() => {
            setTime(new Date());
        }, 1000);

        return () => {
            clearInterval(timerId);
        };
    }, []);

    return (
        <div className="flex flex-col items-center p-8 sm:p-12 bg-white/50 dark:bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-900/10 dark:border-gray-700 transition-colors duration-300">
            <h2 className="text-3xl font-semibold text-indigo-500 dark:text-indigo-400 mb-4 tracking-wider">Digital Clock</h2>
            <div className="font-orbitron text-6xl sm:text-7xl md:text-8xl font-bold text-slate-900 dark:text-gray-100 tracking-tighter">
                {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </div>
            <div className="font-sans text-lg sm:text-xl text-slate-600 dark:text-gray-400 mt-4">
                {time.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
        </div>
    );
};

export default DigitalClockTool;