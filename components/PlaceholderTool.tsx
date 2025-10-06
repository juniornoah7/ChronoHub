
import React from 'react';

interface PlaceholderToolProps {
  toolName: string;
  color: string;
}

const PlaceholderTool: React.FC<PlaceholderToolProps> = ({ toolName, color }) => {
    const colorClasses = {
        text: `text-${color}-400`,
        border: `border-${color}-500/50`,
    };

    return (
        <div className={`flex flex-col items-center justify-center bg-slate-800/50 p-12 rounded-2xl shadow-2xl w-full max-w-2xl text-center border ${colorClasses.border}`}>
            <h2 className={`text-4xl font-bold ${colorClasses.text} mb-4`}>{toolName}</h2>
            <p className="text-lg text-slate-400">This feature is coming soon!</p>
        </div>
    );
};

export default PlaceholderTool;
