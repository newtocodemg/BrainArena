import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, HelpCircle, RotateCcw, Star, Sparkles, Smile, Heart } from 'lucide-react';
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

interface Bottle {
  id: string;
  color: 'red' | 'blue' | 'yellow' | 'green' | 'orange';
  emoji: string;
  name: string;
}

interface Compartment {
  id: string;
  bottles: Bottle[]; // Stored bottom-to-top (index 0 is bottom)
}

interface RoundConfig {
  id: number;
  title: string;
  instruction: string;
  mascotPhrase: string;
  bgGradient: string;
  capacity: number; // Max bottles (2 or 3)
  compartments: { id: string; bottles: Bottle[] }[];
}

interface ColorThemeDetails {
  bg: string;
  border: string;
  liquid: string;
  glow: string;
  text: string;
  bubble: string;
}

const COLOR_THEMES: Record<string, ColorThemeDetails> = {
  red: {
    bg: 'bg-rose-50/95',
    border: 'border-rose-200',
    liquid: 'bg-gradient-to-t from-rose-500 via-rose-400 to-rose-300',
    glow: 'shadow-[0_0_28px_rgba(244,63,94,0.55)] border-rose-450 ring-4 ring-rose-100',
    text: 'text-rose-600',
    bubble: 'bg-rose-100 text-rose-800'
  },
  blue: {
    bg: 'bg-sky-50/95',
    border: 'border-sky-200',
    liquid: 'bg-gradient-to-t from-sky-500 via-sky-400 to-sky-305',
    glow: 'shadow-[0_0_28px_rgba(14,165,233,0.55)] border-sky-400 ring-4 ring-sky-100',
    text: 'text-sky-600',
    bubble: 'bg-sky-100 text-sky-800'
  },
  yellow: {
    bg: 'bg-amber-50/95',
    border: 'border-amber-200',
    liquid: 'bg-gradient-to-t from-amber-450 via-amber-400 to-yellow-300',
    glow: 'shadow-[0_0_28px_rgba(245,158,11,0.55)] border-amber-400 ring-4 ring-amber-100',
    text: 'text-amber-600',
    bubble: 'bg-amber-100 text-amber-800'
  },
  green: {
    bg: 'bg-emerald-50/95',
    border: 'border-emerald-200',
    liquid: 'bg-gradient-to-t from-emerald-500 via-emerald-400 to-emerald-300',
    glow: 'shadow-[0_0_28px_rgba(16,185,129,0.55)] border-emerald-400 ring-4 ring-emerald-100',
    text: 'text-emerald-600',
    bubble: 'bg-emerald-100 text-emerald-800'
  },
  orange: {
    bg: 'bg-orange-50/95',
    border: 'border-orange-200',
    liquid: 'bg-gradient-to-t from-orange-450 via-orange-400 to-amber-300',
    glow: 'shadow-[0_0_28px_rgba(249,115,22,0.55)] border-orange-400 ring-4 ring-orange-100',
    text: 'text-orange-600',
    bubble: 'bg-orange-100 text-orange-850'
  }
};

