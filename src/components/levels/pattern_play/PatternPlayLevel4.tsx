import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, HelpCircle, RotateCcw, Star, HelpCircle as Help } from 'lucide-react';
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

interface BubbleItem {
  id: string;
  color: string;
  emoji: string;
  bgGrad: string;
  borderClass: string;
}

interface DriftingBubble {
  id: string; // unique instance
  item: BubbleItem;
  initialX: number; // horizontal placement %
  speedMultiplier: number;
}

interface RoundConfig {
  sequenceBefore: BubbleItem[];
  answer: BubbleItem;
  options: BubbleItem[];
  mascotGreeting: string;
}

const BUBBLE_ITEMS: Record<string, BubbleItem> = {
  red: { id: 'bb_red', color: 'red', emoji: '🍓', bgGrad: 'from-rose-400/80 to-pink-500/80', borderClass: 'border-rose-300' },
  blue: { id: 'bb_blue', color: 'blue', emoji: '🫐', bgGrad: 'from-sky-450/80 to-blue-500/80', borderClass: 'border-sky-300' },
  yellow: { id: 'bb_yellow', color: 'yellow', emoji: '🍋', bgGrad: 'from-amber-400/80 to-yellow-500/80', borderClass: 'border-amber-300' },
  green: { id: 'bb_green', color: 'green', emoji: '🍏', bgGrad: 'from-emerald-400/80 to-teal-500/80', borderClass: 'border-emerald-300' },
};

const ROUNDS_DATA: RoundConfig[] = [
  {
    sequenceBefore: [BUBBLE_ITEMS.red, BUBBLE_ITEMS.green, BUBBLE_ITEMS.red, BUBBLE_ITEMS.green],
    answer: BUBBLE_ITEMS.red,
    options: [BUBBLE_ITEMS.red, BUBBLE_ITEMS.blue, BUBBLE_ITEMS.yellow],
    mascotGreeting: "Splash! 🫧 Can you spot the bubble pattern? Strawberry 🍓, Apple 🍏, Strawberry 🍓, Apple 🍏... Pop the next correct drifting bubble!"
  },
  {
    sequenceBefore: [BUBBLE_ITEMS.blue, BUBBLE_ITEMS.yellow, BUBBLE_ITEMS.blue, BUBBLE_ITEMS.yellow],
    answer: BUBBLE_ITEMS.blue,
    options: [BUBBLE_ITEMS.green, BUBBLE_ITEMS.blue, BUBBLE_ITEMS.red],
    mascotGreeting: "Bubbling beauty! Blueberry 🫐, Lemon 🍋, Blueberry 🫐, Lemon 🍋... track down the correct color bubble while it floats!"
  },
  {
    sequenceBefore: [BUBBLE_ITEMS.green, BUBBLE_ITEMS.green, BUBBLE_ITEMS.yellow, BUBBLE_ITEMS.green, BUBBLE_ITEMS.green],
    answer: BUBBLE_ITEMS.yellow,
    options: [BUBBLE_ITEMS.red, BUBBLE_ITEMS.yellow, BUBBLE_ITEMS.blue],
    mascotGreeting: "Double bubble trick! Apple, Apple, Lemon! Apple, Apple... Pop the secret bubble link next! 🍏🍏🍋"
  }
];

