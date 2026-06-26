import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Sparkles, Volume2 } from 'lucide-react';
import { useSound } from '../SoundManager';
import { MascotCustomization } from '../../types';

// Game Component imports
import { TalkingCards } from './TalkingCards';
import { RhymeRescue } from './RhymeRescue';
import { StoryAdventure } from './StoryAdventure';
import { MagicMemoryForest } from './MagicMemoryForest';
import { HideSeekWorld } from './HideSeekWorld';
import { SpotDifference } from './SpotDifference';
import { MiniCityPlanning } from './MiniCityPlanning';

interface AdventuresGameContainerProps {
  activeLevel: number;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  onComplete: (stars: number) => void;
  onExit: () => void;
  customization: MascotCustomization;
}

export const AdventuresGameContainer: React.FC<AdventuresGameContainerProps> = ({
  activeLevel,
  difficulty,
  onComplete,
  onExit,
  customization
}) => {
  const { playSound } = useSound();

  const handleBackClick = () => {
    playSound('CLICK');
    onExit();
  };

  const renderActiveGame = () => {
    switch (activeLevel) {
      case 71:
        return <TalkingCards difficulty={difficulty} onComplete={onComplete} customization={customization} />;
      case 72:
        return <RhymeRescue difficulty={difficulty} onComplete={onComplete} customization={customization} />;
      case 73:
        return <StoryAdventure difficulty={difficulty} onComplete={onComplete} customization={customization} />;
      case 74:
        return <MagicMemoryForest difficulty={difficulty} onComplete={onComplete} customization={customization} />;
      case 75:
        return <HideSeekWorld difficulty={difficulty} onComplete={onComplete} customization={customization} />;
      case 76:
        return <SpotDifference difficulty={difficulty} onComplete={onComplete} customization={customization} />;
      case 77:
        return <MiniCityPlanning difficulty={difficulty} onComplete={onComplete} customization={customization} />;
      default:
        return (
          <div className="text-center py-20 bg-white rounded-3xl border shadow-md px-6">
            <h4 className="text-2xl font-black text-rose-900 leading-none">Creative Quest Coming Soon!</h4>
            <p className="text-slate-400 mt-2 text-sm uppercase tracking-wider font-bold">This adventure is unlocking shortly!</p>
          </div>
        );
    }
  };

  // Theme-sensitive border styles based on active level
  const getTopTag = () => {
    switch (activeLevel) {
      case 71: return '🃏 Interactive Flashcards';
      case 72: return '🎵 Rhythm & Rhyme Rescue';
      case 73: return '📚 Choose Story Adventure';
      case 74: return '🌲 Magic Forest Memory';
      case 75: return '🔎 Hide & Seek World';
      case 76: return '⚖️ Spot The Difference';
      case 77: return '🏙️ Mini City Planners';
      default: return '✨ Epic Adventures';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 relative pb-16 pt-6 select-none overflow-x-hidden">
      
      {/* Background Animated Floating Sparkles */}
      <div className="absolute top-10 left-10 w-2 h-2 bg-purple-400 rounded-full animate-ping pointer-events-none" />
      <div className="absolute bottom-16 right-16 w-3 h-3 bg-pink-400 rounded-full animate-bounce pointer-events-none" />

      {/* Central Interactive Header */}
      <div className="w-full max-w-4xl mx-auto px-4 flex items-center justify-between gap-4 mb-4 select-none">
        <motion.button
          whileHover={{ scale: 1.05, x: -4 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleBackClick}
          className="flex items-center gap-1.5 bg-white px-4 py-2.5 rounded-2xl shadow-sm border border-slate-200 text-slate-650 hover:text-slate-800 cursor-pointer text-xs font-sans font-black uppercase tracking-wider text-slate-600"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back Map
        </motion.button>

        <span className="bg-yellow-105 border border-amber-205 text-amber-900 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-amber-100/70 border-amber-200">
          🔮 {getTopTag()}
        </span>
      </div>

      {/* Render selected adventure */}
      <div className="w-full relative px-1 max-w-5xl mx-auto mt-2">
        {renderActiveGame()}
      </div>

    </div>
  );
};
