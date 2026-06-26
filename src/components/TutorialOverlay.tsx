import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Sparkles, ChevronRight } from 'lucide-react';
import { Mascot } from './Mascot';
import { MascotCustomization } from '../types';

interface TutorialStep {
  text: string;
  emoji: string;
}

interface TutorialOverlayProps {
  levelId: number;
  levelType: string;
  steps: TutorialStep[];
  onComplete: () => void;
  customization: MascotCustomization;
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ levelId, levelType, steps, onComplete, customization }) => {
  const [currentStep, setCurrentStep] = React.useState(0);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 bg-brand-blue/80 backdrop-blur-md"
      />
      
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="relative bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl border-x-8 border-b-8 border-brand-blue p-8 md:p-12 overflow-hidden flex flex-col items-center"
      >
        {/* Animated Background Polish */}
        <motion.div 
           animate={{ rotate: 360 }}
           transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
           className="absolute -top-32 -left-32 w-64 h-64 bg-brand-yellow/10 blur-[80px]"
        />

        <div className="relative mb-8">
           <Mascot customization={customization} size="lg" />
           <div className="absolute -bottom-2 -right-2 bg-brand-yellow px-4 py-1 rounded-full text-white font-display font-black text-xs md:text-sm shadow-md border-2 border-white">LESSON {levelId}</div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex flex-col items-center text-center w-full min-h-[200px]"
          >
            <span className="text-7xl md:text-9xl mb-6 drop-shadow-lg">{steps[currentStep].emoji}</span>
            <p className="text-2xl md:text-4xl font-display font-black text-slate-800 leading-tight">
              {steps[currentStep].text}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Step Indicators */}
        <div className="flex gap-2 mb-8 mt-6">
          {steps.map((_, i) => (
            <div 
              key={i} 
              className={`h-3 rounded-full transition-all duration-300 ${i === currentStep ? 'w-12 bg-brand-blue' : 'w-3 bg-slate-100'}`} 
            />
          ))}
        </div>

        <motion.button
          whileHover={{ scale: 1.05, y: -5 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleNext}
          className="w-full bg-brand-green py-6 rounded-full text-white font-display font-black text-2xl md:text-3xl shadow-xl shadow-brand-green/30 border-b-8 border-brand-green/60 active:border-b-0 transition-all flex items-center justify-center gap-4 group"
        >
          {currentStep === steps.length - 1 ? (
             <>
               <Sparkles className="w-8 h-8 group-hover:rotate-12" />
               START PLAYING!
             </>
          ) : (
            <>
              NEXT TIP
              <ChevronRight className="w-8 h-8" />
            </>
          )}
        </motion.button>
      </motion.div>
    </div>
  );
};
