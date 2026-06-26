import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gift, Sparkles, Star } from 'lucide-react';
import { DAILY_REWARDS } from '../types';
import { useSound } from './SoundManager';

interface DailyRewardModalProps {
  streak: number;
  onClaim: (reward: number, type: 'XP' | 'STARS') => void;
  isOpen: boolean;
  onClose: () => void;
}

export const DailyRewardModal: React.FC<DailyRewardModalProps> = ({ streak, onClaim, isOpen, onClose }) => {
  const { playSound } = useSound();
  const rewardIndex = (streak - 1) % DAILY_REWARDS.length;
  const currentReward = DAILY_REWARDS[rewardIndex];

  const handleClaim = () => {
    playSound('CELEBRATE');
    onClaim(currentReward.reward, currentReward.type as any);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-brand-blue/60 backdrop-blur-md"
            onClick={onClose}
          />
          <motion.div
            initial={{ scale: 0.5, y: 100, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.5, y: 100, opacity: 0 }}
            className="relative bg-white w-full max-w-md rounded-[3rem] shadow-2xl border-x-8 border-b-8 border-brand-blue p-8 flex flex-col items-center text-center overflow-hidden"
          >
            {/* Animated Shine */}
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className="absolute -top-32 -left-32 w-64 h-64 bg-brand-yellow/20 blur-[80px]"
            />

            <div className="relative mb-6">
               <motion.div
                 animate={{ y: [-10, 10, -10] }}
                 transition={{ duration: 4, repeat: Infinity }}
               >
                 <Gift className="w-24 h-24 text-brand-pink drop-shadow-lg" />
               </motion.div>
               <motion.div
                 animate={{ scale: [1, 1.2, 1] }}
                 transition={{ duration: 2, repeat: Infinity }}
                 className="absolute -top-4 -right-4 bg-brand-yellow p-3 rounded-full border-4 border-white shadow-lg"
               >
                 <Star className="w-8 h-8 fill-white text-white" />
               </motion.div>
            </div>

            <h2 className="text-4xl font-display font-black text-slate-800 mb-2">Daily Treasure!</h2>
            <p className="text-slate-500 font-display font-bold mb-8 uppercase tracking-widest">Day {streak} Reward</p>

            <div className="bg-brand-blue/5 w-full rounded-[2.5rem] p-8 mb-8 flex flex-col items-center border-2 border-dashed border-brand-blue/20">
               <span className="text-7xl mb-4">{currentReward.icon}</span>
               <div className="text-5xl font-display font-black text-brand-blue mb-1">+{currentReward.reward}</div>
               <div className="text-xl font-display font-black text-slate-400 tracking-widest">{currentReward.type}</div>
            </div>

            <motion.button
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleClaim}
              className="w-full bg-brand-green py-6 rounded-full text-white font-display font-black text-2xl shadow-xl shadow-brand-green/30 border-b-8 border-brand-green/60 active:border-b-0 transition-all flex items-center justify-center gap-4"
            >
              <Sparkles className="w-8 h-8" />
              CLAIM REWARD!
            </motion.button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
