import React, { useState, useEffect, useRef, ChangeEvent } from 'react';
import { getColorClasses } from '../colorUtils';

const ALARM_SOUNDS = [
    { name: 'Alarm Clock', url: 'https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg' },
    { name: 'Digital Watch', url: 'https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg' },
    { name: 'Desk Bell', url: 'https://actions.google.com/sounds/v1/alarms/desk_bell.ogg' },
    { name: 'Buzzer', url: 'https://actions.google.com/sounds/v1/alarms/buzzer.ogg' },
    { name: 'Siren', url: 'https://actions.google.com/sounds/v1/alarms/modern_alarm.ogg' },
    { name: 'Chime', url: 'https://actions.google.com/sounds/v1/notifications/positive_notification.ogg' },
    { name: 'Gentle Wake', url: 'https://actions.google.com/sounds/v1/alarms/gentle_soft_alarm.ogg' },
    { name: 'Air Horn', url: 'https://actions.google.com/sounds/v1/alarms/air_horn.ogg' },
    { name: 'Triumph', url: 'https://actions.google.com/sounds/v1/alarms/triumph.ogg' },
];

interface Alarm {
    id: number;
    time: string;
    label: string;
    isEnabled: boolean;
    sound: string;
}

interface CustomSound {
    name: string;
    url: string; // Object URL
}


const formatTimeForDisplay = (time24h: string): string => {
    const [hours, minutes] = time24h.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const hours12 = hours % 12 || 12; // Convert 0 to 12
    return `${hours12.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${period}`;
};


