import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, HelpCircle, RotateCcw, Star } from 'lucide-react';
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
  triggerParticleBurst?: (color: string) => void;
}

interface TrainWagon {
  id: string;
  color: string;
  emoji: string;
  name: string;
  bgClass: string;
  borderClass: string;
}

interface RoundConfig {
  patternName: string;
  sequence: TrainWagon[];
  answer: TrainWagon;
  options: TrainWagon[];
  mascotGreeting: string;
}

const COLOR_WAGONS: Record<string, TrainWagon> = {
  red: { id: 'w_red', color: 'red', emoji: '🍓', name: 'Strawberry', bgClass: 'from-rose-450 via-rose-400 to-rose-300', borderClass: 'border-rose-400' },
  blue: { id: 'w_blue', color: 'blue', emoji: '🫐', name: 'Blueberry', bgClass: 'from-sky-500 via-sky-450 to-sky-305', borderClass: 'border-sky-450' },
  yellow: { id: 'w_yellow', color: 'yellow', emoji: '🍋', name: 'Lemon', bgClass: 'from-amber-450 via-amber-400 to-yellow-300', borderClass: 'border-amber-400' },
  green: { id: 'w_green', color: 'green', emoji: '🍏', name: 'Apple', bgClass: 'from-emerald-500 via-emerald-400 to-emerald-300', borderClass: 'border-emerald-400' },
};

const ROUNDS_DATA: RoundConfig[] = [
  {
    patternName: 'Red - Blue Chugger (AB)',
    sequence: [COLOR_WAGONS.red, COLOR_WAGONS.blue, COLOR_WAGONS.red, COLOR_WAGONS.blue],
    answer: COLOR_WAGONS.red,
    options: [COLOR_WAGONS.red, COLOR_WAGONS.yellow, COLOR_WAGONS.green],
    mascotGreeting: "Choo-choo! 🚂 Tap the yellow blinking empty wagon slot directly on the tracks to couple our next car!"
  },
  {
    patternName: 'Yellow - Green Sun (AB)',
    sequence: [COLOR_WAGONS.yellow, COLOR_WAGONS.green, COLOR_WAGONS.yellow, COLOR_WAGONS.green],
    answer: COLOR_WAGONS.yellow,
    options: [COLOR_WAGONS.blue, COLOR_WAGONS.yellow, COLOR_WAGONS.red],
    mascotGreeting: "Splendid coupler work! Follow the sequence: Lemon 🍋, Apple 🍏, Lemon 🍋, Apple 🍏... Tap the empty space and complete!"
  },
  {
    patternName: 'Red - Red - Blue Train (AAB)',
    sequence: [COLOR_WAGONS.red, COLOR_WAGONS.red, COLOR_WAGONS.blue, COLOR_WAGONS.red, COLOR_WAGONS.red],
    answer: COLOR_WAGONS.blue,
    options: [COLOR_WAGONS.green, COLOR_WAGONS.yellow, COLOR_WAGONS.blue],
    mascotGreeting: "A magical double chugger pattern! Strawberry, Strawberry, Blueberry! Strawberry, Strawberry... which wagon couples next? 🍓🍓"
  }
];