const ROUNDS_DATA: RoundConfig[] = [
  {
    id: 1,
    title: 'Round 1: Cozy Juice Cabinets 🍓',
    instruction: 'Drag any bottle to match same colors in one cupboard! 🟥🟦',
    mascotPhrase: 'Let’s sort! Drag Strawberry 🍓 and Blueberry 🫐 bottles together! 2 of each goes in one spot!',
    bgGradient: 'from-rose-100/50 via-purple-50 to-sky-100/50',
    capacity: 2,
    compartments: [
      {
        id: 'cabinet_a',
        bottles: [
          { id: 'r1', color: 'red', emoji: '🍓', name: 'Strawberry' },
          { id: 'b1', color: 'blue', emoji: '🫐', name: 'Blueberry' },
        ],
      },
      {
        id: 'cabinet_b',
        bottles: [
          { id: 'b2', color: 'blue', emoji: '🫐', name: 'Blueberry' },
          { id: 'r2', color: 'red', emoji: '🍓', name: 'Strawberry' },
        ],
      },
      { id: 'cabinet_c', bottles: [] },
    ],
  },
  {
    id: 2,
    title: 'Round 2: Pastel Soda Kitchen 🍋',
    instruction: 'Superb sorting! Let’s add yellow Lemon juice! 🟨',
    mascotPhrase: 'Now we have Lemon 🍋 juice! Put two of the same colors together to slide the doors shut!',
    bgGradient: 'from-amber-100/50 via-pink-50 to-emerald-100/50',
    capacity: 2,
    compartments: [
      {
        id: 'cabinet_a',
        bottles: [
          { id: 'r1_2', color: 'red', emoji: '🍓', name: 'Strawberry' },
          { id: 'b1_2', color: 'blue', emoji: '🫐', name: 'Blueberry' },
        ],
      },
      {
        id: 'cabinet_b',
        bottles: [
          { id: 'y1_2', color: 'yellow', emoji: '🍋', name: 'Lemon' },
          { id: 'r2_2', color: 'red', emoji: '🍓', name: 'Strawberry' },
        ],
      },
      {
        id: 'cabinet_c',
        bottles: [
          { id: 'b2_2', color: 'blue', emoji: '🫐', name: 'Blueberry' },
          { id: 'y2_2', color: 'yellow', emoji: '🍋', name: 'Lemon' },
        ],
      },
      { id: 'cabinet_d', bottles: [] },
    ],
  },
  {
    id: 3,
    title: 'Round 3: Rainbow Soda Parlor 🌈',
    instruction: 'Amazing helper! Can you make blocks of 3 matching juices? ⭐',
    mascotPhrase: 'We can lock cabinets of 3 matching juices now! Sort Red 🍓, Blue 🫐, and Orange 🍊!',
    bgGradient: 'from-sky-100/60 via-amber-50/50 to-indigo-100/60',
    capacity: 3,
    compartments: [
      {
        id: 'cabinet_a',
        bottles: [
          { id: 'r1_3', color: 'red', emoji: '🍓', name: 'Strawberry' },
          { id: 'o1_3', color: 'orange', emoji: '🍊', name: 'Orange' },
          { id: 'b1_3', color: 'blue', emoji: '🫐', name: 'Blueberry' },
        ],
      },
      {
        id: 'cabinet_b',
        bottles: [
          { id: 'o2_3', color: 'orange', emoji: '🍊', name: 'Orange' },
          { id: 'r2_3', color: 'red', emoji: '🍓', name: 'Strawberry' },
          { id: 'b2_3', color: 'blue', emoji: '🫐', name: 'Blueberry' },
        ],
      },
      {
        id: 'cabinet_c',
        bottles: [
          { id: 'b3_3', color: 'blue', emoji: '🫐', name: 'Blueberry' },
          { id: 'o3_3', color: 'orange', emoji: '🍊', name: 'Orange' },
          { id: 'r3_3', color: 'red', emoji: '🍓', name: 'Strawberry' },
        ],
      },
      { id: 'cabinet_d', bottles: [] },
    ],
  },
];