const AlarmClockTool: React.FC<{ color: string }> = ({ color }) => {
    const [alarms, setAlarms] = useState<Alarm[]>([]);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [showForm, setShowForm] = useState(false);
    const [volume, setVolume] = useState<number>(() => {
        const savedVolume = localStorage.getItem('alarmVolume');
        return savedVolume ? parseFloat(savedVolume) : 0.75;
    });
    const [customSounds, setCustomSounds] = useState<CustomSound[]>([]);

    // Form state
    const [inputTime, setInputTime] = useState('07:30');
    const [inputLabel, setInputLabel] = useState('');
    const [inputSound, setInputSound] = useState(ALARM_SOUNDS[0].url);
    const [editingId, setEditingId] = useState<number | null>(null);
    
    const [ringingAlarm, setRingingAlarm] = useState<Alarm | null>(null);

    const audioRef = useRef<HTMLAudioElement | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Initialize and manage the audio element and its volume
    useEffect(() => {
        if (!audioRef.current) {
            audioRef.current = new Audio();
            audioRef.current.loop = true;
        }
        audioRef.current.volume = volume;
        localStorage.setItem('alarmVolume', volume.toString());
    }, [volume]);
    
    // Clock tick effect
    useEffect(() => {
        const timerId = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timerId);
    }, []);

    // Alarm trigger effect
    useEffect(() => {
        if (ringingAlarm) return; // Don't check for new alarms if one is already ringing

        const currentFormattedTime = `${currentTime.getHours().toString().padStart(2, '0')}:${currentTime.getMinutes().toString().padStart(2, '0')}`;
        
        const triggeredAlarm = alarms.find(alarm => 
            alarm.isEnabled && alarm.time === currentFormattedTime
        );

        if (triggeredAlarm && audioRef.current) {
            // Volume is managed by a separate effect, so we just need to set the source and play.
            audioRef.current.src = triggeredAlarm.sound;
            setRingingAlarm(triggeredAlarm);
            audioRef.current.play();
        }
    }, [currentTime, alarms, ringingAlarm]);
    
    // Cleanup object URLs on unmount
    useEffect(() => {
        return () => {
            customSounds.forEach(sound => URL.revokeObjectURL(sound.url));
        }
    }, [customSounds]);

    const handleAddClick = () => {
        setEditingId(null);
        setInputTime('07:30');
        setInputLabel('');
        setInputSound(ALARM_SOUNDS[0].url);
        setShowForm(true);
    };

    const handleEditClick = (alarm: Alarm) => {
        setEditingId(alarm.id);
        setInputTime(alarm.time);
        setInputLabel(alarm.label);
        setInputSound(alarm.sound);
        setShowForm(true);
    };

    const handleDelete = (id: number) => {
        setAlarms(alarms.filter(a => a.id !== id));
    };

    const handleToggle = (id: number) => {
        setAlarms(alarms.map(a => a.id === id ? { ...a, isEnabled: !a.isEnabled } : a));
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingId !== null) {
            // Editing existing alarm
            setAlarms(alarms.map(a => a.id === editingId ? { ...a, time: inputTime, label: inputLabel, sound: inputSound } : a));
        } else {
            // Adding new alarm
            const newAlarm: Alarm = {
                id: Date.now(),
                time: inputTime,
                label: inputLabel || 'Alarm',
                isEnabled: true,
                sound: inputSound,
            };
            setAlarms([...alarms, newAlarm]);
        }
        setShowForm(false);
    };
    
    const handleCustomSoundUpload = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && file.type.startsWith('audio/')) {
            const objectURL = URL.createObjectURL(file);
            const newSound = { name: file.name, url: objectURL };
            setCustomSounds(prev => [...prev, newSound]);
            setInputSound(objectURL); // Automatically select the newly uploaded sound
        }
        // Reset file input to allow uploading the same file again
        event.target.value = '';
    };

    const stopRinging = () => {
        audioRef.current?.pause();
        if (audioRef.current) {
            audioRef.current.currentTime = 0;
        }
        
        if (ringingAlarm) {
            // Disable the alarm after it has rung once to prevent it from ringing again the next minute
            handleToggle(ringingAlarm.id);
        }
        setRingingAlarm(null);
    };
    
    const getSoundName = (soundUrl: string) => {
        const defaultSound = ALARM_SOUNDS.find(s => s.url === soundUrl);
        if (defaultSound) return defaultSound.name;
        const customSound = customSounds.find(s => s.url === soundUrl);
        if (customSound) return customSound.name;
        return 'Unknown Sound';
    };

    const colorClasses = getColorClasses(color);

    if (ringingAlarm) {
        return (
             <div className="flex flex-col items-center p-8 sm:p-12 bg-white/50 dark:bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-900/10 dark:border-gray-700 transition-colors duration-300">
                <h2 className={`text-4xl font-bold animate-pulse ${colorClasses.text} mb-4`}>{ringingAlarm.label}</h2>
                <div className="font-orbitron text-6xl text-slate-900 dark:text-gray-100 mb-8">
                    {formatTimeForDisplay(ringingAlarm.time)}
                </div>
                <button 
                    onClick={stopRinging} 
                    className={`px-12 py-4 text-2xl font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 transform-gpu hover:scale-105 ${colorClasses.ring} ${colorClasses.bg} ${colorClasses.hoverBg} ${colorClasses.shadow} text-white`}>
                    Stop
                </button>
            </div>
        )
    }

    if (showForm) {
        return (
            <div className="flex flex-col items-center p-6 sm:p-8 bg-white/50 dark:bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-900/10 dark:border-gray-700 transition-colors duration-300">
                <h2 className={`text-3xl font-semibold ${colorClasses.text} mb-6`}>{editingId ? 'Edit Alarm' : 'Add Alarm'}</h2>
                <form onSubmit={handleFormSubmit} className="w-full flex flex-col items-center gap-6">
                    <input 
                        type="time" 
                        value={inputTime}
                        onChange={e => setInputTime(e.target.value)}
                        className={`bg-slate-100 dark:bg-gray-800/50 text-slate-900 dark:text-gray-100 text-5xl font-orbitron p-4 rounded-lg w-full text-center outline-none focus:ring-2 ${colorClasses.ring}`}
                        required
                    />
                    <input 
                        type="text"
                        value={inputLabel}
                        onChange={e => setInputLabel(e.target.value)}
                        placeholder="Alarm Label"
                        className={`bg-slate-100 dark:bg-gray-800/50 text-slate-900 dark:text-gray-100 text-lg p-3 rounded-lg w-full outline-none focus:ring-2 ${colorClasses.ring}`}
                    />
                     <div className="w-full flex flex-wrap gap-2">
                        <select
                            value={inputSound}
                            onChange={e => setInputSound(e.target.value)}
                            className={`flex-grow bg-slate-100 dark:bg-gray-800/50 text-slate-900 dark:text-gray-100 text-lg p-3 rounded-lg w-full outline-none focus:ring-2 ${colorClasses.ring}`}
                        >
                            <optgroup label="Default Sounds">
                                {ALARM_SOUNDS.map(sound => (
                                    <option key={sound.url} value={sound.url}>{sound.name}</option>
                                ))}
                            </optgroup>
                            {customSounds.length > 0 && (
                                <optgroup label="Custom Sounds">
                                    {customSounds.map(sound => (
                                        <option key={sound.url} value={sound.url}>{sound.name}</option>
                                    ))}
                                </optgroup>
                            )}
                        </select>
                        <input
                            type="file"
                            accept="audio/*"
                            onChange={handleCustomSoundUpload}
                            ref={fileInputRef}
                            className="hidden"
                        />
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="px-4 py-2 text-lg font-semibold rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300 transition-all duration-200 transform-gpu hover:scale-105 whitespace-nowrap">
                            Upload Sound
                        </button>
                    </div>

                    <div className="flex gap-4 mt-2">
                        <button type="button" onClick={() => setShowForm(false)} className="px-8 py-3 w-32 text-lg font-semibold rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300 transition-all duration-200 transform-gpu hover:scale-105">
                            Cancel
                        </button>
                        <button type="submit" className={`px-8 py-3 w-32 text-lg font-semibold rounded-lg transition-all duration-200 transform-gpu hover:scale-105 ${colorClasses.bg} ${colorClasses.hoverBg} ${colorClasses.shadow} text-white`}>
                            Save
                        </button>
                    </div>
                </form>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center p-6 sm:p-8 bg-white/50 dark:bg-gray-900/50 backdrop-blur-xl rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-900/10 dark:border-gray-700 transition-colors duration-300">
            <h2 className={`text-3xl font-semibold ${colorClasses.text} mb-6 tracking-wider`}>Alarm Clock</h2>

            <div className="w-full max-h-80 overflow-y-auto mb-6 pr-2">
                {alarms.length > 0 ? (
                    <ul className="space-y-3">
                        {alarms.map(alarm => (
                            <li key={alarm.id} className="flex items-center justify-between bg-slate-100 dark:bg-gray-800/50 rounded-lg p-4">
                                <div className="flex-1 min-w-0">
                                    <p className="text-4xl font-orbitron text-slate-900 dark:text-gray-100">{formatTimeForDisplay(alarm.time)}</p>
                                    <p className="text-slate-600 dark:text-gray-400 truncate">{alarm.label} - {getSoundName(alarm.sound)}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                     <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" checked={alarm.isEnabled} onChange={() => handleToggle(alarm.id)} className="sr-only peer" />
                                        <div className={`w-14 h-8 bg-slate-300 dark:bg-gray-700 rounded-full peer peer-focus:ring-4 ${colorClasses.ring} peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-1 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all ${colorClasses.toggleBg}`}></div>
                                    </label>
                                     <button onClick={() => handleEditClick(alarm)} className="text-slate-500 hover:text-slate-900 dark:text-gray-500 dark:hover:text-gray-100 transition-colors p-2" aria-label="Edit Alarm">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>
                                    </button>
                                     <button onClick={() => handleDelete(alarm.id)} className="text-slate-500 hover:text-rose-600 dark:text-gray-500 dark:hover:text-rose-500 transition-colors p-2" aria-label="Delete Alarm">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="text-center text-slate-500 dark:text-gray-500 py-10">
                        <p>No alarms set.</p>
                    </div>
                )}
            </div>
            
             <div className="w-full max-w-sm mb-6">
                <p className="text-center text-slate-600 dark:text-gray-400 mb-2">Volume</p>
                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    className={`w-full h-2 bg-slate-300 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer ${colorClasses.accent}`}
                />
            </div>

            <button
                onClick={handleAddClick}
                className={`w-full py-3 text-lg font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 transform-gpu hover:scale-105 ${colorClasses.ring} ${colorClasses.bg} ${colorClasses.hoverBg} ${colorClasses.shadow} text-white`}
            >
                Add Alarm
            </button>
        </div>
    );
};

export default AlarmClockTool;