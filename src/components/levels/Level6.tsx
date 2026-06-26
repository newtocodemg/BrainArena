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
import { ArrowLeft, Star, Sparkles, Rocket } from 'lucide-react';

interface LevelProps {
  onComplete: (stars: number) => void;
  onExit: () => void;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  shownTutorials: string[];
  onMarkTutorialShown: (id: string) => void;
  customization: MascotCustomization;
}

const ALIENS = ['👽', '👾', '🤖', '🛸', '🛰️'];

export const Level6: React.FC<LevelProps> = ({ onComplete, onExit, difficulty = 'EASY', shownTutorials, onMarkTutorialShown, customization }) => {
  const { playSound } = useSound();
  const [showTutorial, setShowTutorial] = useState(!shownTutorials.includes('ADDITION'));
  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useState(0);
  const [options, setOptions] = useState<number[]>([]);
  const [round, setRound] = useState(1);
  const [isSuccess, setIsSuccess] = useState(false);
  const [wrongChoice, setWrongChoice] = useState<number | null>(null);
  const maxRounds = 5;

  const generateRound = () => {
    let maxNum = 5;
    if (difficulty === 'MEDIUM') maxNum = 10;
    if (difficulty === 'HARD') maxNum = 15;

    const n1 = Math.floor(Math.random() * (maxNum - 1)) + 1;
    const n2 = Math.floor(Math.random() * (maxNum - 1)) + 1;
    const correct = n1 + n2;

    const others = new Set<number>();
    while(others.size < (difficulty === 'EASY' ? 2 : 3)) {
      const wrong = Math.max(1, correct + (Math.random() < 0.5 ? -1 : 1) * (Math.floor(Math.random() * 3) + 1));
      if (wrong !== correct) others.add(wrong);
    }

    setNum1(n1);
    setNum2(n2);
    setOptions([correct, ...Array.from(others)].sort((a, b) => a - b));
    setIsSuccess(false);
    setWrongChoice(null);
  };

  useEffect(() => {
    generateRound();
  }, [difficulty]);

  const handleChoice = (val: number) => {
    if (isSuccess) return;

    if (val === num1 + num2) {
      playSound('CORRECT');
      setIsSuccess(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#4ade80', '#60a5fa', '#f472b6']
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
    <div className="relative min-h-screen w-full bg-slate-900 flex flex-col items-center p-4 md:p-8 overflow-hidden select-none">
       {/* Stars Background */}
       <div className="absolute inset-0 pointer-events-none">
          {[...Array(50)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: Math.random() }}
              animate={{ opacity: [0.2, 0.8, 0.2] }}
              transition={{ duration: 2 + Math.random() * 3, repeat: Infinity }}
              className="absolute bg-white rounded-full"
              style={{
                width: Math.random() * 3 + 'px',
                height: Math.random() * 3 + 'px',
                top: Math.random() * 100 + '%',
                left: Math.random() * 100 + '%',
              }}
            />
          ))}
       </div>

      <AnimatePresence>
        {showTutorial && (
          <TutorialOverlay
            levelId={6}
            levelType="ADDITION"
            steps={[
              { emoji: '👾', text: 'Count the aliens on both platforms!' },
              { emoji: '➕', text: 'Put them together in your head.' },
              { emoji: '🔢', text: 'Pick the total count to beam them up!' }
            ]}
            onComplete={() => {
              setShowTutorial(false);
              onMarkTutorialShown('ADDITION');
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
          color="bg-brand-blue"
          className="flex-1 max-w-sm sm:max-w-md mx-4"
        />
      </div>

      <div className="flex-1 w-full max-w-4xl flex flex-col items-center justify-center gap-12 z-10">
         <h2 className="text-3xl md:text-5xl font-display font-black text-white text-center drop-shadow-lg flex items-center gap-4">
           How many Aliens? <Rocket className="text-brand-blue" />
         </h2>

         <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16 w-full justify-center">
            {/* Platform 1 */}
            <div className="flex flex-col items-center gap-4">
               <div className="w-48 h-16 md:w-64 md:h-20 bg-slate-800 rounded-[2rem] border-b-8 border-slate-950 shadow-2xl relative flex items-center justify-center">
                  <div className="absolute -top-12 flex flex-wrap justify-center gap-2 max-w-[180px]">
                    {[...Array(num1)].map((_, i) => (
                      <motion.span 
                        key={i} 
                        initial={{ scale: 0, y: -20 }}
                        animate={{ scale: 1, y: 0 }}
                        className="text-3xl md:text-4xl"
                      >
                        {ALIENS[i % ALIENS.length]}
                      </motion.span>
                    ))}
                  </div>
                  <span className="text-white font-black text-2xl opacity-20">PLATFORM A</span>
               </div>
            </div>

            <div className="text-white font-display font-black text-5xl md:text-7xl">+</div>

            {/* Platform 2 */}
            <div className="flex flex-col items-center gap-4">
               <div className="w-48 h-16 md:w-64 md:h-20 bg-slate-800 rounded-[2rem] border-b-8 border-slate-950 shadow-2xl relative flex items-center justify-center">
                  <div className="absolute -top-12 flex flex-wrap justify-center gap-2 max-w-[180px]">
                    {[...Array(num2)].map((_, i) => (
                      <motion.span 
                        key={i} 
                        initial={{ scale: 0, y: -20 }}
                        animate={{ scale: 1, y: 0 }}
                        className="text-3xl md:text-4xl"
                      >
                        {ALIENS[(i + 2) % ALIENS.length]}
                      </motion.span>
                    ))}
                  </div>
                  <span className="text-white font-black text-2xl opacity-20">PLATFORM B</span>
               </div>
            </div>
         </div>

         {/* Options */}
         <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full px-4">
            {options.map((option, idx) => (
              <motion.button
                key={`${idx}-${option}`}
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleChoice(option)}
                disabled={isSuccess}
                className={`h-24 md:h-32 rounded-3xl border-b-8 text-4xl md:text-6xl font-display font-black transition-all shadow-xl
                  ${isSuccess && option === num1 + num2 
                    ? 'bg-brand-green border-brand-green/40 text-white' 
                    : wrongChoice === option
                      ? 'bg-brand-pink border-brand-pink/40 text-white animate-shake'
                      : 'bg-white border-slate-100 text-slate-800'}`}
              >
                {option}
              </motion.button>
            ))}
         </div>
      </div>

      <AnimatePresence>
        {isSuccess && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 2 }}
            className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
          >
            <div className="bg-brand-green p-12 rounded-[4rem] shadow-[0_0_100px_rgba(74,222,128,0.5)] border-4 border-white flex flex-col items-center">
                <Sparkles className="w-24 h-24 text-white animate-spin-slow mb-4" />
                <span className="font-display font-black text-white text-6xl italic">SPACE BLAST!</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
