import React, { useState, useEffect } from 'react';
import type { ToolKey, Tool } from './types';
import StopwatchTool from './components/Stopwatch';
import CountdownTool from './components/Countdown';
import DigitalClockTool from './components/DigitalClock';
import AlarmClockTool from './components/AlarmClock';
import IntervalTimerTool from './components/IntervalTimer';
import MetronomeTool from './components/Metronome';
import ChessClockTool from './components/ChessClock';
import FloatingBubbles from './components/FloatingBubbles'; // Import the new component
import { getColorClasses } from './colorUtils';

// --- Icon Components ---

const StopwatchIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
);
const CountdownIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
);
const ClockIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m-6 5a9 9 0 110-18 9 9 0 010 18z" /></svg>
);
const AlarmIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
);
const IntervalIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5M4 20h5v-5M20 4h-5v5" /></svg>
);
const MetronomeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" /></svg>
);
const ChessIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 17a1 1 0 001.447.894l4-2A1 1 0 0017 15V9.236a1 1 0 00-1.447-.894l-4 2a1 1 0 00-.553.894V17zM15.211 6.276a1 1 0 00-1.414 0l-1.414 1.414a1 1 0 001.414 1.414l1.414-1.414a1 1 0 000-1.414zM4 7v6a1 1 0 00.293.707l3 3a1 1 0 001.414-1.414L5.414 12H7a1 1 0 100-2H5.414l2.293-2.293a1 1 0 00-1.414-1.414l-3 3A1 1 0 004 7z" /></svg>
);

// --- Tool Definitions ---

const TOOLS: Tool[] = [
    { key: 'stopwatch', label: 'Stopwatch', Icon: StopwatchIcon, color: 'cyan' },
    { key: 'countdown', label: 'Countdown', Icon: CountdownIcon, color: 'teal' },
    { key: 'clock', label: 'Clock', Icon: ClockIcon, color: 'indigo' },
    { key: 'alarm', label: 'Alarm Clock', Icon: AlarmIcon, color: 'rose' },
    { key: 'interval', label: 'Intervals', Icon: IntervalIcon, color: 'amber' },
    { key: 'metronome', label: 'Metronome', Icon: MetronomeIcon, color: 'lime' },
    { key: 'chess', label: 'Chess Clock', Icon: ChessIcon, color: 'purple' },
];

// --- Header Component ---

interface HeaderProps {
    activeTool: ToolKey;
    setActiveTool: (tool: ToolKey) => void;
}

const logoSrc = `data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjU2IiBoZWlnaHQ9IjI1NiIgdmlld0JveD0iMCAwIDI0IDI0IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9wYXRoIj4KICA8ZGVmcz4KICAgIDxsaW5lYXJHcmFkaWVudCBpZD0iZ3JhZDEiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjpyZ2IoMzQsMjExLDIzOCk7c3RvcC1vcGFjaXR5OjEiIC8+CiAgICAgIDxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6cmdiKDk2LDE2NSwyNTApO3N0b3Atb3BhY2l0eToxIiAvPgogICAgPC9saW5lYXJHcmFkaWVudD4KICA8L2RlZnM+CiAgPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiIGZpbGw9InVybCgjZ3JhZDEpIi8+CiAgPHBvbHlsaW5lIHBvaW50cz0iMTIgNiAxMiAxMiAxNiAxNCIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIxLjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8L3N2Zz4K`;

