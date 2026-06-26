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

interface MagicObject {
  id: string;
  emoji: string;
  name: string;
  category: 'toys' | 'food' | 'sports';
  bgColor: string;
  borderColor: string;
  textColor: string;
}

interface Shelf {
  id: 'toys' | 'food' | 'sports';
  emoji: string;
  title: string;
  tagline: string;
  bgColor: string;
  borderColor: string;
  accentText: string;
  shelfShadow: string;
}

const MAGIC_OBJECTS: MagicObject[] = [
  { id: 'mo1', emoji: '🧸', name: 'Teddy Bear', category: 'toys', bgColor: 'from-amber-100 to-amber-200', borderColor: 'border-amber-400', textColor: 'text-amber-800' },
  { id: 'mo2', emoji: '🍎', name: 'Sweet Apple', category: 'food', bgColor: 'from-rose-100 to-rose-200', borderColor: 'border-rose-400', textColor: 'text-rose-800' },
  { id: 'mo3', emoji: '⚽', name: 'Happy Football', category: 'sports', bgColor: 'from-sky-100 to-sky-200', borderColor: 'border-sky-400', textColor: 'text-sky-800' },
  { id: 'mo4', emoji: '🚗', name: 'Beeping Car', category: 'toys', bgColor: 'from-red-100 to-red-200', borderColor: 'border-red-400', textColor: 'text-red-800' },
  { id: 'mo5', emoji: '🍌', name: 'Ripe Banana', category: 'food', bgColor: 'from-yellow-100 to-yellow-200', borderColor: 'border-yellow-400', textColor: 'text-yellow-800' },
  { id: 'mo6', emoji: '🏀', name: 'Orange Basketball', category: 'sports', bgColor: 'from-orange-100 to-orange-200', borderColor: 'border-orange-400', textColor: 'text-orange-850' },
];

const SHELVES: Shelf[] = [
  { 
    id: 'toys', 
    emoji: '🧸🪵', 
    title: 'Toys Shelf', 
    tagline: '🧸 Cars, Bears & Blocks', 
    bgColor: 'bg-amber-50', 
    borderColor: 'border-amber-400', 
    accentText: 'text-amber-900',
    shelfShadow: 'shadow-amber-200/50'
  },
  { 
    id: 'food', 
    emoji: '🍎🧺', 
    title: 'Food Shelf', 
    tagline: '🍎 Apples & Bananas', 
    bgColor: 'bg-emerald-50', 
    borderColor: 'border-emerald-400', 
    accentText: 'text-emerald-900',
    shelfShadow: 'shadow-emerald-200/50'
  },
  { 
    id: 'sports', 
    emoji: '⚽📦', 
    title: 'Sports Bin', 
    tagline: '⚽ Ball Games', 
    bgColor: 'bg-sky-50', 
    borderColor: 'border-sky-400', 
    accentText: 'text-sky-900',
    shelfShadow: 'shadow-sky-200/50'
  }
];

