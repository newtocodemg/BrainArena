import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, Star, HelpCircle, Trophy, RotateCcw } from 'lucide-react';
import { useSound } from '../../SoundManager';
import { MascotCustomization } from '../../../types';
import { Mascot } from '../../Mascot';
import { ProgressBar } from '../../ProgressBar';

interface LevelProps {
  onComplete: (stars: number) => void;
  onExit: () => void;
  shownTutorials: string[];
  onMarkTutorialShown: (id: string) => void;
  customization: MascotCustomization;
}

interface RevealItem {
  id: string;
  emoji: string;
  name: string;
  category: 'toys' | 'food' | 'sports' | 'school';
  isTarget: boolean;
  bgColor: string;
  borderColor: string;
  textColor: string;
}

interface WipeRound {
  targetCategory: 'toys' | 'food' | 'sports';
  title: string;
  instruction: string;
  mascotPhrase: string;
  bgGradient: string;
  roomName: string;
  coverColor: string; // The color of the magic wipe cover
  coverEmoji: string;
  items: RevealItem[];
}

const WIPE_ROUNDS: WipeRound[] = [
  {
    targetCategory: 'food',
    title: 'Round 1: Magical Lunch Reveal!',
    instruction: 'Swipe over the colorful clouds to reveal items, then tap all the FOOD! 🍎🍌🍊',
    mascotPhrase: 'Sweeeep the magic paint clouds away and tap only the 3 yummy foods!',
    bgGradient: 'from-emerald-100/90 via-teal-50 to-green-50/90',
    roomName: 'Picnic Rainbow Meadow',
    coverColor: 'from-pink-400 via-rose-350 to-orange-300',
    coverEmoji: '🎨',
    items: [
      { id: 'wi1_1', emoji: '🍎', name: 'Sweet Apple', category: 'food', isTarget: true, bgColor: 'bg-rose-100', borderColor: 'border-rose-400', textColor: 'text-rose-800' },
      { id: 'wi1_2', emoji: '🍌', name: 'Yellow Banana', category: 'food', isTarget: true, bgColor: 'bg-yellow-105', borderColor: 'border-yellow-400', textColor: 'text-yellow-850' },
      { id: 'wi1_3', emoji: '🍪', name: 'Choco Cookie', category: 'food', isTarget: true, bgColor: 'bg-amber-100', borderColor: 'border-amber-400', textColor: 'text-amber-900' },
      { id: 'wi1_4', emoji: '🧸', name: 'Teddy Bear', category: 'toys', isTarget: false, bgColor: 'bg-stone-50', borderColor: 'border-stone-200', textColor: 'text-stone-700' },
      { id: 'wi1_5', emoji: '⚽', name: 'Football', category: 'sports', isTarget: false, bgColor: 'bg-stone-50', borderColor: 'border-stone-200', textColor: 'text-stone-700' },
      { id: 'wi1_6', emoji: '🖍️', name: 'Crayon', category: 'school', isTarget: false, bgColor: 'bg-stone-50', borderColor: 'border-stone-200', textColor: 'text-stone-700' },
    ]
  },
  {
    targetCategory: 'toys',
    title: 'Round 2: Toy Chest Sparkler!',
    instruction: 'Swipe over the gold glitter clouds, then tap all the TOYS! 🧸🚗🚂',
    mascotPhrase: 'Wipe the gold spell away! Can you find and tap the 3 hidden toys? 🧸',
    bgGradient: 'from-amber-100/90 via-orange-50 to-yellow-50/90',
    roomName: 'Golden Nursery Rug',
    coverColor: 'from-yellow-400 via-amber-400 to-orange-400',
    coverEmoji: '✨',
    items: [
      { id: 'wi2_1', emoji: '🧸', name: 'Teddy Bear', category: 'toys', isTarget: true, bgColor: 'bg-amber-100', borderColor: 'border-amber-400', textColor: 'text-amber-800' },
      { id: 'wi2_2', emoji: '🚗', name: 'Toy Car', category: 'toys', isTarget: true, bgColor: 'bg-red-100', borderColor: 'border-red-400', textColor: 'text-red-850' },
      { id: 'wi2_3', emoji: '🚂', name: 'Toy Train', category: 'toys', isTarget: true, bgColor: 'bg-indigo-100', borderColor: 'border-indigo-400', textColor: 'text-indigo-800' },
      { id: 'wi2_4', emoji: '🍎', name: 'Sweet Apple', category: 'food', isTarget: false, bgColor: 'bg-stone-50', borderColor: 'border-stone-200', textColor: 'text-stone-700' },
      { id: 'wi2_5', emoji: '🏀', name: 'Basketball', category: 'sports', isTarget: false, bgColor: 'bg-stone-50', borderColor: 'border-stone-200', textColor: 'text-stone-700' },
      { id: 'wi2_6', emoji: '🎒', name: 'School Bag', category: 'school', isTarget: false, bgColor: 'bg-stone-50', borderColor: 'border-stone-200', textColor: 'text-stone-700' },
    ]
  },
  {
    targetCategory: 'sports',
    title: 'Round 3: Rainbow Yard Sweeper!',
    instruction: 'Swipe over the rainbow paint clouds, then tap all the SPORTS BALLS! ⚽🏀🎾',
    mascotPhrase: 'Incredible conductor! Wipe and find the 3 bouncing sports balls! ⚽',
    bgGradient: 'from-sky-100/90 via-indigo-50 to-violet-50/90',
    roomName: 'High School Green Yard',
    coverColor: 'from-sky-400 via-purple-400 to-pink-400',
    coverEmoji: '🌈',
    items: [
      { id: 'wi3_1', emoji: '⚽', name: 'Football', category: 'sports', isTarget: true, bgColor: 'bg-sky-100', borderColor: 'border-sky-400', textColor: 'text-sky-850' },
      { id: 'wi3_2', emoji: '🏀', name: 'Basketball', category: 'sports', isTarget: true, bgColor: 'bg-orange-100', borderColor: 'border-orange-400', textColor: 'text-orange-850' },
      { id: 'wi3_3', emoji: '🎾', name: 'Tennis Ball', category: 'sports', isTarget: true, bgColor: 'bg-green-150', borderColor: 'border-green-400', textColor: 'text-green-800' },
      { id: 'wi3_4', emoji: '🚂', name: 'Toy Train', category: 'toys', isTarget: false, bgColor: 'bg-stone-50', borderColor: 'border-stone-200', textColor: 'text-stone-700' },
      { id: 'wi3_5', emoji: '🍌', name: 'Yellow Banana', category: 'food', isTarget: false, bgColor: 'bg-stone-50', borderColor: 'border-stone-200', textColor: 'text-stone-700' },
      { id: 'wi3_6', emoji: '🎨', name: 'Paint Palette', category: 'school', isTarget: false, bgColor: 'bg-stone-50', borderColor: 'border-stone-200', textColor: 'text-stone-700' },
    ]
  }
];

