import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, Star, Sparkles, RefreshCw, Volume2, Award, ToyBrick } from 'lucide-react';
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

interface SlideBlock {
  id: string;
  shapeType: 'circle' | 'square' | 'triangle';
  emoji: string;
  colorClass: string;
  x: number; // percentage across
  y: number; // vertical row index
  direction: 'left' | 'right';
  speed: number;
}

const SHAPE_DETAILS = {
  circle: { emoji: '🟡', label: 'Circle Block', color: 'bg-yellow-100 border-yellow-400 text-yellow-700 rounded-full' },
  square: { emoji: '🟩', label: 'Square Block', color: 'bg-emerald-100 border-emerald-400 text-emerald-700 rounded-xl' },
  triangle: { emoji: '🔺', label: 'Triangle Block', color: 'bg-rose-100 border-rose-400 text-rose-700 [clip-path:polygon(50%_0%,0%_100%,100%_100%)]' }
};

export const GeometryLevel3: React.FC<LevelProps> = ({
  onComplete,
  onExit,
  customization,
}) => {
  const { playSound } = useSound();

  // 3 Kids Exploration Levels/Rounds: Circle, Triangle, Square
  const [activeRound, setActiveRound] = useState<number>(1);
  const targetShape = activeRound === 1 ? 'circle' : activeRound === 2 ? 'triangle' : 'square';
  const targetLabel = activeRound === 1 ? 'Circles 🟡' : activeRound === 2 ? 'Triangles 🔺' : 'Squares 🟩';

  const [slidingBlocks, setSlidingBlocks] = useState<SlideBlock[]>([]);
  const [wigglingId, setWigglingId] = useState<string | null>(null);
  
  // Accumulated stacks at bottom
  const [stackedBlocks, setStackedBlocks] = useState<{ id: string; emoji: string; color: string }[]>([]);
  const [showCelebrationBadge, setShowCelebrationBadge] = useState<boolean>(false);
  const [mascotBubble, setMascotBubble] = useState<string>('');

  const targetRequired = 4; // Stack 4 blocks to build the tower!

  // Generate blocks sliding slowly
  const generateBlocks = () => {
    const list: SlideBlock[] = [];
    const shapes: ('circle' | 'square' | 'triangle')[] = ['circle', 'square', 'triangle'];
    
    // Rows of conveyor speeds slow for preschoolers
    for (let i = 0; i < 12; i++) {
      const isTarget = Math.random() > 0.4;
      const pickedShape = isTarget ? targetShape : shapes[i % shapes.length];
      const details = SHAPE_DETAILS[pickedShape];
      
      list.push({
        id: `blk-${activeRound}-${i}-${Math.random()}`,
        shapeType: pickedShape,
        emoji: details.emoji,
        colorClass: details.color,
        // Stagger spacing across
        x: (i * 12) + (Math.random() * 5),
        y: 20 + (i % 3) * 22, // 3 distinct vertical sorting shelves
        direction: i % 2 === 0 ? 'right' : 'left',
        speed: 15 + Math.random() * 6 // ultra-relaxing slow sliding
      });
    }
    setSlidingBlocks(list);
  };

  useEffect(() => {
    generateBlocks();
    setStackedBlocks([]);
    setMascotBubble(`Welcome to Montessori Wood Land! 🧱 Let's tap all the wooden ${targetLabel.toUpperCase()} blocks!`);
  }, [activeRound]);

  const handleTapBlock = (block: SlideBlock) => {
    if (block.shapeType === targetShape) {
      playSound('CORRECT');
      
      // Remove block from conveyor belt view
      setSlidingBlocks(prev => prev.filter(b => b.id !== block.id));
      
      // Add animation to stack it at bottom
      const newStackItem = {
        id: `${Date.now()}-${Math.random()}`,
        emoji: block.emoji,
        color: block.colorClass
      };

      setStackedBlocks(prev => {
        const next = [...prev, newStackItem];
        
        // Small splash sparkle
        confetti({
          particleCount: 15,
          spread: 20,
          colors: ['#f59e0b', '#34d399', '#fb7185']
        });

        if (next.length >= targetRequired) {
          // Play round finished tower sequence trigger
          playSound('CELEBRATE');
          
          confetti({
            particleCount: 50,
            spread: 45
          });

          if (activeRound < 3) {
            setMascotBubble(`Spectacular stacking! Your toy tower is complete! Let's travel to the next shape round! 🧗✨`);
          } else {
            setMascotBubble("Beautiful Montessori sorting! All toy towers are built! We won the Geometry Explorer Medal! 🏆🎉");
            setTimeout(() => {
              setShowCelebrationBadge(true);
            }, 800);
          }
        } else {
          setMascotBubble(`Super! That ${block.shapeType.toUpperCase()} block flew instantly into our giant toy tower stack! 🧸`);
        }

        return next;
      });

    } else {
      // Wrong block tapped - wiggles and plays physical alert sounds
      playSound('WRONG');
      playSound('DRAG');
      setWigglingId(block.id);
      setMascotBubble(`That is a lovely looking toy, but it has a different shape profile. Let's touch the ${targetShape.toUpperCase()} blocks! 💖`);
      
      setTimeout(() => {
        setWigglingId(null);
      }, 600);
    }
  };

  const handleNextRound = () => {
    playSound('CLICK');
    setActiveRound(prev => prev + 1);
  };

  const handleReset = () => {
    playSound('CLICK');
    setActiveRound(1);
    setStackedBlocks([]);
    setShowCelebrationBadge(false);
  };

  const handleClaimFinalMedal = () => {
    playSound('CELEBRATE');
    confetti({
      particleCount: 180,
      spread: 90,
      origin: { y: 0.6 }
    });

    setTimeout(() => {
      onComplete(3); // Awards preschooler 3 full stars
    }, 1500);
  };

  const isRoundCompleted = stackedBlocks.length >= targetRequired;
  const totalModuleProgress = Math.min(100, Math.floor(((activeRound - 1 + (isRoundCompleted ? 1 : 0)) / 3) * 100));

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-teal-50 via-emerald-100 to-yellow-50 flex flex-col items-center p-4 md:p-6 overflow-hidden select-none text-slate-800 font-sans transition-all duration-700">
      
      {/* Playful nursery decorative elements backdrop */}
      <div className="absolute top-[8%] left-[6%] text-8xl opacity-35 select-none pointer-events-none">🪁</div>
      <div className="absolute top-[16%] right-[8%] text-7xl opacity-20 select-none pointer-events-none animate-bounce">🎠</div>
      <div className="absolute bottom-[28%] left-[10%] text-6xl opacity-30 select-none pointer-events-none animate-pulse">🚂</div>
      <div className="absolute bottom-[18%] right-[8%] text-7xl opacity-25 select-none pointer-events-none">🧸</div>

      {/* Top Header Row Controls */}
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
          <div className="text-center text-[10px] sm:text-xs font-black uppercase tracking-widest text-emerald-700 mb-1">
            🧱 MONTE TOWER PROGRESS
          </div>
          <ProgressBar progress={totalModuleProgress} color="bg-gradient-to-r from-emerald-450 via-teal-400 to-amber-400 shadow-[0_0_12px_rgba(52,211,153,0.35)]" />
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.5 }}
            onClick={handleReset}
            className="bg-white hover:bg-slate-50 p-3 rounded-2xl text-slate-700 border-2 border-white transition-all cursor-pointer shadow-md"
            title="Reset Game"
          >
            <RefreshCw className="w-5 h-5" />
          </motion.button>
          
          <div className="bg-white px-4 py-2.5 rounded-2xl border-2 border-white flex items-center gap-2 font-black text-xs sm:text-base text-emerald-700 shadow-md">
            <ToyBrick className="w-5 h-5 text-emerald-500 animate-pulse" />
            <span>Blocks</span>
          </div>
        </div>
      </div>

      {/* Primary Sandbox layout */}
      <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col justify-between items-center z-10 gap-3 relative">
        
        {/* Montessori title banner */}
        <div className="text-center p-3 bg-white/90 border border-emerald-200 rounded-3xl px-6 py-2.1 backdrop-blur-md max-w-2xl w-full shadow-md">
          <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-amber-500 flex items-center justify-center gap-2 drop-shadow-sm uppercase tracking-wide">
            🧩 Montessori Wood Toy Land <Volume2 className="text-emerald-500 animate-bounce w-6.5 h-6.5" />
          </h2>
          <p className="text-emerald-800 text-xs font-extrabold uppercase tracking-wider mt-0.5">
            Round {activeRound} / 3 • Watch the toy blocks slide and tap!
          </p>
        </div>

        {/* Nursery wooden floor background slide stage */}
        <div className="w-full bg-white/70 border-4 border-white rounded-[3rem] min-h-[360px] sm:min-h-[420px] relative overflow-hidden shadow-2xl flex flex-col justify-between p-4">
          
          {/* Aesthetic wallpaper background layout lines */}
          <div className="absolute inset-0 bg-[radial-gradient(#fed7aa_1px,transparent_1px)] [background-size:24px_24px] opacity-25 pointer-events-none" />

          {/* Sliding tracks overlay lines */}
          <div className="absolute inset-x-4 h-[3px] bg-amber-400/20 top-[28%] rounded-full opacity-60 z-0" />
          <div className="absolute inset-x-4 h-[3px] bg-amber-400/20 top-[50%] rounded-full opacity-60 z-0" />
          <div className="absolute inset-x-4 h-[3px] bg-amber-400/20 top-[72%] rounded-full opacity-60 z-0" />

          {/* Active moving shapes layer */}
          <div className="absolute inset-0 z-10">
            <AnimatePresence>
              {slidingBlocks.map((block) => {
                const isWiggling = wigglingId === block.id;

                return (
                  <motion.div
                    key={block.id}
                    className="absolute cursor-pointer flex flex-col items-center justify-center"
                    style={{ top: `${block.y}%` }}
                    initial={{ x: block.direction === 'right' ? '-120px' : '900px' }}
                    animate={isWiggling ? {
                      x: block.direction === 'right' ? ['20%', '16%', '22%', '20%'] : ['70%', '74%', '68%', '70%'],
                      rotate: [-8, 8, -8, 8, 0],
                      scale: 0.9
                    } : {
                      x: block.direction === 'right' ? ['-10%', '110%'] : ['110%', '-10%']
                    }}
                    transition={isWiggling ? {
                      duration: 0.4
                    } : {
                      x: {
                        duration: block.speed,
                        repeat: Infinity,
                        ease: 'linear'
                      }
                    }}
                    onClick={() => handleTapBlock(block)}
                    whileHover={{ scale: 1.14 }}
                  >
                    
                    {/* Rounded wooden tactile shape block layout */}
                    <div className={`p-4 border-b-6 shadow-md transition-all flex flex-col items-center justify-center w-20 h-20 ${block.colorClass}`}>
                      <span className="text-4xl filter drop-shadow hover:brightness-125 select-none md:text-5xl">
                        {block.emoji}
                      </span>
                    </div>

                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Left panel placeholder anchor: Animated Toy Stack builder */}
          <div className="absolute bottom-24 right-8 z-20 flex flex-col items-center justify-end">
            
            <span className="text-[9px] font-black tracking-widest text-[#cf7500] uppercase block mb-1">
              🏔️ TOY TOWER STACK
            </span>
            
            <div className="h-44 w-28 bg-amber-50/70 border-4 border-dashed border-amber-300 rounded-[1.5rem] flex flex-col-reverse items-center justify-start p-1 shadow-inner relative overflow-visible">
              
              <AnimatePresence>
                {stackedBlocks.map((stackedBlock, idx) => (
                  <motion.div
                    key={stackedBlock.id}
                    initial={{ y: -250, opacity: 0, scale: 0.5 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    onAnimationComplete={() => {
                      playSound('POP');
                    }}
                    className={`h-9 w-20 border-b-4 flex items-center justify-center shadow-md grow-0 shrink-0 text-3xl font-bold select-none ${stackedBlock.color}`}
                    style={{ marginBottom: idx > 0 ? '-3px' : '0px' }}
                  >
                    {stackedBlock.emoji}
                  </motion.div>
                ))}
              </AnimatePresence>

              {stackedBlocks.length === 0 && (
                <span className="absolute inset-0 flex items-center justify-center text-center text-[10px] text-amber-600/50 font-bold p-3">
                  Empty stack. Tap matching shapes to build! 🧱
                </span>
              )}

              {/* Tower completed satisfying wiggles celebration outline */}
              {isRoundCompleted && (
                <div className="absolute inset-0 border-4 border-emerald-500 rounded-[1.25rem] animate-pulse pointer-events-none" />
              )}

            </div>
          </div>

          {/* Guide companion guidelines block info bubble */}
          <div className="bg-white/95 border-t border-emerald-100 px-6 py-4 flex flex-col sm:flex-row items-center gap-4 rounded-[2rem] mt-auto z-20 shadow-md">
            
            <div className="shrink-0 scale-90 sm:scale-100 flex items-center relative">
              <motion.div
                animate={isRoundCompleted ? {
                  scale: [1, 1.25, 0.95, 1.2, 1],
                  rotate: [0, -10, 10, -5, 5, 0],
                  y: [0, -18, 0, -8, 0]
                } : {
                  y: [0, -6, 0]
                }}
                transition={isRoundCompleted ? {
                  duration: 1.2
                } : {
                  repeat: Infinity,
                  duration: 2.5,
                  ease: "easeInOut"
                }}
              >
                <Mascot customization={customization} size="sm" />
              </motion.div>
            </div>

            <div className="flex-1 text-left flex flex-col sm:flex-row items-center justify-between gap-4 w-full">
              
              <div className="flex-1 text-left">
                <span className="text-[9px] font-black tracking-widest text-emerald-600 uppercase block mb-0.5">
                  MONTESSORI CLUE PILOT
                </span>
                <div className="text-xs sm:text-sm font-extrabold text-emerald-905 italic leading-relaxed">
                  "{mascotBubble}"
                </div>
              </div>

              {/* Travel to next clouds step round */}
              {isRoundCompleted && activeRound < 3 && (
                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={handleNextRound}
                  className="bg-gradient-to-r from-emerald-500 to-green-600 border-2 border-white font-black text-xs uppercase tracking-widest text-white shadow-lg rounded-2xl cursor-pointer px-5 py-2.5 inline-flex items-center gap-1 shrink-0"
                >
                  Go to Toy Tower {activeRound + 1}! 🧗✨
                </motion.button>
              )}

            </div>

          </div>

        </div>

        {/* Level complete celebratory screen overlay modal badge */}
        {showCelebrationBadge && (
          <div className="absolute inset-0 bg-emerald-950/45 backdrop-blur-[2px] flex flex-col items-center justify-center text-center z-50 pointer-events-none">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white border-4 border-emerald-450 p-6 rounded-[2.5rem] shadow-2xl pointer-events-auto flex flex-col items-center max-w-sm mx-4 text-slate-800"
            >
              <motion.div
                animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.15, 1] }}
                transition={{ repeat: Infinity, duration: 3 }}
                className="w-16 h-16 rounded-full bg-gradient-to-r from-emerald-400 to-green-500 border-2 border-white flex items-center justify-center shadow-md mb-3 text-3xl select-none"
              >
                🏆
              </motion.div>
              <h3 className="text-xl font-black text-emerald-600 uppercase tracking-widest">
                Geometry Explorer Badge!
              </h3>
              <p className="text-slate-600 text-xs font-semibold mt-2 leading-relaxed">
                Golden accolades, little tower builder! You passed all three levels beautifully — organizing playroom toys, popping shaped sky balloons, and stacking wood Montessori blocks! ⭐
              </p>
              
              <div className="mt-3.5 p-3 bg-amber-50 border border-amber-300 rounded-2xl text-center flex flex-col items-center relative w-full mb-1">
                <span className="text-4xl select-none mb-1">⭐⭐ Gold Badge</span>
                <span className="text-[10px] font-black tracking-widest uppercase text-amber-700">
                  "Space Shape Explorer Badge"
                </span>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleClaimFinalMedal}
                className="mt-4 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-650 hover:to-green-750 text-white font-black text-xs tracking-widest uppercase px-6 py-3 rounded-2xl border-2 border-white shadow-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                Claim Final Badge <Award className="w-4 h-4 ml-0.5" />
              </motion.button>
            </motion.div>
          </div>
        )}

        {/* BOTTOM ACTIVE PANEL: Goal showcase metrics */}
        <div className="w-full bg-white/70 border-4 border-emerald-300/30 rounded-[2.5rem] p-4 max-w-4xl shadow-md flex flex-col gap-2">
          
          <div className="bg-emerald-950/50 rounded-2xl p-3 flex flex-col sm:flex-row items-center gap-4 justify-between border border-white/5">
            
            <div className="flex items-center gap-4 text-left">
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className={`${SHAPE_DETAILS[targetShape].color} w-16 h-16 sm:w-18 sm:h-18 rounded-2xl flex items-center justify-center p-3 shadow-lg border-2 border-white`}
              >
                <span className="text-3xl sm:text-4xl filter drop-shadow-md select-none">
                  {SHAPE_DETAILS[targetShape].emoji}
                </span>
              </motion.div>

              <div>
                <span className="text-[9px] font-black text-teal-300 uppercase tracking-widest block leading-none. mb-0.5">
                  WOODEN TOY ROUND OBJECTIVE
                </span>
                <h4 className="text-base sm:text-lg font-black text-white uppercase tracking-wider">
                  Tap all the {targetLabel}!
                </h4>
                <p className="text-slate-350 text-[10px] uppercase font-bold mt-0.5 animate-pulse">
                  Conveyor toy block touches stack them automatically below!
                </p>
              </div>
            </div>

            {/* Collected status percent ticker badge */}
            <div className="px-5 py-2.5 bg-emerald-900 border border-emerald-350 rounded-2xl flex items-center gap-3 shadow-md shrink-0 text-white">
              <div className="text-right">
                <span className="text-[8px] font-black text-teal-200 uppercase block tracking-wider leading-none">
                  TOWER COMPLETED
                </span>
                <span className="text-xs sm:text-base font-black text-yellow-300 block mt-0.5">
                  {stackedBlocks.length} / {targetRequired} BLOCKS
                </span>
              </div>
              <div className="text-2xl font-bold select-none">🧱</div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
