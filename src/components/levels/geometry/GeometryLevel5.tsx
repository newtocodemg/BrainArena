import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, Star, Sparkles, RefreshCw, Trophy, Heart, HelpCircle } from 'lucide-react';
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

interface ToyOption {
  id: string;
  emoji: string;
  name: string;
  shapeType: 'circle' | 'triangle' | 'square';
  colorClass: string;
}

interface Wagon {
  id: string;
  name: string;
  animal: string;
  targetShape: 'circle' | 'triangle' | 'square';
  colorRef: string;
  accentColor: string;
  shapeEmoji: string;
}

const TOY_OPTIONS: ToyOption[] = [
  { id: 'toy-donut', emoji: '🍩', name: 'Yummy Donut', shapeType: 'circle', colorClass: 'bg-rose-100 border-rose-300 text-rose-700' },
  { id: 'toy-pizza', emoji: '🍕', name: 'Pizza Slice', shapeType: 'triangle', colorClass: 'bg-amber-100 border-amber-300 text-amber-700' },
  { id: 'toy-gift', emoji: '🎁', name: 'Square Gift', shapeType: 'square', colorClass: 'bg-emerald-100 border-emerald-300 text-emerald-700' },
  { id: 'toy-ball', emoji: '⚽', name: 'Soccer Ball', shapeType: 'circle', colorClass: 'bg-sky-100 border-sky-300 text-sky-700' },
  { id: 'toy-slice', emoji: '🍉', name: 'Melon Slice', shapeType: 'triangle', colorClass: 'bg-green-100 border-green-300 text-green-700' },
  { id: 'toy-clock', emoji: '⏰', name: 'Square Clock', shapeType: 'square', colorClass: 'bg-purple-100 border-purple-300 text-purple-700' },
  { id: 'toy-wheel', emoji: '🎡', name: 'Ferris Wheel', shapeType: 'circle', colorClass: 'bg-yellow-100 border-yellow-300 text-yellow-700' },
  { id: 'toy-ruler', emoji: '📐', name: 'Triangle Ruler', shapeType: 'triangle', colorClass: 'bg-orange-100 border-orange-300 text-orange-700' },
  { id: 'toy-block', emoji: '🧱', name: 'Square Block', shapeType: 'square', colorClass: 'bg-teal-100 border-teal-300 text-teal-700' },
];

const WAGONS: Wagon[] = [
  {
    id: 'wagon-1',
    name: 'Bear Wagon',
    animal: '🐻 Bear',
    targetShape: 'circle',
    colorRef: 'from-rose-450 to-pink-500 text-white',
    accentColor: 'border-rose-400 bg-rose-50',
    shapeEmoji: '🔴',
  },
  {
    id: 'wagon-2',
    name: 'Bunny Wagon',
    animal: '🐰 Bunny',
    targetShape: 'triangle',
    colorRef: 'from-amber-400 to-orange-500 text-slate-800',
    accentColor: 'border-amber-300 bg-amber-50',
    shapeEmoji: '🔺',
  },
  {
    id: 'wagon-3',
    name: 'Kitty Wagon',
    animal: '🐱 Kitty',
    targetShape: 'square',
    colorRef: 'from-emerald-400 to-teal-500 text-white',
    accentColor: 'border-emerald-300 bg-emerald-50',
    shapeEmoji: '🟩',
  }
];

