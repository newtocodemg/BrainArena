import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, HelpCircle, RotateCcw, Star, Play, Sparkles } from 'lucide-react';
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

interface BeatItem {
  id: string;
  type: string;
  emoji: string;
  name: string;
  colorClass: string;
  glowClass: string;
  gradient: string;
}

interface RoundConfig {
  name: string;
  sequence: BeatItem[];
  answer: BeatItem;
  options: BeatItem[];
  mascotGreeting: string;
}

const COZY_BEATS: Record<string, BeatItem> = {
  drum: { 
    id: 'b_drum', 
    type: 'drum', 
    emoji: '🥁', 
    name: 'Cozy Bass Drum', 
    colorClass: 'border-emerald-400 text-white', 
    glowClass: 'shadow-[0_0_24px_rgba(16,185,129,0.55)]',
    gradient: 'from-emerald-500 to-teal-400'
  },
  bell: { 
    id: 'b_bell', 
    type: 'bell', 
    emoji: '🔔', 
    name: 'Sparkly Gold Bell', 
    colorClass: 'border-pink-400 text-white', 
    glowClass: 'shadow-[0_0_24px_rgba(244,114,182,0.55)]',
    gradient: 'from-pink-500 to-rose-400'
  },
  clap: { 
    id: 'b_clap', 
    type: 'clap', 
    emoji: '👏', 
    name: 'Happy Hand Clap', 
    colorClass: 'border-amber-400 text-white', 
    glowClass: 'shadow-[0_0_24px_rgba(245,158,11,0.55)]',
    gradient: 'from-amber-500 to-yellow-400'
  },
  piano: { 
    id: 'b_piano', 
    type: 'piano', 
    emoji: '🎹', 
    name: 'Magic Coral Piano', 
    colorClass: 'border-indigo-400 text-white', 
    glowClass: 'shadow-[0_0_24px_rgba(99,102,241,0.55)]',
    gradient: 'from-indigo-500 to-sky-400'
  },
};

const ROUNDS_DATA: RoundConfig[] = [
  {
    name: 'Drum & Bouncy Bell Beat (AB)',
    sequence: [COZY_BEATS.drum, COZY_BEATS.bell, COZY_BEATS.drum, COZY_BEATS.bell],
    answer: COZY_BEATS.drum,
    options: [COZY_BEATS.drum, COZY_BEATS.bell, COZY_BEATS.clap],
    mascotGreeting: "Can you hear the rhythm flow? Drum 🥁, Bell 🔔, Drum 🥁, Bell 🔔... Tap the instrument that sounds or matches next!"
  },
  {
    name: 'Polka Clap Clapper (AB)',
    sequence: [COZY_BEATS.bell, COZY_BEATS.clap, COZY_BEATS.bell, COZY_BEATS.clap],
    answer: COZY_BEATS.bell,
    options: [COZY_BEATS.clap, COZY_BEATS.bell, COZY_BEATS.piano],
    mascotGreeting: "Groovy! Gold Bell 🔔, Clap 👏, Bell 🔔, Clap 👏... Tap the next instrument directly on the stage to keep the beat going!"
  },
  {
    name: 'Magical Keyboard Harmony (ABC)',
    sequence: [COZY_BEATS.drum, COZY_BEATS.piano, COZY_BEATS.clap, COZY_BEATS.drum, COZY_BEATS.piano],
    answer: COZY_BEATS.clap,
    options: [COZY_BEATS.drum, COZY_BEATS.piano, COZY_BEATS.clap],
    mascotGreeting: "Incredible! Drum 🥁, Piano 🎹, Clap 👏... Drum 🥁, Piano 🎹... our mascot wants to hear the finale swing!"
  }
];

