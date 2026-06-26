import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, Star, Sparkles, HelpCircle, Trophy, RotateCcw } from 'lucide-react';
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

interface TrainCargoItem {
  id: string;
  emoji: string;
  name: string;
  category: 'animals' | 'food' | 'shapes' | 'toys';
  colorRef: string;
}

interface TrainWagon {
  id: 'animals' | 'food' | 'shapes' | 'toys';
  emoji: string;
  title: string;
  accentText: string;
  bgColor: string;
  borderColor: string;
}

const CARGO_ITEMS: TrainCargoItem[] = [
  { id: 'u1', emoji: '🦁', name: 'Cute Lion', category: 'animals', colorRef: 'from-amber-100 to-amber-205' },
  { id: 'u2', emoji: '🍔', name: 'Hot Burger', category: 'food', colorRef: 'from-orange-100 to-amber-100' },
  { id: 'u3', emoji: '⭐', name: 'Yellow Star', category: 'shapes', colorRef: 'from-yellow-50 to-yellow-200' },
  { id: 'u4', emoji: '🧸', name: 'Plush Bear', category: 'toys', colorRef: 'from-amber-100 to-orange-100' },
  { id: 'u5', emoji: '🐼', name: 'Baby Panda', category: 'animals', colorRef: 'from-slate-100 to-zinc-200' },
  { id: 'u6', emoji: '🍎', name: 'Red Apple', category: 'food', colorRef: 'from-rose-100 to-rose-200' },
  { id: 'u7', emoji: '⭕', name: 'Pink Circle', category: 'shapes', colorRef: 'from-pink-100 to-pink-200' },
  { id: 'u8', emoji: '🚗', name: 'Toy Sedan', category: 'toys', colorRef: 'from-indigo-100 to-sky-200' },
];

