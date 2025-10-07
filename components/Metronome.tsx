import React, { useState, useRef, useEffect, useCallback } from 'react';
import { getColorClasses } from '../colorUtils';

const MetronomeTool: React.FC<{ color: string }> = ({ color }) => {
    const [bpm, setBpm] = useState(120);
    const [volume, setVolume] = useState(0.75);
    const [isPlaying, setIsPlaying] = useState(false);
    const [visualBeat, setVisualBeat] = useState(false);

    const audioContextRef = useRef<AudioContext | null>(null);
    const gainNodeRef = useRef<GainNode | null>(null);
    const nextBeatTimeRef = useRef(0);
    const schedulerTimerRef = useRef<number | null>(null);
    const beatTimeoutRef = useRef<number | null>(null);

    // Ref to hold the latest bpm state for the audio loop, preventing stale closures.
    const bpmRef = useRef(bpm);
    useEffect(() => { bpmRef.current = bpm; }, [bpm]);

    // Initialize AudioContext
    useEffect(() => {
        const initAudio = () => {
            try {
                const context = new (window.AudioContext || (window as any).webkitAudioContext)();
                audioContextRef.current = context;

                const gainNode = context.createGain();
                gainNode.connect(context.destination);
                gainNodeRef.current = gainNode;
            } catch (e) {
                console.error("Web Audio API is not supported in this browser.", e);
            }
        };

        initAudio();

        return () => {
            if (schedulerTimerRef.current) clearTimeout(schedulerTimerRef.current);
            if (beatTimeoutRef.current) clearTimeout(beatTimeoutRef.current);
            audioContextRef.current?.close().catch(() => {});
        };
    }, []);
    
    // Effect to update volume on the gain node
    useEffect(() => {
        if (gainNodeRef.current && audioContextRef.current) {
            // Use setTargetAtTime for a smooth, click-free volume change
            gainNodeRef.current.gain.setTargetAtTime(volume, audioContextRef.current.currentTime, 0.01);
        }
    }, [volume]);

    const playTick = useCallback((time: number) => {
        if (!audioContextRef.current || !gainNodeRef.current) return;

        // Always play the synth beep
        const oscillator = audioContextRef.current.createOscillator();
        const tickGain = audioContextRef.current.createGain();
        
        oscillator.frequency.setValueAtTime(880, time); // A5 note
        tickGain.gain.setValueAtTime(1, time); // Start at full volume
        tickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
        
        oscillator.connect(tickGain);
        tickGain.connect(gainNodeRef.current);
        
        oscillator.start(time);
        oscillator.stop(time + 0.05);

        // Schedule visual feedback
        const timeUntilBeat = (time - audioContextRef.current.currentTime) * 1000;
        if (beatTimeoutRef.current) clearTimeout(beatTimeoutRef.current);
        beatTimeoutRef.current = window.setTimeout(() => {
            setVisualBeat(true);
            setTimeout(() => setVisualBeat(false), 50); // Flash duration
        }, timeUntilBeat);
    }, []);

    const scheduler = useCallback(() => {
        if (!audioContextRef.current) return;
        
        while (nextBeatTimeRef.current < audioContextRef.current.currentTime + 0.1) {
            playTick(nextBeatTimeRef.current);
            const secondsPerBeat = 60.0 / bpmRef.current;
            nextBeatTimeRef.current += secondsPerBeat;
        }
        schedulerTimerRef.current = window.setTimeout(scheduler, 25);
    }, [playTick]);

    const handleTogglePlay = () => {
        if (isPlaying) {
            // Stop
            if (schedulerTimerRef.current) clearTimeout(schedulerTimerRef.current);
            setIsPlaying(false);
        } else {
            // Start
            if (!audioContextRef.current) return;
            
            audioContextRef.current.resume(); // Ensure context is running
            nextBeatTimeRef.current = audioContextRef.current.currentTime + 0.1;
            scheduler();
            setIsPlaying(true);
        }
    };

    const handleBpmChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newBpm = parseInt(e.target.value, 10);
        if (newBpm >= 40 && newBpm <= 240) {
            setBpm(newBpm);
        }
    };
    
    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setVolume(parseFloat(e.target.value));
    };

    const colorClasses = getColorClasses(color);
    const visualBeatClass = visualBeat ? `shadow-[0_0_35px_8px] ${colorClasses.visualBeatShadow}` : '';

    return (
        <div className={`flex flex-col items-center p-6 sm:p-8 bg-white/50 dark:bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-900/10 dark:border-gray-700 transition-shadow duration-100 ${visualBeatClass} transition-colors duration-300`}>
            <h2 className={`text-3xl font-semibold ${colorClasses.text} mb-4 tracking-wider`}>Metronome</h2>
            
            <div className="font-orbitron text-7xl sm:text-8xl md:text-9xl font-bold text-slate-900 dark:text-gray-100 tracking-tighter mb-6 w-full text-center">
                {bpm}
            </div>

            <div className="w-full max-w-sm mb-6">
                <label htmlFor="bpm-slider" className="block text-center text-slate-600 dark:text-gray-400 mb-2">BPM</label>
                <input
                    id="bpm-slider"
                    type="range"
                    min="40"
                    max="240"
                    value={bpm}
                    onChange={handleBpmChange}
                    className={`w-full h-2 bg-slate-300 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer ${colorClasses.accent}`}
                />
            </div>
            
            <div className="w-full max-w-sm mb-6">
                <label htmlFor="volume-slider" className="block text-center text-slate-600 dark:text-gray-400 mb-2">Volume</label>
                <input
                    id="volume-slider"
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={handleVolumeChange}
                    className={`w-full h-2 bg-slate-300 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer ${colorClasses.accent}`}
                />
            </div>
            
            <button
                onClick={handleTogglePlay}
                className={`w-48 py-4 text-2xl font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 transform-gpu hover:scale-105 ${colorClasses.ring} ${colorClasses.bg} ${colorClasses.hoverBg} ${colorClasses.shadow} text-white`}
            >
                {isPlaying ? 'Stop' : 'Start'}
            </button>
        </div>
    );
};

export default MetronomeTool;