export const PatternPlayLevel2: React.FC<LevelProps> = ({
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

  const [activePlayBeatIdx, setActivePlayBeatIdx] = useState<number | null>(null);
  const [wrongOptionId, setWrongOptionId] = useState<string | null>(null);
  const [hasSolvedRound, setHasSolvedRound] = useState(false);
  const [isDancing, setIsDancing] = useState(false);
  const [showTutorial, setShowTutorial] = useState(!(shownTutorials || []).includes('pattern-play-l2-music'));
  const [showRewardModal, setShowRewardModal] = useState(false);

  const [mascotBubble, setMascotBubble] = useState(currentRound.mascotGreeting);

  // Synthesize custom premium sounds
  const playInstrumentSound = (type: string) => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      if (type === 'drum') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(140, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.4);
        gain.gain.setValueAtTime(0.8, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } 
      else if (type === 'bell') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        gain.gain.setValueAtTime(0.4, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
        osc.start();
        osc.stop(ctx.currentTime + 0.8);
      } 
      else if (type === 'clap') {
        const bufferSize = ctx.sampleRate * 0.12;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(1200, ctx.currentTime);
        const gain = ctx.createGain();
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
        noise.start();
        noise.stop(ctx.currentTime + 0.12);
      } 
      else if (type === 'piano') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
        osc.start();
        osc.stop(ctx.currentTime + 0.6);
      }
    } catch (e) {}
  };

  const triggerBeatPreview = (index: number, type: string) => {
    playInstrumentSound(type);
    setActivePlayBeatIdx(index);
    setTimeout(() => {
      setActivePlayBeatIdx(null);
    }, 450);
  };

  const playEntireBeatPattern = () => {
    playSound('CLICK');
    setIsDancing(true);
    let delay = 0;
    currentRound.sequence.forEach((beat, index) => {
      setTimeout(() => {
        triggerBeatPreview(index, beat.type);
      }, delay);
      delay += 600;
    });
    setTimeout(() => {
      setIsDancing(false);
    }, delay + 400);
  };

  const handleInstrumentPress = (beat: BeatItem) => {
    // Play instrument sound instantly when pressed
    playInstrumentSound(beat.type);

    if (hasSolvedRound) return;

    if (beat.type === currentRound.answer.type) {
      playSound('CORRECT');
      setHasSolvedRound(true);
      setIsDancing(true);
      
      setMascotBubble("Fabulous beat synchronized! Keep moving to that magic harmony template! ⭐🕺💃");

      if (triggerParticleBurst) {
        triggerParticleBurst(beat.type);
      } else {
        confetti({
          particleCount: 50,
          spread: 80,
          origin: { y: 0.45 },
          colors: ['#a855f7', '#ec4899', '#f472b6', '#3b82f6']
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
      playSound('WRONG');
      setWrongOptionId(beat.id);
      setMascotBubble("Ah, that beat got a bit out of tune! Tap the 'LISTEN' play button to hear the melody pattern again!");
      setTimeout(() => {
        setWrongOptionId(null);
      }, 800);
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
    <div className="relative min-h-screen w-full bg-gradient-to-b from-[#faf5ff] via-[#f5f3ff] to-[#e0f2fe] flex flex-col items-center p-4 select-none overflow-hidden font-sans">
      
      {/* HUD Controls */}
      <div className="w-full max-w-4xl flex justify-between items-center z-40 mb-3">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onExit}
          className="bg-white hover:bg-slate-50 p-3 rounded-2xl text-violet-750 flex items-center justify-center border-2 border-violet-100 transition-all shadow-md cursor-pointer"
          id="btn-back-pattern-l2"
        >
          <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </motion.button>

        <div className="flex-1 max-w-xs mx-4 sm:mx-8">
          <div className="text-center text-[10px] sm:text-xs font-black uppercase tracking-wider text-violet-700 mb-1 leading-none">
            🎵 Rhythm Synchronization
          </div>
          <ProgressBar 
            progress={progressPercent} 
            color="bg-gradient-to-r from-purple-400 via-pink-400 to-emerald-400 shadow-[0_0_12px_rgba(168,85,247,0.3)]" 
          />
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { playSound('CLICK'); setShowTutorial(true); }}
            className="bg-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-violet-700 border border-violet-100 shadow-sm font-black text-xs sm:text-sm cursor-pointer"
            id="btn-help-pattern-l2"
          >
            Help
          </motion.button>
          
          <motion.button
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.4 }}
            onClick={handleRestart}
            className="bg-white p-2.5 rounded-xl text-slate-700 border border-violet-100 shadow-sm cursor-pointer"
            id="btn-reset-pattern-l2"
          >
            <RotateCcw className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Main Board Frame */}
      <div className="flex-1 w-full max-w-4xl flex flex-col justify-between gap-4 z-10 py-1">
        
        <div className="text-center p-3.5 bg-white border border-violet-50 rounded-[2.2rem] shadow-sm">
          <div className="inline-block px-3 py-0.5 mb-1 bg-violet-50 border border-violet-150 rounded-full text-[9px] font-black uppercase tracking-wider text-violet-600">
            🎵 Magical Beat Playground • Interactive Show
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-wide uppercase leading-none">
            Rhythm Playground
          </h2>
          <p className="text-stone-500 text-[11px] sm:text-xs font-extrabold mt-1.5 leading-none">
            Listen to the sequence, then tap the correct giant instrument to continue the magic rhythm!
          </p>
        </div>

        {/* Playground Sandbox */}
        <div className="w-full bg-gradient-to-b from-[#eedffc]/40 to-[#e2ecfd]/40 min-h-[360px] sm:min-h-[410px] rounded-[3.2rem] border-4 border-dashed border-violet-200 shadow-lg p-5 flex flex-col justify-between items-center relative overflow-hidden z-10 gap-3">
          
          <div className="absolute top-3 left-6 text-[8px] sm:text-[9.5px] font-black text-violet-600 uppercase select-none tracking-widest">🌈 Rhythm Tracks • Custom Unique Acoustics</div>
          <div className="absolute top-3 right-6 text-[8px] sm:text-[9.5px] font-black text-indigo-500 uppercase">ROUND {roundIdx + 1} / 3</div>

          {/* Current Pattern Sequence Display Nodes */}
          <div className="w-full flex flex-col items-center mt-3">
            <div className="flex items-center gap-2.5 sm:gap-4 bg-white/95 border border-violet-100/90 rounded-[2rem] px-5 py-3 shadow-inner max-w-full overflow-x-auto select-none">
              
              {currentRound.sequence.map((beat, bIdx) => {
                const isActive = activePlayBeatIdx === bIdx;
                return (
                  <motion.div
                    key={`seq-node-${bIdx}`}
                    animate={isActive ? { scale: 1.35, rotate: [0, -10, 10, 0] } : { scale: 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 15 }}
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex flex-col items-center justify-center border-2 transition-all relative ${
                      isActive ? 'border-yellow-405 ring-4 ring-yellow-300 bg-yellow-50 ' + beat.glowClass : 'border-slate-100 bg-gradient-to-tr from-slate-50 to-slate-100 text-slate-750'
                    }`}
                  >
                    <span className="text-2xl filter drop-shadow">{beat.emoji}</span>
                    <span className="text-[6.5px] mt-1 font-black text-slate-500 uppercase tracking-widest">
                      {beat.type}
                    </span>
                  </motion.div>
                );
              })}

              {/* Waiting slot */}
              <div className="w-1.5 h-6 bg-slate-300 rounded-full shrink-0" />
              
              <AnimatePresence>
                {!hasSolvedRound ? (
                  <motion.div
                    key="waiting-node"
                    animate={{ scale: [1, 1.08, 1], borderColor: ['#c084fc', '#f472b6', '#c084fc'] }}
                    transition={{ repeat: Infinity, duration: 1.2 }}
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-2 border-dashed border-violet-400 bg-violet-50/50 flex flex-col items-center justify-center shrink-0 relative"
                  >
                    <span className="text-xl font-bold text-violet-500 animate-pulse">❓</span>
                    <span className="text-[6.5px] font-black uppercase text-violet-500">NEXT</span>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ scale: 0.1, rotate: -180 }}
                    animate={{ scale: 1.2, rotate: 0 }}
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex flex-col items-center justify-center border-2 bg-gradient-to-tr text-white border-violet-400 bg-violet-500 shadow-md animate-bounce"
                  >
                    <span className="text-2xl filter drop-shadow animate-pulse">{currentRound.answer.emoji}</span>
                    <span className="text-[6.5px] mt-0.5 font-black uppercase">SYNCED</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Listen Button Trigger player bar */}
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={playEntireBeatPattern}
              disabled={isDancing}
              className="mt-3.5 bg-gradient-to-r from-violet-500 to-indigo-600 text-white font-black text-[11px] sm:text-xs tracking-wider uppercase px-4.5 py-2.5 rounded-full border border-white shadow-md cursor-pointer flex items-center gap-1.5 hover:shadow-lg disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-white" /> Listen To Color Beat Sequence 🎧
            </motion.button>
          </div>

          {/* DANCING SHOWCASE mascot center panel */}
          <div className="w-full flex justify-center items-center h-28 my-1 relative">
            <motion.div
              animate={isDancing ? {
                scale: [1, 1.15, 0.95, 1.15, 1],
                rotate: [0, -15, 15, -15, 15, 0],
                y: [0, -15, 2, -15, 0]
              } : { y: [0, -3, 0] }}
              transition={isDancing ? { duration: 1.6, repeat: Infinity } : { duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="relative"
            >
              <Mascot customization={customization} size="md" />

              {isDancing && (
                <div className="absolute -top-6 -right-6 text-2xl animate-spin text-yellow-405 opacity-80 pointer-events-none">
                  ✨
                </div>
              )}
            </motion.div>
          </div>

          {/* Coach Speech */}
          <div className="w-full bg-white/95 border-2 border-violet-100 rounded-[2.2rem] p-3 sm:p-4 flex items-center gap-3 sm:gap-4 shadow-sm z-20 select-none max-w-2xl">
            <div className="shrink-0">
              <Mascot customization={customization} size="sm" />
            </div>
            <div className="flex-1 text-left">
              <span className="text-[8px] sm:text-[9px] font-black tracking-wider text-violet-500 uppercase block mb-0.5 leading-none">RHYTHM CONDUCTOR</span>
              <div className="text-[11px] sm:text-xs md:text-sm font-black text-slate-800 leading-normal">
                {mascotBubble}
              </div>
            </div>
          </div>

        </div>

        {/* GIANT INTERACTIVE INSTRUMENTS GRID SECTION */}
        <div className="w-full max-w-2xl mx-auto z-10 flex flex-col items-center gap-2">
          <p className="text-[9.5px] font-black uppercase tracking-widest text-[#6b21a8] leading-none select-none my-1">
            👉 TAP TO PLAY AND REPLICATE MELODY:
          </p>

          <div className="grid grid-cols-4 gap-3 w-full">
            {Object.values(COZY_BEATS).map((beat) => {
              const isWrong = wrongOptionId === beat.id;
              return (
                <motion.button
                  key={`inst-${beat.id}`}
                  whileHover={{ scale: 1.06, y: -4 }}
                  whileTap={{ scale: 0.92 }}
                  animate={isWrong ? { x: [-10, 10, -8, 8, 0] } : {}}
                  transition={{ duration: 0.5 }}
                  onClick={() => handleInstrumentPress(beat)}
                  className={`flex flex-col justify-between items-center rounded-3xl p-3 border-4 bg-gradient-to-b shadow-md relative overflow-hidden text-white cursor-pointer select-none transition-all ${beat.colorClass} ${beat.gradient} ${
                    hasSolvedRound ? 'opacity-60 cursor-default' : 'hover:brightness-105 hover:scale-105 active:scale-95'
                  }`}
                >
                  <div className="absolute inset-x-0 top-0 h-[45%] bg-white/20 rounded-t-xl" />
                  
                  {/* Glowing halo indicator */}
                  <div className="bg-white/25 w-11 h-11 sm:w-13 sm:h-13 rounded-full flex items-center justify-center shadow-lg border border-white/20">
                    <span className="text-3xl filter drop-shadow-md">{beat.emoji}</span>
                  </div>

                  <span className="text-[8px] sm:text-[9.5px] font-black uppercase tracking-wide text-white mt-2 font-sans">
                    {beat.name}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

      </div>

      {/* Completion Modal */}
      <AnimatePresence>
        {showRewardModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white border-4 border-violet-300 p-6 rounded-[3.2rem] shadow-2xl flex flex-col items-center text-center max-w-sm w-full relative"
            >
              <div className="text-6xl mb-2 animate-bounce">🏆🎹🥁</div>
              <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-indigo-600 uppercase tracking-wider leading-none">
                Groovy Master!
              </h3>
              <p className="text-stone-605 text-xs font-semibold mt-2.5 leading-snug">
                You synchronized all the magical acoustics beats! Our dancers are giving a giant cheer stand!
              </p>

              <div className="my-5 p-4 bg-gradient-to-r from-violet-50 to-indigo-50 border-2 border-dashed border-violet-250 rounded-3xl w-full flex flex-col items-center shadow-inner relative">
                <div className="p-3 bg-white rounded-2xl shadow-xl border border-violet-100 flex items-center justify-center w-20 h-20 text-4xl select-none animate-bounce-slow">
                  🎻
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#7c3aed] mt-2 block">
                  "SENSATIONAL BEAT MAESTRO"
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
                className="bg-gradient-to-r from-violet-550 to-indigo-600 text-white font-black text-xs tracking-widest uppercase px-6 py-4 rounded-2xl border-2 border-white shadow-lg inline-flex items-center gap-1 cursor-pointer"
              >
                Let’s Celebrate! 🏆⭐
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Tutorial Popup */}
      <AnimatePresence>
        {showTutorial && (
          <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white border-4 border-violet-200 p-6 rounded-[2.5rem] shadow-2xl max-w-sm w-full relative flex flex-col items-center text-center select-none"
            >
              <button 
                onClick={() => { playSound('CLICK'); setShowTutorial(false); onMarkTutorialShown('pattern-play-l2-music'); }}
                className="absolute top-4 right-4 bg-slate-100 text-slate-700 w-8 h-8 rounded-full border border-slate-200 cursor-pointer font-black text-xs hover:bg-slate-200"
              >
                ✕
              </button>

              <div className="text-5xl mb-2 animate-bounce">🥁🔔👏</div>
              <h3 className="text-lg font-black text-slate-850 uppercase tracking-wide">Rhythm Conductors</h3>
              <p className="text-violet-400 text-[9px] font-black tracking-wider uppercase mt-0.5 leading-none">Level 2 Tutorial</p>

              <div className="my-4 text-left w-full flex flex-col gap-3">
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">🎧</span>
                  <p className="text-[12px] text-slate-600 font-semibold leading-relaxed">
                    Tap the blue play button to listen to the repeating acoustic rhythms (Drum 🥁, Bell 🔔...)
                  </p>
                </div>
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">👉</span>
                  <p className="text-[12px] text-slate-600 font-semibold leading-relaxed">
                    Select and tap the giant instrument directly to match the sequence and complete the magical beat!
                  </p>
                </div>
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">🕺</span>
                  <p className="text-[12px] text-slate-600 font-semibold leading-relaxed">
                    Watch our little mascot slide, jump, and dance to your customized melodies perfectly!
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { playSound('CELEBRATE'); setShowTutorial(false); onMarkTutorialShown('pattern-play-l2-music'); }}
                className="bg-gradient-to-r from-violet-500 to-indigo-550 text-white font-black text-xs tracking-wider uppercase px-6 py-3 rounded-2xl border-2 border-white shadow-md cursor-pointer"
              >
                Let’s Jam! 🎹✨
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
