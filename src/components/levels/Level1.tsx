/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { useSound } from '../SoundManager';
import { TutorialOverlay } from '../TutorialOverlay';
import { ProgressBar } from '../ProgressBar';
import { MascotCustomization } from '../../types';

interface LevelProps {
  onComplete: (stars: number) => void;
  onExit: () => void;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  shownTutorials: string[];
  onMarkTutorialShown: (id: string) => void;
  customization: MascotCustomization;
}

const ITEMS = ['🍎', '🍌', '🍓', '🥕', '🥑', '🦁', '🐘', '🦒', '🦓', '🐼'];

export const Level1: React.FC<LevelProps> = ({ onComplete, onExit, difficulty = 'EASY', shownTutorials, onMarkTutorialShown, customization }) => {
  const { playSound } = useSound();
  const [showTutorial, setShowTutorial] = useState(!shownTutorials.includes('COUNTING'));
  const [count, setCount] = useState(1);
  const [collected, setCollected] = useState(0);
  const [options, setOptions] = useState<number[]>([]);
  const [round, setRound] = useState(1);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [currentItem, setCurrentItem] = useState(ITEMS[0]);
  const [items, setItems] = useState<{ id: number; left: number; top: number; isCollected: boolean }[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const basketRef = useRef<HTMLDivElement>(null);

  const maxRounds = 5;

  const generateRound = () => {
    let minC = 3, maxC = 5;
    if (difficulty === 'MEDIUM') {
      minC = 6; maxC = 10;
    } else if (difficulty === 'HARD') {
      minC = 11; maxC = 15;
    }
    
    const newCount = Math.floor(Math.random() * (maxC - minC + 1)) + minC;
    setCount(newCount);
    setCollected(0);
    setCurrentItem(ITEMS[Math.floor(Math.random() * ITEMS.length)]);
    
    const newItems = Array.from({ length: newCount }).map((_, i) => ({
      id: i,
      left: 10 + Math.random() * 70,
      top: 10 + Math.random() * 25,
      isCollected: false
    }));
    setItems(newItems);

    const optionCount = difficulty === 'EASY' ? 1 : 2;
    const others = new Set<number>();
    while(others.size < optionCount) {
      const wrong = Math.max(1, newCount + (Math.random() < 0.5 ? -1 : 1) * (Math.floor(Math.random() * 3) + 1));
      if (wrong !== newCount) others.add(wrong);
    }
    setOptions([newCount, ...Array.from(others)].sort(() => Math.random() - 0.5));
    setIsCorrect(null);
  };

  useEffect(() => {
    generateRound();
  }, []);

  const handleDragEnd = (event: any, info: any, itemId: number) => {
    if (!basketRef.current) return;
    
    const basketRect = basketRef.current.getBoundingClientRect();
    const px = info.point.x;
    const py = info.point.y;
    
    if (
      px >= basketRect.left &&
      px <= basketRect.right &&
      py >= basketRect.top &&
      py <= basketRect.bottom
    ) {
      setItems(prev => prev.map(item => item.id === itemId ? { ...item, isCollected: true } : item));
      setCollected(c => c + 1);
      playSound('POP');
      
      // Haptic/visual feedback on basket
      if (basketRef.current) {
        basketRef.current.animate([
          { transform: 'scale(1)' },
          { transform: 'scale(1.1)' },
          { transform: 'scale(1)' }
        ], { duration: 200 });
      }
    }
  };

  const handleChoice = (choice: number) => {
    if (collected < count) return; // Must collect all items first
    
    if (choice === count) {
      setIsCorrect(true);
      playSound('CORRECT');
      confetti({
        particleCount: 150,
        spread: 90,
        origin: { y: 0.7 }
      });
      
      setTimeout(() => {
        if (round >= maxRounds) {
          onComplete(3);
        } else {
          setRound(r => r + 1);
          generateRound();
        }
      }, 2000);
    } else {
      setIsCorrect(false);
      playSound('WRONG');
      setTimeout(() => setIsCorrect(null), 1000);
    }
  };

  return (
    <div ref={containerRef} className="relative min-h-screen w-full bg-gradient-to-b from-brand-yellow/10 to-brand-green/10 flex flex-col items-center p-4 md:p-8 overflow-y-auto overflow-x-hidden select-none">
      <AnimatePresence>
        {showTutorial && (
          <TutorialOverlay
            levelId={1}
            levelType="COUNTING"
            steps={[
              { emoji: '🍎', text: 'Drag the snacks to the basket!' },
              { emoji: '🧺', text: 'Count them one by one.' },
              { emoji: '🔢', text: 'Tap the number of items you put in!' }
            ]}
            onComplete={() => {
              setShowTutorial(false);
              onMarkTutorialShown('COUNTING');
            }}
            customization={customization}
          />
        )}
      </AnimatePresence>

      <div className="w-full flex justify-between items-center z-30 mb-4 max-w-5xl mx-auto">
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => { playSound('CLICK'); onExit(); }} 
          className="p-2 sm:p-3 bg-white rounded-full shadow-lg text-slate-600 font-bold border-2 border-brand-yellow/30 text-xs sm:text-base"
        >
          🏠 HOME
        </motion.button>
        
        <ProgressBar 
          current={round} 
          total={maxRounds} 
          color="bg-brand-yellow"
          className="flex-1 max-w-sm sm:max-w-md mx-4"
        />
      </div>

      <div className="flex flex-col items-center w-full max-w-4xl mx-auto flex-1 relative min-h-0 justify-center gap-4">
        <h2 className="text-xl sm:text-3xl md:text-5xl font-display font-black text-slate-800 text-center px-4 drop-shadow-sm shrink-0 leading-tight">
          Put all <span className="text-brand-yellow bg-white px-2 sm:px-3 py-0.5 rounded-xl sm:rounded-2xl border-2 sm:border-4 border-white shadow-lg">{count} {currentItem}s</span> in the basket!
        </h2>
        
        {/* Play Area */}
        <div className="relative w-full flex-1 flex flex-col items-center min-h-[300px] md:min-h-[400px] justify-center">
          <div className="relative w-full flex-1">
            <AnimatePresence>
              {items.map((item) => !item.isCollected && (
                <motion.div
                  key={item.id}
                  drag
                  dragConstraints={containerRef}
                  dragElastic={0.1}
                  onDragEnd={(e, i) => handleDragEnd(e, i, item.id)}
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, opacity: 0, y: 100 }}
                  whileHover={{ scale: 1.1 }}
                  whileDrag={{ scale: 1.2, zIndex: 100 }}
                  className="absolute text-5xl sm:text-7xl md:text-9xl cursor-grab active:cursor-grabbing select-none hover:drop-shadow-xl touch-none"
                  style={{ left: `${item.left}%`, top: `${item.top}%` }}
                >
                  {currentItem}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Basket Container */}
          <div className="relative mb-6 md:mb-12 mt-4 shrink-0 px-4">
            <div 
              ref={basketRef}
              className={`relative w-36 h-18 sm:w-48 sm:h-24 md:w-80 md:h-44 bg-orange-800/20 rounded-b-[2rem] sm:rounded-b-[3rem] md:rounded-b-[4rem] border-x-4 md:border-x-8 border-b-4 md:border-b-8 border-orange-900/30 flex items-end justify-center backdrop-blur-sm transition-all
                ${collected === count ? 'ring-4 md:ring-8 ring-brand-green ring-offset-2 md:ring-offset-4 shadow-[0_0_40px_rgba(34,197,94,0.3)]' : 'shadow-xl'}`}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-orange-900/10 to-transparent rounded-b-[2rem] sm:rounded-b-[3rem] md:rounded-b-[4rem]" />
              
              {/* Items in basket */}
              <div className="flex flex-wrap gap-0.5 md:gap-2 p-2 md:p-6 justify-center max-w-full overflow-hidden">
                 <AnimatePresence>
                    {Array.from({ length: collected }).map((_, i) => (
                      <motion.span 
                        key={i} 
                        initial={{ y: -60, opacity: 0, rotate: i * 20 }} 
                        animate={{ y: 0, opacity: 1 }} 
                        className="text-2xl sm:text-3xl md:text-5xl drop-shadow-md"
                      >
                        {currentItem}
                      </motion.span>
                    ))}
                 </AnimatePresence>
              </div>
              
              <div className="absolute -bottom-4 md:-bottom-5 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-white px-3 md:px-6 py-0.5 md:py-2 rounded-full shadow-lg border-2 md:border-4 border-brand-yellow font-display font-black text-brand-yellow text-xs sm:text-lg md:text-3xl z-10">
                {collected} / {count}
              </div>
            </div>
            
            <AnimatePresence>
              {collected === count && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-10 -right-2 sm:-right-4 md:-right-8 bg-brand-green text-white p-1.5 sm:p-2 md:p-3 rounded-full shadow-lg border-2 md:border-4 border-white z-20"
                >
                  <span className="text-xs sm:text-base md:text-2xl font-black italic">FULL!</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="w-full max-w-4xl mx-auto mt-4 sm:mt-8 z-30 shrink-0 pb-8">
        <AnimatePresence>
          {collected === count && (
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="flex flex-col items-center gap-4 bg-white/60 p-4 md:p-6 rounded-[2rem] md:rounded-[3rem] backdrop-blur-md shadow-2xl border-4 border-white"
            >
              <p className="text-base sm:text-xl md:text-2xl font-display font-bold text-slate-700">How many did you collect?</p>
              <div className="flex gap-3 sm:gap-4 md:gap-8 justify-center w-full flex-wrap">
                {options.map((opt, idx) => (
                  <motion.button
                    key={`${idx}-${opt}`}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleChoice(opt)}
                    className={`w-16 h-16 sm:w-20 sm:h-20 md:w-32 md:h-32 rounded-xl sm:rounded-2xl md:rounded-3xl text-2xl sm:text-4xl md:text-6xl font-display font-black shadow-xl border-b-4 sm:border-b-8 transition-all active:border-b-0
                      ${isCorrect === true && opt === count ? 'bg-brand-green border-brand-green/60 text-white' : 
                        isCorrect === false && opt !== count ? 'bg-brand-pink border-brand-pink/60 text-white' : 
                        'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-brand-yellow/5'}`}
                  >
                    {opt}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};