export const ToySortingLevel3: React.FC<LevelProps> = ({
  onComplete,
  onExit,
  shownTutorials,
  onMarkTutorialShown,
  customization,
}) => {
  const { playSound } = useSound();

  // Wipe Round States
  const [roundIdx, setRoundIdx] = useState(0);
  
  // Track which card covers are cleared/scratched off
  const [clearedIds, setClearedIds] = useState<string[]>([]);
  
  // Track correctly completed items clicked
  const [foundIds, setFoundIds] = useState<string[]>([]);
  
  const [wiggleId, setWiggleId] = useState<string | null>(null);

  // General configuration modals
  const [showTutorial, setShowTutorial] = useState(!(shownTutorials || []).includes('toy-sorting-level-3-wipe-reveal'));
  const [showRewardModal, setShowRewardModal] = useState(false);

  const currentRound = WIPE_ROUNDS[roundIdx];
  const roundTargets = currentRound.items.filter(item => item.isTarget);
  const targetsLeft = roundTargets.filter(item => !foundIds.includes(item.id));

  // Speech helper bubble text updates based on progress to keep interaction extremely lively
  const getBubbleText = () => {
    if (showRewardModal) return "Amazing magic explorer! You wiped away all paints and earned the Magic Explorer Badge! 🌈🎖️⭐";
    if (targetsLeft.length === 0) return "You did it! You wiped and found everything! Moving on to the next magic arena...";
    
    // Check if they need to swipe first
    const anyCoverLeftOnTarget = roundTargets.some(item => !clearedIds.includes(item.id));
    if (anyCoverLeftOnTarget) {
      return `"${currentRound.mascotPhrase}" — Slide your finger across the colorful cover bubbles to melt them first!`;
    }
    
    return `Excellent! All items revealed! Let's tap the 3 correct objects! ${targetsLeft.length} left!`;
  };

  // Triggers when cursor/finger sweeps over a covered card
  const revealCover = (itemId: string) => {
    if (clearedIds.includes(itemId)) return;

    // Play a delightful popping water bubble sound
    playSound('POP');
    setClearedIds(prev => [...prev, itemId]);
  };

  // Continuous slide scanning coordinate collision handler for Touch Screens
  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 0) return;
    const touch = e.touches[0];
    const element = document.elementFromPoint(touch.clientX, touch.clientY);
    if (!element) return;
    
    const targetCard = element.closest('[data-scratch-id]');
    if (targetCard) {
      const cardId = targetCard.getAttribute('data-scratch-id');
      if (cardId) {
        revealCover(cardId);
      }
    }
  };

  const handleItemTap = (item: RevealItem) => {
    // Ensure card has been cleared/revealed first
    if (!clearedIds.includes(item.id)) {
      revealCover(item.id);
      return;
    }

    if (foundIds.includes(item.id)) return;

    if (item.isTarget) {
      // CORRECT SWIPE ITEM FOUND!
      playSound('POP');
      playSound('CORRECT');

      setFoundIds(prev => [...prev, item.id]);

      // Confetti burst directly over the element spot
      confetti({
        particleCount: 15,
        spread: 35,
        origin: { y: 0.65 },
        colors: ['#f43f5e', '#fbbf24', '#10b981', '#38bdf8']
      });

      // Check if current round has no more targets left
      const nextFoundIds = [...foundIds, item.id];
      const allRoundTargetIds = roundTargets.map(i => i.id);
      const isRoundDone = allRoundTargetIds.every(id => nextFoundIds.includes(id));

      if (isRoundDone) {
        playSound('CELEBRATE');

        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.5 },
          colors: ['#a855f7', '#fbbf24', '#38bdf8', '#10b981']
        });

        // Small timer then advance
        setTimeout(() => {
          if (roundIdx < WIPE_ROUNDS.length - 1) {
            setRoundIdx(prev => prev + 1);
            setClearedIds([]);
            setFoundIds([]);
          } else {
            // FINISHED ALL 3 ROUNDS OF WIPE AND REVEAL!
            playSound('CELEBRATE');
            setShowRewardModal(true);

            // Large Grand finale celebrations
            const duration = 2000;
            const animationEnd = Date.now() + duration;
            const frame = () => {
              confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0, y: 0.8 }, colors: ['#a855f7', '#38bdf8', '#f43f5e'] });
              confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1, y: 0.8 }, colors: ['#10b981', '#fbbf24', '#ff7300'] });
              if (Date.now() < animationEnd) requestAnimationFrame(frame);
            };
            frame();

            confetti({
              particleCount: 140,
              spread: 80,
              origin: { y: 0.55 },
              colors: ['#ff007f', '#ff8c00', '#ffd700', '#adff2f', '#00ff7f', '#00bfff', '#ff69b4']
            });
          }
        }, 1200);
      }

    } else {
      // WRONG ITEM TAP -> Gentle wiggle positive response
      playSound('WRONG');
      setWiggleId(item.id);
      setTimeout(() => setWiggleId(null), 550);
    }
  };

  const handleRestart = () => {
    playSound('CLICK');
    setRoundIdx(0);
    setClearedIds([]);
    setFoundIds([]);
    setWiggleId(null);
    setShowRewardModal(false);
  };

  const claimReward = () => {
    playSound('CELEBRATE');
    onComplete(3);
  };

  // Progression tracking (3 targets * 3 rounds = 9 total founds)
  const totalTargetCount = 9;
  const currentTotalFound = (roundIdx * 3) + foundIds.length;
  const progressPercent = Math.min(100, Math.floor((currentTotalFound / totalTargetCount) * 100));

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-sky-50 via-teal-50 to-pink-50 flex flex-col items-center p-4 select-none overflow-hidden animate-fade-in">
      
      {/* Floating design clouds */}
      <div className="absolute top-[6%] left-[6%] text-7xl opacity-20 select-none pointer-events-none animate-bounce-slow">☁️</div>
      <div className="absolute top-[10%] right-[7%] text-6xl opacity-30 select-none pointer-events-none">✨</div>
      <div className="absolute bottom-[20%] left-[2%] text-6xl opacity-15 select-none pointer-events-none">🎈</div>
      <div className="absolute bottom-[22%] right-[4%] text-7xl opacity-25 select-none pointer-events-none">🌈</div>

      {/* Top HUD Controls Banner */}
      <div className="w-full max-w-4xl flex justify-between items-center z-42 mb-3">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onExit}
          className="bg-white/95 hover:bg-white p-3 rounded-2xl text-slate-700 flex items-center justify-center border-2 border-pink-200 transition-all cursor-pointer shadow-md"
          id="btn-back-level-3"
        >
          <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </motion.button>

        <div className="flex-1 max-w-xs mx-3 sm:mx-6">
          <div className="text-center text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#db2777] mb-1">
            🌈 Wipe Reveal Progress
          </div>
          <ProgressBar 
            progress={progressPercent} 
            color="bg-gradient-to-r from-pink-400 via-indigo-400 to-amber-300 shadow-[0_0_10px_rgba(236,72,153,0.25)]" 
          />
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { playSound('CLICK'); setShowTutorial(true); }}
            className="bg-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-pink-650 border border-pink-200 transition-all cursor-pointer shadow-sm font-black text-xs sm:text-sm flex items-center gap-1"
            id="btn-help-level-3"
          >
            <HelpCircle className="w-4 h-4 text-pink-500" /> Help
          </motion.button>
          
          <motion.button
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.4 }}
            onClick={handleRestart}
            className="bg-white p-2 sm:p-2.5 rounded-xl text-slate-700 border border-pink-200 shadow-sm cursor-pointer"
            id="btn-reset-level-3"
          >
            <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
          </motion.button>
        </div>
      </div>

      {/* Core Sandbox Main Container */}
      <div className="flex-1 w-full max-w-4xl flex flex-col justify-between gap-4 z-10 py-1">
        
        {/* Playroom Header Room Bar */}
        <div className="text-center p-3 bg-white/95 border border-pink-150 rounded-3xl shadow-sm backdrop-blur-sm">
          <div className="inline-block px-3 py-0.5 mb-1 bg-pink-100 border border-pink-200 rounded-full text-[9px] font-black uppercase tracking-wider text-pink-750">
            🌈 Arena: {currentRound.roomName}
          </div>
          <h2 className="text-lg sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-indigo-650 tracking-wider uppercase select-none leading-none">
            🎨 Magic Wipe Reveal 🌈
          </h2>
          <p className="text-slate-550 text-[11px] sm:text-xs font-bold leading-none mt-2 text-slate-500">
            {currentRound.instruction}
          </p>
        </div>

        {/* Swipe Reveal Carpet Interactive Sandbox Area */}
        <div 
          onTouchMove={handleTouchMove}
          className={`w-full bg-gradient-to-tr ${currentRound.bgGradient} min-h-[350px] sm:min-h-[410px] rounded-[3rem] border-4 border-dashed border-pink-200 shadow-2xl p-4 sm:p-6 flex flex-col justify-between items-center relative overflow-visible z-10 gap-4 transition-colors duration-500`}
        >
          
          {/* Aesthetic tags inside playroom carpet */}
          <div className="absolute top-3 left-5 text-[9px] sm:text-[10px] font-black text-pink-550 select-none tracking-widest uppercase">✨ MAGICAL PAINT SCRATCH WORLD</div>
          <div className="absolute top-3 right-5 text-[9px] sm:text-[10px] font-black text-indigo-500 select-none uppercase">🌈 LEVEL 3</div>

          {/* Grid representing active scratch panels */}
          <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-5 sm:gap-6 px-1 py-4 mt-2 justify-items-center flex-1 items-center relative">
            
            {currentRound.items.map((item) => {
              const isCleared = clearedIds.includes(item.id);
              const isFound = foundIds.includes(item.id);
              const isWiggling = wiggleId === item.id;

              return (
                <div
                  key={item.id}
                  data-scratch-id={item.id}
                  onMouseEnter={() => revealCover(item.id)}
                  className="relative w-24 h-24 sm:w-28 sm:h-28 overflow-visible flex items-center justify-center"
                >
                  
                  {/* Container representing parsed slot item once revealed */}
                  <motion.button
                    disabled={isFound}
                    onClick={() => handleItemTap(item)}
                    whileHover={!isFound ? { scale: 1.07 } : {}}
                    whileTap={!isFound ? { scale: 0.94 } : {}}
                    animate={
                      isFound
                        ? {
                            scale: 0.9,
                            opacity: 0.45,
                            transition: { duration: 0.35 }
                          }
                        : isWiggling
                        ? {
                            x: [-12, 12, -9, 9, -5, 5, 0],
                            rotate: [-8, 8, -6, 6, -3, 3, 0],
                            transition: { duration: 0.5 }
                          }
                        : {
                            y: [0, -3, 0],
                            transition: { repeat: Infinity, duration: 2.3 + (item.isTarget ? 0.3 : 0), ease: 'easeInOut' }
                          }
                    }
                    className={`relative w-24 h-24 sm:w-28 sm:h-28 border-4 rounded-[2rem] flex flex-col items-center justify-center p-3 cursor-pointer select-none transition-all ${
                      isFound 
                        ? 'bg-slate-100/50 border-slate-350 shadow-none pointer-events-none cursor-default'
                        : isCleared 
                        ? item.bgColor + ' ' + item.borderColor + ' shadow-lg hover:shadow-xl'
                        : 'border-white bg-[#f8fafc] shadow-md'
                    }`}
                  >
                    {/* Glossy glare reflection */}
                    <div className="absolute inset-x-0 top-0 h-1/2 bg-white/20 rounded-t-[1.8rem] pointer-events-none" />

                    {/* Check stamp shown once item successfully tapped */}
                    {isFound && (
                      <motion.div
                        initial={{ scale: 0, rotate: -45 }}
                        animate={{ scale: 1, rotate: 12 }}
                        className="absolute inset-0 flex items-center justify-center bg-emerald-500/80 rounded-[1.8rem] z-30 select-none pointer-events-none"
                      >
                        <span className="text-white text-base font-black uppercase tracking-wider">FOUND!</span>
                      </motion.div>
                    )}

                    {/* Emoji bubble ring area */}
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-inner shrink-0 ${
                      isFound ? 'bg-slate-100' : 'bg-white/80'
                    }`}>
                      <span className="text-4xl filter drop-shadow-md select-none">{item.emoji}</span>
                    </div>

                    <span className="text-[9px] sm:text-[10px] font-black text-slate-700 uppercase tracking-wider text-center truncate w-full mt-2 leading-none shrink-0 border-t border-slate-200/50 pt-1">
                      {item.name}
                    </span>
                  </motion.button>

                  {/* MAGICAL GRADIANT PULSE COVER WRAPPER - Swept away on mouseEnter or touchMove collision */}
                  <AnimatePresence>
                    {!isCleared && (
                      <motion.div
                        initial={{ scale: 1, opacity: 1 }}
                        exit={{ 
                          scale: 0, 
                          opacity: 0, 
                          rotate: 45,
                          transition: { duration: 0.45, ease: 'backIn' } 
                        }}
                        onTouchStart={() => revealCover(item.id)}
                        onClick={() => revealCover(item.id)}
                        className={`absolute inset-0 z-40 bg-gradient-to-tr ${currentRound.coverColor} rounded-[2rem] border-4 border-white flex flex-col items-center justify-center p-2 shadow-lg cursor-pointer animate-pulse`}
                      >
                        
                        {/* Shimmer glossy effect inside cover bubble */}
                        <div className="absolute inset-x-0 top-0 h-1/2 bg-white/25 rounded-t-[1.8rem]" />
                        
                        <span className="text-4xl filter drop-shadow-md animate-bounce-slow">
                          {currentRound.coverEmoji}
                        </span>
                        
                        <span className="text-[7.5px] font-black text-white uppercase tracking-widest text-center leading-none mt-1 select-none whitespace-nowrap">
                          🪄 WIPE ME!
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                </div>
              );
            })}

          </div>

          {/* Coach speech dialogue box */}
          <div className="w-full bg-white/95 border-2 border-pink-100 rounded-[2rem] p-3 sm:p-4 flex items-center gap-3 sm:gap-4 shadow-md z-20 select-none max-w-2xl mt-1 animate-fade-in">
            <motion.div 
              animate={{ y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="shrink-0"
            >
              <Mascot customization={customization} size="sm" />
            </motion.div>
            <div className="flex-1 text-left">
              <span className="text-[8px] sm:text-[9px] font-black tracking-wider text-pink-600 uppercase block leading-none mb-1">RAINBOW EXPLOER MAGUS</span>
              <div className="text-[11px] sm:text-xs md:text-sm font-black text-slate-850 leading-tight">
                {getBubbleText()}
              </div>
            </div>
          </div>

        </div>

        {/* BOTTOM HUD STATUS SUMMARY - Shows indicators for items found */}
        <div className="w-full max-w-sm mx-auto z-10 text-center bg-white border border-pink-100 rounded-3xl p-3 shadow-md">
          <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600">
            🎨 REVEAL TARGET STATUS IN ROUND
          </p>
          <div className="flex items-center justify-center gap-3.5 mt-2 min-h-[30px]">
            {roundTargets.map((item) => {
              const isDiscovered = foundIds.includes(item.id);
              const isSwept = clearedIds.includes(item.id);
              return (
                <div key={`hud-target-${item.id}`} className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 border-dashed ${
                    isDiscovered 
                      ? 'bg-emerald-50 border-emerald-400' 
                      : isSwept 
                      ? 'bg-[#e0f2fe] border-[#0284c7]' 
                      : 'bg-slate-50 border-slate-200'
                  }`}>
                    <span className={`text-xl filter ${isDiscovered ? '' : 'grayscale opacity-35'}`}>
                      {item.emoji}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Magical Completion reward sticker badge popup modal */}
      <AnimatePresence>
        {showRewardModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white border-4 border-pink-400 p-6 rounded-[3.2rem] shadow-2xl flex flex-col items-center text-center max-w-sm w-full relative"
            >
              <div className="text-6xl mb-2 animate-bounce">🎨🌈🦄</div>
              <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-indigo-600 uppercase tracking-widest">
                Room Swept Clean!
              </h3>
              <p className="text-slate-650 text-xs font-semibold mt-1 leading-snug">
                You wiped away all magic paint clouds and revealed the treasures underneath perfectly!
              </p>

              {/* Collectible Sticker Award Card */}
              <div className="my-5 p-4 bg-gradient-to-r from-pink-50 to-indigo-50 border-2 border-dashed border-pink-200 rounded-3xl w-full flex flex-col items-center shadow-inner relative">
                <div className="p-3 bg-white rounded-2xl shadow-md border border-pink-100 flex items-center justify-center w-20 h-20 text-4xl select-none animate-spin-slow">
                  🎨
                </div>
                <span className="text-[9px] font-black uppercase tracking-widest text-[#db2777] mt-2 font-black leading-none">
                  "MAGIC EXPLORER BADGE"
                </span>
              </div>

              <div className="flex gap-1 mb-4 select-none">
                {[...Array(3)].map((_, i) => (
                  <Star key={i} className="w-8 h-8 fill-yellow-400 text-yellow-400 drop-shadow-md animate-pulse" />
                ))}
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={claimReward}
                className="bg-gradient-to-r from-pink-500 to-indigo-500 text-white font-black text-xs tracking-widest uppercase px-6 py-3.5 rounded-2xl border-2 border-white shadow-lg inline-flex items-center gap-1 cursor-pointer"
              >
                Let's Celebrate! 🏆✨
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Tutorial guides overlay */}
      <AnimatePresence>
        {showTutorial && (
          <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white border-4 border-pink-400 p-6 rounded-[2.5rem] shadow-2xl max-w-sm w-full relative flex flex-col items-center text-center"
            >
              <button 
                onClick={() => { playSound('CLICK'); setShowTutorial(false); onMarkTutorialShown('toy-sorting-level-3-wipe-reveal'); }}
                className="absolute top-4 right-4 bg-slate-100 text-slate-700 w-8 h-8 rounded-full border border-slate-200 cursor-pointer font-black text-xs"
              >
                ✕
              </button>

              <div className="text-5xl mb-2 animate-bounce">🎨🌈✨</div>
              <h3 className="text-lg font-black text-slate-850 uppercase tracking-wider">Magic Wipe Reveal</h3>
              <p className="text-slate-400 text-[9px] font-black tracking-wider uppercase mt-0.5 leading-none">Level 3 Tutorial</p>

              <div className="my-4 text-left w-full flex flex-col gap-3">
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">🎨</span>
                  <p className="text-[11.5px] text-slate-650 font-semibold leading-relaxed animate-pulse">
                    Slide your finger or mouse over the <span className="font-extrabold text-pink-600">colorful paint cloud plates</span> to melt them away!
                  </p>
                </div>
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">👉</span>
                  <p className="text-[11.5px] text-slate-650 font-semibold leading-relaxed">
                    Once revealed, look at the top guide description and <span className="font-extrabold text-pink-600">TAP only target items</span> to collect them!
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { playSound('CELEBRATE'); setShowTutorial(false); onMarkTutorialShown('toy-sorting-level-3-wipe-reveal'); }}
                className="bg-gradient-to-r from-pink-500 to-indigo-500 text-white font-black text-xs tracking-widest uppercase px-6 py-3 rounded-2xl border-2 border-white shadow-md cursor-pointer"
              >
                Start Playtime! 🎨✨
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
