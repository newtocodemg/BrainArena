import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, Star, Sparkles, RefreshCw, Volume2 } from 'lucide-react';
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

interface PlayroomToy {
  id: string;
  emoji: string;
  name: string;
  shapeType: 'circle' | 'square' | 'triangle';
  colorRef: string;
}

const TOYS_POOL: PlayroomToy[] = [
  { id: 'toy-ball', emoji: '⚽', name: 'Bouncy Ball', shapeType: 'circle', colorRef: 'bg-red-100 border-red-300' },
  { id: 'toy-block', emoji: '🧱', name: 'Toy Block', shapeType: 'square', colorRef: 'bg-orange-100 border-orange-300' },
  { id: 'toy-pizza', emoji: '🍕', name: 'Pizza Slice', shapeType: 'triangle', colorRef: 'bg-yellow-100 border-yellow-300' },
  { id: 'toy-book', emoji: '📘', name: 'Storybook', shapeType: 'square', colorRef: 'bg-blue-100 border-blue-300' },
  { id: 'toy-window', emoji: '🪟', name: 'Play Window', shapeType: 'square', colorRef: 'bg-teal-100 border-teal-300' },
  { id: 'toy-donut', emoji: '🍩', name: 'Donut Treat', shapeType: 'circle', colorRef: 'bg-pink-100 border-pink-300' },
  { id: 'toy-watermelon', emoji: '🍉', name: 'Watermelon Slice', shapeType: 'triangle', colorRef: 'bg-green-100 border-green-300' }
];

