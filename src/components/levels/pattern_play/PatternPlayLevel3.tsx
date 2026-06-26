import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, HelpCircle, RotateCcw, Star, Music, Sparkles } from 'lucide-react';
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

interface TileItem {
  id: string;
  type: string;
  emoji: string;
  name: string;
  bgClass: string;
  glowClass: string;
  borderColor: string;
  note: number; // Synth frequency
}

interface RoundConfig {
  sequenceBefore: TileItem[];
  answer: TileItem;
  options: TileItem[];
  mascotGreeting: string;
}

const DISCO_TILES: Record<string, TileItem> = {
  blue: { id: 't_blue', type: 'blue', emoji: '🟦', name: 'Sky Beats', bgClass: 'bg-sky-500 from-sky-455 to-sky-600', glowClass: 'shadow-[0_0_30px_rgba(56,189,248,0.7)] hover:shadow-[0_0_40px_rgba(56,189,248,0.95)]', borderColor: 'border-sky-300', note: 261.63 }, // C4
  yellow: { id: 't_yellow', type: 'yellow', emoji: '🟨', name: 'Golden Glow', bgClass: 'bg-amber-400 from-amber-405 to-yellow-500', glowClass: 'shadow-[0_0_30px_rgba(245,158,11,0.7)] hover:shadow-[0_0_40px_rgba(245,158,11,0.95)]', borderColor: 'border-amber-300', note: 329.63 }, // E4
  red: { id: 't_red', type: 'red', emoji: '🟥', name: 'Ruby Rave', bgClass: 'bg-rose-500 from-rose-455 to-red-650', glowClass: 'shadow-[0_0_30px_rgba(244,63,94,0.7)] hover:shadow-[0_0_40px_rgba(244,63,94,0.95)]', borderColor: 'border-rose-300', note: 392.00 }, // G4
  green: { id: 't_green', type: 'green', emoji: '🟩', name: 'Emerald Groove', bgClass: 'bg-emerald-500 from-emerald-455 to-emerald-600', glowClass: 'shadow-[0_0_30px_rgba(16,185,129,0.7)] hover:shadow-[0_0_40px_rgba(16,185,129,0.95)]', borderColor: 'border-emerald-305', note: 523.25 }, // C5
};

const ROUNDS_DATA: RoundConfig[] = [
  {
    sequenceBefore: [DISCO_TILES.blue, DISCO_TILES.yellow, DISCO_TILES.blue, DISCO_TILES.yellow],
    answer: DISCO_TILES.blue,
    options: [DISCO_TILES.blue, DISCO_TILES.red],
    mascotGreeting: "Welcome to our Rainbow Disco Floor! 🪩 The tiles are glowing: Blue 🟦, Yellow 🟨, Blue 🟦, Yellow 🟨... tap the next matching tile directly on the floor!"
  },
  {
    sequenceBefore: [DISCO_TILES.green, DISCO_TILES.red, DISCO_TILES.green, DISCO_TILES.red],
    answer: DISCO_TILES.green,
    options: [DISCO_TILES.yellow, DISCO_TILES.green],
    mascotGreeting: "Sensational vibe! Green 🟩, Red 🟥, Green 🟩, Red 🟥... Complete the repetitive groove sequence to unleash the dance!"
  },
  {
    sequenceBefore: [DISCO_TILES.blue, DISCO_TILES.blue, DISCO_TILES.yellow, DISCO_TILES.blue, DISCO_TILES.blue],
    answer: DISCO_TILES.yellow,
    options: [DISCO_TILES.green, DISCO_TILES.blue, DISCO_TILES.yellow],
    mascotGreeting: "A double-pattern beat lock! Blue, Blue, Yellow! Blue, Blue... which dance step goes next? 🪩🌟"
  }
];

