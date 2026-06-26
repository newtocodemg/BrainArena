import React from 'react';
import { motion } from 'motion/react';
import { Star, Check } from 'lucide-react';

interface ProgressBarProps {
  current: number;
  total: number;
  color?: string;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ 
  current, 
  total, 
  color = 'bg-brand-yellow',
  className = ''
}) => {
  const percentage = (current / total) * 100;

  return (
    <div className={`w-full max-w-xl mx-auto px-4 ${className}`}>
      <div className="relative h-4 sm:h-6 bg-slate-200/50 backdrop-blur-sm rounded-full border-2 sm:border-4 border-white shadow-inner overflow-visible">
        {/* Progress Fill */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ type: 'spring', stiffness: 50, damping: 20 }}
          className={`absolute inset-0 h-full ${color} rounded-full transition-colors`}
        />

        {/* Milestones */}
        <div className="absolute inset-0 flex justify-between items-center px-0.5 pointer-events-none">
          {Array.from({ length: total }).map((_, i) => {
            const isCompleted = i < current;
            const isCurrent = i === current - 1;

            return (
              <div 
                key={i}
                className="relative flex flex-col items-center"
                style={{ left: `${(i / (total - 1)) * 100}%`, transform: 'translateX(-50%)', position: 'absolute' }}
              >
                <motion.div
                  initial={false}
                  animate={{
                    scale: isCurrent ? 1.2 : 1,
                    backgroundColor: isCompleted ? '#ffffff' : '#f1f5f9',
                    borderColor: isCompleted ? (color.includes('yellow') ? '#EAB308' : color.includes('pink') ? '#EC4899' : '#3B82F6') : '#cbd5e1'
                  }}
                  className={`w-4 h-4 sm:w-6 sm:h-6 rounded-full border-2 sm:border-4 z-20 flex items-center justify-center shadow-md`}
                >
                  {isCompleted && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                    >
                      <Check className="w-2 h-2 sm:w-3 sm:h-3 text-brand-green stroke-[4]" />
                    </motion.div>
                  )}
                </motion.div>
                
                {/* Milestone Number (Optional) */}
                {/* <span className="absolute -bottom-6 text-[10px] font-black text-slate-400">
                  {i + 1}
                </span> */}
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Label */}
      <div className="flex justify-between items-center mt-2 px-1">
        <span className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest">Progress</span>
        <div className="flex items-center gap-1">
          <Star className="w-3 h-3 text-brand-yellow fill-current" />
          <span className="text-xs sm:text-sm font-black text-slate-600">
            {current} / {total}
          </span>
        </div>
      </div>
    </div>
  );
};
