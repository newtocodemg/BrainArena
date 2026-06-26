import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, Star, HelpCircle, Trophy, RotateCcw, Sparkles } from 'lucide-react';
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

interface CleanupItem {
  id: string;
  emoji: string;
  name: string;
  category: 'toys' | 'food' | 'sports' | 'school';
  isTarget: boolean;
  // Visual offsets for playroom rug scattering
  rotation: number;
  offsetY: number;
  offsetX: number;
}

interface CleanupRound {
  targetCategory: 'toys' | 'food' | 'sports';
  title: string;
  instruction: string;
  mascotPhrase: string;
  bgGradient: string;
  accentColor: string;
  borderColor: string;
  boxEmoji: string;
  boxTitle: string;
  items: CleanupItem[];
}

const CLEANUP_ROUNDS: CleanupRound[] = [
  {
    targetCategory: 'toys',
    title: 'Round 1: Tidying the Toys!',
    instruction: 'Tap all the TOYS on the floor mat to put them in the Toy Chest! 🧸🚗',
    mascotPhrase: 'Awesome helper! Can you find and tap all 3 toys to clean up?',
    bgGradient: 'from-amber-100 to-yellow-50',
    accentColor: 'text-amber-700 bg-amber-100 border-amber-300',
    borderColor: 'border-amber-400 focus:border-amber-500',
    boxEmoji: '🧰📦',
    boxTitle: 'Children’s Toy Chest',
    items: [
      { id: 't1', emoji: '🧸', name: 'Teddy Bear', category: 'toys', isTarget: true, rotation: -12, offsetY: -5, offsetX: 4 },
      { id: 't2', emoji: '🚗', name: 'Toy Car', category: 'toys', isTarget: true, rotation: 15, offsetY: 8, offsetX: -6 },
      { id: 't3', emoji: '🚂', name: 'Toy Train', category: 'toys', isTarget: true, rotation: -8, offsetY: -3, offsetX: 5 },
      { id: 't4', emoji: '🍎', name: 'Red Apple', category: 'food', isTarget: false, rotation: 20, offsetY: 6, offsetX: 10 },
      { id: 't5', emoji: '⚽', name: 'Bouncing Football', category: 'sports', isTarget: false, rotation: -15, offsetY: -8, offsetX: -8 },
      { id: 't6', emoji: '🎨', name: 'Paint Palette', category: 'school', isTarget: false, rotation: 5, offsetY: 0, offsetX: 0 },
    ]
  },
  {
    targetCategory: 'food',
    title: 'Round 2: Caring for Apples & Bananas!',
    instruction: 'Tap all the FRESH FOODS on the rug to store them in the Pantry Bin! 🍎🍌',
    mascotPhrase: 'Delicious! Find all 3 sweet food items and clean them up! 🍎',
    bgGradient: 'from-emerald-100 to-teal-50',
    accentColor: 'text-emerald-700 bg-emerald-100 border-emerald-300',
    borderColor: 'border-emerald-400 focus:border-emerald-500',
    boxEmoji: '🍎🧺',
    boxTitle: 'Kitchen Pantry Basket',
    items: [
      { id: 'f1', emoji: '🍎', name: 'Sweet Apple', category: 'food', isTarget: true, rotation: 18, offsetY: 8, offsetX: -5 },
      { id: 'f2', emoji: '🍌', name: 'Banana Splice', category: 'food', isTarget: true, rotation: -15, offsetY: -6, offsetX: 6 },
      { id: 'f3', emoji: '🥕', name: 'Crunchy Carrot', category: 'food', isTarget: true, rotation: 10, offsetY: 4, offsetX: -8 },
      { id: 'f4', emoji: '🚂', name: 'Toy Train', category: 'toys', isTarget: false, rotation: -10, offsetY: -10, offsetX: 8 },
      { id: 'f5', emoji: '🏀', name: 'Basketball', category: 'sports', isTarget: false, rotation: 25, offsetY: 5, offsetX: -4 },
      { id: 'f6', emoji: '✏️', name: 'Color Pencil', category: 'school', isTarget: false, rotation: -5, offsetY: 2, offsetX: 1 },
    ]
  },
  {
    targetCategory: 'sports',
    title: 'Round 3: Placing Sports Balls!',
    instruction: 'Tap all the SPORTS BALLS scattered around to put them in the Sports Bin! ⚽🏀',
    mascotPhrase: 'Splendid! Find all 3 bouncy balls to tidy up the gym floor!',
    bgGradient: 'from-sky-100 to-blue-50',
    accentColor: 'text-sky-700 bg-sky-100 border-sky-300',
    borderColor: 'border-sky-400 focus:border-sky-500',
    boxEmoji: '⚽📦',
    boxTitle: 'Magical Sports Bin',
    items: [
      { id: 's1', emoji: '⚽', name: 'Football', category: 'sports', isTarget: true, rotation: -20, offsetY: -4, offsetX: -10 },
      { id: 's2', emoji: '🏀', name: 'Basketball', category: 'sports', isTarget: true, rotation: 12, offsetY: 7, offsetX: 5 },
      { id: 's3', emoji: '🎾', name: 'Tennis Ball', category: 'sports', isTarget: true, rotation: -10, offsetY: -5, offsetX: 8 },
      { id: 's4', emoji: '🧸', name: 'Teddy Bear', category: 'toys', isTarget: false, rotation: 15, offsetY: 8, offsetX: -6 },
      { id: 's5', emoji: '🍪', name: 'Yummy Cookie', category: 'food', isTarget: false, rotation: -5, offsetY: 3, offsetX: -4 },
      { id: 's6', emoji: '🎒', name: 'School Bag', category: 'school', isTarget: false, rotation: 25, offsetY: -8, offsetX: 11 },
    ]
  }
];

