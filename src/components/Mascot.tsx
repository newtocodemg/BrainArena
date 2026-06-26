import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MascotCustomization, MASCOT_TYPES } from '../types';
import { MessageSquare, X, Sparkles } from 'lucide-react';
import { useSound } from './SoundManager';

const MATH_MESSAGES = [
  "Math is your superpower! 🧠",
  "You can solve anything! 🌟",
  "Keep counting, you're doing great! 🔢",
  "Every mistake is a step to success! ✨",
  "Numbers are just friendly puzzles! 🧩",
  "You've got great number sense! 🎯",
  "Mistakes help our brains grow! 💪",
  "Let's explore some numbers! 🚀",
  "Ready to train our math muscles? 🏋️‍♂️",
  "Puzzles make us clever! 💡"
];

interface MascotProps {
  customization: MascotCustomization;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  animation?: 'idle' | 'nod' | 'confusion' | 'pulse' | 'cheering' | 'proud' | 'encouraging';
  recentStars?: number;
}

export const Mascot: React.FC<MascotProps> = ({ 
  customization, 
  className = '', 
  size = 'md',
  animation = 'idle',
  recentStars
}) => {
  const sizeClasses = {
    xs: 'w-12 h-12 text-3xl',
    sm: 'w-16 h-16 text-4xl',
    md: 'w-24 h-24 text-6xl',
    lg: 'w-32 h-32 text-7xl md:text-8xl',
    xl: 'w-48 h-48 text-8xl md:text-9xl',
  };

  const mascotIcon = MASCOT_TYPES.find(m => m.id === customization.mascotType)?.icon || '🎒';

  const [currentAnim, setCurrentAnim] = React.useState<'idle' | 'nod' | 'confusion' | 'pulse' | 'cheering' | 'proud' | 'encouraging'>(animation);
  const [bubbleMessage, setBubbleMessage] = React.useState('');
  const [isMsgModalOpen, setIsMsgModalOpen] = React.useState(false);

  // Safe sound manager client wrapper
  let playSound = (type: string) => {};
  try {
    const soundContext = useSound();
    if (soundContext) {
      playSound = soundContext.playSound;
    }
  } catch (e) {
    // SoundManager is not wrapped here or missing context
  }

  React.useEffect(() => {
    const getRandomMsg = () => MATH_MESSAGES[Math.floor(Math.random() * MATH_MESSAGES.length)];
    setBubbleMessage(getRandomMsg());

    if (currentAnim !== 'idle') return;

    const interval = setInterval(() => {
      setBubbleMessage(getRandomMsg());
    }, 7500);

    return () => clearInterval(interval);
  }, [currentAnim]);

  React.useEffect(() => {
    if (animation !== 'idle') {
      setCurrentAnim(animation);
      return;
    }

    if (recentStars !== undefined) {
      if (recentStars >= 3) {
        setCurrentAnim('proud');
        return;
      } else if (recentStars > 0 && recentStars <= 1) {
        setCurrentAnim('encouraging');
        return;
      }
    }

    // Dynamic performance fallback reading from local storage
    try {
      const saved = localStorage.getItem('number_sense_adventure_save');
      if (saved) {
        const profile = JSON.parse(saved);
        if (profile && profile.completedLevels && profile.completedLevels.length > 0) {
          const levelStars = profile.levelStars || {};
          const completedIds = profile.completedLevels;
          
          const recentIds = completedIds.slice(-3);
          const starsList = recentIds.map((id: number) => levelStars[id] ?? 0);
          const averageStars = starsList.reduce((a: number, b: number) => a + b, 0) / starsList.length;

          if (averageStars >= 2.6) {
            setCurrentAnim('proud');
          } else if (averageStars > 0 && averageStars < 1.8) {
            setCurrentAnim('encouraging');
          } else {
            setCurrentAnim('idle');
          }
        } else {
          setCurrentAnim('idle');
        }
      } else {
        setCurrentAnim('idle');
      }
    } catch (e) {
      console.warn('Could not read user progress to update mascot dynamic animation:', e);
      setCurrentAnim('idle');
    }
  }, [animation, recentStars]);

  React.useEffect(() => {
    const handleCorrect = () => {
      setCurrentAnim('cheering');
      const t = setTimeout(() => {
        setCurrentAnim(animation);
      }, 900);
      return () => clearTimeout(t);
    };
    window.addEventListener('correct-answer', handleCorrect);
    return () => {
      window.removeEventListener('correct-answer', handleCorrect);
    };
  }, [animation]);

  const animationClass = 
    currentAnim === 'nod' ? 'animate-mascot-nod' :
    currentAnim === 'confusion' ? 'animate-mascot-confusion' :
    currentAnim === 'pulse' ? 'animate-mascot-pulse' :
    currentAnim === 'cheering' ? 'animate-mascot-cheering' :
    currentAnim === 'proud' ? 'animate-mascot-proud' :
    currentAnim === 'encouraging' ? 'animate-mascot-encouraging' :
    'animate-mascot-idle';

  return (
    <div className={`mascot-container relative flex items-center justify-center ${sizeClasses[size]} ${className}`}>
      {/* Speech bubble component appearing above the Mascot when it is in the 'idle' state */}
      <AnimatePresence>
        {currentAnim === 'idle' && bubbleMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.8, x: '-50%' }}
            animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
            exit={{ opacity: 0, y: 10, scale: 0.8, x: '-50%' }}
            transition={{ type: 'spring', damping: 15, stiffness: 180 }}
            className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 w-48 sm:w-56 bg-white border-2 border-purple-200 rounded-2xl p-2.5 text-center shadow-lg z-[40] pointer-events-none select-none"
          >
            <span className="font-sans font-black text-purple-700 text-center text-[11px] leading-snug tracking-normal block">
              {bubbleMessage}
            </span>
            {/* Little notch pointing down to the mascot */}
            <div className="absolute top-[calc(100%-1px)] left-1/2 -translate-x-1/2 w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-purple-200" />
            <div className="absolute top-[calc(100%-3px)] left-1/2 -translate-x-1/2 w-0 h-0 border-x-[7px] border-x-transparent border-t-[7px] border-t-white" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Glow effect based on body color */}
      <div 
        className="absolute inset-0 rounded-full blur-[30px] opacity-20 transition-all duration-500 animate-pulse" 
        style={{ 
          backgroundColor: 
            currentAnim === 'proud' ? '#fbbf24' : // stars yellow glow
            currentAnim === 'encouraging' ? '#ec4899' : // warm heart pink glow
            customization.bodyColor 
        }} 
      />
      
      {/* Mascot Icon Wrapper with specific key to reset and trigger CSS animation */}
      <div 
        key={currentAnim}
        className={`relative z-10 drop-shadow-2xl select-none transform-gpu origin-bottom ${animationClass}`}
      >
        <span>{mascotIcon}</span>
        
        {/* Accessory */}
        {customization.accessory && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
            className="absolute -top-2 -right-2 text-[0.4em] z-20 drop-shadow-md select-none"
          >
            {customization.accessory}
          </motion.div>
        )}
      </div>

      {/* Button to show current encouraging messages list (relative to the container) */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          playSound('POP');
          setIsMsgModalOpen(true);
        }}
        className="absolute -bottom-1 -right-1 bg-purple-600 hover:bg-purple-700 hover:scale-110 active:scale-95 text-white rounded-full p-1.5 shadow-md transition-all z-[30] border-2 border-white flex items-center justify-center cursor-pointer group"
        title="Show mascot messages list"
      >
        <MessageSquare className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
      </button>

      {/* Encouraging Math Messages List Modal */}
      <AnimatePresence>
        {isMsgModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[250] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 select-none cursor-default"
            onClick={(e) => {
              e.stopPropagation();
              setIsMsgModalOpen(false);
            }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="bg-white rounded-[2.5rem] border-8 border-purple-100 max-w-sm sm:max-w-md w-full p-6 sm:p-8 shadow-2xl relative text-center overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top corners color decoration */}
              <div className="absolute -top-12 -left-12 w-28 h-28 bg-purple-100 rounded-full opacity-50 blur-xl pointer-events-none" />
              <div className="absolute -bottom-12 -right-12 w-28 h-28 bg-pink-100 rounded-full opacity-50 blur-xl pointer-events-none" />

              {/* Close button icon */}
              <button
                onClick={() => {
                  playSound('CLICK');
                  setIsMsgModalOpen(false);
                }}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 p-1.5 transition-all cursor-pointer z-10"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative z-10">
                {/* Visual Header */}
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-white mx-auto shadow-md border-4 border-white mb-4">
                  <Sparkles className="w-8 h-8 animate-pulse" />
                </div>

                <h3 className="text-xl font-display font-black text-slate-800 tracking-tight uppercase leading-tight mb-1">
                  Mascot Encouragements
                </h3>
                <p className="text-xs text-slate-400 font-display font-bold uppercase tracking-wider mb-5">
                  Happy messages math mascot loves to say!
                </p>

                {/* Scrollable list of messages */}
                <div className="max-h-72 overflow-y-auto pr-1 space-y-2 mb-6 text-left">
                  {MATH_MESSAGES.map((msg, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.04 }}
                      whileHover={{ scale: 1.01 }}
                      className="flex items-center gap-3 bg-purple-50/50 hover:bg-purple-100/40 border border-purple-100/50 p-3 rounded-2xl transition-all"
                    >
                      <span className="w-6 h-6 rounded-full bg-purple-500 text-white flex items-center justify-center font-display font-black text-xs shrink-0 shadow-sm shadow-purple-200">
                        {idx + 1}
                      </span>
                      <span className="font-sans font-bold text-slate-700 text-xs sm:text-sm">
                        {msg}
                      </span>
                    </motion.div>
                  ))}
                </div>

                {/* Confirm Close Button */}
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    playSound('POP');
                    setIsMsgModalOpen(false);
                  }}
                  className="w-full bg-[#10b981] hover:bg-[#059669] text-white p-3.5 rounded-2xl font-display font-black text-sm uppercase tracking-wider shadow-lg hover:shadow-xl transition-all border-b-4 border-emerald-700 cursor-pointer"
                >
                  Awesome! ✨
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