export const GeometryLevel1: React.FC<LevelProps> = ({
  onComplete,
  onExit,
  difficulty = 'EASY',
  customization,
}) => {
  const { playSound } = useSound();

  // State
  const [toys, setToys] = useState<PlayroomToy[]>(TOYS_POOL);
  const [selectedToyId, setSelectedToyId] = useState<string | null>(null);
  const [wigglingBoxShape, setWigglingBoxShape] = useState<'circle' | 'square' | 'triangle' | null>(null);
  const [isWigglingToyId, setIsWigglingToyId] = useState<string | null>(null);
  const [isMascotJumping, setIsMascotJumping] = useState<boolean>(false);
  const [flyingToy, setFlyingToy] = useState<{ emoji: string; targetBoxX: number; targetBoxY: number } | null>(null);
  const [placedToyIds, setPlacedToyIds] = useState<string[]>([]);
  const [mascotBubble, setMascotBubble] = useState<string>(
    "Welcome to the Shape Sort Playroom! Tap any toy first, then tap the matching box below! 🧸"
  );

  // Sound triggering speech helper helper
  const triggerMascotReaction = (text: string, isHappy: boolean) => {
    setMascotBubble(text);
    if (isHappy) {
      setIsMascotJumping(true);
      setTimeout(() => setIsMascotJumping(false), 1200);
    }
  };

  const handleSelectToy = (toy: PlayroomToy) => {
    if (placedToyIds.includes(toy.id)) return;
    playSound('CLICK');
    setSelectedToyId(toy.id);
    triggerMascotReaction(`You tapped the lovely ${toy.name}! Which box does this shape belong to? 🔴 🟩 🔺`, false);
  };

  const handleSelectBox = (boxShape: 'circle' | 'square' | 'triangle', event: React.MouseEvent<HTMLButtonElement>) => {
    if (!selectedToyId) {
      playSound('WRONG');
      triggerMascotReaction("Tap a shiny toy first, then choose its box! 🎈", false);
      return;
    }

    const activeToy = toys.find(t => t.id === selectedToyId);
    if (!activeToy) return;

    if (activeToy.shapeType === boxShape) {
      // Correct Match!
      playSound('CORRECT');
      
      // Target Box coordinates for magical animated trajectory jump
      const rect = event.currentTarget.getBoundingClientRect();
      const playroomContainer = document.getElementById('playroom-main');
      let targetX = 0;
      let targetY = 0;
      if (playroomContainer) {
        const containerRect = playroomContainer.getBoundingClientRect();
        targetX = rect.left - containerRect.left + rect.width / 2;
        targetY = rect.top - containerRect.top + rect.height / 2;
      }

      setFlyingToy({
        emoji: activeToy.emoji,
        targetBoxX: targetX,
        targetBoxY: targetY
      });

      const nextPlaced = [...placedToyIds, activeToy.id];
      setPlacedToyIds(nextPlaced);
      setSelectedToyId(null);

      triggerMascotReaction(`Hooray! The ${activeToy.name} fits perfectly in the ${boxShape.toUpperCase()} Box! ✨`, true);

      // Star explosion directly above box
      confetti({
        particleCount: 20,
        spread: 30,
        origin: { x: rect.left / window.innerWidth, y: rect.top / window.innerHeight }
      });

      // Clear flying animation frame
      setTimeout(() => {
        setFlyingToy(null);
      }, 700);

      // Level completion trigger
      if (nextPlaced.length === toys.length) {
        setTimeout(() => {
          playSound('CELEBRATE');
          confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.6 }
          });
          triggerMascotReaction("Incredible! You sorted all toys! Look how tidy our premium playroom is! 🏆🎉", true);
          
          setTimeout(() => {
            onComplete(3);
          }, 3000);
        }, 1200);
      }

    } else {
      // Incorrect box selected
      playSound('WRONG');
      setWigglingBoxShape(boxShape);
      setIsWigglingToyId(selectedToyId);
      triggerMascotReaction(`Wait! The ${activeToy.name} has a different shape. Let's look closely at its edges! 💖`, false);

      setTimeout(() => {
        setWigglingBoxShape(null);
        setIsWigglingToyId(null);
      }, 600);
    }
  };

  const handleReset = () => {
    playSound('CLICK');
    setPlacedToyIds([]);
    setSelectedToyId(null);
    setFlyingToy(null);
    triggerMascotReaction("Welcome back! Tap any toy first, then tap the matching box below! 🧸", false);
  };

  const overallProgress = Math.min(100, Math.floor((placedToyIds.length / toys.length) * 100));

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-sky-100 via-yellow-50 to-orange-100 flex flex-col items-center p-4 md:p-6 overflow-hidden select-none text-slate-800 font-sans transition-all duration-700">
      
      {/* Soft Pastel floating circles/bubbles background for playroom vibe */}
      <div className="absolute top-[10%] left-[5%] text-6xl opacity-30 select-none pointer-events-none animate-pulse">🎈</div>
      <div className="absolute top-[20%] right-[10%] text-5xl opacity-20 select-none pointer-events-none animate-bounce duration-3000">☁️</div>
      <div className="absolute bottom-[25%] left-[8%] text-7xl opacity-25 select-none pointer-events-none animate-pulse">🍭</div>
      <div className="absolute bottom-[15%] right-[5%] text-6xl opacity-30 select-none pointer-events-none animate-bounce">🎈</div>

      {/* Level Header Navigation Bar */}
      <div className="w-full flex justify-between items-center z-50 max-w-5xl mx-auto mb-3">
        <motion.button
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.85 }}
          onClick={onExit}
          className="bg-white hover:bg-slate-50 p-4 rounded-3xl text-slate-700 flex items-center justify-center border-2 border-white transition-all cursor-pointer shadow-md"
        >
          <ArrowLeft className="w-6 h-6" />
        </motion.button>

        <div className="flex-1 max-w-xs mx-4 sm:mx-8">
          <div className="text-center text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#cf7500] mb-1">
            🧸 PLAYROOM TIDY PROGRESS
          </div>
          <ProgressBar progress={overallProgress} color="bg-gradient-to-r from-yellow-405 to-orange-400 shadow-[0_0_12px_rgba(251,146,60,0.3)]" />
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.5 }}
            onClick={handleReset}
            className="bg-white hover:bg-slate-50 p-3 rounded-2xl text-slate-700 border-2 border-white transition-all cursor-pointer shadow-md"
            title="Reset Toys"
          >
            <RefreshCw className="w-5 h-5" />
          </motion.button>
          
          <div className="bg-white px-4 py-2.5 rounded-2xl border-2 border-white flex items-center gap-2 font-black text-xs sm:text-base text-amber-700 shadow-md">
            <Star className="w-5 h-5 fill-amber-400 text-amber-400 animate-spin-slow" />
            <span>Playroom</span>
          </div>
        </div>
      </div>

      {/* Game Content Grid */}
      <div id="playroom-main" className="flex-1 w-full max-w-5xl mx-auto flex flex-col justify-between items-center z-10 gap-3 relative">
        
        {/* Playroom Subheader Title */}
        <div className="text-center p-3 bg-white/90 border border-amber-200 rounded-3xl px-6 py-2 backdrop-blur-md max-w-2xl w-full shadow-md">
          <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-orange-500 to-yellow-600 flex items-center justify-center gap-2 drop-shadow-sm uppercase tracking-wide">
            🌈 Shape Sort Playroom <Volume2 className="text-orange-500 animate-bounce w-6.5 h-6.5" />
          </h2>
          <p className="text-amber-800 text-xs font-bold uppercase tracking-wider mt-0.5">
            Tap a toy 🪁 then tap its correct box below to tidy up!
          </p>
        </div>

        {/* Flying toy element overlay */}
        {flyingToy && (
          <motion.div
            initial={{ scale: 1.4, opacity: 1, x: window.innerWidth / 2 - 40, y: window.innerHeight / 2 - 120 }}
            animate={{ scale: 0.4, opacity: 0.8, x: flyingToy.targetBoxX - 25, y: flyingToy.targetBoxY - 70 }}
            transition={{ duration: 0.65, ease: 'easeInOut' }}
            className="absolute z-50 text-5xl pointer-events-none select-none drop-shadow-lg"
          >
            {flyingToy.emoji}
          </motion.div>
        )}

        {/* Playroom Meadow/Shelf with Toys scattered around */}
        <div className="w-full bg-white/80 border-4 border-white rounded-[3rem] min-h-[300px] sm:min-h-[360px] relative overflow-hidden shadow-xl flex flex-col justify-center p-4">
          
          {/* Wooden playroom aesthetics grid shelf line overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(#fed7aa_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

          {placedToyIds.length === toys.length ? (
            <motion.div
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              className="flex flex-col items-center text-center py-10"
            >
              <div className="text-7xl mb-3 animate-bounce">🎈🎁✨</div>
              <h3 className="text-xl font-black text-orange-500 uppercase">Super Organized!</h3>
              <p className="text-amber-800 text-xs max-w-sm mt-1 font-semibold leading-relaxed">
                You gathered all the circle, square and triangle toys! The playroom is exceptionally beautiful now. Well done, little helper! ⭐
              </p>
            </motion.div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 py-6 relative z-10">
              {toys.map((toy) => {
                const isPlaced = placedToyIds.includes(toy.id);
                const isSelected = selectedToyId === toy.id;
                const isWiggling = isWigglingToyId === toy.id;

                if (isPlaced) return null;

                return (
                  <motion.button
                    key={toy.id}
                    onClick={() => handleSelectToy(toy)}
                    whileHover={{ scale: 1.15, y: -4 }}
                    whileTap={{ scale: 0.9 }}
                    animate={isSelected ? {
                      scale: [1, 1.15, 1],
                      borderWidth: ['2px', '4px', '2px'],
                      borderColor: '#f97316'
                    } : isWiggling ? {
                      x: [-8, 8, -8, 8, 0],
                      scale: 0.95
                    } : {}}
                    transition={isSelected ? { repeat: Infinity, duration: 1.2 } : {}}
                    className={`p-4 sm:p-5 text-center flex flex-col items-center justify-center rounded-2xl cursor-pointer border-b-4 ${toy.colorRef} ${isSelected ? 'border-orange-500 bg-orange-50/70 shadow-lg' : 'hover:bg-amber-50'} shadow-md transition-all duration-300 w-24 h-24 sm:w-28 sm:h-28 focus:outline-none select-none`}
                  >
                    <span className="text-5xl filter drop-shadow-sm">{toy.emoji}</span>
                    <span className="text-[9px] font-black uppercase text-[#59392e] mt-1.5 leading-none">
                      {toy.name}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          )}

        </div>

        {/* Mascot companion speech bubble guidelines */}
        <div className="w-full max-w-4xl bg-white/90 border-2 border-white rounded-[2.5rem] p-4 flex flex-row items-center gap-4 shadow-md mt-1 mb-2">
          <motion.div
            animate={isMascotJumping ? {
              y: [0, -20, 0, -10, 0],
              scale: [1, 1.15, 0.95, 1],
              rotate: [0, -10, 10, 0]
            } : {}}
            transition={{ duration: 1.0 }}
            className="shrink-0 scale-90 sm:scale-100"
          >
            <Mascot customization={customization} size="sm" />
          </motion.div>
          <div className="text-left">
            <span className="text-[9px] font-black tracking-widest text-[#cf7500] uppercase block">
              PLAYROOM GUIDE CLUE
            </span>
            <p className="text-xs sm:text-sm font-extrabold text-amber-955 italic leading-relaxed">
              "{mascotBubble}"
            </p>
          </div>
        </div>

        {/* BOTTOM OPTION PANEL: Circle Box, Square Box, Triangle Box */}
        <div className="w-full bg-white/70 border-4 border-orange-200 rounded-[2.5rem] p-4 max-w-4xl shadow-md flex flex-col gap-2">
          
          <div className="flex justify-between items-center px-1">
            <span className="text-amber-700 font-black text-xs sm:text-sm tracking-widest uppercase flex items-center gap-2">
              📦 CHOOSE A TIDY TOY BOX!
            </span>
            <span className="text-[10px] text-orange-500 font-black uppercase tracking-widest">
              Tap Correct Sorting Box
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 w-full mt-1">
            {[
              {
                shape: 'circle' as const,
                label: 'Circle Box',
                emoji: '🔴',
                colorClass: 'from-red-100 to-rose-200 border-red-300 hover:border-red-400 text-red-700'
              },
              {
                shape: 'square' as const,
                label: 'Square Box',
                emoji: '🟩',
                colorClass: 'from-emerald-100 to-teal-200 border-emerald-300 hover:border-emerald-400 text-emerald-700'
              },
              {
                shape: 'triangle' as const,
                label: 'Triangle Box',
                emoji: '🔺',
                colorClass: 'from-amber-100 to-yellow-250 border-amber-300 hover:border-amber-400 text-amber-700'
              }
            ].map((box) => {
              const isWigglingBox = wigglingBoxShape === box.shape;
              const activeToy = toys.find(t => t.id === selectedToyId);
              const isHintGlowing = difficulty === 'EASY' && activeToy && activeToy.shapeType === box.shape;

              return (
                <motion.button
                  key={box.shape}
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => handleSelectBox(box.shape, e)}
                  animate={isWigglingBox ? {
                    x: [-8, 8, -8, 8, 0],
                    rotate: [-5, 5, -5, 5, 0]
                  } : {}}
                  transition={{ duration: 0.5 }}
                  className={`p-4 bg-gradient-to-b ${box.colorClass} border-b-6 rounded-2xl cursor-pointer text-center flex flex-col items-center justify-center gap-2 shadow-md hover:shadow-lg select-none focus:outline-none transition-all duration-300 min-h-[110px] sm:min-h-[140px]
                    ${isHintGlowing ? 'ring-4 ring-yellow-405/85 animate-pulse border-yellow-400 border-2 scale-102 shadow-[0_0_20px_rgba(251,191,36,0.55)]' : ''}`}
                >
                  <span className="text-4xl sm:text-5xl filter drop-shadow-sm select-none">
                    {box.emoji}
                  </span>
                  
                  <span className="text-xs sm:text-sm font-black uppercase tracking-wide leading-none">
                    {box.label}
                  </span>
                </motion.button>
              );
            })}
          </div>

        </div>

      </div>
    </div>
  );
};