export const PatternPlayLevel4: React.FC<LevelProps> = ({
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
  const [hasSolvedRound, setHasSolvedRound] = useState(false);
  const [showTutorial, setShowTutorial] = useState(!(shownTutorials || []).includes('pattern-play-l4-rainbow'));
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [mascotBubble, setMascotBubble] = useState(currentRound.mascotGreeting);

  // Drift instance generation
  const [drifters, setDrifters] = useState<DriftingBubble[]>([]);

  // Regenerate drifting options with random horizontal positions on screen
  const generateDrifters = () => {
    const list: DriftingBubble[] = [];
    // Ensure all choices are generated inside drifter list
    currentRound.options.forEach((opt, idx) => {
      list.push({
        id: `drift-${opt.id}-${idx}-${Date.now()}`,
        item: opt,
        initialX: 18 + idx * 30 + (Math.random() * 8 - 4), // dispersed beautifully
        speedMultiplier: 0.8 + Math.random() * 0.4
      });
    });
    setDrifters(list);
  };

  useEffect(() => {
    generateDrifters();
  }, [roundIdx]);

  // Premium Web Audio Synthesizer Pop & Wobble
  const synthRainbowPop = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      // High sweet chime slide for pop
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + 0.15);
      
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {}
  };

  const synthRubberWobble = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'triangle';
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      // Fun pitch modulation stretch sound
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + 0.5);
      
      gain.gain.setValueAtTime(0.6, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {}
  };

  const handleBubblePop = (drifter: DriftingBubble) => {
    if (hasSolvedRound) return;

    if (drifter.item.color === currentRound.answer.color) {
      synthRainbowPop();
      playSound('CORRECT');
      setHasSolvedRound(true);

      // Trigger pop burst animation by filtering out all except popped
      setDrifters(prev => prev.filter(d => d.id === drifter.id));

      setMascotBubble("POP! Magical pop success! 🫧 The colors of our bubble pattern aligned perfectly!");

      if (triggerParticleBurst) {
        triggerParticleBurst(drifter.item.color);
      } else {
        confetti({
          particleCount: 50,
          spread: 80,
          origin: { y: 0.5 },
          colors: ['#38bdf8', '#34d399', '#fbbf24', '#f43f5e']
        });
      }

      setTimeout(() => {
        playSound('UNLOCK');
      }, 500);

      setTimeout(() => {
        if (roundIdx < ROUNDS_DATA.length - 1) {
          const nextRoundIdx = roundIdx + 1;
          setRoundIdx(nextRoundIdx);
          setHasSolvedRound(false);
          setMascotBubble(ROUNDS_DATA[nextRoundIdx].mascotGreeting);
        } else {
          playSound('CELEBRATE');
          setShowRewardModal(true);
        }
      }, 3500);

    } else {
      synthRubberWobble();
      playSound('WRONG');
      setWrongOptionId(drifter.id);
      
      setMascotBubble("Whoops! Stretching rubber bubble. Pop is trying another color sequence drift!");

      setTimeout(() => {
        setWrongOptionId(null);
        // Regenerate to recreate floating options
        generateDrifters();
      }, 950);
    }
  };

  const handleRestart = () => {
    playSound('CLICK');
    setRoundIdx(0);
    setHasSolvedRound(false);
    setShowRewardModal(false);
    setMascotBubble(ROUNDS_DATA[0].mascotGreeting);
    generateDrifters();
  };

  const claimReward = () => {
    playSound('CELEBRATE');
    onComplete(3);
  };

  const progressPercent = Math.min(100, Math.floor(((roundIdx + (hasSolvedRound ? 1 : 0)) / ROUNDS_DATA.length) * 100));

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-[#0f172a] via-[#1e1b4b] to-[#1e3a8a] flex flex-col items-center p-4 select-none overflow-hidden font-sans text-white">
      
      {/* Dynamic Background drifting decor */}
      <div className="absolute inset-x-0 bottom-0 top-[60%] bg-gradient-to-t from-sky-950/40 via-transparent to-transparent pointer-events-none" />
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={`back-bub-${i}`}
          animate={{ y: [-50, 480], x: [0, 20, -20, 0] }}
          transition={{ repeat: Infinity, duration: 6 + i * 2, ease: 'linear' }}
          className="absolute text-3xl opacity-10 pointer-events-none"
          style={{ bottom: i * 70, left: `${i * 18}%` }}
        >
          🫧
        </motion.div>
      ))}

      {/* HUD Header */}
      <div className="w-full max-w-4xl flex justify-between items-center z-40 mb-3">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onExit}
          className="bg-slate-900 border border-slate-800 p-3 rounded-2xl text-slate-200 flex items-center justify-center cursor-pointer shadow-md"
          id="btn-back-pattern-l4"
        >
          <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </motion.button>

        <div className="flex-1 max-w-xs mx-4 sm:mx-8">
          <div className="text-center text-[10px] sm:text-xs font-black uppercase tracking-wider text-sky-400 mb-1 leading-none">
            🫧 Bubble Sequence Chaser
          </div>
          <ProgressBar 
            progress={progressPercent} 
            color="bg-gradient-to-r from-sky-400 via-cyan-400 to-indigo-400 shadow-[0_0_12px_rgba(58,190,240,0.6)]" 
          />
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { playSound('CLICK'); setShowTutorial(true); }}
            className="bg-slate-900 px-3 py-1.5 border border-slate-800 rounded-xl text-sky-400 font-black text-xs cursor-pointer shadow-sm"
            id="btn-help-pattern-l4"
          >
            Help
          </motion.button>
          
          <motion.button
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.4 }}
            onClick={handleRestart}
            className="bg-slate-900 p-2.5 border border-slate-800 rounded-xl text-slate-350 shadow-sm cursor-pointer"
            id="btn-reset-pattern-l4"
          >
            <RotateCcw className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Main Container Core */}
      <div className="flex-1 w-full max-w-4xl flex flex-col justify-between gap-4 z-10 py-1">
        
        <div className="text-center p-3.5 bg-slate-900/90 border border-slate-800 rounded-[2.2rem] shadow-2xl">
          <div className="inline-block px-3 py-0.5 mb-1 bg-sky-950/50 border border-sky-450/40 rounded-full text-[9px] font-black uppercase tracking-wider text-sky-450">
            🫧 Bubble Pop Kingdom • Physical Drift
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-300 to-indigo-400 tracking-wide uppercase leading-none">
            Bubble Pop Sequences
          </h2>
          <p className="text-slate-400 text-[11px] sm:text-xs font-extrabold mt-1.5 leading-none">
            Observe the pattern at the top, then pop the correct drifting bubble below with a single tap!
          </p>
        </div>

        {/* Bubble Drift Sandbox Board */}
        <div className="w-full bg-slate-950/60 border-4 border-slate-800/80 min-h-[365px] sm:min-h-[415px] rounded-[3.2rem] shadow-[0_15px_45px_rgba(0,0,0,0.5)] p-5 flex flex-col justify-between items-center relative overflow-hidden z-10 gap-3">
          
          <div className="absolute top-3 left-6 text-[8px] sm:text-[9.5px] font-black text-sky-400 uppercase tracking-widest">🫧 Underwater Drift Arena • Touch Pop</div>
          <div className="absolute top-3 right-6 text-[8px] sm:text-[9.5px] font-black text-indigo-405 uppercase">ROUND {roundIdx + 1} / 3</div>

          {/* Pattern Reference Bar at the Top */}
          <div className="w-full flex justify-center items-center mt-4">
            <div className="flex items-center gap-2.5 sm:gap-4 bg-slate-900/90 border border-slate-800 px-5 py-2.5 rounded-full shadow-2xl select-none">
              
              {currentRound.sequenceBefore.map((bb, bIdx) => (
                <div 
                  key={`ref-bub-${bIdx}`}
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border bg-slate-950 border-slate-800 flex flex-col items-center justify-center text-xl shadow-inner relative"
                >
                  <span className="filter drop-shadow">{bb.emoji}</span>
                  <div className="absolute inset-0 bg-white/5 rounded-full pointer-events-none" />
                </div>
              ))}

              <div className="w-1.5 h-6 bg-slate-800 rounded-full" />

              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-dashed border-sky-400 bg-sky-950/30 flex items-center justify-center text-lg font-black text-sky-400 animate-pulse">
                ❓
              </div>
            </div>
          </div>

          {/* DYNAMIC DRIFTING BUBBLES PLAYSTAGE */}
          <div className="w-full flex-1 min-h-[170px] relative mt-2 overflow-hidden">
            <AnimatePresence>
              {drifters.map((drifter) => {
                const isWrong = wrongOptionId === drifter.id;
                return (
                  <motion.div
                    key={drifter.id}
                    initial={{ y: 220, opacity: 0 }}
                    animate={hasSolvedRound && drifter.item.color !== currentRound.answer.color ? {
                      opacity: 0,
                      scale: 0.3
                    } : isWrong ? {
                      scale: [1, 1.45, 0.72, 1],
                      boxShadow: '0 0 40px rgba(244,63,94,0.4)'
                    } : {
                      y: [160, -30],
                      x: [0, 8, -8, 0],
                      opacity: 1
                    }}
                    exit={hasSolvedRound && drifter.item.color === currentRound.answer.color ? {
                      scale: 2.2,
                      opacity: 0,
                      transition: { duration: 0.5 }
                    } : { opacity: 0 }}
                    transition={isWrong ? { duration: 0.8 } : {
                      y: {
                        repeat: Infinity,
                        duration: 3.8 / drifter.speedMultiplier,
                        ease: 'easeInOut'
                      },
                      x: {
                        repeat: Infinity,
                        duration: 2.5,
                        ease: 'easeInOut'
                      }
                    }}
                    onClick={() => handleBubblePop(drifter)}
                    className="absolute cursor-pointer select-none origin-center"
                    style={{ left: `${drifter.initialX}%` }}
                  >
                    {/* Visual Bubble sphere with reflection highlights */}
                    <div className="relative group">
                      <div className={`w-18 h-18 sm:w-20 sm:h-20 rounded-full border-3 bg-gradient-to-tr flex flex-col items-center justify-center shadow-lg transition-all ${drifter.item.borderClass} ${drifter.item.bgGrad}`}>
                        
                        {/* 3D reflection overlay */}
                        <div className="absolute top-2 left-2 w-5 h-2 bg-white/35 rounded-full rotate-[-15deg]" />
                        <div className="absolute bottom-2 right-2 w-2 h-2 bg-white/20 rounded-full" />
                        
                        <span className="text-3xl filter drop-shadow font-sans select-none">{drifter.item.emoji}</span>
                        <span className="text-[7.5px] font-black uppercase text-white/90 select-none tracking-wider mt-1">{drifter.item.color}</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Coach Advice speech bubble */}
          <div className="w-full bg-slate-900 border border-slate-800 rounded-[2.2rem] p-3 sm:p-4 flex items-center gap-3 sm:gap-4 shadow-sm z-20 select-none max-w-2xl mt-1">
            <div className="shrink-0 bg-slate-950 p-1.5 rounded-full border border-slate-850">
              <Mascot customization={customization} size="sm" />
            </div>
            <div className="flex-1 text-left">
              <span className="text-[8px] sm:text-[9px] font-black tracking-wider text-sky-400 uppercase block mb-0.5 leading-none">BUBBLE SNORKEL CHUGGER</span>
              <div className="text-[11px] sm:text-xs md:text-sm font-black text-slate-300 leading-normal">
                {mascotBubble}
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Rewards modal pop */}
      <AnimatePresence>
        {showRewardModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-slate-900 border-4 border-sky-500 p-6 rounded-[3.2rem] shadow-[0_0_50px_rgba(56,189,248,0.35)] flex flex-col items-center text-center max-w-sm w-full relative select-none"
            >
              <div className="text-6xl mb-2 animate-bounce">🫧🐠🏆</div>
              <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-cyan-400 uppercase tracking-wider leading-none">
                Pop Sensation!
              </h3>
              <p className="text-slate-350 text-xs font-semibold mt-2.5 leading-snug">
                You popped all the bubble sequences correctly! The underwater choir has burst into cheers!
              </p>

              <div className="my-5 p-4 bg-slate-950 border-2 border-dashed border-sky-500/40 rounded-3xl w-full flex flex-col items-center shadow-inner relative">
                <div className="p-3 bg-slate-900 rounded-xl shadow-xl border border-sky-500/50 flex items-center justify-center w-20 h-20 text-4xl select-none animate-bounce-slow">
                  🐬
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-sky-405 mt-2 block">
                  "SUBMARINE BUBBLE BADGE"
                </span>
              </div>

              <div className="flex gap-1 mb-4 select-none">
                {[...Array(3)].map((_, i) => (
                  <Star key={i} className="w-8 h-8 fill-yellow-405 text-yellow-405 drop-shadow-md animate-pulse" />
                ))}
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={claimReward}
                className="bg-gradient-to-r from-sky-500 to-indigo-650 text-white font-black text-xs tracking-widest uppercase px-6 py-4 rounded-2xl border-2 border-white shadow-lg inline-flex items-center gap-1 cursor-pointer"
              >
                Let’s Celebrate! 🏆✨
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Tutorial Guidance popup */}
      <AnimatePresence>
        {showTutorial && (
          <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-slate-900 border-4 border-sky-500 p-6 rounded-[2.5rem] shadow-2xl max-w-sm w-full relative flex flex-col items-center text-center select-none"
            >
              <button 
                onClick={() => { playSound('CLICK'); setShowTutorial(false); onMarkTutorialShown('pattern-play-l4-rainbow'); }}
                className="absolute top-4 right-4 bg-slate-800 text-slate-350 w-8 h-8 rounded-full border border-slate-700 cursor-pointer font-black text-xs hover:bg-slate-750"
              >
                ✕
              </button>

              <div className="text-5xl mb-2 animate-bounce">🫧🐠🍏</div>
              <h3 className="text-lg font-black text-white uppercase tracking-wide">Bubble Sequence Drift</h3>
              <p className="text-sky-400 text-[9px] font-black tracking-wider uppercase mt-0.5 leading-none">Level 4 Tutorial</p>

              <div className="my-4 text-left w-full flex flex-col gap-3">
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">👀</span>
                  <p className="text-[12px] text-slate-300 font-semibold leading-relaxed">
                    Look at the core color sequence at the top of the Snorkel reef: Red 🍓, Green 🍏...
                  </p>
                </div>
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">👉</span>
                  <p className="text-[12px] text-slate-300 font-semibold leading-relaxed">
                    Watch the big bubble options drift upward smoothly! Tap the CORRECT bubble to POP it directly!
                  </p>
                </div>
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">🔊</span>
                  <p className="text-[12px] text-slate-300 font-semibold leading-relaxed">
                    Enjoy premium synthesized bubble pop frequencies and lovely particle color sparkles!
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { playSound('CELEBRATE'); setShowTutorial(false); onMarkTutorialShown('pattern-play-l4-rainbow'); }}
                className="bg-gradient-to-r from-sky-400 to-indigo-650 text-white font-black text-xs tracking-wider uppercase px-6 py-3 rounded-2xl border-2 border-white shadow-md cursor-pointer"
              >
                Dive In! 🫧✨
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