export const ToySortingLevel4: React.FC<LevelProps> = ({
  onComplete,
  onExit,
  shownTutorials,
  onMarkTutorialShown,
  customization,
}) => {
  const { playSound } = useSound();

  const [roundIdx, setRoundIdx] = useState(0);
  const currentRound = ROUNDS_DATA[roundIdx];

  const [compartments, setCompartments] = useState<Compartment[]>(() => {
    return ROUNDS_DATA[0].compartments.map(c => ({ id: c.id, bottles: [...c.bottles] }));
  });

  const [completedCompIds, setCompletedCompIds] = useState<string[]>([]);
  const [activeDrag, setActiveDrag] = useState<{
    fromCompId: string;
    bottle: Bottle;
    bottleIndex: number;
  } | null>(null);

  const [showTutorial, setShowTutorial] = useState(!(shownTutorials || []).includes('toy-sorting-level-4-freedrag'));
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [streak, setStreak] = useState(0);

  const isCompartmentComplete = (comp: Compartment, capacity: number): boolean => {
    if (comp.bottles.length !== capacity) return false;
    const firstColor = comp.bottles[0].color;
    return comp.bottles.every(b => b.color === firstColor);
  };

  const getBubbleText = () => {
    if (showRewardModal) return "Sensational organizing, color star! You sealed all the sweet beverage cabinets shut! Tap your golden badge to celebrate! 🏆🍊✨";
    
    if (streak >= 5) {
      return `Awesome! You have a consecutive streak of ${streak} correct sorts in a row! You're a brilliant color sorting master! 🔥🧃✨`;
    }

    if (activeDrag) {
      return `Oooh! Dragging ${activeDrag.bottle.name} ${activeDrag.bottle.emoji}! Look for a cabinet that is empty or matches its bright color! 🌟`;
    }

    const uncompletedCount = compartments.filter(c => c.bottles.length > 0 && !isCompartmentComplete(c, currentRound.capacity)).length;
    if (uncompletedCount === 0) {
      return "Fantastic sorting! Let’s prepare the next beautiful toy cabinet set! 🌈";
    }

    return currentRound.mascotPhrase;
  };

  const handleDragStart = (fromCompId: string, bottle: Bottle, bottleIndex: number) => {
    playSound('CLICK');
    setActiveDrag({ fromCompId, bottle, bottleIndex });
  };

  const handleDragEnd = (event: any, info: any, fromCompId: string, bottleIndex: number) => {
    if (!activeDrag) return;

    // Use element under pointer for very forgiving responsive touch tracking
    const endX = info.point.x;
    const endY = info.point.y;
    const element = document.elementFromPoint(endX, endY);
    const cabinetEl = element?.closest('[data-cabinet-id]');
    const toCompId = cabinetEl?.getAttribute('data-cabinet-id');

    setActiveDrag(null);

    // If dropped outside, or on the same cabinet, do nothing other than simple reset
    if (!toCompId || toCompId === fromCompId) {
      return;
    }

    const source = compartments.find(c => c.id === fromCompId);
    const dest = compartments.find(c => c.id === toCompId);

    if (!source || !dest) return;

    // Reject drops if target compartment is closed or full
    const isClosed = completedCompIds.includes(toCompId);
    if (isClosed || dest.bottles.length >= currentRound.capacity) {
      playSound('WRONG');
      setStreak(0);
      return;
    }

    // Determine correctness BEFORE State update so we inspect dest correctly
    const targetColor = activeDrag.bottle.color;
    const baseColor = dest.bottles.length > 0 ? dest.bottles[0].color : null;
    const isCorrectSort = !baseColor || baseColor === targetColor;

    if (isCorrectSort) {
      setStreak(prev => {
        const nextStreak = prev + 1;
        playSound('STREAK', nextStreak);
        if (nextStreak === 5) {
          playSound('CELEBRATE');
          // Celebratory particle effects when the streak reaches 5!
          confetti({
            particleCount: 75,
            spread: 85,
            origin: { y: 0.45 },
            colors: ['#f43f5e', '#fbbf24', '#10b981', '#a855f7', '#60a5fa']
          });
          setTimeout(() => {
            confetti({
              particleCount: 45,
              angle: 60,
              spread: 60,
              origin: { x: 0, y: 0.5 },
              colors: ['#38bdf8', '#fb7185', '#fbbf24']
            });
            confetti({
              particleCount: 45,
              angle: 120,
              spread: 60,
              origin: { x: 1, y: 0.5 },
              colors: ['#a78bfa', '#34d399', '#f43f5e']
            });
          }, 300);
        } else {
          // Normal success burst
          confetti({
            particleCount: 15,
            spread: 35,
            origin: { y: 0.55 },
            colors: ['#34d399', '#60a5fa', '#fbbf24']
          });
        }
        return nextStreak;
      });
    } else {
      setStreak(0);
    }

    // Execute the transfer (taking ANY bottle index and pushing to destination Cabinet)
    const nextComps = compartments.map(c => {
      if (c.id === fromCompId) {
        const nextBottles = [...c.bottles];
        nextBottles.splice(bottleIndex, 1);
        return { ...c, bottles: nextBottles };
      }
      if (c.id === toCompId) {
        return { ...c, bottles: [...c.bottles, activeDrag.bottle] };
      }
      return c;
    });

    setCompartments(nextComps);
    playSound('POP');

    // Check if the destination cabinet is now complete
    const updatedDest = nextComps.find(c => c.id === toCompId);
    if (updatedDest && isCompartmentComplete(updatedDest, currentRound.capacity)) {
      playSound('CORRECT');
      setCompletedCompIds(prev => [...prev, toCompId]);

      // Sparkle explosion right over the dropped cabinet
      confetti({
        particleCount: 22,
        spread: 45,
        origin: { y: 0.45 },
        colors: ['#fbbf24', '#f43f5e', '#34d399', '#60a5fa']
      });

      // Check if ALL bottles in this round are fully completed
      // A round is complete when every populated compartment is sealed shut
      // Total bottles in round: 1: 4, round 2: 6, round 3: 9
      const totalBottlesInRound = roundIdx === 0 ? 4 : roundIdx === 1 ? 6 : 9;
      const totalSortedCorrectly = nextComps.reduce((acc, curr) => {
        return acc + (isCompartmentComplete(curr, currentRound.capacity) ? currentRound.capacity : 0);
      }, 0);

      if (totalSortedCorrectly === totalBottlesInRound) {
        playSound('CELEBRATE');

        confetti({
          particleCount: 55,
          spread: 70,
          origin: { y: 0.5 },
          colors: ['#f43f5e', '#a855f7', '#fbbf24', '#10b981']
        });

        setTimeout(() => {
          if (roundIdx < ROUNDS_DATA.length - 1) {
            const nextRound = ROUNDS_DATA[roundIdx + 1];
            setRoundIdx(roundIdx + 1);
            setCompartments(nextRound.compartments.map(c => ({ id: c.id, bottles: [...c.bottles] })));
            setCompletedCompIds([]);
          } else {
            playSound('CELEBRATE');
            setShowRewardModal(true);
          }
        }, 1800);
      }
    }
  };

  const handleRestart = () => {
    playSound('CLICK');
    setRoundIdx(0);
    setCompartments(ROUNDS_DATA[0].compartments.map(c => ({ id: c.id, bottles: [...c.bottles] })));
    setCompletedCompIds([]);
    setActiveDrag(null);
    setShowRewardModal(false);
    setStreak(0);
  };

  const claimReward = () => {
    playSound('CELEBRATE');
    onComplete(3);
  };

  // Progression calculation: Total targets across all rounds is 4 + 6 + 9 = 19 bottles total
  const totalSortedAcrossAll = completedCompIds.length * currentRound.capacity + (roundIdx === 1 ? 4 : roundIdx === 2 ? 10 : 0);
  const progressPercent = Math.min(100, Math.floor((totalSortedAcrossAll / 19) * 100));

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-amber-50 via-rose-50 to-sky-100 flex flex-col items-center p-4 select-none overflow-hidden animate-fade-in font-sans">
      
      {/* Soft atmospheric bubble decorations */}
      <div className="absolute top-[6%] left-[6%] text-5xl opacity-20 pointer-events-none animate-bounce-slow">☁️</div>
      <div className="absolute top-[10%] right-[8%] text-4xl opacity-25 pointer-events-none">✨</div>
      <div className="absolute bottom-[20%] left-[3%] text-5xl opacity-15 pointer-events-none">🍊</div>
      <div className="absolute bottom-[18%] right-[6%] text-6xl opacity-20 pointer-events-none animate-pulse">🌈</div>

      {/* Top HUD Controls Panel */}
      <div className="w-full max-w-4xl flex justify-between items-center z-40 mb-3">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onExit}
          className="bg-white hover:bg-slate-50 p-3 rounded-2xl text-slate-700 flex items-center justify-center border-2 border-amber-200 transition-all cursor-pointer shadow-md"
          id="btn-back-level-4"
        >
          <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </motion.button>

        <div className="flex-1 max-w-xs mx-4 sm:mx-8">
          <div className="text-center text-[10px] sm:text-xs font-black uppercase tracking-wider text-amber-700 mb-1 leading-none">
            🧃 Cabinet Sort Progress
          </div>
          <ProgressBar 
            progress={progressPercent} 
            color="bg-gradient-to-r from-rose-400 via-amber-400 to-emerald-400 shadow-[0_0_12px_rgba(244,63,94,0.3)]" 
          />
        </div>

        <div className="flex items-center gap-2">
          <AnimatePresence>
            {streak > 0 && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: streak >= 5 ? [1, 1.2, 1] : 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className={`px-2.5 py-1.5 sm:px-3 rounded-xl border flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm font-black shadow-sm select-none transition-all ${
                  streak >= 5 
                    ? 'bg-gradient-to-r from-rose-500 via-orange-500 to-yellow-500 text-white border-yellow-300 ring-2 ring-yellow-300 animate-pulse'
                    : 'bg-white text-rose-600 border-rose-100'
                }`}
                id="streak-counter"
              >
                <span className="text-sm sm:text-base">🔥</span>
                <span>{streak}</span>
                <span className="text-[9px] uppercase tracking-wider font-extrabold">
                  {streak >= 5 ? 'SUPER!' : 'STREAK'}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { playSound('CLICK'); setShowTutorial(true); }}
            className="bg-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-amber-700 border border-amber-200 transition-all cursor-pointer shadow-sm font-black text-xs sm:text-sm flex items-center gap-1"
            id="btn-help-level-4"
          >
            <HelpCircle className="w-4 h-4 text-amber-500" /> Help
          </motion.button>
          
          <motion.button
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.4 }}
            onClick={handleRestart}
            className="bg-white p-2 sm:p-2.5 rounded-xl text-slate-750 border border-amber-200 shadow-sm cursor-pointer"
            id="btn-reset-level-4"
          >
            <RotateCcw className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Main Game sandbox frame */}
      <div className="flex-1 w-full max-w-4xl flex flex-col justify-between gap-4 z-10 py-1">
        
        {/* Child Friendly Header */}
        <div className="text-center p-3.5 bg-white border border-rose-100 rounded-[2.2rem] shadow-sm">
          <div className="inline-block px-3 py-0.5 mb-1 bg-rose-50 border border-rose-150 rounded-full text-[9px] font-black uppercase tracking-wider text-rose-600">
            🍼 Level 4 Game: Free Drag Colors
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-amber-600 tracking-wider uppercase select-none leading-none">
            🌈 Fun Color Bottle Shelf Sort 🧃
          </h2>
          <p className="text-stone-500 text-[11px] sm:text-xs font-extrabold mt-1.5 leading-none">
            {currentRound.instruction}
          </p>
        </div>

        {/* Playful cabinet sorting layout area */}
        <div className={`w-full bg-gradient-to-tr ${currentRound.bgGradient} min-h-[360px] sm:min-h-[420px] rounded-[3rem] border-4 border-dashed border-amber-200 shadow-xl p-4 sm:p-6 flex flex-col justify-between items-center relative overflow-visible z-10 gap-4 transition-colors duration-500`}>
          
          <div className="absolute top-3 left-5 text-[9px] sm:text-[10px] font-black text-amber-600 select-none tracking-widest">🏡 PRESCHOOL COLOR ORGANIZER</div>
          <div className="absolute top-3 right-5 text-[9px] sm:text-[10px] font-black text-rose-500 select-none">⭐ ROUND {roundIdx + 1}</div>

          {/* Core cabinets row */}
          <div className="w-full flex justify-center items-stretch gap-4 sm:gap-6 px-1 py-4 mt-2 flex-1 relative overflow-visible">
            {compartments.map((comp) => {
              const isClosed = completedCompIds.includes(comp.id);
              const isFull = comp.bottles.length >= currentRound.capacity;
              
              // Visual highlights for drag guidance:
              // Match condition: Cabinet isn't full/closed, and either empty or bottom matches active bottle's color
              let isMatch = false;
              let isOtherMismatch = false;

              if (activeDrag) {
                const targetColor = activeDrag.bottle.color;
                const baseColor = comp.bottles.length > 0 ? comp.bottles[0].color : null;
                const canAccept = !isClosed && !isFull;
                
                if (canAccept) {
                  if (!baseColor || baseColor === targetColor) {
                    isMatch = true;
                  } else {
                    isOtherMismatch = true;
                  }
                } else {
                  isOtherMismatch = true;
                }
              }

              // Color guide visual tags to display over empty shelves to aid sorting
              const activeColorTheme = comp.bottles.length > 0 ? comp.bottles[0].color : null;
              const themeDetails = activeColorTheme ? COLOR_THEMES[activeColorTheme] : null;

              return (
                <div
                  key={comp.id}
                  data-cabinet-id={comp.id}
                  className={`w-28 sm:w-34 bg-white/70 border-4 rounded-[2.2rem] p-3 flex flex-col justify-end items-center relative transition-all duration-300 group shadow-md select-none ${
                    isClosed
                      ? 'border-emerald-400 bg-emerald-50/20 shadow-none scale-98'
                      : isMatch
                      ? 'border-emerald-400 bg-emerald-50/50 shadow-lg ring-4 ring-emerald-100 animate-pulse'
                      : isOtherMismatch
                      ? 'border-slate-200 bg-slate-50/30 opacity-40 scale-98'
                      : 'border-[#78350f] hover:border-amber-700'
                  }`}
                  style={{ minHeight: '260px' }}
                >
                  
                  {/* Small Capacity visual bubbles */}
                  <div className="absolute top-2.5 bg-white/95 border border-stone-150 text-[8px] sm:text-[9.5px] font-black rounded-full px-2.5 py-0.5 shadow-sm leading-none flex items-center gap-1">
                    {isClosed ? (
                      <span className="text-emerald-600 uppercase font-black tracking-wider">LOCKED 🔒</span>
                    ) : (
                      <>
                        <span className="text-stone-450 uppercase">Space:</span> 
                        <span className="text-rose-500">{comp.bottles.length}/{currentRound.capacity}</span>
                      </>
                    )}
                  </div>

                  {/* Cupboard wood panel close door overlay (Animated slide-down) */}
                  <AnimatePresence>
                    {isClosed && (
                      <motion.div
                        initial={{ y: '-100%', opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 80, damping: 15 }}
                        className="absolute inset-0 bg-gradient-to-b from-amber-50 to-amber-100 z-30 rounded-3xl flex flex-col items-center justify-center border-2 border-emerald-400 shadow-inner p-3 text-center cursor-default"
                        style={{ backdropFilter: 'blur(1px)' }}
                      >
                        {/* Cutest door handles */}
                        <div className="w-1.5 h-16 bg-amber-800/40 rounded-full absolute left-2.5" />
                        <div className="w-1.5 h-16 bg-amber-800/40 rounded-full absolute right-2.5" />

                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: [1, 1.2, 1], rotate: [0, 8, -8, 0] }}
                          transition={{ duration: 0.6 }}
                          className="text-4xl filter drop-shadow select-none"
                        >
                          🔒🌸
                        </motion.span>
                        
                        <span className="text-[10px] sm:text-[11px] font-black uppercase text-amber-800 tracking-wider block mt-2.5 leading-none">
                          CLOSED SHUT!
                        </span>

                        <div className="flex gap-0.5 mt-1.5">
                          {[...Array(3)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 text-yellow-500 fill-yellow-400 animate-pulse" />
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Inside shelves stacked column */}
                  <div className="flex-1 w-full flex flex-col-reverse justify-start items-center gap-2 mb-2 pt-8 z-10 relative overflow-visible">
                    {comp.bottles.map((bottle, bottleIdx) => {
                      const bottleTheme = COLOR_THEMES[bottle.color];
                      const isDraggedThis = activeDrag && activeDrag.fromCompId === comp.id && activeDrag.bottleIndex === bottleIdx;

                      return (
                        <motion.div
                          key={`${comp.id}-${bottle.id}-${bottleIdx}`}
                          layoutId={bottle.id}
                          drag={!isClosed}
                          dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                          dragElastic={0.9}
                          dragSnapToOrigin={true}
                          onDragStart={() => handleDragStart(comp.id, bottle, bottleIdx)}
                          onDragEnd={(event, info) => handleDragEnd(event, info, comp.id, bottleIdx)}
                          whileDrag={{
                            scale: 1.25,
                            rotate: [0, 5, -5, 0],
                            boxShadow: '0 15px 30px rgba(0,0,0,0.15)',
                            zIndex: 100
                          }}
                          className={`relative w-15 h-18 sm:w-16 sm:h-20 border-3 rounded-[1.3rem] p-1.5 flex flex-col justify-end items-center shadow-md select-none shrink-0 cursor-grab active:cursor-grabbing transition-all ${
                            isDraggedThis ? 'opacity-0 scale-50' : 'bg-white'
                          } ${bottleTheme.border}`}
                        >
                          {/* Rich colorful liquid capsule fill simulation */}
                          <div className={`w-full flex-1 rounded-[11px] flex items-center justify-center relative overflow-hidden ${bottleTheme.liquid}`}>
                            {/* Shiny glass highlight reflections */}
                            <div className="absolute inset-x-0 top-0 h-[45%] bg-white/20 rounded-t-lg" />
                            <div className="absolute left-[8%] top-[20%] w-[12%] h-[60%] bg-white/15 rounded-full" />
                            
                            <span className="text-2.5xl sm:text-3xl filter drop-shadow select-none transform transition-transform group-hover:scale-110">
                              {bottle.emoji}
                            </span>
                          </div>

                          {/* Sweet smiling toddler-friendly label */}
                          <span className="text-[7.5px] sm:text-[8px] font-black text-slate-700 uppercase tracking-wider block mt-1.5 leading-none truncate w-full text-center">
                            😊 SWEET
                          </span>
                        </motion.div>
                      );
                    })}

                    {/* Highly forgiving dotted indicators for empty spaces */}
                    {[...Array(Math.max(0, currentRound.capacity - comp.bottles.length))].map((_, i) => (
                      <div 
                        key={`dashed-${comp.id}-${i}`}
                        className="w-14 h-16 sm:w-15 sm:h-18 rounded-[1.1rem] border-3 border-dashed border-stone-200/90 bg-stone-50/15 shrink-0 flex items-center justify-center"
                      >
                        <span className="text-[12px] text-stone-300 font-extrabold">+</span>
                      </div>
                    ))}
                  </div>

                  {/* Solid stylish visual wood shelf edge lip */}
                  <div className="absolute inset-x-0 bottom-0 h-3 bg-[#78350f] rounded-b-3xl border-t border-amber-950 pointer-events-none z-20 shadow-inner" />
                </div>
              );
            })}
          </div>

          {/* Coach Mascot Speech Bubble Guidance */}
          <div className="w-full bg-white/95 border-2 border-rose-100 rounded-[2.2rem] p-3 sm:p-4 flex items-center gap-3 sm:gap-4 shadow-md z-20 select-none max-w-2xl animate-fade-in mt-1 leading-none">
            <motion.div 
              animate={{ y: [0, -3, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="shrink-0"
            >
              <Mascot customization={customization} size="sm" />
            </motion.div>
            <div className="flex-1 text-left">
              <span className="text-[8px] sm:text-[9px] font-black tracking-wider text-rose-500 uppercase block mb-1">NURSERY COZY HELPER</span>
              <div className="text-[11px] sm:text-xs md:text-sm font-black text-slate-800 leading-tight">
                {getBubbleText()}
              </div>
            </div>
          </div>

        </div>

        {/* BOTTOM STATUS FOOTER BAR */}
        <div className="w-full max-w-sm mx-auto z-10 text-center bg-white border border-stone-150 rounded-3xl p-3 shadow-sm select-none">
          <p className="text-[9.5px] font-black uppercase tracking-wider text-rose-500 leading-none">
            ⭐ SWEET LOCK STATUS SUMMARY
          </p>
          <div className="flex items-center justify-center gap-4 mt-2 min-h-[30px]">
            {compartments.map((comp) => {
              const isLocked = completedCompIds.includes(comp.id);
              return (
                <div key={`hud-bottom-${comp.id}`} className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 border-dashed ${
                    isLocked ? 'bg-emerald-50 border-emerald-400' : 'bg-slate-50 border-slate-205'
                  }`}>
                    <span className="text-base">{isLocked ? '🔒' : '🧃'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Sweet Sticker Master reward modal popup */}
      <AnimatePresence>
        {showRewardModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white border-4 border-amber-300 p-6 rounded-[3.2rem] shadow-2xl flex flex-col items-center text-center max-w-sm w-full relative"
            >
              <div className="text-6xl mb-2 animate-bounce">🧃🔒🏅</div>
              <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-rose-500 uppercase tracking-wider leading-none">
                Shelves Arranged!
              </h3>
              <p className="text-stone-600 text-xs font-semibold mt-2.5 leading-snug">
                Wow! Every color juice set sits neat and happy! You earn the ultimate toy kitchen crown!
              </p>

              {/* Award Collectible Badge Container */}
              <div className="my-5 p-4 bg-gradient-to-r from-amber-50 to-pink-50 border-2 border-dashed border-amber-200 rounded-3xl w-full flex flex-col items-center shadow-inner relative">
                <div className="p-3 bg-white rounded-2xl shadow-md border border-amber-100 flex items-center justify-center w-20 h-20 text-4xl select-none animate-bounce-slow">
                  🧃
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#db2777] mt-2 block">
                  "COLOR SORTING MASTER BADGE"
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
                className="bg-gradient-to-r from-amber-500 to-rose-500 text-white font-black text-xs tracking-widest uppercase px-6 py-4 rounded-2xl border-2 border-white shadow-lg inline-flex items-center gap-1 cursor-pointer"
              >
                Let’s Celebrate! 🏆✨
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Help Instructions walkthrough Tutorial popup */}
      <AnimatePresence>
        {showTutorial && (
          <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white border-4 border-amber-200 p-6 rounded-[2.5rem] shadow-2xl max-w-sm w-full relative flex flex-col items-center text-center select-none"
            >
              <button 
                onClick={() => { playSound('CLICK'); setShowTutorial(false); onMarkTutorialShown('toy-sorting-level-4-freedrag'); }}
                className="absolute top-4 right-4 bg-slate-100 text-slate-700 w-8 h-8 rounded-full border border-slate-200 cursor-pointer font-black text-xs hover:bg-slate-200"
              >
                ✕
              </button>

              <div className="text-5xl mb-2 animate-bounce">🧃🏠🌸</div>
              <h3 className="text-lg font-black text-slate-850 uppercase tracking-wide">Color Bottle Shelf Sort</h3>
              <p className="text-slate-400 text-[9px] font-black tracking-wider uppercase mt-0.5 leading-none">Level 4 Tutorial</p>

              <div className="my-4 text-left w-full flex flex-col gap-3">
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">👋</span>
                  <p className="text-[12px] text-slate-600 font-semibold leading-relaxed">
                    You can drag <span className="font-black text-amber-600">ANY drink bottle</span> inside the shelf freely! Pick whichever you like!
                  </p>
                </div>
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">🎨</span>
                  <p className="text-[12px] text-slate-600 font-semibold leading-relaxed">
                    Drop it into another cabinet to match same colors. Compitable cabinets will <span className="font-black text-emerald-600">glow green</span> to help you!
                  </p>
                </div>
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">🔒</span>
                  <p className="text-[12px] text-slate-600 font-semibold leading-relaxed">
                    Once all matching slots fill up, the cabinets slider seals shut nicely.
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { playSound('CELEBRATE'); setShowTutorial(false); onMarkTutorialShown('toy-sorting-level-4-freedrag'); }}
                className="bg-gradient-to-r from-amber-500 to-rose-500 text-white font-black text-xs tracking-wider uppercase px-6 py-3 rounded-2xl border-2 border-white shadow-md cursor-pointer"
              >
                Let’s Enjoy! 🧃✨
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
