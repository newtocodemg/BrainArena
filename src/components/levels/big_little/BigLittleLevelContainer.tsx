import React from 'react';
import { BigLittleLevel1 } from './BigLittleLevel1';
import { BigLittleLevel2 } from './BigLittleLevel2';
import { BigLittleLevel3 } from './BigLittleLevel3';
import { BigLittleLevel4 } from './BigLittleLevel4';
import { BigLittleLevel5 } from './BigLittleLevel5';
import { MascotCustomization } from '../../../types';

interface BigLittleLevelContainerProps {
  activeLevel: number;
  onComplete: (stars: number) => void;
  onExit: () => void;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  shownTutorials: string[];
  onMarkTutorialShown: (id: string) => void;
  customization: MascotCustomization;
}

export const BigLittleLevelContainer: React.FC<BigLittleLevelContainerProps> = ({
  activeLevel,
  onComplete,
  onExit,
  difficulty = 'EASY',
  shownTutorials,
  onMarkTutorialShown,
  customization,
}) => {
  const commonProps = {
    onComplete,
    onExit,
    difficulty,
    shownTutorials,
    onMarkTutorialShown,
    customization,
  };

  switch (activeLevel) {
    case 41:
      return <BigLittleLevel1 {...commonProps} />;
    case 42:
      return <BigLittleLevel2 {...commonProps} />;
    case 43:
      return <BigLittleLevel3 {...commonProps} />;
    case 44:
      return <BigLittleLevel4 {...commonProps} />;
    case 45:
      return <BigLittleLevel5 {...commonProps} />;
    default:
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-emerald-50">
          <h2 className="text-4xl font-display font-black text-slate-800 uppercase tracking-wider">
            Big & Little Level {activeLevel} Coming Soon!
          </h2>
          <button
            onClick={onExit}
            className="mt-8 px-8 py-4 bg-white border-2 border-emerald-400 rounded-full font-black shadow-lg text-emerald-700"
          >
            Back Home
          </button>
        </div>
      );
  }
};
