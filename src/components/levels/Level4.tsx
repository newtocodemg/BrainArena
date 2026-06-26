import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import mascotImage from '../../assets/images/game_mascot_final_1779106508586.png';
import confetti from 'canvas-confetti';
import { useSound } from '../SoundManager';
import { TutorialOverlay } from '../TutorialOverlay';
import { ProgressBar } from '../ProgressBar';
import { Lock, Unlock, ChevronRight } from 'lucide-react';

import { MascotCustomization } from '../../types';

interface LevelProps {
  onComplete: (stars: number) => void;
  onExit: () => void;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  shownTutorials: string[];
  onMarkTutorialShown: (id: string) => void;
  customization: MascotCustomization;
}

type ChallengeType = 'BIGGER_NUMBER' | 'SMALLER_NUMBER' | 'MORE_ITEMS' | 'FEWER_ITEMS' | 'TALLER_TOWER';

export const Level4: React.FC<LevelProps> = ({ onComplete, onExit, difficulty = 'EASY', shownTutorials, onMarkTutorialShown, customization }) => {
  const { playSound } = useSound();
  const [showTutorial, setShowTutorial] = useState(!shownTutorials.includes('COMPARISON'));
  const [nums, setNums] = useState<number[]>([]);
  const [round, setRound] = useState(1);
  const [challenge, setChallenge] = useState<ChallengeType>('BIGGER_NUMBER');
  const [isSuccess, setIsSuccess] = useState(false);
  const [winStatus, setWinStatus] = useState<'IDLE' | 'CORRECT' | 'WRONG'>('IDLE');
  const maxRounds = 5;

  const generateRound = () => {
    const types: ChallengeType[] = ['BIGGER_NUMBER', 'SMALLER_NUMBER', 'MORE_ITEMS', 'FEWER_ITEMS', 'TALLER_TOWER'];
    const newType = types[Math.floor(Math.random() * types.length)];
    setChallenge(newType);

    let range = 10;
    if (difficulty === 'MEDIUM') range = 20;
    else if (difficulty === 'HARD') range = 100;

    const count = difficulty === 'HARD' ? 3 : 2;
    const currentNums = new Set<number>();
    
    while (currentNums.size < count) {
      let val = Math.floor(Math.random() * (range - 2)) + 1;
      
      if (newType === 'TALLER_TOWER' || newType === 'MORE_ITEMS' || newType === 'FEWER_ITEMS') {
        const visualRange = difficulty === 'EASY' ? 5 : (difficulty === 'MEDIUM' ? 8 : 12);
        val = Math.floor(Math.random() * visualRange) + 2;
      }
      currentNums.add(val);
    }

    setNums(Array.from(currentNums));
    setIsSuccess(false);
    setWinStatus('IDLE');
  };

  useEffect(() => {
    generateRound();
  }, []);

  const handleChoice = (val: number) => {
    let isTarget = false;
    const targetVal = (challenge === 'BIGGER_NUMBER' || challenge === 'MORE_ITEMS' || challenge === 'TALLER_TOWER') 
      ? Math.max(...nums) 
      : Math.min(...nums);
    
    isTarget = val === targetVal;

    if (isTarget) {
      setIsSuccess(true);
      setWinStatus('CORRECT');
      playSound('CORRECT');
      confetti({ particleCount: 40, origin: { y: 0.7 } });
      setTimeout(() => {
        if (round >= maxRounds) {
          playSound('CELEBRATE');
          onComplete(3);
        } else {
          setRound(r => r + 1);
          generateRound();
        }
      }, 2500);
    } else {
      setWinStatus('WRONG');
      playSound('WRONG');
      setTimeout(() => setWinStatus('IDLE'), 1000);
    }
  };

  const getQuestion = () => {
    switch (challenge) {
      case 'BIGGER_NUMBER': return <>Which door has the<br/><span className="text-brand-green bg-white/40 px-3 sm:px-4 py-0.5 sm:py-1 rounded-xl sm:rounded-2xl">BIGGER</span> number?</>;
      case 'SMALLER_NUMBER': return <>Which door has the<br/><span className="text-brand-pink bg-white/40 px-3 sm:px-4 py-0.5 sm:py-1 rounded-xl sm:rounded-2xl">SMALLER</span> number?</>;
      case 'MORE_ITEMS': return <>Which one has<br/><span className="text-brand-yellow bg-white/40 px-3 sm:px-4 py-0.5 sm:py-1 rounded-xl sm:rounded-2xl">MORE</span> apples? 🍎</>;
      case 'FEWER_ITEMS': return <>Which one has<br/><span className="text-brand-blue bg-white/40 px-3 sm:px-4 py-0.5 sm:py-1 rounded-xl sm:rounded-2xl">FEWER</span> stars? ⭐</>;
      case 'TALLER_TOWER': return <>Which tower is<br/><span className="text-brand-purple bg-white/40 px-3 sm:px-4 py-0.5 sm:py-1 rounded-xl sm:rounded-2xl">TALLER</span>?</>;
      default: return 'Which is correct?';
    }
  };

  const renderContent = (val: number) => {
    if (challenge === 'BIGGER_NUMBER' || challenge === 'SMALLER_NUMBER') {
      return <span className="text-4xl sm:text-6xl md:text-9xl font-display font-black">{val}</span>;
    }
    if (challenge === 'MORE_ITEMS' || challenge === 'FEWER_ITEMS') {
      const emoji = challenge === 'MORE_ITEMS' ? '🍎' : '⭐';
      return (
        <div className="flex flex-wrap gap-1 px-2 sm:px-4 justify-center">
          {Array.from({ length: val }).map((_, i) => (
            <span key={i} className="text-xl sm:text-3xl md:text-5xl">{emoji}</span>
          ))}
        </div>
      );
    }
    if (challenge === 'TALLER_TOWER') {
      return (
        <div className="flex flex-col-reverse items-center w-full h-full p-2 sm:p-4">
          {Array.from({ length: val }).map((_, i) => (
            <div 
              key={i} 
              className="w-full h-4 sm:h-8 md:h-12 bg-brand-purple rounded-md sm:rounded-lg border-2 border-white/50 mb-0.5 sm:mb-1 shadow-md"
              style={{ opacity: 1 - (i * 0.1) }}
            />
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-brand-green/10 to-brand-blue/10 flex flex-col items-center p-4 md:p-8 overflow-y-auto overflow-x-hidden select-none">
      <AnimatePresence>
        {showTutorial && (
          <TutorialOverlay
            levelId={4}
            levelType="COMPARISON"
            steps={[
              { emoji: '⚖️', text: 'Which one is bigger or smaller?' },
              { emoji: '🍎', text: 'Count the items or look at the towers!' },
              { emoji: '🚪', text: 'Tap the correct door to unlock the mystery!' }
            ]}
            onComplete={() => {
              setShowTutorial(false);
              onMarkTutorialShown('COMPARISON');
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
          className="p-2 sm:p-3 bg-white rounded-full shadow-lg text-slate-600 font-bold border-2 border-brand-green/20 text-xs sm:text-base"
        >
          🏠 HOME
        </motion.button>
        
        <ProgressBar 
          current={round} 
          total={maxRounds} 
          color="bg-brand-green"
          className="flex-1 max-w-sm sm:max-w-md mx-4"
        />
      </div>

      <div className="flex flex-col items-center w-full max-w-5xl mx-auto flex-1 relative justify-center gap-6">
        <h2 className="text-xl sm:text-3xl md:text-5xl font-display font-black text-slate-800 text-center px-4 drop-shadow-sm shrink-0 leading-tight">
          {getQuestion()}
        </h2>

        <div className="w-full flex flex-col items-center justify-center relative flex-1 min-h-[300px] sm:min-h-[400px] md:min-h-[600px] gap-6">
          <div className="flex gap-4 sm:gap-8 md:gap-16 items-center shrink-0 w-full justify-center flex-wrap">
            {nums.map((num, idx) => {
              const isTarget = (challenge === 'BIGGER_NUMBER' || challenge === 'MORE_ITEMS' || challenge === 'TALLER_TOWER') 
                ? num === Math.max(...nums) 
                : num === Math.min(...nums);

              return (
                <React.Fragment key={idx}>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={isSuccess}
                    onClick={() => handleChoice(num)}
                    className={`w-28 h-40 sm:w-48 sm:h-64 md:w-64 md:h-80 rounded-t-[2.5rem] sm:rounded-t-[4rem] md:rounded-t-[5rem] rounded-b-xl sm:rounded-b-2xl border-x-4 md:border-x-8 border-t-4 md:border-t-8 shadow-2xl flex flex-col items-center justify-center transition-all relative overflow-hidden
                      ${isSuccess && isTarget 
                        ? 'bg-brand-green border-brand-green/40 text-white ring-4 sm:ring-8 ring-brand-green/10' 
                        : winStatus === 'WRONG' && !isTarget && nums.includes(num)
                          ? 'bg-brand-pink/20 border-brand-pink/30' : 'bg-white border-white text-brand-green ring-4 sm:ring-8 ring-slate-100'}`}
                  >
                     <div className="flex-1 flex items-center justify-center w-full min-h-0">
                      {renderContent(num)}
                     </div>
                     <AnimatePresence>
                       {isSuccess && isTarget && (
                         <motion.div initial={{y:50}} animate={{y:0}} className="absolute bottom-2 sm:bottom-4"><Unlock className="w-6 h-6 sm:w-10 sm:w-12 md:w-16 md:h-16 text-white drop-shadow-lg" /></motion.div>
                       )}
                     </AnimatePresence>
                  </motion.button>
                </React.Fragment>
              );
            })}
          </div>

          <div className="w-full h-16 sm:h-24 md:h-36 bg-slate-100/50 rounded-[2rem] sm:rounded-[3rem] border-2 sm:border-4 border-white border-dashed relative overflow-hidden mt-4 md:mt-12 shrink-0">
             <div className="absolute inset-x-0 bottom-2 sm:bottom-4 h-2 sm:h-4 bg-slate-200/50" />
             <AnimatePresence>
               {isSuccess && (
                 <motion.div
                   initial={{ x: -100, y: 10 }}
                   animate={{ x: "110%", y: 10 }}
                   transition={{ duration: 2.5, ease: "linear" }}
                   className="absolute flex items-center h-full top-0"
                 >
                   <img 
                    src={mascotImage} 
                    className="h-[70%] sm:h-[80%] object-contain" 
                    alt="Mascot" 
                   />
                   <div className="ml-2 sm:ml-4 flex gap-2">
                      <ChevronRight className="w-6 h-6 sm:w-8 sm:h-8 md:w-12 md:h-12 text-brand-green animate-pulse" />
                      <ChevronRight className="w-6 h-6 sm:w-8 sm:h-8 md:w-12 md:h-12 text-brand-green animate-pulse delay-75" />
                   </div>
                 </motion.div>
               )}
             </AnimatePresence>
             
             {!isSuccess && (
               <div className="absolute inset-0 flex items-center justify-center opacity-10">
                  <Lock className="w-10 h-10 sm:w-16 sm:h-16 md:w-24 md:h-24 text-slate-800" />
               </div>
             )}
          </div>
        </div>
      </div>

      <div className="mt-8 mb-8 md:mb-12 text-center z-30 shrink-0 pb-8">
         <p className="text-sm sm:text-xl md:text-2xl font-display font-bold text-slate-500 bg-white/60 px-6 sm:px-8 py-2 sm:py-3 rounded-full backdrop-blur-sm shadow-sm border border-white/50">
            {isSuccess ? 'Great job! Gate unlocked! 🔓' : 'Tap the correct door to pass!'}
         </p>
      </div>
    </div>
  );
};