export const GeometryLevel5: React.FC<LevelProps> = ({
  onComplete,
  onExit,
  shownTutorials,
  onMarkTutorialShown,
  customization,
}) => {
  const { playSound } = useSound();
  const levelContainerRef = useRef<HTMLDivElement>(null);

  // Active wagon round tracker: 0, 1, 2
  const [activeWagonIdx, setActiveWagonIdx] = useState<number>(0);
  const activeWagon = WAGONS[activeWagonIdx];

  // Placed toys in wagons
  const [wagonPlacements, setWagonPlacements] = useState<Record<string, ToyOption | null>>({
    'wagon-1': null,
    'wagon-2': null,
    'wagon-3': null,
  });

  const [wigglingToyId, setWigglingToyId] = useState<string | null>(null);
  const [draggingToyId, setDraggingToyId] = useState<string | null>(null);
  const [isParadeActive, setIsParadeActive] = useState<boolean>(false);
  const [showGrandPrize, setShowGrandPrize] = useState<boolean>(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(!shownTutorials?.includes('geometry-level-5'));

  const [mascotBubble, setMascotBubble] = useState<string>(
    "Chugga-chugga chu-chu! 🚂 Help me load the toys onto their match wagons!"
  );

  useEffect(() => {
    if (activeWagon && !isParadeActive && !showGrandPrize) {
      setMascotBubble(
        `Let's find a lovely ${activeWagon.targetShape.toUpperCase()} toy ${activeWagon.shapeEmoji} for the cute ${activeWagon.animal} Wagon!`
      );
    }
  }, [activeWagonIdx, isParadeActive, showGrandPrize]);

  // Master Matching Trigger Handler
  const triggerMatch = (toy: ToyOption, dropX: number, dropY: number) => {
    playSound('CORRECT');
    
    // Celebrate individual match with miniature sparks
    confetti({
      particleCount: 25,
      spread: 30,
      origin: { x: dropX / window.innerWidth, y: dropY / window.innerHeight }
    });

    // Place toy in active wagon
    setWagonPlacements(prev => ({
      ...prev,
      [activeWagon.id]: toy
    }));

    if (activeWagonIdx < 2) {
      // Move to next wagon
      setActiveWagonIdx(prev => prev + 1);
      setMascotBubble(`Yippee! The ${toy.emoji} fits perfectly! Let's load the next wagon now! ✨`);
    } else {
      // All loaded! Start Parade celebration sequence.
      playSound('CELEBRATE');
      setIsParadeActive(true);
      setMascotBubble("HOORAY! All toys loaded! Watch the beautiful Shape Toy Parade march across the room! 🚂🎉🌟");
      
      // Staggered celebration confetti
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });

      setTimeout(() => {
        setShowGrandPrize(true);
        playSound('CELEBRATE');
        confetti({
          particleCount: 150,
          spread: 90,
          origin: { y: 0.5 }
        });
      }, 5500);
    }
  };

  const triggerWrongMatch = (toy: ToyOption) => {
    playSound('WRONG');
    setWigglingToyId(toy.id);
    setMascotBubble(`Oh! Quick check: Does the ${toy.name} match the ${activeWagon.targetShape.toUpperCase()} shape? Let's try again! 💖`);
    
    setTimeout(() => {
      setWigglingToyId(null);
    }, 600);
  };

  // Click & tap handler
  const handleSelectToy = (toy: ToyOption, event: React.MouseEvent<HTMLButtonElement>) => {
    if (isParadeActive || showGrandPrize || showTutorial) return;

    if (toy.shapeType === activeWagon.targetShape) {
      const rect = event.currentTarget.getBoundingClientRect();
      triggerMatch(toy, rect.left + rect.width / 2, rect.top + rect.height / 2);
    } else {
      triggerWrongMatch(toy);
    }
  };

  // Drag & drop release handler
  const handleDragEnd = (event: any, info: any, toy: ToyOption) => {
    setDraggingToyId(null);
    if (isParadeActive || showGrandPrize || showTutorial) return;

    const targetEl = document.getElementById(`wagon-drop-target-${activeWagon.id}`);
    if (targetEl) {
      const rect = targetEl.getBoundingClientRect();
      const dropX = info.point.x;
      const dropY = info.point.y;

      // Check if dropped inside bounds of our designated active matching wagon
      if (
        dropX >= rect.left &&
        dropX <= rect.right &&
        dropY >= rect.top &&
        dropY <= rect.bottom
      ) {
        if (toy.shapeType === activeWagon.targetShape) {
          triggerMatch(toy, dropX, dropY);
        } else {
          triggerWrongMatch(toy);
        }
      } else {
        // Play simple drift feedback when drag is released elsewhere
        playSound('CLICK');
      }
    }
  };

  const handleResetParade = () => {
    playSound('CLICK');
    setActiveWagonIdx(0);
    setWagonPlacements({
      'wagon-1': null,
      'wagon-2': null,
      'wagon-3': null,
    });
    setIsParadeActive(false);
    setShowGrandPrize(false);
    setMascotBubble("Reset complete! Let's find a circle toy for the Bear Wagon! 🐻🔴");
  };

  const claimMedalReward = () => {
    playSound('CELEBRATE');
    confetti({
      particleCount: 120,
      spread: 80
    });
    setTimeout(() => {
      onComplete(3);
    }, 1200);
  };

  // Progress metrics
  const progressPercent = Math.min(
    100,
    Math.floor((Object.values(wagonPlacements).filter(Boolean).length / 3) * 100)
  );

  return (
    <div 
      ref={levelContainerRef}
      className="relative min-h-screen w-full bg-gradient-to-b from-sky-100 via-pink-50 to-amber-50 flex flex-col items-center p-4 md:p-6 overflow-hidden select-none text-slate-800 font-sans transition-all duration-1000"
    >
      
      {/* Decorative background visual elements */}
      <div className="absolute top-[8%] left-[7%] text-7xl opacity-35 select-none pointer-events-none animate-bounce-slow">🌤️</div>
      <div className="absolute top-[15%] right-[9%] text-6xl opacity-20 select-none pointer-events-none">🎈</div>
      <div className="absolute bottom-[20%] left-[10%] text-6xl opacity-30 select-none pointer-events-none">🌳</div>
      <div className="absolute bottom-[25%] right-[10%] text-5xl opacity-25 select-none pointer-events-none animate-pulse">🌸</div>

      {/* Top HUD Controls row */}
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
          <div className="text-center text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#d946ef] mb-1">
            🎠 PARADE LOAD PROGRESS
          </div>
          <ProgressBar progress={progressPercent} color="bg-gradient-to-r from-pink-400 via-purple-450 to-sky-400 shadow-[0_0_12px_rgba(217,70,239,0.35)]" />
        </div>

        <div className="flex items-center gap-2">
          {/* Help/Tutorial manual replay button */}
          <motion.button
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.85 }}
            onClick={() => {
              playSound('CLICK');
              setShowTutorial(true);
            }}
            className="bg-white hover:bg-slate-50 px-3 py-2.5 rounded-2xl text-pink-600 border-2 border-white transition-all cursor-pointer shadow-md font-black text-xs sm:text-sm flex items-center gap-1"
            title="How to Play"
          >
            <HelpCircle className="w-4 h-4" /> Help
          </motion.button>

          <motion.button
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.5 }}
            onClick={handleResetParade}
            className="bg-white hover:bg-slate-50 p-3 rounded-2xl text-slate-700 border-2 border-white transition-all cursor-pointer shadow-md"
            title="Reset Parade"
          >
            <RefreshCw className="w-5 h-5" />
          </motion.button>
          
          <div className="bg-white px-4 py-2.5 rounded-2xl border-2 border-white flex items-center gap-2 font-black text-xs sm:text-base text-pink-700 shadow-md">
            <Sparkles className="w-5 h-5 text-pink-500 animate-pulse" />
            <span>Parade</span>
          </div>
        </div>
      </div>

      {/* Sandbox primary platform layout */}
      <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col justify-between items-center z-10 gap-3 relative">
        
        {/* Title banner */}
        <div className="text-center p-3 bg-white/95 border border-pink-200 rounded-3xl px-6 py-2 backdrop-blur-md max-w-2xl w-full shadow-md">
          <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-fuchsia-500 to-indigo-500 flex items-center justify-center gap-2 drop-shadow-sm uppercase tracking-wide">
            🌈 Shape Toy Parade 🚂🧸
          </h2>
          <p className="text-pink-800 text-xs font-bold uppercase tracking-wider mt-0.5">
            Match the toys to the parade wagons to start the grand festival march!
          </p>
        </div>

        {/* Parade Showcase Stage Arena */}
        <div className="w-full bg-white/70 border-4 border-white rounded-[3rem] min-h-[300px] sm:min-h-[360px] relative overflow-hidden shadow-2xl flex flex-col justify-between p-4">
          
          {/* Aesthetic background wallpaper elements */}
          <div className="absolute inset-0 bg-[radial-gradient(#f472b6_0.8px,transparent_0.8px)] [background-size:20px_20px] opacity-15 pointer-events-none" />
          
          {/* Wooden tracks design lines */}
          <div className="absolute bottom-[35%] inset-x-8 h-4 bg-amber-800/10 rounded-full border-y border-amber-900/10 pointer-events-none select-none flex items-center gap-2 px-4">
            {Array.from({ length: 45 }).map((_, i) => (
              <div key={i} className="w-[1.5px] h-full bg-amber-900/10 shrink-0" />
            ))}
          </div>

          {/* Wagons Showcase Track Row */}
          <div className="w-full overflow-hidden flex-1 flex items-center justify-center py-6">
            <motion.div 
              className="flex items-end gap-5 w-full justify-center max-w-4xl"
              animate={isParadeActive ? {
                x: [0, -15, 15, -450]
              } : {}}
              transition={isParadeActive ? {
                duration: 5.5,
                ease: 'easeInOut'
              } : {}}
            >
              {/* Locomotive engine leading the parade */}
              <motion.div 
                className="flex flex-col items-center select-none"
                animate={isParadeActive ? { y: [0, -6, 0] } : {}}
                transition={{ repeat: Infinity, duration: 0.6 }}
              >
                <div className="text-5xl sm:text-6xl filter drop-shadow-md select-none">🚂</div>
                <div className="text-[10px] font-black text-rose-600 bg-white shadow border border-rose-200 px-2 py-0.5 rounded-full mt-2 uppercase">
                  Lead Train
                </div>
              </motion.div>

              {WAGONS.map((wagon) => {
                const placedToy = wagonPlacements[wagon.id];
                const isActiveGoal = activeWagon?.id === wagon.id && !isParadeActive;

                return (
                  <motion.div
                    key={wagon.id}
                    animate={isParadeActive ? {
                      y: [0, -8, 0],
                    } : isActiveGoal ? {
                      scale: [1, 1.06, 1],
                      borderWidth: ['2px', '4px', '2px'],
                      borderColor: '#d946ef'
                    } : {}}
                    transition={isParadeActive ? {
                      repeat: Infinity,
                      duration: 0.8,
                      delay: 0.15
                    } : isActiveGoal ? {
                      repeat: Infinity,
                      duration: 1.5
                    } : {}}
                    className={`shrink-0 w-28 sm:w-34 rounded-3xl p-3 border-2 shadow-md bg-gradient-to-b ${wagon.colorRef} flex flex-col items-center gap-1.5 transition-all relative
                      ${isActiveGoal ? 'shadow-[0_0_25px_rgba(217,70,239,0.65)] ring-4 ring-pink-400/30 scale-102' : 'opacity-80'}`}
                  >
                    {/* Pulsing Guide Arrow and Label */}
                    {isActiveGoal && (
                      <div className="absolute -top-11 left-1/2 -translate-x-1/2 flex flex-col items-center animate-bounce z-30">
                        <span className="text-2xl filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)] select-none">👇</span>
                        <span className="bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-950 font-black text-[9px] px-2 py-0.5 rounded-full border border-amber-400 uppercase tracking-widest -mt-1 shadow-md whitespace-nowrap">
                          LOAD HERE!
                        </span>
                      </div>
                    )}

                    {/* Active target outline marker glow */}
                    {isActiveGoal && (
                      <div className="absolute inset-[-6px] rounded-[2rem] border-4 border-dashed border-pink-500 animate-pulse pointer-events-none bg-pink-500/5 shadow-[inset_0_0_12px_rgba(217,70,239,0.2)]" />
                    )}

                    <div className="text-center font-black text-xs sm:text-sm tracking-wide leading-none select-none">
                      {wagon.animal}
                    </div>

                    {/* Cargo storage container box inside wagon */}
                    <div 
                      id={`wagon-drop-target-${wagon.id}`}
                      className={`w-full min-h-[64px] sm:min-h-[74px] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-2 transition-all relative ${wagon.accentColor}`}
                    >
                      <AnimatePresence mode="wait">
                        {placedToy ? (
                          <motion.div
                            key="toy"
                            initial={{ scale: 0.2, rotate: -25, y: -40 }}
                            animate={{ scale: 1.2, rotate: 0, y: 0 }}
                            className="flex flex-col items-center"
                          >
                            <span className="text-4xl filter drop-shadow hover:rotate-12 select-none">
                              {placedToy.emoji}
                            </span>
                            <span className="text-[8px] font-black uppercase text-slate-700 mt-1">
                              {placedToy.name}
                            </span>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="placeholder"
                            className="flex flex-col items-center text-center p-1"
                          >
                            <span className="text-2xl filter opacity-45 grayscale mb-1">
                              {wagon.shapeEmoji}
                            </span>
                            <span className="text-[7px] font-black uppercase text-slate-500 tracking-wider">
                              {wagon.targetShape}
                            </span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="text-[8px] tracking-widest font-extrabold uppercase bg-slate-900/20 px-2 py-0.5 rounded-full select-none">
                      {wagon.name}
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          {/* Floating dynamic guiding speech bubble */}
          <div className="bg-white/95 border-t border-pink-100 px-6 py-4 flex flex-col sm:flex-row items-center gap-4 rounded-[2rem] z-20 shadow-lg mt-auto">
            <div className="shrink-0 scale-90 sm:scale-100 flex items-center relative select-none">
              <motion.div
                animate={isParadeActive ? {
                  scale: [1, 1.25, 0.95, 1],
                  rotate: [0, -10, 10, 0],
                  y: [0, -15, 0]
                } : {
                  y: [0, -5, 0]
                }}
                transition={isParadeActive ? {
                  duration: 1.2
                } : {
                  repeat: Infinity,
                  duration: 3.2,
                  ease: 'easeInOut'
                }}
              >
                <Mascot customization={customization} size="sm" />
              </motion.div>
            </div>

            <div className="flex-1 text-left">
              <span className="text-[9px] font-black tracking-widest text-pink-600 uppercase block mb-0.5">
                PARADE PILOT CHIEF
              </span>
              <div className="text-xs sm:text-sm font-black text-pink-905 italic leading-relaxed">
                "{mascotBubble}"
              </div>
            </div>
          </div>

        </div>

        {/* BOTTOM ACTIVE PANEL: Interactive Toys shelf selection */}
        <div className="w-full bg-white/70 border-4 border-pink-300/40 rounded-[2.5rem] p-4 max-w-4xl shadow-md flex flex-col gap-2 z-15">
          
          <div className="flex justify-between items-center px-1">
            <span className="text-pink-700 font-black text-xs sm:text-sm tracking-widest uppercase flex items-center gap-1.5">
              🎁 DRAG A TOY ONTO THE GLOWING WAGON, OR TAP IT!
            </span>
            <span className="text-[10px] text-pink-500 font-extrabold uppercase tracking-widest select-none">
              Drag & Drop or click
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-9 gap-2 w-full mt-1">
            {TOY_OPTIONS.map((toy) => {
              const IsAlreadyPlaced = WAGONS.some(w => wagonPlacements[w.id]?.id === toy.id);
              const isWiggling = wigglingToyId === toy.id;
              const isCurrentlyDragged = draggingToyId === toy.id;

              return (
                <motion.button
                  key={toy.id}
                  onClick={(e) => handleSelectToy(toy, e)}
                  
                  // Interactive drag & drop properties
                  drag={!IsAlreadyPlaced && !isParadeActive && !showGrandPrize && !showTutorial}
                  dragConstraints={levelContainerRef}
                  dragElastic={0.25}
                  dragMomentum={false}
                  dragSnapToOrigin={true}
                  onDragStart={() => {
                    playSound('CLICK');
                    setDraggingToyId(toy.id);
                  }}
                  onDragEnd={(e, info) => handleDragEnd(e, info, toy)}

                  whileHover={IsAlreadyPlaced ? {} : { scale: 1.1, y: -3 }}
                  whileTap={IsAlreadyPlaced ? {} : { scale: 0.95 }}
                  animate={isWiggling ? {
                    x: [-8, 8, -8, 8, 0],
                    rotate: [-3, 3, -3, 3, 0]
                  } : isCurrentlyDragged ? {
                    scale: 1.25,
                    zIndex: 100,
                    boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)'
                  } : {}}
                  transition={{ duration: 0.5 }}
                  className={`p-3 border-2 border-b-4 rounded-2xl text-center flex flex-col items-center justify-center gap-1.5 shadow-md select-none focus:outline-none transition-all duration-300 min-h-[90px]
                    ${IsAlreadyPlaced ? 'opacity-25 pointer-events-none scale-90 saturate-50' : 'cursor-grab active:cursor-grabbing hover:shadow-lg'}
                    ${isCurrentlyDragged ? 'z-[100] ring-4 ring-pink-550/40' : ''}
                    ${toy.colorClass}`}
                >
                  <span className="text-3xl filter drop-shadow-sm select-none">
                    {toy.emoji}
                  </span>
                  
                  <span className="text-[8px] font-black uppercase tracking-wide leading-none text-center">
                    {toy.name}
                  </span>
                </motion.button>
              );
            })}
          </div>

        </div>

        {/* Grand Prize Success Overlay Modal */}
        {showGrandPrize && (
          <div className="absolute inset-0 bg-fuchsia-950/40 backdrop-blur-[2.5px] flex flex-col items-center justify-center text-center z-50 pointer-events-none">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white border-4 border-fuchsia-400 p-6 rounded-[2.5rem] shadow-2xl pointer-events-auto flex flex-col items-center max-w-sm mx-4 text-slate-800"
            >
              <motion.div
                animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.15, 1] }}
                transition={{ repeat: Infinity, duration: 3 }}
                className="w-16 h-16 rounded-full bg-gradient-to-r from-pink-400 to-indigo-505 border-2 border-white flex items-center justify-center shadow-md mb-3 text-3xl select-none"
              >
                🏆
              </motion.div>
              
              <h3 className="text-xl font-black text-fuchsia-600 uppercase tracking-widest leading-none">
                Parade Champion!
              </h3>
              
              <p className="text-slate-600 text-xs font-semibold mt-2.5 leading-relaxed">
                Golden accolades, little chief! All the lovely animals are ready for the festival with their shape toys. Excellent team work! ⭐
              </p>
              
              <div className="mt-3.5 p-3 bg-fuchsia-50 border border-fuchsia-250 rounded-2xl text-center flex flex-col items-center relative w-full mb-1">
                <span className="text-3xl select-none mb-1">🚙 Parade Badge</span>
                <span className="text-[10px] font-black tracking-widest uppercase text-fuchsia-700">
                  "CHIEF SHAPE PARADE MASTER"
                </span>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={claimMedalReward}
                className="mt-4 bg-gradient-to-r from-pink-500 to-indigo-500 text-white font-black text-xs tracking-widest uppercase px-6 py-3 rounded-2xl border-2 border-white shadow-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                Claim Grand Ribbon <Trophy className="w-4 h-4 ml-0.5" />
              </motion.button>
            </motion.div>
          </div>
        )}

      </div>

      {/* 🔮 Interactive Tutorial Overlay Dialog */}
      <AnimatePresence>
        {showTutorial && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-[100] text-slate-800 animate-fade-in">
            <motion.div
              initial={{ scale: 0.9, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 120 }}
              className="bg-white border-4 border-pink-400 p-6 rounded-[2.5rem] shadow-2xl max-w-lg w-full relative flex flex-col items-center"
            >
              {/* Manual cancel button */}
              <button 
                onClick={() => {
                  playSound('CLICK');
                  setShowTutorial(false);
                  onMarkTutorialShown('geometry-level-5');
                }}
                className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer text-sm shadow-sm border border-slate-200/50"
              >
                ✕
              </button>

              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-pink-400 to-amber-300 border-2 border-white flex items-center justify-center shadow-lg mb-3 text-4xl select-none">
                🚂💨
              </div>

              <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-indigo-650 uppercase tracking-wide text-center leading-none">
                Shape Toy Parade!
              </h3>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1.5 text-center leading-none">
                Chief Pilot Training Guide
              </p>

              {/* Training Steps List */}
              <div className="w-full flex flex-col gap-3.5 my-5 text-left">
                
                {/* Step 1 */}
                <div className="flex gap-3 bg-pink-50/70 border border-pink-100 p-3 rounded-2xl items-start">
                  <span className="text-3xl select-none shrink-0" role="img" aria-label="Target">🎯</span>
                  <div>
                    <h4 className="text-xs font-black text-pink-700 uppercase tracking-wider leading-none">
                      1. Spot the Active Wagon!
                    </h4>
                    <p className="text-slate-600 text-[11px] mt-1 font-semibold leading-relaxed">
                      Look closely at the train! The active wagon is crowned with a bouncing finger <span className="font-extrabold text-pink-600">"👇 LOAD HERE!"</span> and has glowing, pulsing <span className="font-extrabold text-pink-500 font-mono">pink borders</span>.
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex gap-3 bg-amber-50/70 border border-amber-100 p-3 rounded-2xl items-start">
                  <span className="text-3xl select-none shrink-0" role="img" aria-label="Donut">🍩</span>
                  <div>
                    <h4 className="text-xs font-black text-amber-700 uppercase tracking-wider leading-none">
                      2. Match shapes on the shelf!
                    </h4>
                    <p className="text-slate-600 text-[11px] mt-1 font-semibold leading-relaxed">
                      Check what shape that wagon needs (such as <span className="font-extrabold text-[#d946ef]">circle 🔴</span>). Search the bottom toy cabinet to find a toy with the matching shape outlines!
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex gap-3 bg-indigo-50/70 border border-indigo-100 p-3 rounded-2xl items-start">
                  <span className="text-3xl select-none shrink-0" role="img" aria-label="Wagon load">🫳</span>
                  <div>
                    <h4 className="text-xs font-black text-indigo-700 uppercase tracking-wider leading-none">
                      3. Drag to Wagon or Quick Tap!
                    </h4>
                    <p className="text-slate-600 text-[11px] mt-1 font-semibold leading-relaxed">
                      <span className="font-black text-indigo-600">Drag & Drop</span> the matching toy card directly onto the active wagon's cargo box, OR simply <span className="font-black text-indigo-600">Tap</span> the toy to load it in immediately!
                    </p>
                  </div>
                </div>

              </div>

              {/* Mascot Bubble */}
              <div className="flex items-center gap-3 bg-slate-50 border border-dashed border-slate-200 p-3 rounded-2xl w-full mb-5">
                <div className="shrink-0 scale-75">
                  <Mascot customization={customization} size="sm" />
                </div>
                <p className="text-[11px] font-semibold text-slate-600 italic">
                  "I'll help you along! Let's matching-load all 3 animal carts to kick off our festival celebration parade together!"
                </p>
              </div>

              {/* Ready Trigger button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  playSound('CELEBRATE');
                  setShowTutorial(false);
                  onMarkTutorialShown('geometry-level-5');
                }}
                className="bg-gradient-to-r from-pink-500 via-fuchsia-500 to-indigo-500 text-white font-black text-xs tracking-widest uppercase px-6 py-3.5 rounded-2xl border-2 border-white shadow-xl flex items-center gap-2 cursor-pointer"
              >
                Let's Load wagons! 🚂💨
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