export const ToySortingLevel1: React.FC<LevelProps> = ({
  onComplete,
  onExit,
  shownTutorials,
  onMarkTutorialShown,
  customization,
}) => {
  const { playSound } = useSound();
  
  // Game states
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isWiggling, setIsWiggling] = useState(false);
  const [successAnimation, setSuccessAnimation] = useState<string | null>(null); // 'toys' | 'food' | 'sports' | null
  const [showTutorial, setShowTutorial] = useState(!(shownTutorials || []).includes('toy-sorting-level-1-shelves'));
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [bouncingShelfId, setBouncingShelfId] = useState<string | null>(null);
  
  const totalItems = MAGIC_OBJECTS.length;
  const activeObject = currentIdx < totalItems ? MAGIC_OBJECTS[currentIdx] : null;

  // Track sorted items per shelf to render them inside beautifully
  const [sortedItems, setSortedItems] = useState<{ [key: string]: string[] }>({
    toys: [],
    food: [],
    sports: [],
  });

  // Dynamically update bubble instructions for preschool learning engagement
  const getBubbleText = () => {
    if (showRewardModal) return "Yay! You organized the whole nursery shelf! You're a brilliant helper! 🌟🏆";
    if (!activeObject) return "All clean! Fantastic work!";
    
    switch (activeObject.category) {
      case 'toys':
        return `Look! A beautiful ${activeObject.emoji} ${activeObject.name}! Does it belong on the Toys Shelf, Food Shelf, or Sports Bin? Tap the matching storage house below! 🧸`;
      case 'food':
        return `Yum! A sweet ${activeObject.emoji} ${activeObject.name}! Help me store it away on the right shelf! 🍎`;
      case 'sports':
        return `Awesome! A bouncing ${activeObject.emoji} ${activeObject.name}! Put it inside the correct bin! ⚽`;
      default:
        return "Tap the matching shelf below to sort!";
    }
  };

  const handleShelfTap = (shelfId: 'toys' | 'food' | 'sports') => {
    if (!activeObject || successAnimation) return;

    if (activeObject.category === shelfId) {
      // CORRECT ANSWER!
      playSound('CORRECT');
      playSound('CELEBRATE');
      
      setSuccessAnimation(shelfId);
      setBouncingShelfId(shelfId);
      
      // Mini stars splash around the target shelf
      confetti({
        particleCount: 25,
        angle: shelfId === 'toys' ? 60 : shelfId === 'food' ? 90 : 120,
        spread: 45,
        origin: { y: 0.8 },
        colors: ['#38bdf8', '#fbbf24', '#f43f5e', '#34d399']
      });

      // Append to list of sorted items for custom shelf display list
      setSortedItems(prev => ({
        ...prev,
        [shelfId]: [...prev[shelfId], activeObject.emoji]
      }));

      // Reset bounce and prepare next item
      setTimeout(() => {
        setBouncingShelfId(null);
        setSuccessAnimation(null);
        
        const nextIdx = currentIdx + 1;
        if (nextIdx >= totalItems) {
          // Completed level! Celebration!
          setTimeout(() => {
            playSound('CELEBRATE');
            setShowRewardModal(true);

            // Three happy cheers with multi-angle confetti
            const end = Date.now() + 2000;
            const frame = () => {
              confetti({ particleCount: 4, angle: 60, spread: 55, origin: { x: 0, y: 0.8 }, colors: ['#ff007f', '#ff1493', '#ff69b4'] });
              confetti({ particleCount: 4, angle: 120, spread: 55, origin: { x: 1, y: 0.8 }, colors: ['#00bfff', '#1e90ff', '#bfdbfe'] });
              if (Date.now() < end) requestAnimationFrame(frame);
            };
            frame();

            confetti({
              particleCount: 150,
              spread: 80,
              origin: { y: 0.5 },
              colors: ['#ff007f', '#ff8c00', '#ffd700', '#adff2f', '#00ff7f', '#00bfff', '#bf55ec', '#ff69b4']
            });
          }, 400);
        } else {
          setCurrentIdx(nextIdx);
        }
      }, 900);

    } else {
      // WRONG SHELF -> Gentle wiggling and cute preschool sound effect
      playSound('WRONG');
      setIsWiggling(true);
      setTimeout(() => setIsWiggling(false), 600);
    }
  };

  const handleRestart = () => {
    playSound('CLICK');
    setCurrentIdx(0);
    setSuccessAnimation(null);
    setBouncingShelfId(null);
    setShowRewardModal(false);
    setSortedItems({ toys: [], food: [], sports: [] });
  };

  const claimReward = () => {
    playSound('CELEBRATE');
    onComplete(3);
  };

  const progressPercent = Math.min(100, Math.floor((currentIdx / totalItems) * 100));

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-sky-50 via-pink-50 to-amber-50 flex flex-col items-center p-4 select-none overflow-hidden">
      
      {/* Playful Floating Decos */}
      <div className="absolute top-[8%] left-[5%] text-7xl opacity-30 select-none pointer-events-none animate-bounce-slow">☁️</div>
      <div className="absolute top-[10%] right-[6%] text-6xl opacity-40 select-none pointer-events-none animate-pulse">☀️</div>
      <div className="absolute top-[25%] right-[2%] text-5xl opacity-15 select-none pointer-events-none">☁️</div>
      <div className="absolute bottom-[20%] left-[3%] text-7xl opacity-25 select-none pointer-events-none">🌳</div>
      <div className="absolute bottom-[22%] right-[4%] text-6xl opacity-20 select-none pointer-events-none">🎈</div>

      {/* Top Navigation / Progress Header */}
      <div className="w-full max-w-4xl flex justify-between items-center z-40 mb-3">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onExit}
          className="bg-white/95 hover:bg-white p-3 rounded-2xl text-slate-700 flex items-center justify-center border-2 border-pink-200 transition-all cursor-pointer shadow-md"
          id="btn-back-level-1"
        >
          <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </motion.button>

        <div className="flex-1 max-w-xs mx-3 sm:mx-6">
          <div className="text-center text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#db2777] mb-1">
            📦 Shelves Storage Progress
          </div>
          <ProgressBar 
            progress={progressPercent} 
            color="bg-gradient-to-r from-emerald-400 via-pink-400 to-amber-400 shadow-[0_0_10px_rgba(236,72,153,0.25)]" 
          />
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { playSound('CLICK'); setShowTutorial(true); }}
            className="bg-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-pink-600 border border-pink-200 transition-all cursor-pointer shadow-sm font-black text-xs sm:text-sm flex items-center gap-1"
            id="btn-help-level-1"
          >
            <HelpCircle className="w-4 h-4 text-pink-500" /> Help
          </motion.button>
          
          <motion.button
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.4 }}
            onClick={handleRestart}
            className="bg-white p-2 sm:p-2.5 rounded-xl text-slate-700 border border-pink-200 shadow-sm cursor-pointer"
            id="btn-reset-level-1"
          >
            <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
          </motion.button>
        </div>
      </div>

      {/* Main Sandbox Board Area */}
      <div className="flex-1 w-full max-w-4xl flex flex-col justify-between gap-4 z-10 py-1">
        
        {/* Playroom Classroom Header */}
        <div className="text-center p-3 bg-white/90 border border-pink-100 rounded-3xl shadow-sm backdrop-blur-sm">
          <h2 className="text-lg sm:text-2xl font-black text-[#db2777] tracking-wider uppercase flex items-center justify-center gap-1 select-none">
            ✨ Magic sorting shelves ✨
          </h2>
          <p className="text-slate-500 text-[10px] sm:text-xs font-bold leading-none mt-1">
            Carefully sort the huge toy object directly into the correct storage shelf below!
          </p>
        </div>

        {/* Dynamic Center Active Area */}
        <div className="w-full bg-[radial-gradient(#fed7aa_0.8px,transparent_0.8px)] [background-size:20px_20px] bg-orange-50/40 min-h-[300px] sm:min-h-[360px] rounded-[2.5rem] border-4 border-orange-100 shadow-xl p-4 sm:p-6 flex flex-col justify-between items-center relative overflow-visible z-10 gap-4">
          
          {/* Accent decoration tags inside play shelf board */}
          <div className="absolute top-2.5 left-4 text-[9px] sm:text-[10px] font-black text-orange-400 select-none tracking-widest uppercase">✨ PRESCHOOL STORAGE CORNER</div>
          <div className="absolute top-2.5 right-4 text-[9px] sm:text-[10px] font-black text-orange-450 select-none uppercase">🌈 LEVEL 1</div>

          {/* Core Central Object display: Only ONE gigantic card is visible */}
          <div className="flex-1 flex items-center justify-center w-full my-1">
            <AnimatePresence mode="wait">
              {activeObject ? (
                <motion.div
                  key={activeObject.id}
                  initial={{ scale: 0, rotate: -25, y: -20, opacity: 0 }}
                  animate={
                    successAnimation
                      ? { 
                          y: 220, 
                          scale: 0.15, 
                          opacity: 0, 
                          rotate: 45,
                          transition: { duration: 0.85, ease: 'backIn' } 
                        }
                      : isWiggling
                      ? {
                          x: [-15, 15, -12, 12, -8, 8, 0],
                          rotate: [-9, 9, -7, 7, -4, 4, 0],
                          scale: 1.0,
                          transition: { duration: 0.55 }
                        }
                      : {
                          scale: [1, 1.03, 1],
                          y: [0, -6, 0],
                          rotate: [0, 1.5, -1.5, 0],
                          opacity: 1,
                          transition: {
                            scale: { repeat: Infinity, duration: 2.2, ease: "easeInOut" },
                            y: { repeat: Infinity, duration: 1.8, ease: "easeInOut" },
                            rotate: { repeat: Infinity, duration: 3.5, ease: "linear" }
                          }
                        }
                  }
                  exit={{ scale: 0, opacity: 0, transition: { duration: 0.35 } }}
                  className={`bg-gradient-to-tr ${activeObject.bgColor} border-4 ${activeObject.borderColor} rounded-[3rem] w-48 h-48 sm:w-56 sm:h-56 flex flex-col items-center justify-between p-6 shadow-[0_15px_30px_rgba(251,191,36,0.3)] select-none cursor-pointer relative z-30 group`}
                  onClick={() => { playSound('CLICK'); setIsWiggling(true); setTimeout(() => setIsWiggling(false), 500); }}
                >
                  {/* Glossy top reflection */}
                  <div className="absolute inset-x-0 top-0 h-1/2 bg-white/20 rounded-t-[2.7rem] pointer-events-none" />

                  {/* Sparkling decoration badges on the container card for high preschool polish */}
                  <div className="absolute top-2.5 right-3.5 text-lg select-none pointer-events-none animate-pulse">⭐</div>
                  <div className="absolute bottom-2.5 left-3 text-lg select-none pointer-events-none animate-bounce-slow">✨</div>

                  {/* Huge Emoji Container */}
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/80 shadow-md border-2 border-white flex items-center justify-center shrink-0">
                    <span className="text-6xl sm:text-7xl filter drop-shadow-md select-none group-hover:scale-110 transition-transform">{activeObject.emoji}</span>
                  </div>

                  {/* Object Name Bar */}
                  <div className="bg-white/90 border border-stone-100 rounded-2xl px-5 py-1.5 mt-2 shadow-sm text-center">
                    <span className={`text-xs sm:text-sm font-black uppercase tracking-wider ${activeObject.textColor}`}>
                      {activeObject.name}
                    </span>
                  </div>
                </motion.div>
              ) : (
                <div className="text-center py-8">
                  <span className="text-5xl">🏆✨</span>
                  <p className="text-pink-600 font-black text-sm mt-2 animate-pulse uppercase tracking-wider">ALL CLEAN! WELL DONE!</p>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Magical Mascot Coach Bubble */}
          <div className="w-full bg-white/95 border-2 border-pink-100 rounded-[2rem] p-3 sm:p-4 flex items-center gap-3 sm:gap-4 shadow-md z-20 select-none max-w-2xl">
            <motion.div 
              animate={activeObject ? { y: [0, -4, 0] } : {}}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="shrink-0"
            >
              <Mascot customization={customization} size="sm" />
            </motion.div>
            <div className="flex-1 text-left">
              <span className="text-[8px] sm:text-[9px] font-black tracking-wider text-[#d946ef] uppercase block leading-none mb-1">NURSERY MAGIC ASSISTANT</span>
              <div className="text-[11px] sm:text-xs md:text-sm font-black text-slate-800 leading-tight">
                "{getBubbleText()}"
              </div>
            </div>
          </div>

        </div>

        {/* BOTTOM SHELVES MATCH TARGETS - Large, colorful, spacious */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {SHELVES.map((shelf) => {
            const isBouncing = bouncingShelfId === shelf.id;
            const canMatchActive = activeObject !== null;
            const isCorrectTarget = activeObject?.category === shelf.id;

            // Retrieve items currently sorted inside this shelf to render
            const toysInShelf = sortedItems[shelf.id] || [];

            return (
              <motion.button
                key={shelf.id}
                onClick={() => handleShelfTap(shelf.id)}
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                animate={
                  isBouncing 
                    ? {
                        scale: [1, 1.15, 0.95, 1],
                        y: [0, -14, 4, 0],
                        borderColor: '#ec4899'
                      } 
                    : canMatchActive && isCorrectTarget 
                    ? {
                        scale: [1, 1.03, 1],
                        transition: { repeat: Infinity, duration: 1.6 }
                      } 
                    : {}
                }
                className={`p-4 sm:p-5 border-3 border-b-6 rounded-[2.5rem] flex flex-col items-center justify-between gap-3 ${shelf.bgColor} ${shelf.borderColor} transition-all shadow-lg cursor-pointer min-h-[160px] relative overflow-hidden group ${shelf.shelfShadow}`}
              >
                {/* Visual count counter of sorted shelf items */}
                {toysInShelf.length > 0 && (
                  <div className="absolute top-2.5 right-3.5 bg-pink-500 text-white rounded-full text-[9px] px-2 py-0.5 font-bold animate-pulse shadow-sm z-10">
                    {toysInShelf.length} Items
                  </div>
                )}

                {/* Shelf Header */}
                <div className="flex flex-col items-center gap-1.5">
                  <div className="text-4xl filter drop-shadow-md select-none group-hover:scale-110 transition-transform">
                    {shelf.emoji}
                  </div>
                  <div className="text-center">
                    <h3 className={`text-sm sm:text-base font-black ${shelf.accentText} uppercase tracking-wider leading-none`}>
                      {shelf.title}
                    </h3>
                    <p className="text-[9px] text-slate-400 font-bold uppercase mt-1 tracking-widest leading-none">
                      {shelf.tagline}
                    </p>
                  </div>
                </div>

                {/* Sorted items list display indicator within shelf */}
                <div className="w-full flex justify-center items-center gap-1 mt-1 border-t border-dashed border-slate-200/50 pt-3 min-h-[36px]">
                  {toysInShelf.length === 0 ? (
                    <span className="text-[10px] text-slate-400 font-black tracking-wide uppercase italic">Empty Shelf</span>
                  ) : (
                    <div className="flex flex-wrap justify-center gap-1.5 max-w-full">
                      {toysInShelf.map((emoji, itemIdx) => (
                        <motion.span
                          key={`shelved-${shelf.id}-${itemIdx}`}
                          initial={{ scale: 0, rotate: -20 }}
                          animate={{ scale: 1, rotate: 10 }}
                          className="text-2xl filter drop-shadow-sm select-none"
                        >
                          {emoji}
                        </motion.span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Solid wooden shelf plank bottom accent */}
                <div className="absolute bottom-0 inset-x-0 h-1.5 bg-orange-200 opacity-60 rounded-b-xl" />
              </motion.button>
            );
          })}
        </div>

      </div>

      {/* Completion Sticker Reward Modal */}
      <AnimatePresence>
        {showRewardModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white border-4 border-pink-400 p-6 rounded-[3.2rem] shadow-2xl flex flex-col items-center text-center max-w-sm w-full relative"
            >
              <div className="text-6xl mb-2 animate-bounce">🦄✨</div>
              <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-indigo-600 uppercase tracking-widest">
                Fantastic job!
              </h3>
              <p className="text-slate-600 text-xs font-semibold mt-1 leading-snug">
                You perfectly organized all the toys onto the shelves! Have a beautiful toy sticker!
              </p>

              {/* Collectible Sticker Award Card */}
              <div className="my-5 p-4 bg-gradient-to-r from-pink-50 to-blue-50 border-2 border-dashed border-pink-200 rounded-3xl w-full flex flex-col items-center shadow-inner relative">
                <div className="p-3 bg-white rounded-2xl shadow-md border border-pink-100 flex items-center justify-center w-20 h-20 text-4xl select-none animate-spin-slow">
                  🦄
                </div>
                <span className="text-[9px] font-black uppercase tracking-widest text-pink-600 mt-2">
                  "SPARKLE UNICORN STICKER"
                </span>
              </div>

              <div className="flex gap-1 mb-4 select-none">
                {[...Array(3)].map((_, i) => (
                  <Star key={i} className="w-8 h-8 fill-yellow-400 text-yellow-400 drop-shadow-md" />
                ))}
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={claimReward}
                className="bg-gradient-to-r from-pink-500 to-indigo-500 text-white font-black text-xs tracking-widest uppercase px-6 py-3.5 rounded-2xl border-2 border-white shadow-lg inline-flex items-center gap-1 cursor-pointer"
              >
                Let's Go Next!
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Tutorial Guide Modal Overlay */}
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
                onClick={() => { playSound('CLICK'); setShowTutorial(false); onMarkTutorialShown('toy-sorting-level-1-shelves'); }}
                className="absolute top-4 right-4 bg-slate-100 text-slate-700 w-8 h-8 rounded-full border border-slate-200 cursor-pointer font-black text-xs"
              >
                ✕
              </button>

              <div className="text-5xl mb-2 animate-bounce">🧸🪵🍎</div>
              <h3 className="text-lg font-black text-slate-850 uppercase tracking-wider">Magic sorting shelves</h3>
              <p className="text-slate-400 text-[9px] font-black tracking-wider uppercase mt-0.5 leading-none">Classroom Tutorial</p>

              <div className="my-4 text-left w-full flex flex-col gap-3">
                <div className="flex gap-2.5 items-start">
                  <span className="text-2xl shrink-0">🧸</span>
                  <p className="text-[11px] text-slate-600 font-semibold leading-relaxed">
                    A <span className="font-extrabold text-[#db2777]">huge item</span> will appear in the sparkling central card.
                  </p>
                </div>
                <div className="flex gap-2.5 items-start">
                  <span className="text-2xl shrink-0">👉</span>
                  <p className="text-[11px] text-slate-600 font-semibold leading-relaxed">
                    Simply <span className="font-extrabold text-[#db2777]">tap the matching shelf</span> below to organize the item neatly!
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { playSound('CELEBRATE'); setShowTutorial(false); onMarkTutorialShown('toy-sorting-level-1-shelves'); }}
                className="bg-gradient-to-r from-pink-500 to-indigo-500 text-white font-black text-xs tracking-widest uppercase px-6 py-3 rounded-2xl border-2 border-white shadow-md cursor-pointer"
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
