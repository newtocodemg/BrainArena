import React from 'react';
import confetti from 'canvas-confetti';
import { PatternPlayLevel1 } from './PatternPlayLevel1';
import { PatternPlayLevel2 } from './PatternPlayLevel2';
import { PatternPlayLevel3 } from './PatternPlayLevel3';
import { PatternPlayLevel4 } from './PatternPlayLevel4';
import { PatternPlayLevel5 } from './PatternPlayLevel5';
import { MascotCustomization } from '../../../types';

interface PatternPlayLevelContainerProps {
  activeLevel: number;
  onComplete: (stars: number) => void;
  onExit: () => void;
  shownTutorials: string[];
  onMarkTutorialShown: (id: string) => void;
  customization: MascotCustomization;
}

// Highly stylized particle burst utility to generate rich matching color shades and shoot dual-side cannons!
export const triggerPatternPlayParticleBurst = (color: string) => {
  const lowerColor = color.toLowerCase();
  let colors = ['#60a5fa', '#f43f5e', '#fbbf24', '#34d399']; // Balanced playful pastel palette default

  if (lowerColor.includes('red') || lowerColor.includes('rose') || lowerColor.includes('berry') || lowerColor.includes('strawberry')) {
    colors = ['#ff4b4b', '#ff6b6b', '#fa5252', '#ff8787', '#fca5a5'];
  } else if (lowerColor.includes('blue') || lowerColor.includes('sky') || lowerColor.includes('cyan') || lowerColor.includes('sapphire')) {
    colors = ['#228be6', '#339af0', '#4dabf7', '#74c0fc', '#a5f3fc'];
  } else if (lowerColor.includes('yellow') || lowerColor.includes('amber') || lowerColor.includes('gold') || lowerColor.includes('lemon')) {
    colors = ['#fab005', '#fcc419', '#ffd43b', '#ffe066', '#fef08a'];
  } else if (lowerColor.includes('green') || lowerColor.includes('emerald') || lowerColor.includes('mint') || lowerColor.includes('melon')) {
    colors = ['#40c057', '#51cf66', '#69db7c', '#8ce99a', '#a7f3d0'];
  } else if (lowerColor.includes('purple') || lowerColor.includes('grape') || lowerColor.includes('indigo') || lowerColor.includes('violet')) {
    colors = ['#7950f2', '#845ef7', '#be4bdb', '#cc5de8', '#e0e7ff'];
  } else if (lowerColor.includes('pink') || lowerColor.includes('bell')) {
    colors = ['#f06595', '#f783ac', '#faa2c1', '#fbcfe8', '#ffe4e6'];
  } else if (lowerColor.includes('drum')) {
    colors = ['#10b981', '#34d399', '#059669', '#a7f3d0'];
  } else if (lowerColor.includes('clap')) {
    colors = ['#f59e0b', '#fbbf24', '#f59f00', '#fef08a'];
  } else if (lowerColor.includes('bedtime') || lowerColor.includes('sleep') || lowerColor.includes('night')) {
    colors = ['#818cf8', '#6366f1', '#4f46e5', '#fbbf24', '#e0e7ff'];
  }

  // 1. Center pop burst
  confetti({
    particleCount: 55,
    spread: 75,
    origin: { y: 0.5 },
    colors: colors,
    ticks: 150,
    gravity: 0.9,
    scalar: 1.2
  });

  // 2. Left side cannon shoot up-and-right
  confetti({
    particleCount: 20,
    angle: 60,
    spread: 55,
    origin: { x: 0, y: 0.8 },
    colors: colors
  });

  // 3. Right side cannon shoot up-and-left
  confetti({
    particleCount: 20,
    angle: 120,
    spread: 55,
    origin: { x: 1, y: 0.8 },
    colors: colors
  });
};

export const PatternPlayLevelContainer: React.FC<PatternPlayLevelContainerProps> = ({
  activeLevel,
  onComplete,
  onExit,
  shownTutorials,
  onMarkTutorialShown,
  customization,
}) => {
  const commonProps = {
    onComplete,
    onExit,
    shownTutorials,
    onMarkTutorialShown,
    customization,
    triggerParticleBurst: triggerPatternPlayParticleBurst,
  };

  switch (activeLevel) {
    case 31:
      return <PatternPlayLevel1 {...commonProps} />;
    case 32:
      return <PatternPlayLevel2 {...commonProps} />;
    case 33:
      return <PatternPlayLevel3 {...commonProps} />;
    case 34:
      return <PatternPlayLevel4 {...commonProps} />;
    case 35:
      return <PatternPlayLevel5 {...commonProps} />;
    default:
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-brand-purple/20">
          <h2 className="text-4xl font-display font-bold text-slate-800">
            Pattern Play Level {activeLevel} Coming Soon!
          </h2>
          <button
            onClick={onExit}
            className="mt-8 px-8 py-4 bg-white rounded-full font-bold shadow-lg text-slate-900"
          >
            Back Home
          </button>
        </div>
      );
  }
};
