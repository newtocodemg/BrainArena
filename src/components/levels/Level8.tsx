/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { useSound } from '../SoundManager';
import { TutorialOverlay } from '../TutorialOverlay';
import { ProgressBar } from '../ProgressBar';
import { MascotCustomization } from '../../types';
import { ArrowLeft, Star, Sparkles, Utensils } from 'lucide-react';

interface LevelProps {
  onComplete: (stars: number) => void;
  onExit: () => void;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  shownTutorials: string[];
  onMarkTutorialShown: (id: string) => void;
  customization: MascotCustomization;
}

type PatternType = 'REPEATING' | 'INCREMENTING' | 'ALTERNATING';

const ITEMS = ['🍎', '🍕', '🍰', '🍪', '🍔', '🍦', '🍩', '🍉'];

export const Level8: React.FC<LevelProps> = ({ onComplete, onExit, difficulty = 'EASY', shownTutorials, onMarkTutorialShown, customization }) => {
  const { playSound } = useSound();
  const [showTutorial, setShowTutorial] = useState(!shownTutorials.includes('LOGIC'));
  const [sequence, setSequence] = useState<any[]>([]);
  const [correctValue, setCorrectValue] = useState<any>(null);
  const [options, setOptions] = useState<any[]>([]);
  const [round, setRound] = useState(1);
  const [isSuccess, setIsSuccess] = useState(false);
  const [wrongChoice, setWrongChoice] = useState<any | null>(null);
  const maxRounds = 5;

  const generateRound = () => {
    let mode: PatternType = 'REPEATING';
    if (difficulty === 'MEDIUM') mode = Math.random() < 0.5 ? 'REPEATING' : 'INCREMENTING';
    if (difficulty === 'HARD') mode = Math.random() < 0.3 ? 'REPEATING' : (Math.random() < 0.5 ? 'INCREMENTING' : 'ALTERNATING');

    let seq: any[] = [];
    let correct: any = null;
    let fallbackOptions: any[] = [];

    if (mode === 'REPEATING') {
      const item1 = ITEMS[Math.floor(Math.random() * ITEMS.length)];
      let item2 = ITEMS[Math.floor(Math.random() * ITEMS.length)];
      while(item1 === item2) item2 = ITEMS[Math.floor(Math.random() * ITEMS.length)];
      
      seq = [item1, item2, item1, item2, item1];
      correct = item2;
      fallbackOptions = ITEMS.filter(i => i !== item2 && i !== item1).slice(0, 3);
    } else if (mode === 'INCREMENTING') {
      const start = Math.floor(Math.random() * 5) + 1;
      const step = difficulty === 'HARD' ? (Math.random() < 0.5 ? 2 : 5) : 2;
      seq = [start, start + step, start + step * 2, start + step * 3];
      correct = start + step * 4;
      fallbackOptions = [correct - 1, correct + 1, correct + step - 1];
    } else { // ALTERNATING
      const base = Math.floor(Math.random() * 5) + 1;
      seq = [base, '🍎', base + 1, '🍎', base + 2];
      correct = '🍎';
      fallbackOptions = ITEMS.filter(i => i !== '🍎').slice(0, 3);
    }

    setSequence(seq);
    setCorrectValue(correct);
    setOptions([correct, ...fallbackOptions].sort(() => Math.random() - 0.5));
    setIsSuccess(false);
    setWrongChoice(null);
  };

  useEffect(() => {
    generateRound();
  }, [difficulty]);

  const handleChoice = (val: any) => {
    if (isSuccess) return;

    if (val === correctValue) {
      playSound('CORRECT');
      setIsSuccess(true);
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#fbbf24', '#f87171', '#34d399']
      });

      setTimeout(() => {
        if (round < maxRounds) {
          setRound(prev => prev + 1);
          generateRound();
        } else {
          onComplete(3);
        }
      }, 2000);
    } else {
      playSound('WRONG');
      setWrongChoice(val);
      setTimeout(() => setWrongChoice(null), 1000);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-emerald-900 flex flex-col items-center p-4 md:p-8 overflow-hidden select-none">
       {/* Forest Background */}
       <div className="absolute inset-0 opacity-20 pointer-events-none">
          {[...Array(20)].map((_, i) => (
             <div 
               key={i} 
               className="absolute text-6xl"
               style={{ 
                 top: Math.random() * 100 + '%', 
                 left: Math.random() * 100 + '%',
                 transform: `rotate(${Math.random() * 360}deg)` 
               }}
             >
               🌿
             </div>
          ))}
       </div>

      <AnimatePresence>
        {showTutorial && (
          <TutorialOverlay
            levelId={8}
            levelType="LOGIC"
            steps={[
              { emoji: '🔎', text: 'Look at the picnic pattern!' },
              { emoji: '🥧', text: 'What item comes next in the row?' },
              { emoji: '💡', text: 'Some are numbers, some are snacks!' }
            ]}
            onComplete={() => {
              setShowTutorial(false);
              onMarkTutorialShown('LOGIC');
            }}
            customization={customization}
          />
        )}
      </AnimatePresence>

      <div className="w-full flex justify-between items-center z-50 mb-4 max-w-5xl mx-auto">
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onExit}
          className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl text-white backdrop-blur-md border border-white/20"
        >
          <ArrowLeft className="w-6 h-6" />
        </motion.button>
        
        <ProgressBar 
          current={round} 
          total={maxRounds} 
          color="bg-brand-yellow"
          className="flex-1 max-w-sm sm:max-w-md mx-4"
        />
      </div>

      <div className="flex-1 w-full max-w-4xl flex flex-col items-center justify-center gap-12 z-10">
         <h2 className="text-3xl md:text-5xl font-display font-black text-white text-center drop-shadow-lg flex items-center gap-4">
           Pattern Picnic <Utensils className="text-brand-yellow" />
         </h2>

         <div className="w-full bg-white/5 backdrop-blur-sm p-8 rounded-[4rem] border-4 border-white/10 shadow-2xl flex items-center justify-center gap-4 md:gap-8 flex-wrap">
            {sequence.map((item, idx) => (
              <motion.div 
                key={idx}
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="w-20 h-20 md:w-32 md:h-32 bg-white rounded-3xl flex items-center justify-center text-4xl md:text-6xl shadow-lg border-b-8 border-slate-200"
              >
                {item}
              </motion.div>
            ))}
            
            <motion.div 
               animate={isSuccess ? { scale: 1 } : { scale: [1, 1.1, 1] }}
               transition={{ duration: 1.5, repeat: Infinity }}
               className={`w-20 h-20 md:w-32 md:h-32 rounded-3xl border-4 border-dashed flex items-center justify-center text-4xl md:text-6xl transition-all
                 ${isSuccess ? 'bg-brand-green border-solid border-white shadow-xl' : 'bg-white/20 border-white/40'}`}
            >
               {isSuccess ? correctValue : "?"}
            </motion.div>
         </div>

         {/* Options */}
         <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full px-4">
            {options.map((option, idx) => (
              <motion.button
                key={idx}
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleChoice(option)}
                disabled={isSuccess}
                className={`h-24 md:h-28 rounded-3xl border-b-8 text-4xl md:text-5xl font-display font-black transition-all shadow-xl
                  ${isSuccess && option === correctValue 
                    ? 'bg-brand-green border-brand-green/40 text-white' 
                    : wrongChoice === option
                      ? 'bg-brand-pink border-brand-pink/40 text-white animate-shake'
                      : 'bg-white border-slate-100 text-emerald-700'}`}
              >
                {option}
              </motion.button>
            ))}
         </div>
      </div>
    </div>
  );
};
