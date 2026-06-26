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
import { ArrowLeft, Star, Sparkles, Waves } from 'lucide-react';

interface LevelProps {
  onComplete: (stars: number) => void;
  onExit: () => void;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  shownTutorials: string[];
  onMarkTutorialShown: (id: string) => void;
  customization: MascotCustomization;
}

export const Level7: React.FC<LevelProps> = ({ onComplete, onExit, difficulty = 'EASY', shownTutorials, onMarkTutorialShown, customization }) => {
  const { playSound } = useSound();
  const [showTutorial, setShowTutorial] = useState(!shownTutorials.includes('DECOMPOSITION'));
  const [whole, setWhole] = useState(0);
  const [part1, setPart1] = useState(0);
  const [part2, setPart2] = useState(0);
  const [options, setOptions] = useState<number[]>([]);
  const [round, setRound] = useState(1);
  const [isSuccess, setIsSuccess] = useState(false);
  const [wrongChoice, setWrongChoice] = useState<number | null>(null);
  const maxRounds = 5;

  const generateRound = () => {
    let maxWhole = 10;
    if (difficulty === 'MEDIUM') maxWhole = 15;
    if (difficulty === 'HARD') maxWhole = 20;

    const total = Math.floor(Math.random() * (maxWhole - 2)) + 2;
    const p1 = Math.floor(Math.random() * (total - 1)) + 1;
    const p2 = total - p1;

    const others = new Set<number>();
    while(others.size < 3) {
      const wrong = Math.max(1, p2 + (Math.random() < 0.5 ? -1 : 1) * (Math.floor(Math.random() * 3) + 1));
      if (wrong !== p2 && wrong !== total) others.add(wrong);
    }

    setWhole(total);
    setPart1(p1);
    setPart2(p2);
    setOptions([p2, ...Array.from(others)].sort((a, b) => a - b));
    setIsSuccess(false);
    setWrongChoice(null);
  };

  useEffect(() => {
    generateRound();
  }, [difficulty]);

  const handleChoice = (val: number) => {
    if (isSuccess) return;

    if (val === part2) {
      playSound('CORRECT');
      setIsSuccess(true);
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#06b6d4', '#3b82f6', '#f472b6']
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
    <div className="relative min-h-screen w-full bg-cyan-900 flex flex-col items-center p-4 md:p-8 overflow-hidden select-none">
       {/* Underwater Background */}
       <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-cyan-400/20 to-transparent pointer-events-none" />
       
       {/* Animated Bubbles */}
       {[...Array(15)].map((_, i) => (
         <motion.div
           key={i}
           initial={{ y: 800, x: Math.random() * 100 + '%' }}
           animate={{ y: -200 }}
           transition={{ duration: 5 + Math.random() * 10, repeat: Infinity, ease: 'linear' }}
           className="absolute w-4 h-4 md:w-8 md:h-8 rounded-full bg-white/10 border border-white/20 blur-[1px]"
         />
       ))}

      <AnimatePresence>
        {showTutorial && (
          <TutorialOverlay
            levelId={7}
            levelType="DECOMPOSITION"
            steps={[
              { emoji: '🫧', text: 'Large bubble is the total count!' },
              { emoji: '🔗', text: 'Small bubbles are the pieces that make it.' },
              { emoji: '🧩', text: 'Find the missing piece to balance the scale!' }
            ]}
            onComplete={() => {
              setShowTutorial(false);
              onMarkTutorialShown('DECOMPOSITION');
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
           Ocean Number Bonds <Waves className="text-cyan-400" />
         </h2>

          <div className="relative w-full max-w-lg h-[300px] md:h-[450px] flex items-center justify-center mt-4">
             {/* SVG Connector Lines - Using dynamic paths for better alignment */}
             <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-visible">
                <defs>
                   <linearGradient id="lineGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="white" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="white" stopOpacity="0.1" />
                   </linearGradient>
                </defs>
                <motion.line 
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  x1="50%" y1="30%" x2="25%" y2="75%" 
                  stroke="url(#lineGrad)" strokeWidth="12" strokeLinecap="round" strokeDasharray="20 15"
                />
                <motion.line 
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  x1="50%" y1="30%" x2="75%" y2="75%" 
                  stroke="url(#lineGrad)" strokeWidth="12" strokeLinecap="round" strokeDasharray="20 15"
                />
             </svg>

             {/* Whole Bubble */}
             <motion.div 
                animate={{ 
                  y: [0, -15, 0],
                  scale: [1, 1.02, 1]
                }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-[5%] left-1/2 -translate-x-1/2 w-40 h-40 md:w-64 md:h-64 bg-gradient-to-br from-cyan-300 via-cyan-500 to-blue-600 rounded-full border-8 border-white/30 shadow-[0_0_80px_rgba(34,211,238,0.4)] flex items-center justify-center z-10"
             >
                <span className="text-white font-display font-black text-6xl md:text-9xl drop-shadow-[0_4px_12px_rgba(0,0,0,0.3)]">{whole}</span>
                <div className="absolute top-6 left-6 w-16 h-16 bg-white/30 rounded-full blur-[15px]" />
             </motion.div>

             {/* Part 1 */}
             <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute bottom-[0%] left-[5%] w-28 h-28 md:w-40 md:h-40 bg-gradient-to-br from-purple-400 to-indigo-600 rounded-full border-4 md:border-8 border-white/40 flex items-center justify-center shadow-xl ring-8 ring-white/5"
             >
                <span className="text-white font-display font-black text-4xl md:text-6xl">{part1}</span>
                <div className="absolute top-2 left-2 w-8 h-8 bg-white/20 rounded-full blur-[5px]" />
             </motion.div>

             {/* Part 2 (Empty/Target) */}
             <motion.div 
                className={`absolute bottom-[0%] right-[5%] w-28 h-28 md:w-40 md:h-40 rounded-full border-4 md:border-8 border-white/80 border-dashed flex items-center justify-center transition-all bg-white/10
                  ${isSuccess ? 'bg-brand-green border-solid shadow-[0_0_50px_rgba(74,222,128,0.6)]' : 'animate-pulse'}`}
             >
                {isSuccess ? (
                  <motion.span 
                    initial={{ scale: 0, rotate: -45 }} 
                    animate={{ scale: 1, rotate: 0 }} 
                    className="text-white font-display font-black text-4xl md:text-6xl"
                  >
                    {part2}
                  </motion.span>
                ) : (
                  <span className="text-white/30 font-display font-black text-4xl md:text-6xl">?</span>
                )}
             </motion.div>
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
                className={`h-24 md:h-28 rounded-full border-b-8 text-4xl md:text-5xl font-display font-black transition-all shadow-xl
                  ${isSuccess && option === part2 
                    ? 'bg-brand-green border-brand-green/40 text-white' 
                    : wrongChoice === option
                      ? 'bg-brand-pink border-brand-pink/40 text-white animate-shake'
                      : 'bg-white border-slate-100 text-cyan-600'}`}
              >
                {option}
              </motion.button>
            ))}
         </div>
      </div>
    </div>
  );
};