export const PatternPlayLevel3: React.FC<LevelProps> = ({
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

  const [activeFlashingTileIdx, setActiveFlashingTileIdx] = useState<number | null>(null);
  const [wrongOptionId, setWrongOptionId] = useState<string | null>(null);
  const [hasSolvedRound, setHasSolvedRound] = useState(false);
  const [isDancing, setIsDancing] = useState(false);
  const [showTutorial, setShowTutorial] = useState(!(shownTutorials || []).includes('pattern-play-l3-candy'));
  const [showRewardModal, setShowRewardModal] = useState(false);

  const [mascotBubble, setMascotBubble] = useState(currentRound.mascotGreeting);

  // Play synthesized physical sound for each dance floor glowing tile
  const synthTileSound = (freq: number) => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sawtooth';
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch (e) {}
  };

  const synthWrongWobble = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.frequency.setValueAtTime(200, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 0.5);
      
      gain.gain.setValueAtTime(0.6, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {}
  };

  const triggerTileFlash = (index: number, tile: TileItem) => {
    synthTileSound(tile.note);
    setActiveFlashingTileIdx(index);
    setTimeout(() => {
      setActiveFlashingTileIdx(null);
    }, 450);
  };

  const playEntireDanceSequence = () => {
    playSound('CLICK');
    setIsDancing(true);
    let delay = 0;
    currentRound.sequenceBefore.forEach((tile, index) => {
      setTimeout(() => {
        triggerTileFlash(index, tile);
      }, delay);
      delay += 550;
    });
    setTimeout(() => {
      setIsDancing(false);
    }, delay + 300);
  };

  const handleTileTapOnFloor = (tile: TileItem) => {
    // Play notes immediately
    synthTileSound(tile.note);

    if (hasSolvedRound) return;

    if (tile.type === currentRound.answer.type) {
      playSound('REWARD');
      setHasSolvedRound(true);
      setIsDancing(true);
      setMascotBubble("Wicked moves! 🪩 Look at the floor sparkle and glow. Step matched successfully!");
      
      if (triggerParticleBurst) {
        triggerParticleBurst(tile.type);
      } else {
        confetti({
          particleCount: 50,
          spread: 85,
          origin: { y: 0.5 },
          colors: ['#38bdf8', '#fbbf24', '#f43f5e', '#34d399']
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
          setIsDancing(false);
          setMascotBubble(ROUNDS_DATA[nextRoundIdx].mascotGreeting);
        } else {
          playSound('CELEBRATE');
          setShowRewardModal(true);
        }
      }, 3500);

    } else {
      synthWrongWobble();
      playSound('WRONG');
      setWrongOptionId(tile.id);
      setMascotBubble("Whoops! A slippery step wobble. Listen to the sequence pattern again to match the correct dance flow!");
      setTimeout(() => {
        setWrongOptionId(null);
      }, 1000);
    }
  };

  const handleRestart = () => {
    playSound('CLICK');
    setRoundIdx(0);
    setHasSolvedRound(false);
    setIsDancing(false);
    setShowRewardModal(false);
    setMascotBubble(ROUNDS_DATA[0].mascotGreeting);
  };

  const claimReward = () => {
    playSound('CELEBRATE');
    onComplete(3);
  };

  const progressPercent = Math.min(100, Math.floor(((roundIdx + (hasSolvedRound ? 1 : 0)) / ROUNDS_DATA.length) * 100));

  return (
    <div className="relative min-h-screen w-full bg-slate-950 flex flex-col items-center p-4 select-none overflow-hidden font-sans text-white">
      
      {/* Laser Light Rays behind content */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(139,92,246,0.22),transparent)] pointer-events-none" />
      <div className="absolute -top-10 left-1/4 w-[1px] h-screen bg-pink-500/10 rotate-12 blur-xs" />
      <div className="absolute -top-10 right-1/4 w-[1px] h-screen bg-cyan-500/10 -rotate-12 blur-xs" />

      {/* HUD Controls */}
      <div className="w-full max-w-4xl flex justify-between items-center z-40 mb-3">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onExit}
          className="bg-slate-900 border border-slate-800 p-3 rounded-2xl text-slate-200 flex items-center justify-center cursor-pointer shadow-md"
          id="btn-back-pattern-l3"
        >
          <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </motion.button>

        <div className="flex-1 max-w-xs mx-4 sm:mx-8">
          <div className="text-center text-[10px] sm:text-xs font-black uppercase tracking-wider text-pink-400 mb-1 leading-none">
            🪩 Disco Alignment
          </div>
          <ProgressBar 
            progress={progressPercent} 
            color="bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-400 shadow-[0_0_12px_rgba(236,72,153,0.5)]" 
          />
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { playSound('CLICK'); setShowTutorial(true); }}
            className="bg-slate-900 px-3 py-1.5 border border-slate-800 rounded-xl text-pink-400 font-black text-xs cursor-pointer shadow-sm"
            id="btn-help-pattern-l3"
          >
            Help
          </motion.button>
          
          <motion.button
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.4 }}
            onClick={handleRestart}
            className="bg-slate-900 p-2.5 border border-slate-800 rounded-xl text-slate-350 shadow-sm cursor-pointer"
            id="btn-reset-pattern-l3"
          >
            <RotateCcw className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Main Panel Content */}
      <div className="flex-1 w-full max-w-4xl flex flex-col justify-between gap-4 z-10 py-1">
        
        <div className="text-center p-3.5 bg-slate-900/90 border border-slate-800 rounded-[2.2rem] shadow-2xl">
          <div className="inline-block px-3 py-0.5 mb-1 bg-pink-950/50 border border-pink-600/50 rounded-full text-[9px] font-black uppercase tracking-wider text-pink-400">
            🪩 Dance Floor World • Disco logic
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 tracking-wide uppercase leading-none">
            Disco Dance Floor
          </h2>
          <p className="text-slate-400 text-[11px] sm:text-xs font-extrabold mt-1.5 leading-none">
            Follow the light pattern and tap the correct glowing steps right on the dance floor below!
          </p>
        </div>

        {/* Dance Floor Sandbox Container */}
        <div className="w-full bg-slate-900 border-4 border-slate-800/80 min-h-[355px] sm:min-h-[405px] rounded-[3.2rem] shadow-[0_15px_45px_rgba(0,0,0,0.5)] p-5 flex flex-col justify-between items-center relative overflow-hidden z-10 gap-3">
          
          {/* Animated elements like spinning disco ball */}
          <div className="absolute top-1 left-1/2 -translate-x-1/2 flex flex-col items-center">
            <div className="w-0.5 h-6 bg-slate-700" />
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 15, ease: 'linear' }}
              className="w-10 h-10 rounded-full bg-radial-gradient from-slate-400 to-slate-600 border border-white/50 flex flex-wrap justify-center items-center shadow-[0_0_20px_rgba(255,255,255,0.4)] relative"
            >
              <div className="absolute inset-0 bg-white/10 rounded-full animate-pulse" />
              <div className="text-sm">🪩</div>
            </motion.div>
          </div>

          <div className="absolute top-3 left-6 text-[8px] sm:text-[9.5px] font-black text-cyan-450 uppercase select-none tracking-widest">🕺 Interactive Steps • Neon Soundwave</div>
          <div className="absolute top-3 right-6 text-[8px] sm:text-[9.5px] font-black text-pink-400 uppercase">ROUND {roundIdx + 1} / 3</div>

          {/* Floor Tile Sequence Node Row */}
          <div className="w-full flex flex-col items-center mt-5">
            <div className="flex items-center gap-2.5 sm:gap-4 bg-slate-950/80 border border-slate-800 rounded-[2rem] px-5 py-3 shadow-2xl max-w-full overflow-x-auto select-none">
              
              {currentRound.sequenceBefore.map((tile, tIdx) => {
                const isFlashing = activeFlashingTileIdx === tIdx;
                return (
                  <motion.div
                    key={`disco-node-${tIdx}`}
                    animate={isFlashing ? { scale: 1.35, boxShadow: '0 0 25px currentColor' } : { scale: 1 }}
                    className={`w-11 h-11 sm:w-13 sm:h-13 rounded-2xl flex flex-col items-center justify-center border-2 transition-all relative ${
                      isFlashing ? 'border-white text-white ' + tile.bgClass : 'border-slate-800 bg-slate-900 border-dashed text-slate-400'
                    }`}
                  >
                    <span className="text-2xl filter drop-shadow">{tile.emoji}</span>
                    <span className="text-[6.5px] font-black uppercase mt-0.5">{tile.type}</span>
                  </motion.div>
                );
              })}

              <div className="w-1.5 h-6 bg-slate-800 rounded-full shrink-0" />
              
              <AnimatePresence>
                {!hasSolvedRound ? (
                  <motion.div
                    key="dance-waiting"
                    animate={{ scale: [1, 1.08, 1], borderColor: ['#f43f5e', '#3b82f6', '#f43f5e'] }}
                    transition={{ repeat: Infinity, duration: 1.2 }}
                    className="w-11 h-11 sm:w-13 sm:h-13 rounded-2xl border-2 border-dashed border-pink-500 bg-pink-950/20 flex flex-col items-center justify-center shrink-0 relative"
                  >
                    <span className="text-lg font-bold text-pink-500 animate-pulse">❓</span>
                    <span className="text-[6.5px] font-black uppercase text-pink-500">NEXT</span>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ scale: 0.1, rotate: -180 }}
                    animate={{ scale: 1.25, rotate: 0 }}
                    className={`w-11 h-11 sm:w-13 sm:h-13 rounded-2xl flex flex-col items-center justify-center border-2 border-white bg-gradient-to-tr ${currentRound.answer.bgClass} shadow-md`}
                  >
                    <span className="text-xl filter drop-shadow animate-ping mb-0.5">{currentRound.answer.emoji}</span>
                    <span className="text-[6.5px] font-black uppercase">STEPPED</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Play dance melody template cue */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={playEntireDanceSequence}
              disabled={isDancing}
              className="mt-3.5 bg-gradient-to-r from-pink-550 to-purple-650 text-white border-2 border-pink-500/50 shadow-[0_0_15px_rgba(219,39,119,0.3)] font-black text-[11px] sm:text-xs tracking-wider uppercase px-4.5 py-2 rounded-full cursor-pointer flex items-center gap-1.5 hover:shadow-lg disabled:opacity-50"
            >
              <Music className="w-3.5 h-3.5" /> Listen To Light Pattern 🎮
            </motion.button>
          </div>

          {/* Dancing Mascot under the spotlight */}
          <div className="w-full flex justify-center items-center h-24 my-1 relative">
            <motion.div
              animate={isDancing ? {
                scale: [1, 1.2, 0.9, 1.2, 1],
                rotate: [0, -25, 25, -25, 25, 0],
                y: [0, -22, 5, -22, 0]
              } : { y: [0, -3, 0] }}
              transition={isDancing ? { duration: 1.5, repeat: Infinity } : { duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="relative"
            >
              <Mascot customization={customization} size="sm" />
              {isDancing ? (
                <div className="absolute -top-4 -left-4 text-xl animate-bounce text-pink-400">✨</div>
              ) : null}
            </motion.div>
          </div>

          {/* Coach Bubble */}
          <div className="w-full bg-slate-950 border border-slate-850 rounded-[2.2rem] p-3 sm:p-4 flex items-center gap-3 sm:gap-4 shadow-sm z-20 select-none max-w-2xl">
            <div className="shrink-0 bg-slate-900 p-1.5 rounded-full border border-slate-800">
              <Mascot customization={customization} size="xs" />
            </div>
            <div className="flex-1 text-left">
              <span className="text-[8px] sm:text-[9px] font-black tracking-wider text-pink-500 uppercase block mb-0.5 leading-none">DISCO DJ COMPANION</span>
              <div className="text-[11px] sm:text-xs md:text-sm font-black text-slate-300 leading-normal">
                {mascotBubble}
              </div>
            </div>
          </div>

        </div>

        {/* MAIN INTERACTIVE DANCE FLOOR GRID */}
        <div className="w-full max-w-md mx-auto z-10 flex flex-col items-center gap-1.5">
          <p className="text-[10px] font-black uppercase tracking-widest text-pink-400 leading-none select-none my-1">
            🕺 STEP ON THE CORRECT DISCO TILE DIRECTLY BELOW:
          </p>

          <div className="grid grid-cols-2 gap-4 w-full">
            {Object.values(DISCO_TILES).map((tile) => {
              const isWrong = wrongOptionId === tile.id;
              return (
                <motion.button
                  key={`floor-step-${tile.id}`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.93 }}
                  animate={isWrong ? { 
                    x: [-12, 12, -8, 8, 0],
                    backgroundColor: ['#f43f5e', '#0f172a', '#0f172a']
                  } : {}}
                  transition={{ duration: 0.5 }}
                  onClick={() => handleTileTapOnFloor(tile)}
                  className={`h-22 sm:h-24 flex flex-col justify-center items-center rounded-3xl p-3 border-3 relative overflow-hidden cursor-pointer select-none text-white bg-slate-900 hover:brightness-110 active:scale-95 border-slate-800 transition-all ${tile.borderColor} ${tile.glowClass}`}
                >
                  <div className="absolute inset-x-0 top-0 h-[45%] bg-white/5 rounded-t-xl" />
                  
                  {/* Flashing Light Spot indicator inside the tile */}
                  <div className="flex items-center gap-2">
                    <span className="text-3xl filter drop-shadow">{tile.emoji}</span>
                    <div className="text-left">
                      <span className="text-xs font-black uppercase block tracking-wider text-white">
                        {tile.type}
                      </span>
                      <span className="text-[7.5px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                        {tile.name}
                      </span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

      </div>

      {/* Completion Modal Pop */}
      <AnimatePresence>
        {showRewardModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-slate-900 border-4 border-pink-500 p-6 rounded-[3.2rem] shadow-[0_0_50px_rgba(236,72,153,0.3)] flex flex-col items-center text-center max-w-sm w-full relative select-none"
            >
              <div className="text-6xl mb-2 animate-bounce">🪩🕺🏆</div>
              <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-cyan-400 uppercase tracking-wider leading-none">
                Disco Champion!
              </h3>
              <p className="text-slate-350 text-xs font-semibold mt-2.5 leading-snug">
                You step-matched every light template and owned the rhythmic floor completely! Magnificent show!
              </p>

              <div className="my-5 p-4 bg-slate-950 border-2 border-dashed border-pink-500/40 rounded-3xl w-full flex flex-col items-center shadow-inner relative">
                <div className="p-3 bg-slate-900 rounded-2xl shadow-xl border border-pink-500/50 flex items-center justify-center w-20 h-20 text-4xl select-none animate-bounce-slow">
                  🪩
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-pink-405 mt-2 block">
                  "GROOVY DISCO GLOW BADGE"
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
                className="bg-gradient-to-r from-pink-500 to-purple-650 text-white font-black text-xs tracking-widest uppercase px-6 py-4 rounded-2xl border-2 border-white shadow-lg inline-flex items-center gap-1 cursor-pointer"
              >
                Let’s Celebrate! 🏆✨
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Tutorial Guidance overlay */}
      <AnimatePresence>
        {showTutorial && (
          <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-slate-900 border-4 border-pink-550 p-6 rounded-[2.5rem] shadow-2xl max-w-sm w-full relative flex flex-col items-center text-center select-none"
            >
              <button 
                onClick={() => { playSound('CLICK'); setShowTutorial(false); onMarkTutorialShown('pattern-play-l4-rainbow'); }} // Using active routing mark
                className="absolute top-4 right-4 bg-slate-800 text-slate-300 w-8 h-8 rounded-full border border-slate-700 cursor-pointer font-black text-xs hover:bg-slate-700"
              >
                ✕
              </button>

              <div className="text-5xl mb-2 animate-bounce">🪩🕺⚡</div>
              <h3 className="text-lg font-black text-white uppercase tracking-wide">Disco Light Pattern</h3>
              <p className="text-pink-400 text-[9px] font-black tracking-wider uppercase mt-0.5 leading-none">Level 3 Tutorial</p>

              <div className="my-4 text-left w-full flex flex-col gap-3">
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">👀</span>
                  <p className="text-[12px] text-slate-300 font-semibold leading-relaxed">
                    Watch the sequence of neon tiles lights: Blue 🟦, Yellow 🟨, Blue 🟦, Yellow 🟨...
                  </p>
                </div>
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">👉</span>
                  <p className="text-[12px] text-slate-300 font-semibold leading-relaxed">
                    Tap the correct matching tile directly ON the floor to execute the step sequence!
                  </p>
                </div>
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">✨</span>
                  <p className="text-[12px] text-slate-300 font-semibold leading-relaxed">
                    Watch the disco ball spin, light sparks shower down, and our mascot groovy slide!
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { playSound('CELEBRATE'); setShowTutorial(false); onMarkTutorialShown('pattern-play-l4-rainbow'); }}
                className="bg-gradient-to-r from-pink-500 to-purple-650 text-white font-black text-xs tracking-wider uppercase px-6 py-3 rounded-2xl border-2 border-white shadow-md cursor-pointer"
              >
                Start Dancing! 🪩✨
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
