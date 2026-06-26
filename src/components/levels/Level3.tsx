import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { useSound } from '../SoundManager';
import { TutorialOverlay } from '../TutorialOverlay';
import { Mascot } from '../Mascot';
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

export const Level3: React.FC<LevelProps> = ({ onComplete, onExit, difficulty = 'EASY', shownTutorials, onMarkTutorialShown, customization }) => {
  const { playSound } = useSound();
  const [showTutorial, setShowTutorial] = useState(!shownTutorials.includes('SEQUENCING'));
  const [round, setRound] = useState(1);
  const [sequence, setSequence] = useState<(number | null)[]>([]);
  const [correctValue, setCorrectValue] = useState(0);
  const [options, setOptions] = useState<number[]>([]);
  const [mascotPos, setMascotPos] = useState(0);
  const [isJumping, setIsJumping] = useState(false);
  const [jumpTarget, setJumpTarget] = useState<number | null>(null);
  
  const maxRounds = 5;

  const generateRound = () => {
    let step = 1;
    let range = 10;
    
    if (difficulty === 'MEDIUM') {
      step = Math.random() < 0.5 ? 1 : 2;
      range = 20;
    } else if (difficulty === 'HARD') {
      const choices = [2, 5, 10];
      step = choices[Math.floor(Math.random() * choices.length)];
      range = 50;
    }

    const start = Math.floor(Math.random() * (range - 4 * step)) + 1;
    const seq = [start, start + step, start + 2 * step, start + 3 * step];
    const missingIdx = Math.floor(Math.random() * 2) + 1; // Miss 2nd or 3rd
    const target = seq[missingIdx];
    
    setCorrectValue(target);
    const displaySeq = [...seq];
    displaySeq[missingIdx] = null;
    setSequence(displaySeq);
    setMascotPos(0);
    setIsJumping(false);
    setJumpTarget(null);

    const others = new Set<number>();
    while(others.size < 2) {
      const wrong = Math.max(1, target + (Math.random() < 0.5 ? -1 : 1) * (Math.floor(Math.random() * 3) + 1) * step);
      if (wrong !== target && !seq.includes(wrong)) others.add(wrong);
    }
    setOptions([target, ...Array.from(others)].sort(() => Math.random() - 0.5));
  };

  useEffect(() => {
    generateRound();
  }, []);

  const handleChoice = (val: number) => {
    if (isJumping) return;

    if (val === correctValue) {
      playSound('CORRECT');
      setJumpTarget(2);
      setIsJumping(true);
      
      // Sequence of jumps
      setTimeout(() => {
        setMascotPos(1);
        playSound('POP');
        setTimeout(() => {
          setMascotPos(2);
          playSound('POP');
          setTimeout(() => {
            setMascotPos(3);
            playSound('STAR');
            confetti({ particleCount: 50, origin: { x: 0.8 } });
            setTimeout(() => {
              if (round >= maxRounds) {
                playSound('CELEBRATE');
                onComplete(3);
              } else {
                setRound(r => r + 1);
                generateRound();
              }
            }, 1500);
          }, 600);
        }, 600);
      }, 100);

    } else {
      playSound('WRONG');
      // Shake animation effect could be added here
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-brand-blue/10 to-brand-purple/10 flex flex-col items-center p-4 md:p-8 overflow-y-auto overflow-x-hidden select-none">
      <AnimatePresence>
        {showTutorial && (
          <TutorialOverlay
            levelId={3}
            levelType="SEQUENCING"
            steps={[
              { emoji: '🌉', text: 'Help the mascot cross the pattern!' },
              { emoji: '🧩', text: 'Look at the numbers on the path.' },
              { emoji: '🧠', text: 'Tap the missing number to fix the bridge!' }
            ]}
            onComplete={() => {
              setShowTutorial(false);
              onMarkTutorialShown('SEQUENCING');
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
          className="p-2 sm:p-3 bg-white rounded-full shadow-lg text-slate-600 font-bold border-2 border-brand-blue/30 text-xs sm:text-base"
        >
          🏠 HOME
        </motion.button>
        
        <ProgressBar 
          current={round} 
          total={maxRounds} 
          color="bg-brand-blue"
          className="flex-1 max-w-sm sm:max-w-md mx-4"
        />
      </div>

      <div className="flex flex-col items-center w-full max-w-5xl mx-auto flex-1 relative justify-center gap-6 md:gap-12 pb-12 sm:pb-0">
        <h2 className="text-xl sm:text-3xl md:text-5xl font-display font-black text-slate-800 text-center px-4 shrink-0 leading-tight">
          Help the mascot jump<br/><span className="text-brand-blue bg-white px-3 sm:px-4 py-0.5 rounded-xl sm:rounded-2xl border-2 sm:border-4 border-white shadow-sm">across the sequence!</span>
        </h2>

        <div className="relative w-full flex items-center justify-center gap-3 sm:gap-4 md:gap-8 px-2 min-h-[200px] sm:min-h-[300px] md:min-h-[450px]">
          {sequence.map((num, i) => (
            <div key={i} className="relative flex flex-col items-center flex-1 min-w-0 h-full justify-center">
              <motion.div
                animate={{ 
                  y: mascotPos === i ? [0, -10, 0] : 0,
                  transition: { repeat: mascotPos === i ? Infinity : 0, duration: 1.5 }
                }}
                className={`w-full aspect-[4/5] max-h-24 sm:max-h-40 md:max-h-64 rounded-xl sm:rounded-2xl md:rounded-[3rem] flex items-center justify-center text-2xl sm:text-5xl md:text-8xl font-display font-black shadow-2xl border-x-2 sm:border-x-4 border-t-2 sm:border-t-4 border-b-6 sm:border-b-8 transition-all
                  ${num === null && mascotPos < 2 ? 'bg-white/40 border-dashed border-brand-blue/30 text-brand-blue/20' : 
                    num === null && mascotPos >= 2 ? 'bg-brand-green border-brand-green/60 text-white' :
                    'bg-white border-slate-100 text-brand-blue shadow-brand-blue/5'}`}
              >
                {num === null ? (mascotPos >= 2 ? correctValue : '?') : num}
              </motion.div>
              
              {/* Mascot */}
              <AnimatePresence mode="popLayout">
                {mascotPos === i && (
                  <motion.div
                    layoutId="level3_mascot_jump"
                    initial={{ y: -60, scale: 0.8, opacity: 0 }}
                    animate={{ 
                      y: isJumping ? [-40, -180, -25] : [0, -10, 0], 
                      scale: isJumping ? [0.9, 1.3, 1] : 1,
                      rotate: isJumping ? [0, -15, 12, 0] : 0,
                      opacity: 1
                    }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={{
                      y: {
                        duration: isJumping ? 0.55 : 1.8,
                        repeat: isJumping ? 0 : Infinity,
                        ease: isJumping ? "easeOut" : "easeInOut"
                      },
                      scale: {
                        duration: isJumping ? 0.55 : 1.8,
                        repeat: isJumping ? 0 : Infinity,
                        ease: isJumping ? "easeOut" : "easeInOut"
                      },
                      rotate: {
                        duration: isJumping ? 0.55 : 1.8,
                        repeat: isJumping ? 0 : Infinity,
                        ease: isJumping ? "easeOut" : "easeInOut"
                      },
                      layout: {
                        type: "spring",
                        stiffness: 140,
                        damping: 15
                      }
                    }}
                    className="absolute -top-8 sm:-top-16 md:-top-24 z-30"
                  >
                    <Mascot customization={customization} size="md" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Magical Island/Cloud */}
              <div className="w-full h-3 sm:h-4 md:h-8 bg-white/20 rounded-full blur-lg sm:blur-xl mt-2 md:mt-4 grow-0 shrink-0" />
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center gap-4 sm:gap-6 md:gap-8 w-full z-20 shrink-0 mb-8 sm:mb-0">
          <p className="text-sm sm:text-xl md:text-2xl font-display font-bold text-slate-500 bg-white/40 px-6 sm:px-8 py-1.5 sm:py-2 rounded-full">What comes next?</p>
          <div className="flex gap-3 sm:gap-4 md:gap-8 justify-center w-full px-4 flex-wrap">
            {options.map((opt) => (
              <motion.button
                key={`${round}-${opt}`}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                disabled={isJumping}
                onClick={() => handleChoice(opt)}
                className={`w-16 h-16 sm:w-24 sm:h-24 md:w-36 md:h-36 rounded-xl sm:rounded-2xl md:rounded-[2.5rem] text-2xl sm:text-4xl md:text-7xl font-display font-black shadow-2xl border-b-4 sm:border-b-8 transition-all active:border-b-0
                  ${isJumping && opt === correctValue ? 'bg-brand-green border-brand-green/60 text-white' : 'bg-white border-slate-200 text-brand-blue hover:bg-slate-50 shadow-brand-blue/5'}`}
              >
                {opt}
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
