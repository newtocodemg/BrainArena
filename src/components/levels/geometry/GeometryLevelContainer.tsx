import React from 'react';
import { GeometryLevel1 } from './GeometryLevel1';
import { GeometryLevel2 } from './GeometryLevel2';
import { GeometryLevel3 } from './GeometryLevel3';
import { GeometryLevel4 } from './GeometryLevel4';
import { GeometryLevel5 } from './GeometryLevel5';
import { MascotCustomization } from '../../../types';

interface GeometryLevelContainerProps {
  activeLevel: number;
  onComplete: (stars: number) => void;
  onExit: () => void;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  shownTutorials: string[];
  onMarkTutorialShown: (id: string) => void;
  customization: MascotCustomization;
}

export const GeometryLevelContainer: React.FC<GeometryLevelContainerProps> = ({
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
    case 11:
      return <GeometryLevel1 {...commonProps} />;
    case 12:
      return <GeometryLevel2 {...commonProps} />;
    case 13:
      return <GeometryLevel3 {...commonProps} />;
    case 14:
      return <GeometryLevel4 {...commonProps} />;
    case 15:
      return <GeometryLevel5 {...commonProps} />;
    default:
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-brand-purple/20">
          <h2 className="text-4xl font-display font-bold text-slate-800">
            Geometry Level {activeLevel} Coming Soon!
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