export const ToySortingLevel2: React.FC<LevelProps> = ({
  onComplete,
  onExit,
  shownTutorials,
  onMarkTutorialShown,
  customization,
}) => {
  const { playSound } = useSound();

  // Current cleanup progression states
  const [roundIdx, setRoundIdx] = useState(0);
  const [cleanedIds, setCleanedIds] = useState<string[]>([]);
  const [wiggleId, setWiggleId] = useState<string | null>(null);
  const [flyingId, setFlyingId] = useState<string | null>(null);
  
  // Storage box/chest physics bounce indicator
  const [isBoxBouncing, setIsBoxBouncing] = useState(false);

  // General navigation tutorial states
  const [showTutorial, setShowTutorial] = useState(!(shownTutorials || []).includes('toy-sorting-level-2-cleanup'));
  const [showRewardModal, setShowRewardModal] = useState(false);

  const currentRound = CLEANUP_ROUNDS[roundIdx];
  const targetsLeft = currentRound.items.filter(item => item.isTarget && !cleanedIds.includes(item.id));

  // Bubble dialogue updates dynamically to lead children happily
  const getBubbleText = () => {
    if (showRewardModal) return "Double hooray! You made the classroom absolutely tidy! You earned a magical Golden Broom Sticker! 🧹🏆";
    if (targetsLeft.length === 0) return "Sparkle shine! Cleaned up! Getting ready for the next playroom mat area...";
    
    return `"${currentRound.mascotPhrase}" — Help me find all the targets! ${targetsLeft.length} left!`;
  };

  const handleItemTap = (item: CleanupItem) => {
    if (cleanedIds.includes(item.id) || flyingId !== null) return;

    if (item.isTarget) {
      // CORRECT TARGET ITEM!
      playSound('POP');
      playSound('CORRECT');

      setFlyingId(item.id);
      setIsBoxBouncing(true);

      // Stars sprout right around center mat
      confetti({
        particleCount: 16,
        spread: 40,
        origin: { y: 0.65 },
        colors: ['#a855f7', '#10b981', '#fbbf24', '#f43f5e']
      });

      // Fly effect and chest update timeout
      setTimeout(() => {
        setCleanedIds(prev => [...prev, item.id]);
        setFlyingId(null);
        setIsBoxBouncing(false);

        // Check if all targets are tidied for this round
        const newlyCleaned = [...cleanedIds, item.id];
        const allTargetsOfRound = currentRound.items.filter(i => i.isTarget).map(i => i.id);
        const isRoundDone = allTargetsOfRound.every(id => newlyCleaned.includes(id));

        if (isRoundDone) {
          // Play round completed chime!
          playSound('CELEBRATE');
          
          confetti({
            particleCount: 40,
            spread: 60,
            origin: { y: 0.5 },
            colors: ['#10b981', '#38bdf8', '#fbbf24', '#f43f5e']
          });

          // Wait a second then advance to next round OR finish game
          setTimeout(() => {
            if (roundIdx < CLEANUP_ROUNDS.length - 1) {
              setRoundIdx(prev => prev + 1);
              setCleanedIds([]);
            } else {
              // ALL 3 ROUNDS CLEANED! Final Grand Celebration!
              playSound('CELEBRATE');
              setShowRewardModal(true);

              // Triple angle multi-burst confetti
              const duration = 2000;
              const animationEnd = Date.now() + duration;
              const frame = () => {
                confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0, y: 0.8 }, colors: ['#a855f7', '#f43f5e', '#38bdf8'] });
                confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1, y: 0.8 }, colors: ['#10b981', '#fbbf24', '#ff7300'] });
                if (Date.now() < animationEnd) requestAnimationFrame(frame);
              };
              frame();

              confetti({
                particleCount: 140,
                spread: 80,
                origin: { y: 0.5 },
                colors: ['#ff007f', '#ff8c00', '#ffd700', '#00ff7f', '#00bfff', '#ff69b4']
              });
            }
          }, 1200);
        }
      }, 700);

    } else {
      // WRONG DECO ITEM tapped -> gentle wiggle funny reaction
      playSound('WRONG');
      setWiggleId(item.id);
      setTimeout(() => setWiggleId(null), 550);
    }
  };

  const handleRestart = () => {
    playSound('CLICK');
    setRoundIdx(0);
    setCleanedIds([]);
    setWiggleId(null);
    setFlyingId(null);
    setIsBoxBouncing(false);
    setShowRewardModal(false);
  };

  const claimReward = () => {
    playSound('CELEBRATE');
    onComplete(3);
  };

  // Progression calculation based on completed targets (3 targets per round, 3 rounds = 9 total items)
  const completedTargetsCount = (roundIdx * 3) + cleanedIds.length;
  const totalTargetItemsAcrossRounds = 9;
  const progressPercent = Math.min(100, Math.floor((completedTargetsCount / totalTargetItemsAcrossRounds) * 100));

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-blue-50 via-purple-50 to-pink-50 flex flex-col items-center p-4 select-none overflow-hidden">
      
      {/* Playful environment clouds & balloons */}
      <div className="absolute top-[6%] left-[6%] text-7xl opacity-25 select-none pointer-events-none animate-bounce-slow">☁️</div>
      <div className="absolute top-[8%] right-[8%] text-6xl opacity-35 select-none pointer-events-none">⭐</div>
      <div className="absolute bottom-[20%] left-[3%] text-6xl opacity-20 select-none pointer-events-none">🎈</div>
      <div className="absolute bottom-[18%] right-[5%] text-7xl opacity-15 select-none pointer-events-none">🧸</div>

      {/* Top HUD Controls Banner */}
      <div className="w-full max-w-4xl flex justify-between items-center z-40 mb-3">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onExit}
          className="bg-white/95 hover:bg-white p-3 rounded-2xl text-slate-700 flex items-center justify-center border-2 border-purple-200 transition-all cursor-pointer shadow-md"
          id="btn-back-level-2"
        >
          <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </motion.button>

        <div className="flex-1 max-w-xs mx-3 sm:mx-6">
          <div className="text-center text-[10px] sm:text-xs font-black uppercase tracking-widest text-purple-600 mb-1">
            🧹 Mat Cleanup Progress
          </div>
          <ProgressBar 
            progress={progressPercent} 
            color="bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 shadow-[0_0_10px_rgba(168,85,247,0.25)]" 
          />
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { playSound('CLICK'); setShowTutorial(true); }}
            className="bg-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-purple-650 border border-purple-200 transition-all cursor-pointer shadow-sm font-black text-xs sm:text-sm flex items-center gap-1"
            id="btn-help-level-2"
          >
            <HelpCircle className="w-4 h-4 text-purple-500" /> Help
          </motion.button>
          
          <motion.button
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.4 }}
            onClick={handleRestart}
            className="bg-white p-2 sm:p-2.5 rounded-xl text-slate-700 border border-purple-200 shadow-sm cursor-pointer"
            id="btn-reset-level-2"
          >
            <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
          </motion.button>
        </div>
      </div>

      {/* Core Gameboard */}
      <div className="flex-1 w-full max-w-4xl flex flex-col justify-between gap-4 z-10 py-1">
        
        {/* Playroom Header with descriptive instruction */}
        <div className="text-center p-3 bg-white/95 border border-purple-150 rounded-3xl shadow-sm backdrop-blur-sm">
          <div className="inline-block px-3 py-0.5 mb-1 bg-purple-100 border border-purple-200 rounded-full text-[9px] font-black uppercase tracking-wider text-purple-700">
            {currentRound.title}
          </div>
          <h2 className="text-lg sm:text-2xl font-black text-purple-700 tracking-wider uppercase select-none leading-tight">
            🌈 Magical room tidy game 🧹
          </h2>
          <p className="text-slate-500 text-[10.5px] sm:text-xs font-bold leading-none mt-1.5">
            {currentRound.instruction}
          </p>
        </div>

        {/* Playroom Rug Floor Mat Grid Container */}
        <div className={`w-full bg-gradient-to-tr ${currentRound.bgGradient} min-h-[320px] sm:min-h-[380px] rounded-[3rem] border-4 border-dashed border-purple-200 shadow-2xl p-4 sm:p-6 flex flex-col justify-between items-center relative overflow-visible z-10 gap-4 transition-colors duration-500`}>
          
          {/* Aesthetic tags inside playroom floor rug */}
          <div className="absolute top-3 left-5 text-[9px] sm:text-[10px] font-black text-purple-400 select-none tracking-widest uppercase">🧹 KIDS PLAYROOM FLOORMATE</div>
          <div className="absolute top-3 right-5 text-[9px] sm:text-[10px] font-black text-pink-500 select-none uppercase">🌈 LEVEL 2</div>

          {/* Scaffolded Grid of scattered items on playmat floor */}
          <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6 px-1 py-4 mt-2 justify-items-center flex-1 items-center">
            <AnimatePresence>
              {currentRound.items.map((item) => {
                const isCleaned = cleanedIds.includes(item.id);
                const isCurrentlyFlying = flyingId === item.id;
                const isWiggling = wiggleId === item.id;

                if (isCleaned) {
                  // Sorted/cleaned ghost placeholder to maintain clean spacing and grid alignment
                  return (
                    <div 
                      key={`cleaned-${item.id}`} 
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-dashed border-slate-300/40 bg-slate-50/15 flex items-center justify-center select-none"
                    >
                      <span className="text-2xl opacity-15 filter grayscale">{item.emoji}</span>
                    </div>
                  );
                }

                return (
                  <motion.button
                    key={`floor-${item.id}`}
                    onClick={() => handleItemTap(item)}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    animate={
                      isCurrentlyFlying
                        ? {
                            y: 200,
                            scale: 0.15,
                            opacity: 0,
                            rotate: 360,
                            x: item.id === 't1' || item.id === 'f1' || item.id === 's1' ? -40 : item.id === 't3' || item.id === 'f3' || item.id === 's3' ? 40 : 0,
                            transition: { duration: 0.68, ease: 'backIn' }
                          }
                        : isWiggling
                        ? {
                            x: [-12, 12, -9, 9, -5, 5, 0],
                            rotate: [item.rotation - 8, item.rotation + 8, item.rotation],
                            transition: { duration: 0.5 }
                          }
                        : {
                            y: [item.offsetY, item.offsetY - 5, item.offsetY],
                            rotate: [item.rotation, item.rotation + 2, item.rotation],
                            transition: {
                              y: { repeat: Infinity, duration: 2.0 + Math.abs(item.offsetY * 0.1), ease: "easeInOut" },
                              rotate: { repeat: Infinity, duration: 2.5 + Math.abs(item.rotation * 0.05), ease: "easeInOut" }
                            }
                          }
                    }
                    className={`relative w-24 h-24 sm:w-28 sm:h-28 border-4 rounded-[2rem] flex flex-col items-center justify-center p-2.5 bg-white shadow-lg cursor-pointer select-none hover:shadow-xl transition-all z-20 ${
                      item.isTarget 
                        ? 'border-purple-300 hover:border-purple-400 shadow-purple-200/40' 
                        : 'border-slate-200 hover:border-slate-300 shadow-slate-100/45'
                    }`}
                  >
                    {/* Shiny glaze overlays */}
                    <div className="absolute inset-x-0 top-0 h-1/2 bg-slate-50/10 rounded-t-[1.8rem] pointer-events-none" />

                    {/* Emoji bubble highlight area */}
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-inner shrink-0 ${
                      item.isTarget ? 'bg-purple-50' : 'bg-slate-50'
                    }`}>
                      <span className="text-4xl filter drop-shadow-md select-none">{item.emoji}</span>
                    </div>

                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest text-center truncate w-full mt-2 leading-none shrink-0">
                      {item.name}
                    </span>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Real-time mascot instruction helper box */}
          <div className="w-full bg-white/95 border-2 border-purple-100 rounded-[2rem] p-3 sm:p-4 flex items-center gap-3 sm:gap-4 shadow-md z-20 select-none max-w-2xl mt-2">
            <motion.div 
              animate={{ y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="shrink-0"
            >
              <Mascot customization={customization} size="sm" />
            </motion.div>
            <div className="flex-1 text-left">
              <span className="text-[8px] sm:text-[9px] font-black tracking-wider text-purple-600 uppercase block leading-none mb-1">PRESCHOOL CLEANUP ASSISTANT</span>
              <div className="text-[11px] sm:text-xs md:text-sm font-black text-slate-850 leading-tight">
                {getBubbleText()}
              </div>
            </div>
          </div>

        </div>

        {/* BOTTOM DESTINATION CLEANUP CHEST - Visual Storage chest destination */}
        <div className="w-full max-w-sm mx-auto z-10">
          <motion.div
            animate={
              isBoxBouncing 
                ? {
                    scale: [1, 1.15, 0.95, 1],
                    y: [0, -12, 3, 0],
                    transition: { duration: 0.55 }
                  } 
                : {}
            }
            className={`p-4 sm:p-5 border-4 border-b-8 rounded-[2.5rem] bg-indigo-50 border-indigo-400 flex flex-col items-center justify-center gap-2 shadow-xl relative overflow-hidden text-center`}
          >
            {/* Playful star sparkles shining over chest */}
            {isBoxBouncing && (
              <span className="absolute top-1 right-3 text-lg animate-pulse">✨</span>
            )}

            {/* Chest icon description */}
            <div className="text-4xl filter drop-shadow-md select-none animate-bounce-slow">
              {currentRound.boxEmoji}
            </div>

            <h3 className="text-xs sm:text-sm font-black text-indigo-950 uppercase tracking-wider leading-none">
              {currentRound.boxTitle}
            </h3>

            {/* Sorted Items Fill tray list indicator inside chest */}
            <div className="w-full flex justify-center items-center gap-1.5 mt-1 border-t border-dashed border-indigo-200 pt-3 min-h-[38px]">
              {cleanedIds.length === 0 ? (
                <span className="text-[10px] text-indigo-400 font-extrabold tracking-widest uppercase italic animate-pulse">Waiting for Tidy...</span>
              ) : (
                <div className="flex flex-wrap justify-center gap-2 max-w-full">
                  {currentRound.items.filter(item => item.isTarget && cleanedIds.includes(item.id)).map((item, itemIdx) => (
                    <motion.span
                      key={`tidied-chest-${item.id}`}
                      initial={{ scale: 0, rotate: -25 }}
                      animate={{ scale: 1, rotate: 5 }}
                      className="text-2xl filter drop-shadow-sm select-none"
                    >
                      {item.emoji}
                    </motion.span>
                  ))}
                </div>
              )}
            </div>

            {/* Solid planks footer shelf look */}
            <div className="absolute bottom-0 inset-x-0 h-2 bg-indigo-250 opacity-65 rounded-b-xl" />
          </motion.div>
        </div>

      </div>

      {/* Completion reward sticker popup modal */}
      <AnimatePresence>
        {showRewardModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white border-4 border-purple-400 p-6 rounded-[3.2rem] shadow-2xl flex flex-col items-center text-center max-w-sm w-full relative"
            >
              <div className="text-6xl mb-2 animate-bounce">🦛👑✨</div>
              <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-600 uppercase tracking-widest">
                All Cleaned Up!
              </h3>
              <p className="text-slate-600 text-xs font-semibold mt-1 leading-snug">
                You tidied up the entire messy room perfectly! Collect your golden broom sticker reward!
              </p>

              {/* Collectible Sticker Award Card */}
              <div className="my-5 p-4 bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-dashed border-purple-200 rounded-3xl w-full flex flex-col items-center shadow-inner relative">
                <div className="p-3 bg-white rounded-2xl shadow-md border border-purple-100 flex items-center justify-center w-20 h-20 text-4xl select-none animate-spin-slow animate-bounce-slow">
                  🧹
                </div>
                <span className="text-[9px] font-black uppercase tracking-widest text-purple-600 mt-2">
                  "GOLDEN CLEANUP BROOM STICKER"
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
                className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-black text-xs tracking-widest uppercase px-6 py-3.5 rounded-2xl border-2 border-white shadow-lg inline-flex items-center gap-1 cursor-pointer"
              >
                Let's Go Back! 🏆✨
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Tutorial modal guide layout */}
      <AnimatePresence>
        {showTutorial && (
          <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white border-4 border-purple-400 p-6 rounded-[2.5rem] shadow-2xl max-w-sm w-full relative flex flex-col items-center text-center"
            >
              <button 
                onClick={() => { playSound('CLICK'); setShowTutorial(false); onMarkTutorialShown('toy-sorting-level-2-cleanup'); }}
                className="absolute top-4 right-4 bg-slate-100 text-slate-700 w-8 h-8 rounded-full border border-slate-200 cursor-pointer font-black text-xs"
              >
                ✕
              </button>

              <div className="text-5xl mb-2 animate-bounce">🧸🧹🏀</div>
              <h3 className="text-lg font-black text-slate-850 uppercase tracking-wider">Magical Room Cleanup</h3>
              <p className="text-slate-400 text-[9px] font-black tracking-wider uppercase mt-0.5 leading-none">Level 2 Tutorial</p>

              <div className="my-4 text-left w-full flex flex-col gap-3">
                <div className="flex gap-1.5 items-start">
                  <span className="text-2xl shrink-0">🧸</span>
                  <p className="text-[11px] text-slate-650 font-semibold leading-relaxed">
                    Look at the target request at the top (for example, <span className="font-extrabold text-purple-600">"Tidy the toys!"</span>).
                  </p>
                </div>
                <div className="flex gap-1.5 items-start">
                  <span className="text-2xl shrink-0">👉</span>
                  <p className="text-[11px] text-slate-650 font-semibold leading-relaxed">
                    Simply <span className="font-extrabold text-purple-600">tap the correct items</span> on the floor and put them into the chest directly!
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { playSound('CELEBRATE'); setShowTutorial(false); onMarkTutorialShown('toy-sorting-level-2-cleanup'); }}
                className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-black text-xs tracking-widest uppercase px-6 py-3 rounded-2xl border-2 border-white shadow-md cursor-pointer"
              >
                Start Playtime! 🚂💨
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