export const PatternPlayLevel1: React.FC<LevelProps> = ({
  onComplete,
  onExit,
  shownTutorials,
  onMarkTutorialShown,
  customization,
  triggerParticleBurst,
}) => {
  const { playSound } = useSound();
  const [roundIdx, setRoundIdx] = useState(0);
  const currentRound = ROUNDS_DATA[roundIdx];

  const [wrongOptionId, setWrongOptionId] = useState<string | null>(null);
  const [completedSequence, setCompletedSequence] = useState<TrainWagon[]>(currentRound.sequence);
  const [hasSolvedRound, setHasSolvedRound] = useState(false);
  const [showTutorial, setShowTutorial] = useState(!(shownTutorials || []).includes('pattern-play-l1-tutorial'));
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);

  // Animation support for rolling in correct item
  const [rollingWagon, setRollingWagon] = useState<TrainWagon | null>(null);

  const [mascotBubble, setMascotBubble] = useState(currentRound.mascotGreeting);

  // Play realistic train horn sound on mistake
  const synthTrainHorn = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc1.frequency.setValueAtTime(320, ctx.currentTime);
      osc2.frequency.setValueAtTime(388, ctx.currentTime);
      
      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
      
      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 0.8);
      osc2.stop(ctx.currentTime + 0.8);
    } catch (e) {}
  };

  const handleOptionTap = (wagon: TrainWagon) => {
    if (hasSolvedRound) return;

    if (wagon.color === currentRound.answer.color) {
      playSound('CORRECT');
      setHasSolvedRound(true);
      setOptionsOpen(false);
      setRollingWagon(wagon);

      // Append connected wagon after rolling animation sequence completes
      setTimeout(() => {
        setCompletedSequence([...currentRound.sequence, currentRound.answer]);
        setRollingWagon(null);
      }, 1000);

      setMascotBubble("Wow! Look at that lovely wagon roll and snap into place perfectly! Complete train lock! 🚂💖");
      
      if (triggerParticleBurst) {
        triggerParticleBurst(wagon.color);
      } else {
        confetti({
          particleCount: 50,
          spread: 80,
          origin: { y: 0.5 },
          colors: ['#60a5fa', '#f43f5e', '#fbbf24', '#34d399']
        });
      }

      setTimeout(() => {
        playSound('UNLOCK');
      }, 500);

      // Advance round
      setTimeout(() => {
        if (roundIdx < ROUNDS_DATA.length - 1) {
          const nextRoundIdx = roundIdx + 1;
          setRoundIdx(nextRoundIdx);
          setCompletedSequence(ROUNDS_DATA[nextRoundIdx].sequence);
          setHasSolvedRound(false);
          setMascotBubble(ROUNDS_DATA[nextRoundIdx].mascotGreeting);
        } else {
          playSound('CELEBRATE');
          setShowRewardModal(true);
        }
      }, 3500);

    } else {
      // Wrong tap
      synthTrainHorn(); // Creative horn sound
      playSound('WRONG');
      setWrongOptionId(wagon.id);
      setMascotBubble("HOO-TOOT! 🚂 That wagon structure doesn't match! Let's watch it roll away or try another color!");
      setTimeout(() => {
        setWrongOptionId(null);
      }, 1000);
    }
  };

  const handleRestart = () => {
    playSound('CLICK');
    setRoundIdx(0);
    setCompletedSequence(ROUNDS_DATA[0].sequence);
    setHasSolvedRound(false);
    setShowRewardModal(false);
    setOptionsOpen(false);
    setRollingWagon(null);
    setErrorsCount(0);
    setMascotBubble(ROUNDS_DATA[0].mascotGreeting);
  };

  const [errorsCount, setErrorsCount] = useState(0);

  const claimReward = () => {
    playSound('CELEBRATE');
    onComplete(3);
  };

  const progressPercent = Math.min(100, Math.floor(((roundIdx + (hasSolvedRound ? 1 : 0)) / ROUNDS_DATA.length) * 100));

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-[#e0f1fe] via-pink-50 to-[#f0fdfa] flex flex-col items-center p-4 select-none overflow-hidden font-sans">
      
      {/* Background Ornaments */}
      <div className="absolute top-[4%] left-[10%] text-5xl opacity-30 pointer-events-none animate-bounce-slow">☁️</div>
      <div className="absolute top-[12%] right-[10%] text-5xl opacity-40 pointer-events-none animate-pulse">🎈</div>
      <div className="absolute bottom-[25%] left-[4%] text-4xl opacity-20 pointer-events-none">✨</div>
      <div className="absolute bottom-[22%] right-[5%] text-5xl opacity-25 pointer-events-none">🌞</div>

      {/* Top HUD */}
      <div className="w-full max-w-4xl flex justify-between items-center z-40 mb-3">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onExit}
          className="bg-white hover:bg-slate-50 p-3 rounded-2xl text-slate-700 flex items-center justify-center border-2 border-sky-100 transition-all cursor-pointer shadow-md"
          id="btn-back-pattern-l1"
        >
          <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </motion.button>

        <div className="flex-1 max-w-xs mx-4 sm:mx-8">
          <div className="text-center text-[10px] sm:text-xs font-black uppercase tracking-wider text-sky-700 mb-1 leading-none">
            🚂 Train Coupler Success
          </div>
          <ProgressBar 
            progress={progressPercent} 
            color="bg-gradient-to-r from-emerald-400 via-sky-400 to-indigo-400 shadow-[0_0_12px_rgba(56,189,248,0.3)]" 
          />
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { playSound('CLICK'); setShowTutorial(true); }}
            className="bg-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-sky-700 border border-sky-100 transition-all cursor-pointer shadow-sm font-black text-xs sm:text-sm flex items-center gap-1"
            id="btn-help-pattern-l1"
          >
            Help
          </motion.button>
          
          <motion.button
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.4 }}
            onClick={handleRestart}
            className="bg-white p-2.5 rounded-xl text-slate-700 border border-sky-100 shadow-sm cursor-pointer"
            id="btn-reset-pattern-l1"
          >
            <RotateCcw className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 w-full max-w-4xl flex flex-col justify-between gap-4 z-10 py-1">
        
        <div className="text-center p-3.5 bg-white border border-sky-50 rounded-[2.2rem] shadow-sm">
          <div className="inline-block px-3 py-0.5 mb-1 bg-sky-50 border border-sky-150 rounded-full text-[9px] font-black uppercase tracking-wider text-sky-600">
            🚂 Toy Train World • Logic Sandbox
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-wide uppercase select-none leading-none">
            Toy Train Patterns
          </h2>
          <p className="text-stone-500 text-[11px] sm:text-xs font-extrabold mt-1.5 leading-none">
            Tap the empty pattern space directly to couple the correct train car!
          </p>
        </div>

        {/* Sandbox Board */}
        <div className="w-full bg-gradient-to-b from-[#e0f2fe]/40 to-[#e2e8f0]/40 min-h-[350px] sm:min-h-[400px] rounded-[3.2rem] border-4 border-dashed border-sky-200/90 shadow-lg p-5 flex flex-col justify-between items-center relative overflow-hidden z-10 gap-4">
          
          <div className="absolute top-3 left-6 text-[8px] sm:text-[9.5px] font-black text-sky-600 select-none tracking-widest uppercase">✨ Rainbow Tracks • Touch Hotspots</div>
          <div className="absolute top-3 right-6 text-[8px] sm:text-[9.5px] font-black text-indigo-500 select-none uppercase">ROUND {roundIdx + 1} / 3</div>

          <div className="w-full flex-1 flex flex-col justify-center items-center relative py-6">
            
            {/* Tracks */}
            <div className="absolute bottom-16 left-0 right-0 h-4 bg-gradient-to-r from-red-300 via-yellow-300 via-green-300 via-blue-300 to-purple-300 rounded-full shadow-inner opacity-70" />
            <div className="absolute bottom-12 left-0 right-0 h-3 bg-[#78350f] rounded-sm opacity-20" />

            <motion.div 
              animate={hasSolvedRound ? { x: [0, -10, 520] } : { x: 0 }} 
              transition={hasSolvedRound ? { duration: 3.2, ease: 'easeInOut', delay: 1.5 } : { duration: 0.5 }}
              className="flex items-end justify-center gap-1 sm:gap-2 relative z-10 select-none overflow-visible max-w-full"
            >
              {/* Locomotive Engine */}
              <motion.div 
                animate={{ y: [0, -4, 0] }}
                transition={{ repeat: Infinity, duration: 1.1, ease: "linear" }}
                className="w-16 h-20 sm:w-20 sm:h-24 bg-gradient-to-b from-sky-400 to-indigo-505 border-3 border-sky-305 rounded-2xl relative flex flex-col items-center justify-end p-2.5 shadow-md flex-shrink-0"
              >
                {/* Smoke */}
                <div className="absolute -top-4 left-6 w-4 h-6 bg-slate-600/50 rounded-full flex flex-col-reverse justify-start">
                  <motion.div 
                    animate={{ scale: [0.5, 1.4, 0.4], y: [-10, -32], opacity: [0.8, 0] }}
                    transition={{ repeat: Infinity, duration: 1.2 }}
                    className="absolute font-black text-xl select-none"
                  >
                    💨
                  </motion.div>
                </div>
                <div className="absolute -bottom-2.5 left-2 w-5 h-5 bg-stone-800 rounded-full border-2 border-white flex-shrink-0" />
                <div className="absolute -bottom-2.5 right-2 w-5 h-5 bg-stone-850 rounded-full border-2 border-white flex-shrink-0" />

                <div className="absolute inset-x-2 top-3 bottom-10 bg-[#e0f1fe] rounded-md flex items-center justify-center border border-sky-405">
                  <span className="text-xl">👩‍✈️</span>
                </div>
                <span className="text-[8px] sm:text-[9px] font-black text-white uppercase tracking-wider">CHUGGER</span>
              </motion.div>

              <div className="w-1.5 h-1.5 bg-stone-500 rounded-full my-auto flex-shrink-0" />

              {/* Already coupled static wagons */}
              {completedSequence.map((wagon, index) => (
                <React.Fragment key={`coupled-${index}`}>
                  <motion.div
                    animate={{ y: [0, -3, 0] }}
                    transition={{ repeat: Infinity, duration: 1 + index * 0.1, ease: 'easeInOut' }}
                    className={`w-14 h-16 sm:w-16 sm:h-18 rounded-[1.3rem] p-1 border-3 bg-gradient-to-t relative flex flex-col justify-between items-center shadow-sm select-none flex-shrink-0 ${wagon.borderClass} ${wagon.bgClass} text-white`}
                  >
                    <div className="absolute inset-x-0 top-0 h-[45%] bg-white/20 rounded-t-lg" />
                    <div className="flex-1 flex items-center justify-center">
                      <span className="text-2xl filter drop-shadow">{wagon.emoji}</span>
                    </div>
                    <span className="text-[7.5px] font-black uppercase tracking-widest text-sky-50 truncate w-full text-center mb-1">
                      CAR {index + 1}
                    </span>
                    <div className="absolute -bottom-2 left-1.5 w-4.5 h-4.5 bg-stone-800 rounded-full border border-white" />
                    <div className="absolute -bottom-2 right-1.5 w-4.5 h-4.5 bg-stone-800 rounded-full border border-white" />
                  </motion.div>
                  <div className="w-1.5 h-1.5 bg-stone-400 rounded-full my-auto flex-shrink-0" />
                </React.Fragment>
              ))}

              {/* Rolling Wagon correct animated connector */}
              <AnimatePresence>
                {rollingWagon && (
                  <motion.div
                    initial={{ x: 300, opacity: 0, scale: 0.8 }}
                    animate={{ x: 0, opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                    className={`w-14 h-16 sm:w-16 sm:h-18 rounded-[1.3rem] p-1 border-3 bg-gradient-to-t relative flex flex-col justify-between items-center shadow-md select-none flex-shrink-0 ${rollingWagon.borderClass} ${rollingWagon.bgClass} text-white`}
                  >
                    <div className="absolute inset-x-0 top-0 h-[45%] bg-white/20 rounded-t-lg" />
                    <div className="flex-1 flex items-center justify-center animate-bounce">
                      <span className="text-2xl filter drop-shadow">{rollingWagon.emoji}</span>
                    </div>
                    <span className="text-[7.5px] font-black uppercase text-center w-full mb-1">COUPLED</span>
                    <div className="absolute -bottom-2 left-1.5 w-4.5 h-4.5 bg-stone-800 rounded-full border border-white animate-spin-slow" />
                    <div className="absolute -bottom-2 right-1.5 w-4.5 h-4.5 bg-stone-800 rounded-full border border-white animate-spin-slow" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Dynamic click space hotspot */}
              <AnimatePresence>
                {!hasSolvedRound && !rollingWagon && (
                  <div className="relative shrink-0 select-none">
                    <div
                      className="w-14 h-16 sm:w-16 sm:h-18 rounded-[1.3rem] border-4 border-dashed border-yellow-400 bg-yellow-50/70 shadow-inner flex flex-col items-center justify-center relative select-none animate-pulse"
                    >
                      <span className="text-2xl text-yellow-500 font-black animate-bounce">❓</span>
                      <span className="text-[7px] font-black uppercase text-yellow-600 tracking-wider text-center mt-1 leading-none font-sans">
                        NEXT CAR
                      </span>

                      <div className="absolute -bottom-2 left-1.5 w-4 h-4 rounded-full border-2 border-dashed border-slate-350" />
                      <div className="absolute -bottom-2 right-1.5 w-4 h-4 rounded-full border-2 border-dashed border-slate-350" />
                    </div>
                  </div>
                )}
              </AnimatePresence>

            </motion.div>
          </div>

          {/* ANSWERS / OPTIONS CONTAINER PANEL */}
          {!hasSolvedRound && !rollingWagon && (
            <div className="w-full max-w-xl flex flex-col items-center gap-3 z-30 my-2 select-none">
              <div className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-sky-700 select-none flex items-center gap-1.5 animate-pulse">
                🚂 Tap a wagon to continue the train pattern! 🚂
              </div>
              
              <div className="flex justify-center items-center gap-4 sm:gap-6 w-full px-2">
                {currentRound.options.map((opt) => {
                  const isWrong = wrongOptionId === opt.id;
                  return (
                    <motion.button
                      key={`opt-wagon-${opt.id}`}
                      whileHover={{ scale: 1.08, y: -4 }}
                      whileTap={{ scale: 0.92 }}
                      animate={isWrong ? { 
                        x: [0, -10, 10, -10, 10, 0],
                        borderColor: '#ef4444'
                      } : {}}
                      transition={{ duration: isWrong ? 0.5 : 0.2 }}
                      onClick={() => handleOptionTap(opt)}
                      className={`w-18 h-20 sm:w-20 sm:h-22 rounded-[1.5rem] border-4 p-1 bg-gradient-to-t relative flex flex-col justify-between items-center shadow-lg hover:shadow-xl cursor-pointer transition-all ${opt.borderClass} ${opt.bgClass} text-white select-none whitespace-nowrap min-w-[70px] sm:min-w-[80px]`}
                      id={`btn-opt-wagon-${opt.color}`}
                    >
                      {/* Top shine reflection */}
                      <div className="absolute inset-x-0 top-0 h-[40%] bg-white/20 rounded-t-xl pointer-events-none" />
                      
                      <div className="flex-1 flex items-center justify-center pt-1">
                        <span className="text-3xl filter drop-shadow">{opt.emoji}</span>
                      </div>
                      
                      <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-white/95 mb-2 leading-none">
                        {opt.color}
                      </span>
                      
                      {/* Realistic cute wheels for toy train feel */}
                      <div className="absolute -bottom-2.5 left-2 w-5 h-5 bg-stone-800 rounded-full border-2 border-white flex items-center justify-center shadow-md">
                        <div className="w-1.5 h-1.5 bg-slate-300 rounded-full" />
                      </div>
                      <div className="absolute -bottom-2.5 right-2 w-5 h-5 bg-stone-800 rounded-full border-2 border-white flex items-center justify-center shadow-md">
                        <div className="w-1.5 h-1.5 bg-slate-300 rounded-full" />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Coach Advice */}
          <div className="w-full bg-white/95 border-2 border-sky-100 rounded-[2.2rem] p-3 sm:p-4 flex items-center gap-3 sm:gap-4 shadow-sm z-20 select-none max-w-2xl mt-1">
            <motion.div 
              animate={{ y: [0, -3, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="shrink-0"
            >
              <Mascot customization={customization} size="sm" />
            </motion.div>
            <div className="flex-1 text-left">
              <span className="text-[8px] sm:text-[9px] font-black tracking-wider text-sky-505 uppercase block mb-0.5 leading-none">TRAIN PILOT COMPANION</span>
              <div className="text-[11px] sm:text-xs md:text-sm font-black text-slate-800 leading-normal">
                {mascotBubble}
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Complete Modal Popup */}
      <AnimatePresence>
        {showRewardModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white border-4 border-sky-300 p-6 rounded-[3.2rem] shadow-2xl flex flex-col items-center text-center max-w-sm w-full relative"
            >
              <div className="text-6xl mb-2 animate-bounce">🚂🌈❤️</div>
              <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-indigo-600 uppercase tracking-wider leading-none">
                Pattern Solved!
              </h3>
              <p className="text-stone-600 text-xs font-semibold mt-2.5 leading-snug">
                You matched all the colorful chugging train cars in sequence! Look at it go around the curves!
              </p>

              {/* Award Collectible Sticker */}
              <div className="my-5 p-4 bg-gradient-to-r from-sky-50 to-indigo-50 border-2 border-dashed border-sky-200 rounded-3xl w-full flex flex-col items-center shadow-inner relative">
                <div className="p-3 bg-white rounded-2xl shadow-xl border border-sky-100 flex items-center justify-center w-20 h-20 text-4xl select-none animate-bounce-slow">
                  🚂
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#0284c7] mt-2 block">
                  "CHUGGER TRAIN BADGE"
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
                className="bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-black text-xs tracking-widest uppercase px-6 py-4 rounded-2xl border-2 border-white shadow-lg inline-flex items-center gap-1 cursor-pointer"
              >
                Let’s Celebrate! 🏆✨
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Guidance overlay Tutorial Popup */}
      <AnimatePresence>
        {showTutorial && (
          <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white border-4 border-sky-200 p-6 rounded-[2.5rem] shadow-2xl max-w-sm w-full relative flex flex-col items-center text-center select-none"
            >
              <button 
                onClick={() => { playSound('CLICK'); setShowTutorial(false); onMarkTutorialShown('pattern-play-l1-tutorial'); }}
                className="absolute top-4 right-4 bg-slate-100 text-slate-700 w-8 h-8 rounded-full border border-slate-200 cursor-pointer font-black text-xs hover:bg-slate-200"
              >
                ✕
              </button>

              <div className="text-5xl mb-2 animate-bounce">🚂🌈🍎</div>
              <h3 className="text-lg font-black text-slate-850 uppercase tracking-wide">Train Color Pattern</h3>
              <p className="text-slate-400 text-[9px] font-black tracking-wider uppercase mt-0.5 leading-none">Level 1 Tutorial</p>

              <div className="my-4 text-left w-full flex flex-col gap-3">
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">👀</span>
                  <p className="text-[12px] text-slate-600 font-semibold leading-relaxed">
                    Look at the wagon colors on the track: Red 🍓, Blue 🫐, Red 🍓, Blue 🫐!
                  </p>
                </div>
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">👉</span>
                  <p className="text-[12px] text-slate-600 font-semibold leading-relaxed">
                    Tap the correct toy wagon option directly below the train to complete the pattern sequence!
                  </p>
                </div>
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">🚂</span>
                  <p className="text-[12px] text-slate-600 font-semibold leading-relaxed">
                    The train couples and snaps in, sounding its horns and rolling along beautifully!
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { playSound('CELEBRATE'); setShowTutorial(false); onMarkTutorialShown('pattern-play-l1-tutorial'); }}
                className="bg-gradient-to-r from-sky-400 to-indigo-550 text-white font-black text-xs tracking-wider uppercase px-6 py-3 rounded-2xl border-2 border-white shadow-md cursor-pointer"
              >
                Let’s Play! 🚂✨
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