const WAGONS: TrainWagon[] = [
  { id: 'animals', emoji: '🦁🐼', title: 'Animals', accentText: 'text-amber-800', bgColor: 'bg-amber-100/60', borderColor: 'border-amber-400' },
  { id: 'food', emoji: '🍔🍎', title: 'Healthy Food', accentText: 'text-rose-800', bgColor: 'bg-rose-50', borderColor: 'border-rose-400' },
  { id: 'shapes', emoji: '⭐⭕', title: 'Shapes', accentText: 'text-yellow-800', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-400' },
  { id: 'toys', emoji: '🧸🚗', title: 'Fun Toys', accentText: 'text-sky-850', bgColor: 'bg-sky-50', borderColor: 'border-sky-450' },
];

export const ToySortingLevel5: React.FC<LevelProps> = ({
  onComplete,
  onExit,
  shownTutorials,
  onMarkTutorialShown,
  customization,
}) => {
  const { playSound } = useSound();
  const [solvedCargoIds, setSolvedCargoIds] = useState<string[]>([]);
  const [selectedCargo, setSelectedCargo] = useState<TrainCargoItem | null>(null);
  const [wigglingCargoId, setWigglingCargoId] = useState<string | null>(null);
  const [puffingSmoke, setPuffingSmoke] = useState<boolean>(false);
  const [isTrainDeparting, setIsTrainDeparting] = useState<boolean>(false);

  const [showTutorial, setShowTutorial] = useState(!shownTutorials.includes('toy-sorting-level-5'));
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [bubbleText, setBubbleText] = useState('Choo Choo! 🚂 The magical classification train is here! Label each commodity wagon. Tap a cargo box, then tap its wagon!');

  const remainingCargo = CARGO_ITEMS.filter(c => !solvedCargoIds.includes(c.id));

  const handleSelectCargo = (cargo: TrainCargoItem) => {
    playSound('CLICK');
    setSelectedCargo(cargo);
    setBubbleText(`We have a ${cargo.emoji} ${cargo.name}! Which wagon should transport this cargo? Tap a wagon below!`);
  };

  const handleWagonClick = (wagonId: 'animals' | 'food' | 'shapes' | 'toys') => {
    if (!selectedCargo) {
      playSound('WRONG');
      setBubbleText("Oops! Tap an inventory box first, then find its wagon!");
      return;
    }

    if (selectedCargo.category === wagonId) {
      // Success
      playSound('CORRECT');
      playSound('POP');
      setPuffingSmoke(true);
      setTimeout(() => setPuffingSmoke(false), 900);

      const newSolved = [...solvedCargoIds, selectedCargo.id];
      setSolvedCargoIds(newSolved);

      confetti({
        particleCount: 25,
        spread: 35,
        colors: ['#38bdf8', '#fb7185', '#34d399', '#fbbf24']
      });

      setBubbleText(`Chug chug! Yes! The ${selectedCargo.emoji} fits the ${wagonId.toUpperCase()} wagon! Engine whistles! 🚂💨`);
      setSelectedCargo(null);

      if (newSolved.length === CARGO_ITEMS.length) {
        // Grand Final train departure trigger
        setTimeout(() => {
          playSound('CELEBRATE');
          setIsTrainDeparting(true);
          setBubbleText("WOW! All wagons are loaded! The train whistles happily and marches off to classification town! 🚂🚓🍔");
          
          confetti({
            particleCount: 80,
            spread: 60,
          });

          // Wait for train animation to finish, then show Grand Badge Modal
          setTimeout(() => {
            setShowRewardModal(true);
            confetti({
              particleCount: 150,
              spread: 100,
              origin: { y: 0.55 }
            });
          }, 2500);

        }, 1200);
      }
    } else {
      playSound('WRONG');
      setWigglingCargoId(selectedCargo.id);
      setBubbleText(`Ooh! Does the ${selectedCargo.emoji} go in the ${wagonId} wagon? Let's check its classification! 🧐`);
      setTimeout(() => setWigglingCargoId(null), 600);
    }
  };

  const handleRestart = () => {
    playSound('CLICK');
    setSolvedCargoIds([]);
    setSelectedCargo(null);
    setIsTrainDeparting(false);
    setShowRewardModal(false);
    setBubbleText('Train back at the station! Ready to sort another locomotive supply? 🚂🐼🍎');
  };

  const claimReward = () => {
    playSound('CELEBRATE');
    onComplete(3);
  };

  const progressPercent = Math.min(100, Math.floor((solvedCargoIds.length / CARGO_ITEMS.length) * 100));

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-amber-50 via-sky-100/40 to-emerald-100 flex flex-col items-center p-4 select-none overflow-hidden font-sans">
      
      {/* Playroom elements */}
      <div className="absolute top-[8%] left-[8%] text-7xl opacity-30 select-none pointer-events-none animate-bounce-slow">☁️</div>
      <div className="absolute top-[12%] right-[12%] text-6xl opacity-35 select-none pointer-events-none">☀️</div>
      <div className="absolute bottom-[20%] left-[4%] text-6xl opacity-20 select-none pointer-events-none animate-pulse">🧸</div>
      <div className="absolute bottom-[10%] right-[6%] text-7xl opacity-30 select-none pointer-events-none">🌳</div>

      {/* Navigation HUD */}
      <div className="w-full max-w-5xl flex justify-between items-center z-40 mb-2">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onExit}
          className="bg-white/90 hover:bg-white p-3.5 rounded-3xl text-slate-705 flex items-center justify-center border-2 border-sky-200 transition-all cursor-pointer shadow-md"
        >
          <ArrowLeft className="w-6 h-6" />
        </motion.button>

        <div className="flex-1 max-w-xs mx-4">
          <div className="text-center text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#0284c7] mb-1">
            🚂 Classifying Train Progress
          </div>
          <ProgressBar progress={progressPercent} color="bg-gradient-to-r from-teal-305 via-sky-500 to-amber-300 shadow-[0_0_10px_rgba(2,132,199,0.35)]" />
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => { playSound('CLICK'); setShowTutorial(true); }}
            className="bg-white px-3.5 py-2 rounded-2xl text-sky-600 border border-sky-200 transition-all cursor-pointer shadow-sm font-black text-xs sm:text-sm flex items-center gap-1"
          >
            <HelpCircle className="w-4 h-4" /> Help
          </motion.button>
          
          <motion.button
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.4 }}
            onClick={handleRestart}
            className="bg-white p-2 sm:p-2.5 rounded-2xl text-slate-705 border border-sky-200 shadow-sm"
          >
            <RotateCcw className="w-5 h-5" />
          </motion.button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="flex-1 w-full max-w-5xl flex flex-col justify-between gap-4 z-10 py-2">
        
        {/* Banner */}
        <div className="text-center p-3 bg-white/80 border border-sky-200 rounded-3xl shadow-sm backdrop-blur-sm">
          <h2 className="text-xl sm:text-2xl font-black text-[#0284c7] tracking-wide uppercase">
            🚂 Level 5 — Toy Train Classification
          </h2>
          <p className="text-slate-500 text-xs font-semibold mt-0.5">
            Help match cute animals, healthy food, shapes, and toy parts to the corresponding train carriages!
          </p>
        </div>

        {/* Sandbox board */}
        <div className="w-full bg-white/65 min-h-[190px] sm:min-h-[220px] rounded-[2.5rem] border-4 border-white shadow-xl p-4 flex flex-col justify-between relative overflow-hidden">
          
          <div className="absolute inset-0 bg-[radial-gradient(#0284c7_0.4px,transparent_0.4px)] [background-size:16px_16px] opacity-[0.05] pointer-events-none" />

          {/* Cargo items pool */}
          <div className="flex flex-wrap justify-center items-center gap-4 py-4 min-h-[110px]">
            <AnimatePresence>
              {remainingCargo.length > 0 ? (
                remainingCargo.map((cargo) => {
                  const isSelected = selectedCargo?.id === cargo.id;
                  const isWiggling = wigglingCargoId === cargo.id;

                  return (
                    <motion.button
                      key={cargo.id}
                      onClick={() => handleSelectCargo(cargo)}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={isWiggling ? {
                        x: [-6, 6, -6, 6, 0],
                        scale: 1.05
                      } : isSelected ? {
                        scale: 1.25,
                        borderColor: '#0284c7',
                        boxShadow: '0 10px 15px -3px rgba(2,132,199,0.25)',
                      } : {
                        scale: 1,
                        y: [0, -3, 0],
                      }}
                      exit={{ scale: 0.1, y: 120, opacity: 0 }}
                      transition={isSelected || isWiggling ? { duration: 0.5 } : {
                        y: { repeat: Infinity, duration: 2.1 + Math.random() * 2, ease: "easeInOut" }
                      }}
                      className={`relative px-4 py-3 border-2 border-b-4 rounded-2xl flex flex-col items-center justify-center bg-gradient-to-b ${cargo.colorRef} cursor-pointer transition-all w-24 sm:w-28 shadow-sm`}
                    >
                      {isSelected && (
                        <div className="absolute inset-[-4px] rounded-2xl border-2 border-dashed border-sky-500 animate-pulse pointer-events-none" />
                      )}

                      <span className="text-4xl filter drop-shadow-md select-none">{cargo.emoji}</span>
                      <span className="text-[10px] font-black text-slate-705 tracking-wide mt-1.5 uppercase leading-none">{cargo.name}</span>
                    </motion.button>
                  );
                })
              ) : (
                <div className="text-center font-black py-6 text-sky-850 animate-pulse text-lg uppercase flex flex-col items-center gap-2">
                  <span>🚂 Full Cargo Registered! 🚂</span>
                  <span className="text-xs text-slate-500 font-bold">Steam engine pressure built to maximum!</span>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Prompting guide box */}
          <div className="bg-white/95 border border-sky-100 rounded-[2rem] p-3 flex items-center gap-3 shadow-md z-10 select-none">
            <div className="shrink-0 scale-90 sm:scale-100 relative">
              <Mascot customization={customization} size="sm" />
              {puffingSmoke && (
                <motion.div
                  initial={{ scale: 0.1, opacity: 1, y: 0 }}
                  animate={{ scale: 2, opacity: 0, y: -45, x: 10 }}
                  transition={{ duration: 0.8 }}
                  className="absolute -top-10 -right-4 text-3xl select-none"
                >
                  💭💨
                </motion.div>
              )}
            </div>
            <div className="flex-1 text-left">
              <span className="text-[9px] font-black tracking-widest text-[#0284c7] uppercase block">LOCOMOTIVE SUPERINTENDENT</span>
              <div className="text-xs sm:text-sm font-black text-slate-800 italic leading-snug">
                "{bubbleText}"
              </div>
            </div>
          </div>

        </div>

        {/* Train Tracks Rails and Wagon Cargo Display */}
        <div className="relative py-4 overflow-hidden min-h-[160px] bg-slate-900/5 rounded-3xl border-2 border-b-4 border-slate-300">
          
          {/* Rails representation */}
          <div className="absolute bottom-[28%] left-0 right-0 h-3 bg-gradient-to-r from-amber-800 via-amber-900 to-amber-705 border-b border-black" />
          <div className="absolute bottom-[24%] left-0 right-0 h-1 border-t-2 border-dashed border-zinc-400" />

          {/* Locomotive Train Engine wagon and target wagons */}
          <motion.div
            animate={isTrainDeparting ? {
              x: [0, 1100],
              transition: { duration: 2.8, ease: "easeIn" }
            } : {
              x: 0,
            }}
            className="flex items-end gap-2 pl-4 max-w-full"
          >
            {/* The Locomotive Steam Engine Head */}
            <div className="shrink-0 flex flex-col items-center justify-end relative h-[140px] w-24">
              
              {/* Steaming chimney animations */}
              {puffingSmoke && (
                <div className="absolute top-2 left-[50%] -translate-x-1/2 flex flex-col gap-1">
                  <motion.span
                    initial={{ y: 0, opacity: 1, scale: 0.5 }}
                    animate={{ y: -30, opacity: 0, scale: 1.5 }}
                    className="text-xl"
                  >
                    💭
                  </motion.span>
                </div>
              )}
              
              <div className="text-6xl filter drop-shadow-md pb-2 select-none">🚂</div>
              <div className="bg-slate-800 text-[10px] text-sky-400 font-extrabold uppercase px-1.5 py-0.5 rounded border border-slate-600 mb-1 leading-none">
                LOKO #5
              </div>
            </div>

            {/* Target Wagons Group */}
            <div className="flex gap-2 flex-1">
              {WAGONS.map((wagon) => {
                const isSelectedGoal = selectedCargo !== null;
                return (
                  <motion.button
                    key={wagon.id}
                    onClick={() => handleWagonClick(wagon.id)}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    className={`p-3 border-2 border-b-6 rounded-2xl flex flex-col items-center justify-center gap-1 ${wagon.bgColor} ${wagon.borderColor} transition-all shadow-md cursor-pointer w-24 sm:w-28 relative`}
                  >
                    <div className="text-4xl filter drop-shadow-sm select-none">{wagon.emoji}</div>
                    
                    <h3 className={`text-[10px] font-black ${wagon.accentText} uppercase tracking-wider leading-none text-center block w-full truncate`}>
                      {wagon.title}
                    </h3>
                    
                    <span className="text-[8px] font-bold text-slate-400 uppercase leading-none mt-0.5">Wagon</span>
                    
                    {/* Visual target halo */}
                    {isSelectedGoal && (
                      <div className="absolute inset-[-3px] rounded-2xl border-2 border-dashed border-sky-400 animate-pulse pointer-events-none" />
                    )}
                  </motion.button>
                );
              })}
            </div>

          </motion.div>
        </div>

      </div>

      {/* Grand Completion Trophy Sticker Modal */}
      <AnimatePresence>
        {showRewardModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white border-4 border-sky-400 p-6 rounded-[3rem] shadow-2xl flex flex-col items-center text-center max-w-sm w-full relative"
            >
              <div className="text-7xl mb-1 animate-bounce">🏆🚂🎉</div>
              <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-505 to-indigo-600 uppercase tracking-widest text-center leading-none">
                Master Sorter!
              </h3>
              <p className="text-slate-600 text-xs font-semibold mt-2 leading-relaxed">
                Congratulations! You classified all toys, foods, animals, and shapes perfectly. You have unlocked the ultimate prize!
              </p>

              {/* Master Medal Reward Showcase */}
              <div className="my-5 p-4 bg-gradient-to-r from-sky-50 to-amber-50 border-2 border-dashed border-sky-200 rounded-3xl w-full flex flex-col items-center shadow-inner relative">
                <div className="p-3 bg-amber-400 rounded-full shadow-lg border-4 border-white flex items-center justify-center w-24 h-24 text-5xl select-none animate-pulse">
                  🏆
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-600 mt-2.5">
                  "MASTER TOY SORTER BADGE"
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
                className="bg-gradient-to-r from-sky-500 to-indigo-650 text-white font-black text-xs tracking-widest uppercase px-6 py-3.5 rounded-2xl border-2 border-white shadow-xl inline-flex items-center gap-1 cursor-pointer"
              >
                Conclude Playtime! <Trophy className="w-4 h-4 ml-0.5" />
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Tutorial Overlay */}
      <AnimatePresence>
        {showTutorial && (
          <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white border-4 border-sky-400 p-6 rounded-[2.5rem] shadow-2xl max-w-sm w-full relative flex flex-col items-center text-center"
            >
              <button 
                onClick={() => { playSound('CLICK'); setShowTutorial(false); onMarkTutorialShown('toy-sorting-level-5'); }}
                className="absolute top-4 right-4 bg-slate-100 text-slate-700 w-8 h-8 rounded-full border border-slate-200 cursor-pointer font-black"
              >
                ✕
              </button>

              <div className="text-5xl mb-2 animate-bounce">🚂🥩🐯</div>
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-wider">Locomotive Sorting Guide</h3>
              <p className="text-slate-500 text-[10px] font-black tracking-wider uppercase mt-1 leading-none">Level 5 Tutorial</p>

              <div className="my-4 text-left w-full flex flex-col gap-3">
                <div className="flex gap-2.5 items-start">
                  <span className="text-2xl">☝️</span>
                  <p className="text-[11px] text-slate-600 font-semibold leading-relaxed">
                    <span className="font-extrabold text-sky-600">Tap a cargo box</span> (such as baby panda 🐼 or hamburger 🍔) to select it!
                  </p>
                </div>
                <div className="flex gap-2.5 items-start">
                  <span className="text-2xl">🚂</span>
                  <p className="text-[11px] text-slate-600 font-semibold leading-relaxed">
                    <span className="font-extrabold text-sky-600">Tap its corresponding Wagon</span> (e.g., Hamburger goes to Food wagon, cute lion goes to Animals wagon). Feed the locomotive engines safely!
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { playSound('CELEBRATE'); setShowTutorial(false); onMarkTutorialShown('toy-sorting-level-5'); }}
                className="bg-gradient-to-r from-sky-500 to-indigo-650 text-white font-black text-xs tracking-widest uppercase px-6 py-3 rounded-2xl border-2 border-white shadow-md cursor-pointer"
              >
                Mount the Train! 🚂💨
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
