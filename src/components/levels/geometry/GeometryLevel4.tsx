import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, Star, Sparkles, RefreshCw, Trophy, Coins } from 'lucide-react';
import { useSound } from '../../SoundManager';
import { MascotCustomization } from '../../../types';
import { Mascot } from '../../Mascot';
import { ProgressBar } from '../../ProgressBar';

interface LevelProps {
  onComplete: (stars: number) => void;
  onExit: () => void;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  shownTutorials: string[];
  onMarkTutorialShown: (id: string) => void;
  customization: MascotCustomization;
}

interface TreasureItem {
  id: string;
  emoji: string;
  name: string;
  shapeType: 'circle' | 'triangle' | 'square';
  top: string;
  left: string;
  sizeClass: string;
}

const SHAPE_HUNTS = [
  {
    targetShape: 'circle' as const,
    promptText: 'Find all Circles!',
    hintText: 'Circles are round! Hunt for coconuts, wheels, and compasses! 🥥🧭',
    targetCount: 4,
  },
  {
    targetShape: 'triangle' as const,
    promptText: 'Find all Triangles!',
    hintText: 'Triangles have 3 pointed edges! Find pirate flags, sails, and trees! ⛵🚩',
    targetCount: 4,
  }
];

const SCENE_ITEMS: TreasureItem[] = [
  // Circle items (Target A)
  { id: 't-1', emoji: '🥥', name: 'Coconut', shapeType: 'circle', top: '22%', left: '16%', sizeClass: 'text-5xl sm:text-7xl animate-bounce-slow' },
  { id: 't-2', emoji: '🧭', name: 'Golden Compass', shapeType: 'circle', top: '75%', left: '15%', sizeClass: 'text-5xl sm:text-7xl hover:rotate-12' },
  { id: 't-4', emoji: '🪙', name: 'Gold Coin', shapeType: 'circle', top: '45%', left: '38%', sizeClass: 'text-5xl sm:text-7xl' },
  { id: 't-11', emoji: '🍉', name: 'Watermelon Slice', shapeType: 'circle', top: '65%', left: '76%', sizeClass: 'text-6xl sm:text-7xl' },

  // Triangle items (Target B)
  { id: 't-5', emoji: '⛵', name: 'Sailboat Sail', shapeType: 'triangle', top: '15%', left: '50%', sizeClass: 'text-6xl sm:text-8xl' },
  { id: 't-6', emoji: '📐', name: 'Wood Ruler', shapeType: 'triangle', top: '40%', left: '15%', sizeClass: 'text-4xl sm:text-6xl' },
  { id: 't-7', emoji: '🚩', name: 'Pirate Flag', shapeType: 'triangle', top: '25%', left: '78%', sizeClass: 'text-5xl sm:text-7xl' },
  { id: 't-8', emoji: '🍕', name: 'Cheese Pizza', shapeType: 'triangle', top: '72%', left: '52%', sizeClass: 'text-5xl sm:text-7xl' },

  // Square fillers
  { id: 't-9', emoji: '🗺️', name: 'Treasure Map', shapeType: 'square', top: '48%', left: '81%', sizeClass: 'text-5xl sm:text-7xl' },
  { id: 't-10', emoji: '📦', name: 'Supply Crates', shapeType: 'square', top: '75%', left: '32%', sizeClass: 'text-5xl sm:text-7xl' },
];

