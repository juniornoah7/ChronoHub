import React, { useMemo } from 'react';

interface Bubble {
  id: number;
  size: number; // in px
  left: number; // in %
  delay: number; // in seconds
  duration: number; // in seconds
}

const FloatingBubbles: React.FC = () => {
  const bubbles = useMemo<Bubble[]>(() => {
    const numBubbles = 20; // Nombre de bulles
    const generatedBubbles: Bubble[] = [];
    for (let i = 0; i < numBubbles; i++) {
      generatedBubbles.push({
        id: i,
        size: Math.random() * (80 - 20) + 20, // Taille entre 20px et 80px
        left: Math.random() * 100, // Position horizontale aléatoire
        delay: Math.random() * 10, // Délai d'animation jusqu'à 10 secondes
        duration: Math.random() * (20 - 8) + 8, // Durée d'animation entre 8s et 20s
      });
    }
    return generatedBubbles;
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-[-1]">
      {bubbles.map(bubble => (
        <div
          key={bubble.id}
          className="absolute bg-white dark:bg-gray-700 rounded-full opacity-0 animate-float"
          style={{
            width: `${bubble.size}px`,
            height: `${bubble.size}px`,
            left: `${bubble.left}%`,
            bottom: `-${bubble.size}px`, // Commence sous l'écran
            animationDelay: `${bubble.delay}s`,
            animationDuration: `${bubble.duration}s`,
            filter: 'blur(2px)', // Adoucit les bulles
          }}
        />
      ))}
    </div>
  );
};

export default FloatingBubbles;