const Header: React.FC<HeaderProps> = ({ activeTool, setActiveTool }) => {
    const activeColor = TOOLS.find(t => t.key === activeTool)?.color || 'cyan';
    const colorClasses = getColorClasses(activeColor);


    return (
        <header className="w-full p-4">
            <div className="max-w-7xl mx-auto flex flex-col items-center">
                 <img src={logoSrc} alt="Chrono Hub Logo" className="w-20 h-20 mb-2" />
                 <h1 className={`text-4xl sm:text-5xl font-bold mb-6 bg-gradient-to-r ${colorClasses.gradientFrom} ${colorClasses.gradientTo} ${colorClasses.darkGradientFrom} ${colorClasses.darkGradientTo} bg-clip-text text-transparent`}>
                    Chrono Hub
                </h1>
                <nav className="flex flex-wrap justify-center gap-3 sm:gap-4">
                    {TOOLS.map((tool) => {
                        const isActive = activeTool === tool.key;
                        const toolColorClasses = getColorClasses(tool.color);
                        const activeClasses = `${toolColorClasses.activeNavBg} ${toolColorClasses.activeNavBorder} ${toolColorClasses.activeNavText}`;
                        const inactiveClasses = `border-slate-300 dark:border-gray-700 ${toolColorClasses.inactiveNavHoverBorder} ${toolColorClasses.inactiveNavHoverText} text-slate-500 dark:text-gray-400`;
                        
                        return (
                            <button
                                key={tool.key}
                                onClick={() => setActiveTool(tool.key)}
                                title={tool.label}
                                className={`w-28 h-28 sm:w-32 sm:h-32 flex flex-col items-center justify-center gap-2 p-2 rounded-lg border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-100 dark:focus-visible:ring-offset-gray-900 hover:scale-105 transform-gpu ${isActive ? activeClasses : inactiveClasses}`}
                            >
                                <tool.Icon className="w-8 h-8 sm:w-10 sm:h-10" />
                                <span className="text-sm font-medium text-center">{tool.label}</span>
                            </button>
                        );
                    })}
                </nav>
            </div>
        </header>
    );
};

// --- Theme Toggle Component ---
const ThemeToggle: React.FC<{ theme: 'light' | 'dark'; toggleTheme: () => void }> = ({ theme, toggleTheme }) => {
    return (
        <button
            onClick={toggleTheme}
            className="p-2 rounded-full text-slate-500 hover:text-slate-800 dark:hover:text-gray-200 hover:bg-slate-200 dark:hover:bg-gray-800 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-100 dark:focus-visible:ring-offset-black"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
            {theme === 'light' ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
            ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
            )}
        </button>
    );
};


// --- Main App Component ---

const App: React.FC = () => {
  const [activeTool, setActiveTool] = useState<ToolKey>('stopwatch');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    // Default to dark mode unless 'light' is explicitly stored
    return localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };
  
  const renderTool = () => {
    switch (activeTool) {
      case 'stopwatch':
        return <StopwatchTool color={TOOLS.find(t => t.key === 'stopwatch')?.color || 'cyan'} />;
      case 'countdown':
        return <CountdownTool color={TOOLS.find(t => t.key === 'countdown')?.color || 'teal'} />;
      case 'clock':
        return <DigitalClockTool />;
      case 'alarm':
        return <AlarmClockTool color={TOOLS.find(t => t.key === 'alarm')?.color || 'rose'} />;
      case 'interval':
        return <IntervalTimerTool color={TOOLS.find(t => t.key === 'interval')?.color || 'amber'} />;
      case 'metronome':
        return <MetronomeTool color={TOOLS.find(t => t.key === 'metronome')?.color || 'lime'} />;
      case 'chess':
        return <ChessClockTool color={TOOLS.find(t => t.key === 'chess')?.color || 'purple'} />;
      default:
        return <StopwatchTool color={TOOLS.find(t => t.key === 'stopwatch')?.color || 'cyan'} />;
    }
  };

  return (
    <div className="min-h-screen relative grid grid-rows-[auto_1fr_auto] text-slate-800 dark:text-gray-200 antialiased bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-200 to-slate-100 dark:from-gray-900 dark:to-black">
      <FloatingBubbles /> {/* Add the FloatingBubbles component here */}
      <Header activeTool={activeTool} setActiveTool={setActiveTool} />
      <main className={`flex justify-center w-full p-4 sm:p-6 md:p-8 ${activeTool === 'chess' ? '' : 'items-center'}`}>
        {renderTool()}
      </main>
      <footer className="p-4 w-full flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-0 max-w-7xl mx-auto text-slate-500 dark:text-gray-500 text-sm">
        <p>Built with React, TypeScript, and Tailwind CSS.</p>
        <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
      </footer>
    </div>
  );
};

export default App;