export const GeometryLevel4: React.FC<LevelProps> = ({
  onComplete,
  onExit,
  customization,
}) => {
  const { playSound } = useSound();

  const [activeHuntIdx, setActiveHuntIdx] = useState(0);
  const currentHunt = SHAPE_HUNTS[activeHuntIdx];

  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [coinsAwarded, setCoinsAwarded] = useState(0);
  const [chestOpen, setChestOpen] = useState(false);
  const [errorCount, setErrorCount] = useState(0);
  const [showHintTooltip, setShowHintTooltip] = useState(false);

  const [mascotBubble, setMascotBubble] = useState<string>(
    `Arr! Welcome to Pirate Beach! ${currentHunt.hintText} Let's hunt for matching pieces!`
  );

  // Animation trigger effect when coin is clicked
  const [flyingCoin, setFlyingCoin] = useState<{ x: string; y: string } | null>(null);

  useEffect(() => {
    setShowHintTooltip(false);
  }, [activeHuntIdx]);

  const handleTapSceneObject = (item: TreasureItem, event: React.MouseEvent) => {
    if (foundIds.includes(item.id) || chestOpen) return;

    if (item.shapeType === currentHunt.targetShape) {
      // CORRECT FIND
      playSound('STAR');
      setFoundIds(prev => [...prev, item.id]);
      setCoinsAwarded(prev => prev + 10);

      // Trigger coin fly animation coordinates based on click event location
      const containerRect = event.currentTarget.parentElement?.getBoundingClientRect();
      if (containerRect) {
        const relativeX = `${((event.clientX - containerRect.left) / containerRect.width) * 100}%`;
        const relativeY = `${((event.clientY - containerRect.top) / containerRect.height) * 100}%`;
        setFlyingCoin({ x: relativeX, y: relativeY });
        setTimeout(() => setFlyingCoin(null), 800);
      }

      setMascotBubble(`Yarr! Splendid eye! The ${item.name} is a correct ${currentHunt.targetShape}!`);

      // Check if current hunt target set cleared
      const matchesInScene = SCENE_ITEMS.filter(it => it.shapeType === currentHunt.targetShape);
      const updatedFound = [...foundIds, item.id];
      const matchedFoundCount = matchesInScene.filter(it => updatedFound.includes(it.id)).length;

      if (matchedFoundCount === currentHunt.targetCount) {
        // Clear!
        playSound('CORRECT');
        confetti({
          particleCount: 50,
          spread: 40,
          origin: { y: 0.8 }
        });

        if (activeHuntIdx + 1 < SHAPE_HUNTS.length) {
          // Transition to next shape hunt target
          setTimeout(() => {
            playSound('POP');
            setActiveHuntIdx(prev => prev + 1);
            setFoundIds([]);
            setMascotBubble(`Brilliant! Now let's gather Triangles! 🔺 ${SHAPE_HUNTS[1].hintText}`);
          }, 2000);
        } else {
          // Unlocked Chest Reward Celebration!
          setChestOpen(true);
          playSound('CELEBRATE');
          setMascotBubble("HOORAY! The Treasure Chest clicked open! You gathered all beach shapes! 🏆🎉");
          
          confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.6 }
          });

          setTimeout(() => {
            const stars = Math.max(1, 3 - Math.floor(errorCount / 2));
            onComplete(stars);
          }, 3200);
        }
      }
    } else {
      // INCORRECT FIND
      playSound('WRONG');
      setErrorCount(prev => prev + 1);
      setMascotBubble(`Arr! The ${item.name} is not a ${currentHunt.targetShape}. Lookout has ${item.shapeType === 'triangle' ? '3 pointed corners' : 'square edges'}!`);
    }
  };

  const handleResetLevel = () => {
    playSound('CLICK');
    setActiveHuntIdx(0);
    setFoundIds([]);
    setCoinsAwarded(0);
    setChestOpen(false);
    setErrorCount(0);
    setMascotBubble(`Arr! Let's search again! 🧭 ${SHAPE_HUNTS[0].hintText}`);
  };

  // Global Level Progress
  const totalWeight = SHAPE_HUNTS.length;
  const globalProgress = Math.min(100, Math.floor(((activeHuntIdx + (foundIds.length / currentHunt.targetCount)) / totalWeight) * 100));

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-sky-250 via-sky-100 to-amber-100 flex flex-col items-center p-4 md:p-6 overflow-hidden select-none text-slate-800 font-sans transition-all duration-1000">
      
      {/* Wave ocean styling */}
      <style>{`
        @keyframes float-slow {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-8px) rotate(2deg); }
        }
        .animate-bounce-slow {
          animation: float-slow 4s ease-in-out infinite;
        }
      `}</style>

      {/* Floating clouds sky */}
      <div className="absolute top-[10%] left-[5%] text-7xl opacity-20 pointer-events-none">☁️</div>
      <div className="absolute top-[18%] right-[10%] text-6xl opacity-35 pointer-events-none">☁️</div>
      <div className="absolute bottom-[30%] left-[10%] text-5xl opacity-15 pointer-events-none">🌴</div>

      {/* Top dashboard HUD */}
      <div className="w-full flex justify-between items-center z-50 max-w-5xl mx-auto mb-4">
        <motion.button
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.85 }}
          onClick={onExit}
          className="bg-white hover:bg-slate-50 p-4 rounded-3xl text-slate-700 flex items-center justify-center border-2 border-white transition-all cursor-pointer shadow-md"
        >
          <ArrowLeft className="w-6 h-6" />
        </motion.button>

        <div className="flex-1 max-w-xs mx-4 sm:mx-8">
          <div className="text-center text-[10px] sm:text-xs font-black uppercase tracking-widest text-amber-700 mb-1">
            🏝️ TREASURE BEACH PROGRESS
          </div>
          <ProgressBar progress={globalProgress} color="bg-gradient-to-r from-amber-400 to-yellow-300 shadow-[0_0_12px_rgba(245,158,11,0.3)]" />
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.5 }}
            onClick={handleResetLevel}
            className="bg-white hover:bg-slate-50 p-3 rounded-2xl text-slate-700 border-2 border-white transition-all cursor-pointer shadow-md"
            title="Reset Search"
          >
            <RefreshCw className="w-5 h-5" />
          </motion.button>
          
          <div className="bg-white px-4 py-2.5 rounded-2xl border-2 border-white flex items-center gap-2 font-black text-xs sm:text-base text-amber-700 shadow-md">
            <Star className="w-5 h-5 fill-amber-400 text-amber-400 animate-spin-slow" />
            <span>Beach</span>
          </div>
        </div>
      </div>

      {/* Primary Container Grid */}
      <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col justify-between items-center z-10 gap-3">
        
        {/* Banner header title */}
        <div className="text-center p-3 bg-white/90 border border-amber-200 rounded-3xl px-6 py-2.5 backdrop-blur-md max-w-2xl w-full shadow-md">
          <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-orange-500 to-yellow-600 flex items-center justify-center gap-2 drop-shadow-sm uppercase tracking-wide">
            🏴‍☠️ Pirate Shape Beach Hunt 🏝️
          </h2>
          <p className="text-slate-600 text-xs font-extrabold uppercase tracking-wider mt-0.5 animate-pulse">
            Find and tap hidden shapes on the sand shore!
          </p>
        </div>

        {/* Target Mission Alert board */}
        <div className="w-full max-w-3xl bg-white border-4 border-amber-200 rounded-[2.5rem] p-4 flex justify-between items-center gap-4 shadow-md overflow-visible relative">
          <div className="relative">
            <div className="text-[9px] uppercase tracking-widest text-amber-700 font-extrabold leading-none">CURRENT CAPTAIN GOAL:</div>
            <div className="relative mt-1.5">
              <div 
                className="text-xl sm:text-2xl font-black text-amber-950 uppercase tracking-wider flex items-center gap-2 leading-none cursor-pointer hover:text-amber-700 transition-colors select-none group"
                onClick={() => {
                  playSound('CLICK');
                  setShowHintTooltip(prev => !prev);
                }}
                onMouseEnter={() => setShowHintTooltip(true)}
                onMouseLeave={() => setShowHintTooltip(false)}
              >
                🎯 {currentHunt.promptText} ({foundIds.length} / {currentHunt.targetCount})
                <span className="text-[10px] text-amber-800 bg-amber-100 group-hover:bg-amber-200 px-2 py-1.5 rounded-full font-black flex items-center gap-1 transition-all">
                  💡 Hint
                </span>
              </div>

              <AnimatePresence>
                {showHintTooltip && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 5, scale: 0.95 }}
                    className="absolute top-full left-0 mt-3 z-50 bg-amber-950 text-amber-100 text-xs font-black rounded-2xl p-3.5 shadow-xl border-2 border-amber-600 max-w-xs sm:max-w-md pointer-events-none"
                    style={{ whiteSpace: 'normal', width: 'max-content' }}
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-sm">🧐</span>
                      <div>
                        <span className="text-[9px] block text-amber-300 uppercase tracking-widest mb-0.5 font-extrabold">Pirate Tip</span>
                        <p className="leading-relaxed">{currentHunt.hintText}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          <div className="bg-amber-50 border border-amber-200 p-3 rounded-2xl flex items-center gap-3">
            <Coins className="w-6 h-6 text-amber-600 animate-bounce" />
            <div>
              <div className="text-[9px] text-amber-800/60 font-black uppercase">Gold Ledger</div>
              <div className="text-lg font-black text-amber-800 leading-none">{coinsAwarded}G</div>
            </div>
          </div>
        </div>

        {/* Scene Playground Canvas area */}
        <div className="w-full max-w-4xl grid md:grid-cols-12 gap-5 items-stretch flex-1 my-1">
          
          {/* Panoramic Shore Sandbox */}
          <div className="md:col-span-9 bg-gradient-to-b from-sky-200 via-yellow-100 to-amber-100 border-4 border-white rounded-[3rem] h-[260px] sm:h-[340px] relative overflow-hidden shadow-2xl flex items-center justify-center">
            
            {/* Beautiful sand shore texture overlay */}
            <div className="absolute inset-0 bg-yellow-200/20 pointer-events-none opacity-30" />

            {/* Flying Coin animation tracker */}
            {flyingCoin && (
              <motion.div
                initial={{ left: flyingCoin.x, top: flyingCoin.y, scale: 1.5, opacity: 1 }}
                animate={{ left: '90%', top: '5%', scale: 0.5, opacity: 0 }}
                transition={{ duration: 0.75, ease: 'easeIn' }}
                className="absolute text-5xl z-50 select-none pointer-events-none"
              >
                🪙✨
              </motion.div>
            )}

            {/* Render scattered scene items to search */}
            {SCENE_ITEMS.map((item) => {
              const isFound = foundIds.includes(item.id);

              return (
                <motion.button
                  key={item.id}
                  onClick={(e) => handleTapSceneObject(item, e)}
                  style={{ top: item.top, left: item.left }}
                  whileHover={{ scale: isFound ? 1 : 1.15 }}
                  whileTap={{ scale: 0.9 }}
                  className={`absolute focus:outline-none cursor-pointer select-none filter drop-shadow-[0_4px_7px_rgba(0,0,0,0.2)] transition-all ${item.sizeClass}
                    ${isFound ? 'opacity-35 brightness-75 pointer-events-none saturate-50' : 'hover:saturate-150'}`}
                >
                  <div className="relative">
                    <span>{item.emoji}</span>
                    {/* Tick overlay if found */}
                    {isFound && (
                      <div className="absolute top-0 right-0 bg-emerald-500 rounded-full p-0.5 border border-white text-white scale-75 shadow-lg">
                        <Star className="w-3.5 h-3.5 fill-white" />
                      </div>
                    )}
                  </div>
                </motion.button>
              );
            })}

            {/* Giant Pirate Chest target placeholder */}
            <div className="absolute top-4 right-4 bg-white/90 border-2 border-amber-200 px-4 py-3 rounded-3xl flex items-center gap-3 shadow-md">
              <motion.span 
                animate={chestOpen ? { scale: [1, 1.25, 1], rotate: [0, 5, -5, 0] } : {}}
                transition={{ duration: 1 }}
                className="text-4xl filter drop-shadow-md select-none"
              >
                {chestOpen ? '🔓' : '🔒'}
              </motion.span>
              <div>
                <div className="text-[8px] text-amber-800/60 font-black tracking-widest uppercase">Chests</div>
                <div className="text-xs font-black text-amber-900 uppercase">
                  {chestOpen ? 'Locked Chest Open!' : 'Chest Closed'}
                </div>
              </div>
            </div>

            {/* Bottom labels */}
            <div className="absolute bottom-3 left-4 text-[10px] font-bold uppercase tracking-wider text-amber-700/40">
               🌴 Sunny Sea Shore Beach Sandbox
             </div>
          </div>

          {/* Interactive Mascot column */}
          <div className="md:col-span-3 flex flex-row md:flex-col items-center justify-center gap-4 bg-white border-2 border-amber-200 rounded-[2.5rem] p-4 sm:p-5 shadow-md">
            <div className="shrink-0 scale-90 sm:scale-100">
              <Mascot customization={customization} size="sm" />
            </div>
            <div className="flex-1 text-left md:text-center w-full">
              <span className="text-[8px] font-black text-amber-700 tracking-wider block uppercase mb-1 leading-none">
                CAPTAIN COMPANION
              </span>
              <div className="bg-amber-50/70 p-3 sm:p-4 rounded-2xl border border-amber-250 border-dashed text-xs font-semibold leading-relaxed text-slate-700 italic">
                "{mascotBubble}"
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
