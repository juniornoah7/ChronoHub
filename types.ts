// FIX: Import React to provide the 'React' namespace for types like React.FC.
import React from 'react';

export type ToolKey = 'stopwatch' | 'countdown' | 'clock' | 'alarm' | 'interval' | 'metronome' | 'chess';

export interface Tool {
  key: ToolKey;
  label: string;
  Icon: React.FC<{ className?: string }>;
  color: string; // Tailwind color name e.g., 'blue', 'teal'
}
