# AI Rules for Chrono Emmy - Online Timer Tools

This document outlines the technical stack and best practices for developing the Chrono Emmy web application.

## Tech Stack Overview

*   **Frontend Framework:** React with TypeScript for building dynamic user interfaces.
*   **Build Tool:** Vite for a fast development experience and optimized builds.
*   **Styling:** Tailwind CSS for utility-first styling, ensuring a consistent and responsive design. Dark mode is implemented using Tailwind's `class` strategy.
*   **Component Libraries:** `shadcn/ui` and `Radix UI` are available for pre-built, accessible UI components.
*   **Icons:** `lucide-react` is available for a wide range of vector icons.
*   **High-Precision Timing:** `requestAnimationFrame` and `performance.now()` are used for accurate and smooth timer animations (Stopwatch, Countdown, Interval, Chess Clock).
*   **Audio Playback:** The Web Audio API is utilized for precise sound generation (e.g., Metronome), while the standard HTML Audio Element handles simpler sound effects (e.g., Alarms, Countdown completion).
*   **Client-Side Persistence:** `localStorage` is used for storing user preferences like theme settings and alarm volumes.
*   **Routing:** React Router is the preferred library for managing application routes, though currently, navigation is handled via state.

## Library Usage Guidelines

*   **React & TypeScript:** All new components and logic should be written using React with TypeScript for type safety and maintainability.
*   **Tailwind CSS:** Always use Tailwind CSS classes for styling. Avoid inline styles or separate CSS files unless absolutely necessary for complex, custom animations or third-party integrations. Ensure designs are responsive.
*   **UI Components:**
    *   Prioritize using components from `shadcn/ui` or `Radix UI` when suitable to leverage their accessibility and consistent design.
    *   If a required component is not available or needs significant customization, create a new, small, and focused custom React component.
*   **Icons:** Use icons from the `lucide-react` library.
*   **Routing:** If new navigation paths or complex routing logic are introduced, implement them using React Router. Keep main application routes in `src/App.tsx`.
*   **State Management:** Utilize React's built-in hooks (`useState`, `useEffect`, `useRef`, `useCallback`, `useMemo`) for managing component-level and application-wide state. Avoid external state management libraries unless a clear need arises for global, complex state.
*   **Timers:**
    *   For highly accurate, smooth, and animation-driven timers (like stopwatch, countdown, metronome), use `requestAnimationFrame` and `performance.now()`.
    *   For simple, periodic updates (like a digital clock display), `setInterval` is acceptable.
*   **Audio:**
    *   For generating precise, rhythmic sounds (e.g., metronome clicks), use the Web Audio API.
    *   For playing pre-recorded sound files (e.g., alarm sounds, countdown completion), use the HTML `Audio` element.
*   **File Structure:**
    *   Components should reside in `src/components/`.
    *   Pages should reside in `src/pages/`.
    *   Utility functions should reside in `src/utils/` or a relevant top-level file like `colorUtils.ts`.
    *   New components should always be created in their own files.
*   **Code Quality:** Keep code simple, elegant, and focused. Avoid over-engineering. Ensure all code is complete and functional, without placeholders or partial implementations.