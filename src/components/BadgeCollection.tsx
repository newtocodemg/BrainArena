import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Badge } from '../types';
import { Award, Star, X } from 'lucide-react';
import { useSound } from './SoundManager';

interface BadgeCollectionProps {
  badges: Badge[];
  isOpen: boolean;
  onClose: () => void;
}

export const BadgeCollection: React.FC<BadgeCollectionProps> = ({ badges, isOpen, onClose }) => {
  const { playSound } = useSound();

  const handleClose = () => {
    playSound('CLICK');
    onClose();
  };

  const handleBadgeClick = () => {
    playSound('POP');
  };
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.8, y: 50, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, y: 50, opacity: 0 }}
            className="bg-white rounded-[3rem] w-full max-w-2xl overflow-hidden shadow-2xl relative"
          >
            <div className="absolute top-0 left-0 w-full h-4 bg-gradient-to-r from-brand-yellow via-brand-pink to-brand-purple" />
            
            <div className="p-8 md:p-12">
              <div className="flex justify-between items-center mb-12">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-brand-yellow/20 rounded-2xl">
                    <Award className="w-8 h-8 text-brand-yellow" />
                  </div>
                  <div>
                    <h2 className="text-3xl md:text-5xl font-display font-black text-slate-800">My Badges</h2>
                    <p className="text-slate-500 font-display font-medium">You have {badges.length} amazing stickers!</p>
                  </div>
                </div>
                <button 
                  onClick={handleClose}
                  className="p-4 bg-slate-100 rounded-full text-slate-400 hover:bg-brand-pink/10 hover:text-brand-pink transition-colors"
                >
                  <X className="w-8 h-8" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 max-h-[50vh] overflow-y-auto pr-4">
                {badges.length === 0 ? (
                  <div className="col-span-full py-20 text-center">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Star className="w-12 h-12 text-slate-200" />
                    </div>
                    <p className="text-slate-400 font-display font-bold text-xl">Complete levels to earn badges!</p>
                  </div>
                ) : (
                  badges.map((badge, i) => (
                    <motion.div
                      key={`${badge.id}-${i}`}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: i * 0.1 }}
                      onClick={handleBadgeClick}
                      className="bg-slate-50 rounded-[2.5rem] p-6 flex flex-col items-center gap-4 border-2 border-white shadow-sm hover:shadow-md transition-shadow group cursor-pointer"
                    >
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/50 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"
                      />
                      <div className="w-20 h-20 bg-white rounded-full shadow-inner flex items-center justify-center text-5xl group-hover:scale-125 transition-transform drop-shadow-lg">
                        {badge.icon}
                      </div>
                      <span className="text-center font-display font-black text-slate-700 leading-tight text-lg">
                        {badge.title}
                      </span>
                      <div className="flex gap-1">
                        {[...Array(3)].map((_, j) => (
                          <Star key={j} className="w-3 h-3 fill-brand-yellow text-brand-yellow" />
                        ))}
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-slate-50 p-6 flex justify-center border-t-2 border-slate-100">
              <button 
                onClick={handleClose}
                className="px-16 py-5 bg-brand-green text-white rounded-full font-display font-black text-2xl shadow-xl shadow-brand-green/20 hover:scale-105 active:scale-95 border-b-8 border-brand-green/60 active:border-b-0 transition-all"
              >
                KEEP ADVENTURING!
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
