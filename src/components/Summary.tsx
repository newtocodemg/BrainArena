/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Star, ArrowRight, Sparkles } from 'lucide-react';
import { GameButton } from './CommonUI';
import { useSound } from './SoundManager';

interface SummaryProps {
  levelId: number;
  stars: number;
  onNext: () => void;
  onRetry: () => void;
}

export const Summary: React.FC<SummaryProps> = ({ stars, onNext, onRetry }) => {
  const { playSound } = useSound();

  useEffect(() => {
    playSound('CELEBRATE');
  }, []);

  const handleNext = () => {
    playSound('CLICK');
    onNext();
  };

  const handleRetry = () => {
    playSound('CLICK');
    onRetry();
  };

  return (
    <div className="fixed inset-0 bg-brand-blue/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4 md:p-6 overflow-y-auto selection:bg-brand-pink/30">
      <motion.div
        initial={{ scale: 0.5, y: 100, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        className="bg-white rounded-[2rem] sm:rounded-[3rem] p-6 sm:p-10 md:p-16 text-center max-w-2xl w-full shadow-2xl relative overflow-hidden my-auto"
      >
        <div className="absolute top-0 left-0 w-full h-3 sm:h-4 bg-gradient-to-r from-brand-yellow via-brand-green to-brand-blue" />
        
        {/* Confetti-like bits */}
        <div className="absolute inset-0 pointer-events-none">
           {[...Array(6)].map((_, i) => (
             <motion.div
               key={i}
               initial={{ opacity: 0, rotate: Math.random() * 360 }}
               animate={{ y: [0, -100, 0], opacity: [0, 0.4, 0], scale: [0, 1.5, 0] }}
               transition={{ duration: 2 + Math.random() * 2, repeat: Infinity, delay: i * 0.3 }}
               className="absolute text-xl sm:text-2xl"
               style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
             >
               ✨
             </motion.div>
           ))}
        </div>

        <motion.div
          animate={{ 
            rotate: [0, -10, 10, -10, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="inline-block mb-4 sm:mb-6 md:mb-8 relative"
        >
          <Trophy className="w-20 h-20 sm:w-28 sm:h-28 md:w-40 md:h-40 text-brand-yellow drop-shadow-[0_10px_10px_rgba(255,215,0,0.4)]" />
          <motion.div
            animate={{ scale: [0.8, 1.2, 0.8], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="absolute -top-2 sm:-top-4 -right-2 sm:-right-4"
          >
            <Sparkles className="w-8 h-8 sm:w-12 sm:h-12 text-brand-green" />
          </motion.div>
        </motion.div>

        <h2 className="text-4xl sm:text-6xl md:text-8xl font-display font-black text-slate-800 mb-2 leading-none">AWESOME!</h2>
        <p className="text-base sm:text-xl md:text-3xl font-display font-bold text-slate-500 mb-6 sm:mb-10 bg-slate-50 py-2 sm:py-3 rounded-full border-2 border-slate-100 uppercase tracking-widest px-4">
           Great job, explorer!
        </p>

        <div className="flex justify-center gap-2 sm:gap-4 mb-4 md:mb-8">
          {[1, 2, 3].map((s) => (
             <motion.div
               key={s}
               initial={{ scale: 0, rotate: -20 }}
               animate={{ scale: 1, rotate: 0 }}
               transition={{ delay: 0.5 + s * 0.2, type: 'spring', damping: 10 }}
               className="relative"
             >
               <Star className={`w-12 h-12 sm:w-20 sm:h-20 md:w-28 md:h-28 ${s <= stars ? 'text-brand-yellow fill-brand-yellow drop-shadow-xl' : 'text-slate-200'}`} />
             </motion.div>
          ))}
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5 }}
          className="flex items-center justify-center gap-2 mb-8 md:mb-12"
        >
           <div className="bg-brand-blue/10 px-6 py-2 rounded-full border-2 border-brand-blue/20 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-blue" />
              <span className="font-display font-black text-brand-blue text-xl lg:text-2xl">+50 XP EARNED!</span>
           </div>
        </motion.div>

        <div className="flex flex-col gap-3 sm:gap-4 md:gap-8 justify-center items-stretch">
          <GameButton onClick={handleNext} variant="success" className="flex-1 flex items-center justify-center gap-3 group py-4 sm:py-6 md:py-8 px-8 sm:px-12 md:px-16 shadow-brand-green/30 text-lg sm:text-2xl font-black">
            NEXT ADVENTURE
            <motion.div
              animate={{ x: [0, 5, 0] }}
              transition={{ repeat: Infinity, duration: 1 }}
            >
              <ArrowRight className="w-6 h-6 sm:w-8 sm:h-8" />
            </motion.div>
          </GameButton>
          <GameButton onClick={handleRetry} variant="secondary" className="opacity-80 hover:opacity-100 py-3 sm:py-4 text-xs sm:text-base border-0">
            TRY AGAIN
          </GameButton>
        </div>
      </motion.div>
    </div>
  );
};
