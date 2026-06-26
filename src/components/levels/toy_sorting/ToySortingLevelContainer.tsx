import React from 'react';
import { ToySortingLevel1 } from './ToySortingLevel1';
import { ToySortingLevel2 } from './ToySortingLevel2';
import { ToySortingLevel3 } from './ToySortingLevel3';
import { ToySortingLevel4 } from './ToySortingLevel4';
import { ToySortingLevel5 } from './ToySortingLevel5';
import { MascotCustomization } from '../../../types';

interface ToySortingLevelContainerProps {
  activeLevel: number;
  onComplete: (stars: number) => void;
  onExit: () => void;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  shownTutorials: string[];
  onMarkTutorialShown: (id: string) => void;
  customization: MascotCustomization;
}

export const ToySortingLevelContainer: React.FC<ToySortingLevelContainerProps> = ({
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
    case 21:
      return <ToySortingLevel1 {...commonProps} />;
    case 22:
      return <ToySortingLevel2 {...commonProps} />;
    case 23:
      return <ToySortingLevel3 {...commonProps} />;
    case 24:
      return <ToySortingLevel4 {...commonProps} />;
    case 25:
      return <ToySortingLevel5 {...commonProps} />;
    default:
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-brand-pink/20">
          <h2 className="text-4xl font-display font-bold text-slate-850">
            Toy Sorting Level {activeLevel} Coming Soon!
          </h2>
          <button
            onClick={onExit}
            className="mt-8 px-8 py-4 bg-white rounded-full font-bold shadow-lg text-slate-900 cursor-pointer"
          >
            Back Home
          </button>
        </div>
      );
  }
};
