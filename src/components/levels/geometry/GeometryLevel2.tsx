import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, Star, Sparkles, RefreshCw, Volume2, CloudSun, Heart } from 'lucide-react';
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

interface Balloon {
  id: string;
  shapeType: 'circle' | 'square' | 'triangle';
  colorRef: string;
  x: number; // horizontal grid placement percentage
  speed: number; // floating duration (8s to 14s)
  delay: number; // stagger launch
  label: string;
  emoji: string;
}

const BALLOON_ASSETS: Record<'circle' | 'square' | 'triangle', { label: string; emoji: string; color: string }> = {
  circle: { label: 'Circle Balloon', emoji: '🟡', color: 'bg-gradient-to-r from-red-400 to-pink-500 rounded-full' },
  square: { label: 'Square Balloon', emoji: '🟩', color: 'bg-gradient-to-r from-emerald-400 to-teal-500 rounded-2xl' },
  triangle: { label: 'Triangle Balloon', emoji: '🔺', color: 'bg-gradient-to-r from-amber-400 to-orange-500 [clip-path:polygon(50%_0%,0%_100%,100%_100%)]' }
};

export const GeometryLevel2: React.FC<LevelProps> = ({
  onComplete,
  onExit,
  customization,
}) => {
  const { playSound } = useSound();

  // 3 Fun Progression Rounds: Circle (1), Triangle (2), Square (3)
  const [activeRound, setActiveRound] = useState<number>(1);
  const roundTargetShape = activeRound === 1 ? 'circle' : activeRound === 2 ? 'triangle' : 'square';
  const roundShapeLabel = activeRound === 1 ? 'Circles' : activeRound === 2 ? 'Triangles' : 'Squares';
  const roundShapeEmoji = activeRound === 1 ? '🔴' : activeRound === 2 ? '🔺' : '🟩';

  const [poppedCount, setPoppedCount] = useState<number>(0);
  const targetPops = 4; // Pop 4 target balloons to pass each round

  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [wigglingBalloonId, setWigglingBalloonId] = useState<string | null>(null);
  const [mascotBubble, setMascotBubble] = useState<string>('');
  const [mascotFloating, setMascorFloating] = useState<boolean>(true);

  // Bonus Rainbow Balloon Trigger
  const [showRainbowBalloon, setShowRainbowBalloon] = useState<boolean>(false);
  const [rainbowTriggered, setRainbowTriggered] = useState<boolean>(false);

  // Score points tracker
  const [starsAwarded, setStarsAwarded] = useState<number>(0);

  // Generate balloons for this round
  const createRoundBalloons = () => {
    const list: Balloon[] = [];
    const shapes: ('circle' | 'square' | 'triangle')[] = ['circle', 'square', 'triangle'];
    
    // Create 15 balloons scrolling recursively
    for (let i = 0; i < 15; i++) {
      // Keep targeting active round shape frequently
      const isTarget = Math.random() > 0.45;
      const pickedShape = isTarget ? roundTargetShape : shapes[i % shapes.length];
      const asset = BALLOON_ASSETS[pickedShape];
      
      list.push({
        id: `bal-${activeRound}-${i}-${Math.random()}`,
        shapeType: pickedShape,
        colorRef: asset.color,
        // Distribute nicely horizontally across screen
        x: 6 + (i * 6.5) + (Math.random() * 4), 
        speed: 10 + Math.random() * 6, // super slow preschool relaxing float speed
        delay: i * 1.5, // staggered entry delay
        label: asset.label,
        emoji: asset.emoji
      });
    }
    setBalloons(list);
  };

  useEffect(() => {
    createRoundBalloons();
    setPoppedCount(0);
    setMascotBubble(`Hi! Look at the lovely blue sky! 🌦️ Let's pop all the ${roundShapeLabel.toUpperCase()} balloons! ${roundShapeEmoji}`);
  }, [activeRound]);

  // Periodic Random Rainbow balloon spawn (every 12 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      if (!rainbowTriggered) {
        setShowRainbowBalloon(true);
      }
    }, 12000);
    return () => clearInterval(interval);
  }, [rainbowTriggered]);

  const handleTapBalloon = (balloon: Balloon) => {
    if (balloon.shapeType === roundTargetShape) {
      // Correct Pop!
      playSound('POP');
      
      // Filter popped balloon out
      setBalloons(prev => prev.filter(b => b.id !== balloon.id));
      
      setPoppedCount(p => {
        const next = p + 1;
        setStarsAwarded(s => s + 1);

        // Confetti pop!
        confetti({
          particleCount: 15,
          spread: 20,
          colors: ['#38bdf8', '#fbbf24', '#f43f5e']
        });

        if (next >= targetPops) {
          // Play round complete
          playSound('CELEBRATE');
          confetti({
            particleCount: 60,
            spread: 50
          });

          if (activeRound < 3) {
            setMascotBubble(`Spectacular! You popped all ${roundTargetShape}s! Tap to fly to the next shape cloud! 🌥️🌈`);
          } else {
            setMascotBubble("Magnificent sky popping! You passed Level 2! Celebrating under a bright warm sun! ☀️🌦️");
            setTimeout(() => {
              onComplete(3);
            }, 3000);
          }
        } else {
          setMascotBubble(`Super pop! Found a correct ${roundTargetShape.toUpperCase()} balloon! Keep going! 🎈`);
        }

        return next;
      });

    } else {
      // Wrong balloon pop - shakes funny
      playSound('WRONG');
      setWigglingBalloonId(balloon.id);
      setMascotBubble(`That's a lovely ${balloon.shapeType.toUpperCase()} balloon! But let's look closer for our active goal shape! 🪁`);
      
      setTimeout(() => {
        setWigglingBalloonId(null);
      }, 600);
    }
  };

  const handleTapRainbowBalloon = () => {
    playSound('CELEBRATE');
    setShowRainbowBalloon(false);
    setRainbowTriggered(true);
    setMascotBubble("🌈 YOU POPPED THE GIANT RAINBOW BALLOON! Shooting stars are showering! ✨🌦️");

    confetti({
      particleCount: 80,
      spread: 75,
      colors: ['#ff0055', '#00ffcc', '#ffff00', '#9900ff']
    });
  };

  const handleNextRound = () => {
    playSound('CLICK');
    setActiveRound(prev => prev + 1);
  };

  const handleReset = () => {
    playSound('CLICK');
    setStarTrackerState();
    setRainbowTriggered(false);
    setShowRainbowBalloon(false);
    setActiveRound(1);
    setPoppedCount(0);
  };

  const setStarTrackerState = () => {
    createRoundBalloons();
  };

  const isRoundFinished = poppedCount >= targetPops;
  const totalModuleProgress = Math.min(100, Math.floor(((activeRound - 1 + (isRoundFinished ? 1 : 0)) / 3) * 100));

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-sky-200 via-sky-100 to-amber-50 flex flex-col items-center p-4 md:p-6 overflow-hidden select-none text-slate-800 font-sans transition-all duration-1000">
      
      {/* Fluffy clouds & beautiful warm sun backdrop */}
      <div className="absolute top-[8%] left-[8%] text-8xl opacity-80 pointer-events-none select-none animate-bounce duration-4000">☀️</div>
      <div className="absolute top-[14%] right-[10%] text-6xl opacity-40 pointer-events-none select-none">☁️</div>
      <div className="absolute top-[35%] left-[15%] text-7xl opacity-20 pointer-events-none select-none">☁️</div>
      <div className="absolute bottom-[40%] right-[12%] text-8xl opacity-30 pointer-events-none select-none animate-pulse">☁️</div>

      {/* Level Header Control panel */}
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
          <div className="text-center text-[10px] sm:text-xs font-black uppercase tracking-widest text-sky-650 mb-1">
            🎈 BALLOON ROUNDS PROGRESS
          </div>
          <ProgressBar progress={totalModuleProgress} color="bg-gradient-to-r from-sky-455 via-teal-400 to-yellow-400 shadow-[0_0_12px_rgba(56,189,248,0.35)]" />
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ rotate: -180 }}
            transition={{ duration: 0.5 }}
            onClick={handleReset}
            className="bg-white hover:bg-slate-50 p-3 rounded-2xl text-slate-700 border-2 border-white transition-all cursor-pointer shadow-md"
            title="Reset Game"
          >
            <RefreshCw className="w-5 h-5" />
          </motion.button>
          
          <div className="bg-white px-4 py-2.5 rounded-2xl border-2 border-white flex items-center gap-2 font-black text-xs sm:text-base text-sky-700 shadow-md">
            <CloudSun className="w-5 h-5 text-sky-450 fill-sky-200 animate-pulse" />
            <span>Balloon</span>
          </div>
        </div>
      </div>

      {/* Main active sandbox game area */}
      <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col justify-between items-center z-10 gap-3 relative">
        
        {/* Sky banner helper text */}
        <div className="text-center p-3 bg-white/90 border border-sky-200 rounded-3xl px-6 py-2.5 backdrop-blur-md max-w-2xl w-full shadow-md">
          <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-500 via-teal-500 to-amber-500 flex items-center justify-center gap-2 drop-shadow-sm uppercase tracking-wide">
            🎈 Shape Balloon Party <Volume2 className="text-sky-500 animate-bounce w-6.5 h-6.5" />
          </h2>
          <p className="text-sky-800 text-xs font-extrabold uppercase tracking-wider mt-0.5">
            Round {activeRound} / 3 • Keep popping! No stress, play and smile!
          </p>
        </div>

        {/* Sky Arena stage where balloons scroll slowly from bottom to top */}
        <div className="w-full bg-white/40 border-4 border-white rounded-[3rem] min-h-[360px] sm:min-h-[420px] relative overflow-hidden shadow-2xl flex flex-col justify-end p-4">
          
          {/* Custom cartoon sunshine rainbow trail decorative element */}
          <div className="absolute inset-0 bg-gradient-to-t from-transparent via-sky-200/10 to-transparent pointer-events-none select-none" />

          {/* Floaters Container */}
          <div className="absolute inset-0 z-10 pointer-events-auto">
            <AnimatePresence>
              
              {/* Render balloons orbiting slow upward */}
              {balloons.map((balloon) => {
                const isWiggling = wigglingBalloonId === balloon.id;
                
                return (
                  <motion.div
                    key={balloon.id}
                    className="absolute cursor-pointer flex flex-col items-center justify-center"
                    style={{ left: `${balloon.x}%` }}
                    initial={{ y: '460px' }}
                    animate={isWiggling ? {
                      x: [-12, 12, -12, 12, 0],
                      scale: 0.9
                    } : {
                      y: '-100px',
                      x: [0, 8, -8, 0] // gentle horizontal wave swing
                    }}
                    transition={isWiggling ? {
                      duration: 0.5
                    } : {
                      y: {
                        duration: balloon.speed,
                        delay: balloon.delay,
                        repeat: Infinity,
                        ease: 'linear'
                      },
                      x: {
                        duration: 4,
                        repeat: Infinity,
                        ease: 'easeInOut'
                      }
                    }}
                    whileHover={{ scale: 1.15 }}
                    onClick={() => handleTapBalloon(balloon)}
                  >
                    
                    {/* Beautiful crafted CSS balloon shapes with gradients */}
                    <div className="relative flex flex-col items-center justify-center">
                      
                      {/* Colorful physical balloon body shape based on shapeType */}
                      <div className={`w-14 h-16 sm:w-18 sm:h-20 ${balloon.colorRef} flex items-center justify-center shadow-lg relative border-2 border-white/50 border-b-4`}>
                        <span className="text-2xl sm:text-3xl select-none filter drop-shadow-sm">
                          {balloon.emoji}
                        </span>
                      </div>

                      {/* Cute knot and string hanging at bottom */}
                      <div className="w-2.5 h-2.5 bg-slate-400 [clip-path:polygon(50%_0%,0%_100%,100%_100%)] rotate-180 -mt-0.5" />
                      <div className="w-[1.5px] h-10 bg-slate-400 opacity-60 rounded-full" />
                    </div>

                  </motion.div>
                );
              })}

              {/* Special occasional Rainbow floating balloon */}
              {showRainbowBalloon && (
                <motion.div
                  className="absolute cursor-pointer flex flex-col items-center justify-center z-20"
                  style={{ left: '42%' }}
                  initial={{ y: '460px' }}
                  animate={{ y: '-100px', x: [-5, 5, -5] }}
                  transition={{
                    y: { duration: 13, ease: 'linear' },
                    x: { duration: 3, repeat: Infinity, ease: 'easeInOut' }
                  }}
                  onClick={handleTapRainbowBalloon}
                >
                  <div className="p-3 bg-gradient-to-r from-red-400 via-yellow-405 via-emerald-400 to-sky-400 rounded-full w-20 h-20 shadow-2xl border-4 border-white flex flex-col items-center justify-center animate-pulse">
                    <span className="text-4xl select-none">🌈</span>
                    <span className="text-[7px] font-black tracking-widest text-[#7c2d12] uppercase block min-w-[70px] text-center leading-none mt-1">
                      Rainbow Pop!
                    </span>
                  </div>
                  <div className="w-3 h-3 bg-red-400 [clip-path:polygon(50%_0%,0%_100%,100%_100%)] rotate-180" />
                  <div className="w-[1.5px] h-14 bg-orange-400" />
                </motion.div>
              )}

            </AnimatePresence>
          </div>

          {/* Guide companion bar bubble instructions */}
          <div className="bg-white/95 border-t border-sky-100 px-6 py-4 flex flex-col sm:flex-row items-center gap-4 rounded-[2rem] z-20 shadow-lg">
            
            <div className="shrink-0 scale-90 sm:scale-100 flex items-center relative">
              <motion.div
                animate={mascotFloating ? {
                  y: [0, -12, 0, -6, 0]
                } : {}}
                transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              >
                {/* Visual anchor of mascot flying balloons */}
                <div className="relative">
                  <Mascot customization={customization} size="sm" />
                  <span className="absolute -top-4 -right-1 text-2xl rotate-12 animate-pulse">🎈</span>
                </div>
              </motion.div>
            </div>

            <div className="flex-1 text-left flex flex-col sm:flex-row items-center justify-between gap-4 w-full">
              
              <div className="flex-1 text-left">
                <span className="text-[9px] font-black tracking-widest text-sky-600 uppercase block mb-0.5">
                  CLOUD PILOT FEEDBACK
                </span>
                <div className="text-xs sm:text-sm font-extrabold text-sky-905 italic leading-relaxed">
                  "{mascotBubble}"
                </div>
              </div>

              {/* Progress and next clouds triggers */}
              {isRoundFinished && activeRound < 3 && (
                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={handleNextRound}
                  className="bg-gradient-to-r from-emerald-400 to-green-500 border-2 border-white font-black text-xs uppercase tracking-widest shadow-lg rounded-2xl cursor-pointer px-5 py-2.5 inline-flex items-center gap-1 shrink-0 text-white"
                >
                  Fly to Cloud {activeRound + 1}! 🌥️🌈
                </motion.button>
              )}

            </div>

          </div>

        </div>

        {/* BOTTOM VISUAL DISPLAY PANEL: High density goal target representation */}
        <div className="w-full bg-white/70 border-4 border-sky-300/40 rounded-[2.5rem] p-4 max-w-4xl shadow-md flex flex-col gap-2">
          
          <div className="bg-sky-950/50 rounded-2xl p-3 flex flex-col sm:flex-row items-center gap-4 justify-between border border-white/5">
            
            <div className="flex items-center gap-4 text-left">
              <motion.div
                animate={{ scale: [1, 1.14, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className={`${BALLOON_ASSETS[roundTargetShape].color} w-16 h-16 sm:w-18 sm:h-18 rounded-2xl flex items-center justify-center p-3 shadow-lg border-2 border-white`}
              >
                <span className="text-3xl sm:text-4xl filter drop-shadow-md select-none">
                  {roundShapeEmoji}
                </span>
              </motion.div>

              <div>
                <span className="text-[9px] font-black text-cyan-300 uppercase tracking-widest block leading-none. mb-0.5">
                  ACTIVE SKY POPE TARGET
                </span>
                <h4 className="text-base sm:text-lg font-black text-white uppercase tracking-wider">
                  Pop all the {roundShapeLabel}!
                </h4>
                <p className="text-slate-300 text-[10px] uppercase font-bold mt-0.5">
                  Tap shape balloons flying above matching this outline profile!
                </p>
              </div>
            </div>

            {/* Collected status percent ticker badge */}
            <div className="px-5 py-2.5 bg-sky-900 border border-sky-300/30 rounded-2xl flex items-center gap-3 shadow-md shrink-0 text-white">
              <div className="text-right">
                <span className="text-[8px] font-black text-sky-200 uppercase block tracking-wider leading-none">
                  ROUND PROGRESS
                </span>
                <span className="text-xs sm:text-base font-black text-yellow-300 block mt-0.5">
                  {poppedCount} / {targetPops} POPPED
                </span>
              </div>
              <div className="text-2xl font-bold select-none animate-bounce">🎈</div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
