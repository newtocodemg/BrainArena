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

import mascotImage from '../../assets/images/game_mascot_final_1779106508586.png';

const ITEMS = ['🍎', '⭐', '🎈', '🍭', '🍓'];

export const Level2: React.FC<LevelProps> = ({ onComplete, onExit, difficulty = 'EASY', shownTutorials, onMarkTutorialShown, customization }) => {
  const { playSound } = useSound();
  const [showTutorial, setShowTutorial] = useState(!shownTutorials.includes('MATCHING'));
  const [round, setRound] = useState(1);
  const [targetNumber, setTargetNumber] = useState(3);
  const [bubbles, setBubbles] = useState<{ id: number; num: number; x: number; y: number }[]>([]);
  const [isSuccess, setIsSuccess] = useState(false);
  const [item, setItem] = useState(ITEMS[0]);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const maxRounds = 5;

  const generateRound = () => {
    let minN = 1, maxN = 5, bubbleCount = 3;
    if (difficulty === 'MEDIUM') {
      maxN = 10;
      bubbleCount = 5;
    } else if (difficulty === 'HARD') {
      maxN = 20;
      bubbleCount = 8;
    }

    const target = Math.floor(Math.random() * maxN) + 1;
    setTargetNumber(target);
    setItem(ITEMS[Math.floor(Math.random() * ITEMS.length)]);
    
    const others = new Set<number>();
    while(others.size < bubbleCount - 1) {
      const wrong = Math.floor(Math.random() * (maxN + 5)) + 1;
      if (wrong !== target) others.add(wrong);
    }
    
    const nums = [target, ...Array.from(others)].sort(() => Math.random() - 0.5);
    const newBubbles = nums.map((num, i) => ({
      id: i,
      num,
      x: (100 / bubbleCount) * i + (100 / (bubbleCount * 2)) - 10, 
      y: 5 + Math.random() * 15
    }));
    
    setBubbles(newBubbles);
    setIsSuccess(false);
  };

  useEffect(() => {
    generateRound();
  }, []);

  const handleDragEnd = (event: any, info: any, bubbleId: number, num: number) => {
    const dropZone = document.getElementById('monster-mouth');
    if (!dropZone) return;

    const rect = dropZone.getBoundingClientRect();
    const isOverTarget = 
      info.point.x > rect.left && 
      info.point.x < rect.right && 
      info.point.y > rect.top && 
      info.point.y < rect.bottom;

    if (isOverTarget && num === targetNumber) {
      setIsSuccess(true);
      playSound('CORRECT');
      setBubbles([]); 
      confetti({
        particleCount: 80,
        spread: 60,
        colors: ['#F5A623', '#4A90E2', '#7ED321']
      });

      setTimeout(() => {
        if (round >= maxRounds) {
          playSound('CELEBRATE');
          onComplete(3);
        } else {
          setRound(r => r + 1);
          generateRound();
        }
      }, 2000);
    } else if (isOverTarget) {
      playSound('WRONG');
    }
  };

  return (
    <div ref={containerRef} className="relative min-h-screen w-full bg-gradient-to-b from-brand-pink/10 to-brand-purple/10 flex flex-col items-center p-4 md:p-8 overflow-y-auto overflow-x-hidden select-none">
      <AnimatePresence>
        {showTutorial && (
          <TutorialOverlay
            levelId={2}
            levelType="MATCHING"
            steps={[
              { emoji: '🔎', text: 'Look at the target number!' },
              { emoji: '🫧', text: 'Find the bubble with the same number.' },
              { emoji: '🤖', text: 'Drag the matching bubble to the Robot!' }
            ]}
            onComplete={() => {
              setShowTutorial(false);
              onMarkTutorialShown('MATCHING');
            }}
            customization={customization}
          />
        )}
      </AnimatePresence>

      <div className="w-full flex justify-between items-center z-30 mb-4 max-w-5xl mx-auto px-2">
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => { playSound('CLICK'); onExit(); }} 
          className="p-2 sm:p-3 bg-white rounded-full shadow-lg text-slate-600 font-bold border-2 border-brand-pink/20 text-xs sm:text-base"
        >
          🏠 HOME
        </motion.button>

        <ProgressBar 
          current={round} 
          total={maxRounds} 
          color="bg-brand-pink"
          className="flex-1 max-w-sm sm:max-w-md mx-4"
        />
      </div>

      <div className="flex flex-col items-center w-full max-w-4xl mx-auto flex-1 relative min-h-0 justify-center gap-4">
        <h2 className="text-xl sm:text-3xl md:text-5xl font-display font-black text-slate-800 text-center px-4 shrink-0 leading-tight">
          Find the number <span className="text-brand-pink text-3xl sm:text-5xl md:text-8xl drop-shadow-sm bg-white px-3 sm:px-4 py-0.5 rounded-xl sm:rounded-3xl border-2 sm:border-4 border-white shadow-lg">{targetNumber}</span><br/>and feed the robot!
        </h2>

        <div className="relative w-full flex-1 flex flex-col items-center justify-center min-h-[350px] md:min-h-[500px]">
          <div className="relative w-full flex-1">
            <AnimatePresence mode="popLayout">
              {bubbles.map((b) => (
                <motion.div
                  key={b.id}
                  drag
                  dragConstraints={containerRef}
                  dragElastic={0.1}
                  onDragEnd={(e, i) => handleDragEnd(e, i, b.id, b.num)}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ 
                    scale: 1, 
                    opacity: 1,
                    y: [0, -10, 0],
                  }}
                  transition={{
                    y: { duration: 2 + Math.random() * 2, repeat: Infinity, ease: "easeInOut" }
                  }}
                  whileDrag={{ scale: 1.15, zIndex: 100 }}
                  className="absolute w-16 h-16 sm:w-24 sm:h-24 md:w-36 md:h-36 bg-white/95 rounded-2xl sm:rounded-full flex items-center justify-center text-3xl sm:text-5xl md:text-7xl font-display font-black text-brand-pink border-4 border-white shadow-2xl cursor-grab active:cursor-grabbing backdrop-blur-md ring-4 sm:ring-8 ring-brand-blue/5 touch-none"
                  style={{ left: `${b.x}%`, top: `${b.y}%` }}
                >
                  {b.num}
                  <div className="absolute inset-1.5 sm:inset-2 border-2 border-brand-pink/10 rounded-full pointer-events-none" />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="mb-6 md:mb-12 relative flex flex-col items-center shrink-0 mt-4">
             <motion.div
               id="monster-mouth"
               animate={{ 
                 scale: isSuccess ? 1.05 : 1,
                 rotate: isSuccess ? [-3, 3, -3, 0] : 0
               }}
               className="relative z-10"
             >
                <img 
                  src={mascotImage} 
                  alt="Robot" 
                  className="w-28 h-28 sm:w-48 sm:h-48 md:w-72 md:h-72 object-contain drop-shadow-2xl"
                  referrerPolicy="no-referrer"
                />
                <div className={`absolute top-[40%] left-[20%] w-[60%] h-[35%] border-2 sm:border-4 border-dashed rounded-full flex items-center justify-center transition-colors overflow-hidden
                  ${isSuccess ? 'border-brand-green bg-brand-green/20' : 'border-white/60 bg-white/10 shadow-inner'}`}
                >
                   {isSuccess && (
                     <motion.div initial={{y: 50}} animate={{y: 0}} className="text-xl sm:text-3xl md:text-5xl font-display font-black text-brand-green drop-shadow-sm">YUM!</motion.div>
                   )}
                </div>
             </motion.div>
             
             <div className="absolute -top-8 sm:-top-10 left-1/2 transform -translate-x-1/2 flex gap-1 md:gap-2 justify-center w-full z-20">
                <AnimatePresence>
                  {!isSuccess && Array.from({ length: targetNumber }).map((_, i) => (
                    <motion.span 
                      key={i} 
                      initial={{ scale: 0, y: -20 }} 
                      animate={{ scale: 1, y: 0 }} 
                      exit={{ scale: 0, y: 50 }}
                      className="text-xl sm:text-3xl md:text-5xl drop-shadow-md"
                    >
                      {item}
                    </motion.span>
                  ))}
                </AnimatePresence>
             </div>
          </div>
        </div>
      </div>

      <div className="mb-8 md:mb-12 text-center z-20 shrink-0 pb-8 px-4">
         <div className="bg-white px-6 sm:px-12 py-3 sm:py-6 rounded-full shadow-2xl border-4 border-white ring-4 sm:ring-8 ring-brand-pink/5 flex items-center gap-3 sm:gap-4">
            <span className="text-xs sm:text-xl md:text-3xl font-display font-black text-slate-500 uppercase tracking-widest">FEED ME:</span>
            <span className="text-3xl sm:text-5xl md:text-7xl font-display font-black text-brand-pink leading-none">{targetNumber}</span>
         </div>
      </div>
    </div>
  );
};
