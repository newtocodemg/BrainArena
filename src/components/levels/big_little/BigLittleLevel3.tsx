import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, HelpCircle } from 'lucide-react';
import { useSound } from '../../SoundManager';
import { ProgressBar } from '../../ProgressBar';
import { MascotCustomization } from '../../../types';
import { Mascot } from '../../Mascot';

interface LevelProps {
  onComplete: (stars: number) => void;
  onExit: () => void;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  shownTutorials: string[];
  onMarkTutorialShown: (id: string) => void;
  customization: MascotCustomization;
}

interface TowerRoundConfig {
  leftInitial: number;
  rightInitial: number;
  maxTarget: number; // towers must reach this height
}

const CONST_TOWER_ROUNDS: TowerRoundConfig[] = [
  { leftInitial: 4, rightInitial: 2, maxTarget: 4 }, // add 2 to right
  { leftInitial: 2, rightInitial: 5, maxTarget: 5 }, // add 3 to left
  { leftInitial: 6, rightInitial: 3, maxTarget: 6 }  // add 3 to right
];

export const BigLittleLevel3: React.FC<LevelProps> = ({
  onComplete,
  onExit,
  difficulty = 'EASY',
  shownTutorials,
  onMarkTutorialShown,
  customization,
}) => {
  const { playSound } = useSound();
  const [roundIdx, setRoundIdx] = useState(0);
  const [rounds, setRounds] = useState<TowerRoundConfig[]>([]);
  const [leftCount, setLeftCount] = useState(0);
  const [rightCount, setRightCount] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(true);

  useEffect(() => {
    let dynamicRounds = JSON.parse(JSON.stringify(CONST_TOWER_ROUNDS)) as TowerRoundConfig[];
    if (difficulty === 'MEDIUM') {
      // higher targets
      dynamicRounds[0] = { leftInitial: 5, rightInitial: 2, maxTarget: 5 };
      dynamicRounds[1] = { leftInitial: 3, rightInitial: 6, maxTarget: 6 };
      dynamicRounds[2] = { leftInitial: 7, rightInitial: 4, maxTarget: 7 };
    } else if (difficulty === 'HARD') {
      // larger differences
      dynamicRounds[0] = { leftInitial: 6, rightInitial: 2, maxTarget: 6 };
      dynamicRounds[1] = { leftInitial: 1, rightInitial: 6, maxTarget: 6 };
      dynamicRounds[2] = { leftInitial: 8, rightInitial: 3, maxTarget: 8 };
    }
    setRounds(dynamicRounds);
    setRoundIdx(0);
    setLeftCount(dynamicRounds[0].leftInitial);
    setRightCount(dynamicRounds[0].rightInitial);
    setIsSuccess(false);
  }, [difficulty]);

  useEffect(() => {
    if (rounds.length > 0) {
      setLeftCount(rounds[roundIdx].leftInitial);
      setRightCount(rounds[roundIdx].rightInitial);
      setIsSuccess(false);
    }
  }, [roundIdx, rounds]);

  // Check matching equality rule
  useEffect(() => {
    if (rounds.length > 0) {
      const currentRoundObj = rounds[roundIdx];
      const maxTargetVal = currentRoundObj?.maxTarget;
      if (leftCount > 0 && rightCount > 0 && leftCount === maxTargetVal && rightCount === maxTargetVal && !isSuccess) {
        setIsSuccess(true);
        playSound('CORRECT');
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });

        // Timeout block transitions
        setTimeout(() => {
          if (roundIdx + 1 < rounds.length) {
            setRoundIdx(prev => prev + 1);
          } else {
            onComplete(3);
          }
        }, 2500);
      }
    }
  }, [leftCount, rightCount, isSuccess, rounds, roundIdx]);

  if (rounds.length === 0) return null;

  const currentRound = rounds[roundIdx];
  const { maxTarget } = currentRound;

  const handleAddBlock = (side: 'left' | 'right') => {
    if (isSuccess) return;

    if (side === 'left') {
      if (leftCount >= maxTarget) {
        playSound('WRONG');
        return;
      }
      playSound('POP');
      setLeftCount(prev => prev + 1);
    } else {
      if (rightCount >= maxTarget) {
        playSound('WRONG');
        return;
      }
      playSound('POP');
      setRightCount(prev => prev + 1);
    }
  };

  // block render colors list
  const leftColors = ['bg-amber-400', 'bg-red-400', 'bg-sky-400', 'bg-emerald-400', 'bg-pink-400', 'bg-indigo-400', 'bg-teal-400', 'bg-purple-400'];
  const rightColors = ['bg-orange-400', 'bg-purple-400', 'bg-lime-400', 'bg-cyan-400', 'bg-rose-400', 'bg-yellow-400', 'bg-teal-400', 'bg-emerald-400'];

  return (
    <div className="flex-1 w-full min-h-screen bg-gradient-to-b from-amber-50 via-yellow-50 to-emerald-50 p-4 md:p-8 flex flex-col justify-between overflow-hidden select-none">
      
      {/* Background elements */}
      <div className="absolute inset-0 pointer-events-none opacity-20 z-0">
        <span className="absolute bottom-[40%] left-[5%] text-7xl">🏗️</span>
        <span className="absolute top-[30%] right-[12%] text-8xl">🧱</span>
        <span className="absolute bottom-[10%] right-[2%] text-9xl">🧸</span>
      </div>

      {/* Header */}
      <div className="relative z-10 w-full max-w-5xl mx-auto flex justify-between items-center bg-white/70 backdrop-blur-md px-4 py-2.5 rounded-2xl border-4 border-white/80 shadow-md">
        <button
          onClick={() => { playSound('CLICK'); onExit(); }}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-display font-black text-xs uppercase rounded-full border-2 border-slate-300/55 transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>
        <div className="flex flex-col items-center flex-1 mx-4 max-w-xs md:max-w-md">
          <ProgressBar progress={((roundIdx) / rounds.length) * 100} />
          <div className="flex items-center gap-2 mt-1">
            <span className="font-display font-black text-[10px] tracking-widest text-[#d97706] uppercase">
              Tower Build • Round {roundIdx + 1} of {rounds.length}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border-2 shadow-sm
              ${difficulty === 'EASY' ? 'bg-emerald-50 border-emerald-200 text-emerald-600' :
                difficulty === 'MEDIUM' ? 'bg-amber-50 border-amber-200 text-amber-600' :
                'bg-rose-50 border-rose-200 text-rose-600'}`}
            >
              {difficulty}
            </span>
          </div>
        </div>
        <button
          onClick={() => { playSound('CLICK'); setTutorialOpen(true); }}
          className="w-10 h-10 flex items-center justify-center bg-amber-500/10 hover:bg-amber-500/20 text-[#d97706] rounded-full border-2 border-amber-500/30 transition-all"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
      </div>

      {/* Sandbox Grid */}
      <div className="relative z-10 w-full max-w-3xl mx-auto flex-1 flex flex-col justify-center items-center my-4">
        {/* Call to action bubble */}
        <div className="flex items-center gap-4 bg-white/90 p-5 rounded-3xl border-4 border-amber-300 shadow-xl max-w-lg text-center relative mb-8">
          <div className="hidden sm:block">
            <Mascot customization={customization} size="sm" />
          </div>
          <div className="text-left">
            <p className="text-stone-400 font-bold text-[10px] uppercase tracking-widest leading-none mb-1">Tower Master</p>
            <h3 className="text-xl sm:text-2xl font-display font-black text-amber-600 leading-snug">
              🧱 Tap blocks or click the missing tiles to build the towers to EQUAL heights!
            </h3>
          </div>
        </div>

        {/* Dual Towers Layout */}
        <div className="grid grid-cols-2 gap-10 md:gap-20 items-end justify-center w-full max-w-2xl px-4 h-[350px]">
          {/* Left Tower column */}
          <div className="flex flex-col items-center h-full justify-end">
            <div className="flex flex-col-reverse justify-end w-24 sm:w-32 gap-1.5 mb-2 pr-1">
              {[...Array(maxTarget)].map((_, i) => {
                const filled = i < leftCount;
                const isTopActiveBlock = i === leftCount - 1;
                return (
                  <motion.div
                    key={`l-${i}`}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { if (!filled && i === leftCount) handleAddBlock('left'); }}
                    className={`h-10 sm:h-12 w-full rounded-xl flex items-center justify-center transition-all ${
                      filled 
                      ? `${leftColors[i % leftColors.length]} border-b-4 border-black/20 text-white font-display font-bold shadow-md`
                      : i === leftCount 
                        ? 'border-4 border-dashed border-amber-300 bg-amber-50/50 hover:bg-amber-100 cursor-pointer animate-pulse'
                        : 'border-2 border-dashed border-stone-200 bg-transparent'
                    }`}
                  >
                    {filled && (
                      <span className="text-xl sm:text-2xl">🧱</span>
                    )}
                    {!filled && i === leftCount && (
                      <span className="text-xl font-black text-amber-405">+</span>
                    )}
                  </motion.div>
                );
              })}
            </div>
            
            {/* Base platform */}
            <div className="h-4 w-32 sm:w-40 bg-stone-500 rounded-full border-b-4 border-stone-700 shadow-lg text-center flex items-center justify-center">
              <span className="text-[10px] font-black text-white uppercase tracking-widest">Left Tower</span>
            </div>
          </div>

          {/* Right Tower column */}
          <div className="flex flex-col items-center h-full justify-end">
            <div className="flex flex-col-reverse justify-end w-24 sm:w-32 gap-1.5 mb-2 pl-1">
              {[...Array(maxTarget)].map((_, i) => {
                const filled = i < rightCount;
                return (
                  <motion.div
                    key={`r-${i}`}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { if (!filled && i === rightCount) handleAddBlock('right'); }}
                    className={`h-10 sm:h-12 w-full rounded-xl flex items-center justify-center transition-all ${
                      filled 
                      ? `${rightColors[i % rightColors.length]} border-b-4 border-black/20 text-white font-display font-bold shadow-md`
                      : i === rightCount
                        ? 'border-4 border-dashed border-pink-300 bg-pink-50/50 hover:bg-pink-100 cursor-pointer animate-pulse'
                        : 'border-2 border-dashed border-stone-200 bg-transparent'
                    }`}
                  >
                    {filled && (
                      <span className="text-xl sm:text-2xl">🧱</span>
                    )}
                    {!filled && i === rightCount && (
                      <span className="text-xl font-black text-pink-405">+</span>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Base platform */}
            <div className="h-4 w-32 sm:w-40 bg-stone-500 rounded-full border-b-4 border-stone-700 shadow-lg text-center flex items-center justify-center">
              <span className="text-[10px] font-black text-white uppercase tracking-widest">Right Tower</span>
            </div>
          </div>
        </div>

        {/* Height status bars */}
        <div className="mt-8 flex gap-8">
          <div className="bg-white/80 border border-slate-150 px-4 py-2 rounded-full font-display font-black text-xs text-stone-600">
            👈 Left Height: <span className="text-amber-500 text-sm font-black">{leftCount}</span>
          </div>
          <div className="bg-white/80 border border-slate-150 px-4 py-2 rounded-full font-display font-black text-xs text-stone-600">
            👉 Right Height: <span className="text-pink-500 text-sm font-black">{rightCount}</span>
          </div>
        </div>
      </div>

      {/* Footer Sparkle when matching */}
      <div className="h-10 text-center relative z-15">
        <AnimatePresence>
          {isSuccess && (
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="inline-flex items-center gap-1.5 bg-brand-green/90 text-white font-display font-black text-xs tracking-wider uppercase px-6 py-2.5 rounded-full shadow-lg"
            >
              🎉 Perfect Balance! Mascot climbs the tower happily!
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Tutorial */}
      <AnimatePresence>
        {tutorialOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-[2.5rem] p-8 max-w-md w-full border-8 border-amber-200/50 shadow-2xl flex flex-col items-center text-center relative"
            >
              <div className="w-20 h-20 bg-amber-50 rounded-3xl flex items-center justify-center text-4xl border-4 border-amber-100 drop-shadow-md mb-6">
                🏗️
              </div>

              <h3 className="text-3xl font-display font-black text-slate-800 tracking-wide uppercase">
                Tower Builder
              </h3>
              <p className="text-slate-500 font-semibold text-sm leading-relaxed mt-3">
                Help our mascot builders! Compare the two brick block towers. Tap the blinking dotted blocks to add missing bricks onto the shorter tower so that both are EQUAL heights!
              </p>

              <button
                onClick={() => { playSound('CLICK'); setTutorialOpen(false); }}
                className="mt-8 w-full py-4 bg-amber-500 hover:bg-amber-600 text-white font-display font-black text-sm tracking-widest uppercase rounded-2xl shadow-lg transition-all"
              >
                Let&apos;s Build!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
