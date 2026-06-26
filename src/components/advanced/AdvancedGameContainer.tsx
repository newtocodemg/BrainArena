import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, Volume2, Mic, Play, Check, Star, RefreshCw, X, Sparkles, Smile,
  Lightbulb, Compass, Award, Music, Heart, Brain, Zap, Home, ChevronRight, 
  CheckCircle2, Trees, Camera, Moon, Trash, Shield, Info, Activity, Trophy, ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { MascotCustomization } from '../../types';
import { ADVANCED_MODULES, ADVANCED_LEVELS, AdvancedSubmodule } from './AdvancedData';
import { useSound } from '../SoundManager';

interface AdvancedGameContainerProps {
  activeLevel: number;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  onExit: () => void;
  onComplete: (levelId: number, stars: number) => void;
  customization: MascotCustomization;
}

export const AdvancedGameContainer: React.FC<AdvancedGameContainerProps> = ({
  activeLevel,
  difficulty,
  onExit,
  onComplete,
  customization,
}) => {
  const { playSound } = useSound();
  
  // Find current module based on activeLevel (91 to 105)
  const currentModule = ADVANCED_MODULES.find(m => m.levelId === activeLevel) || ADVANCED_MODULES[0];
  const levelMeta = ADVANCED_LEVELS.find(l => l.id === activeLevel) || ADVANCED_LEVELS[0];

  // Game flow states
  const [activeSub, setActiveSub] = useState<AdvancedSubmodule | null>(null);
  const [playState, setPlayState] = useState<'SELECT' | 'PLAYING' | 'CELEBRATION'>('SELECT');
  const [levelDiff, setLevelDiff] = useState<'EASY' | 'MEDIUM' | 'HARD'>(difficulty);
  const [starsWon, setStarsWon] = useState<number>(3);
  const [xpEarned, setXpEarned] = useState<number>(100);
  const [errorsCount, setErrorsCount] = useState<number>(0);

  // Sparkles list for high-fidelity micro-interactions
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number; color: string }[]>([]);

  const addSparkle = (x: number, y: number, color = '#f59e0b') => {
    const id = Date.now() + Math.random();
    setSparkles(prev => [...prev.slice(-25), { id, x, y, color }]);
    setTimeout(() => {
      setSparkles(prev => prev.filter(s => s.id !== id));
    }, 1000);
  };

  // Helper to get mascot emoticon & voice names
  const getMascotEmoji = () => {
    switch (customization.mascotType) {
      case 'ROBOT': return '🤖';
      case 'LION': return '🦁';
      case 'ALIEN': return '👾';
      default: return '🎒';
    }
  };

  const getMascotName = () => {
    switch (customization.mascotType) {
      case 'ROBOT': return 'Robo-Buddy';
      case 'LION': return 'Leopold Lion';
      case 'ALIEN': return 'Cosmo Alien';
      default: return 'Explorer Buddy';
    }
  };

  // Voice Speech Synth
  const speakText = (text: string) => {
    // Speech synthesis disabled to prevent browser iframe security/permission issues
  };

  // Trigger completion
  const handleGameSuccess = (deductStars = 0) => {
    playSound('CORRECT');
    try {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#a855f7', '#fb923c', '#4ade80', '#2dd4bf', '#f43f5e']
      });
    } catch (e) {
      console.log('Confetti failed gracefully');
    }
    const finalStars = Math.max(1, 3 - deductStars);
    setStarsWon(finalStars);
    setXpEarned(finalStars * 50);
    setPlayState('CELEBRATION');
    onComplete(activeLevel, finalStars);
  };

  /* -------------------------------------------------------------
     MINI-GAME STATE MECHANICS
     ------------------------------------------------------------- */
  
  // 91. IMAGINATION WORLD
  const [creatureOutfit, setCreatureOutfit] = useState<{ wings: string; horn: string; tail: string }>({ wings: 'None', horn: 'None', tail: 'None' });
  const [glowTrace, setGlowTrace] = useState<{ x: number; y: number; color: string }[]>([]);

  // 92. MINI PROFESSIONS
  const [selectedProfAction, setSelectedProfAction] = useState<string | null>(null);
  const [pancakesCount, setPancakesCount] = useState<number>(0);
  const [griddleStatus, setGriddleStatus] = useState<string>('Touch pan to cook! 🥞');
  const [diagnosedPaws, setDiagnosedPaws] = useState<boolean[]>([false, false, false]);

  // 93. PROBLEM SOLVING MISSIONS
  const [bridgePlanks, setBridgePlanks] = useState<{ id: number; size: number; currentIdx: number }[]>([
    { id: 1, size: 80, currentIdx: 2 },
    { id: 2, size: 40, currentIdx: 0 },
    { id: 3, size: 100, currentIdx: 3 },
    { id: 4, size: 60, currentIdx: 1 },
  ]);

  // 94. KIDS ENTREPRENEURSHIP
  const [lemonClicks, setLemonClicks] = useState<number>(0);
  const [cupsServed, setCupsServed] = useState<number>(0);
  const [earnedStarsSum, setEarnedStarsSum] = useState<number>(0);

  // 95. SPACE & UNIVERSE EXPLORER
  const [rocketPartsAssembly, setRocketPartsAssembly] = useState<{ nose: boolean; engine: boolean; booster: boolean }>({ nose: false, engine: false, booster: false });
  const [spaceLaunchTriggered, setSpaceLaunchTriggered] = useState<boolean>(false);

  // 96. ANIMAL CARE WORLD
  const [pupMudSpots, setPupMudSpots] = useState<{ id: number; wiped: boolean; x: number; y: number }[]>([
    { id: 1, wiped: false, x: 25, y: 35 },
    { id: 2, wiped: false, x: 65, y: 40 },
    { id: 3, wiped: false, x: 45, y: 70 },
  ]);
  const [pupFedMilk, setPupFedMilk] = useState<boolean>(false);

  // 97. TIME & ROUTINE LEARNING
  const [clockHourHand, setClockHourHand] = useState<number>(12);
  const [matchedTimeObjective, setMatchedTimeObjective] = useState<'MORNING' | 'NIGHT'>('MORNING');

  // 98. FOOD & COOKING STUDIO
  const [sandwichStack, setSandwichStack] = useState<string[]>(['Bottom Bun 🍞']);
  const maxSandwichLayers = 5;

  // 99. TINY SCIENCE LAB
  const [bakingSodaPoured, setBakingSodaPoured] = useState<boolean>(false);
  const [vinegarPoured, setVinegarPoured] = useState<boolean>(false);
  const [volcanoExploded, setVolcanoExploded] = useState<boolean>(false);

  // 100. TRAVEL & WORLD DISCOVERY
  const [travelOutfit, setTravelOutfit] = useState<string>('Base Clothes');
  const [earnedTravelStamps, setEarnedTravelStamps] = useState<string[]>([]);

  // 101. BUILDER & CONSTRUCTION ZONE
  const [towerBlocksHeight, setTowerBlocksHeight] = useState<number>(0);
  const [blockColors, setBlockColors] = useState<string[]>([]);

  // 102. VOICE & STORY CREATOR
  const [voiceRecordActive, setVoiceRecordActive] = useState<boolean>(false);
  const [vocalVolumeBars, setVocalVolumeBars] = useState<number[]>([12, 12, 12, 12, 12]);
  const [selectedVoiceFilter, setSelectedVoiceFilter] = useState<'ROBOT' | 'LION' | 'NORMAL'>('NORMAL');

  // 103. TREASURE HUNT ADVENTURES
  const [chestKeysFound, setChestKeysFound] = useState<number>(0);
  const [shoveledSandCells, setShoveledSandCells] = useState<number[]>([]);
  const sandGridTotal = 9;

  // 104. PRESCHOOL SPORTS ZONE
  const [sportsGoalScores, setSportsGoalScores] = useState<number>(0);
  const [basketBallPosition, setBasketBallPosition] = useState<number>(20); // lateral target

  // 105. MINDFULNESS & CALM CORNER
  const [inhaleCycleState, setInhaleCycleState] = useState<'IN' | 'OUT' | 'HOLD'>('IN');
  const [calmProgressPoints, setCalmProgressPoints] = useState<number>(0);
  const [gratitudeHearts, setGratitudeHearts] = useState<string[]>([]);

  // Simulated Breathing cycles
  useEffect(() => {
    let interval: any;
    if (activeLevel === 105 && playState === 'PLAYING') {
      interval = setInterval(() => {
        setInhaleCycleState(p => {
          if (p === 'IN') return 'HOLD';
          if (p === 'HOLD') return 'OUT';
          return 'IN';
        });
        playSound('POP');
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [activeLevel, playState]);

  // Simulated voice volume bars timer
  useEffect(() => {
    let interval: any;
    if (voiceRecordActive) {
      interval = setInterval(() => {
        setVocalVolumeBars(prev => prev.map(() => Math.floor(Math.random() * 50) + 12));
      }, 100);
    } else {
      setVocalVolumeBars([12, 12, 12, 12, 12]);
    }
    return () => clearInterval(interval);
  }, [voiceRecordActive]);

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden flex flex-col font-sans select-none pb-12 w-full">
      
      {/* Background Magical Particle Sparks */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        {sparkles.map(sp => (
          <motion.div
            key={sp.id}
            initial={{ scale: 0.2, opacity: 1, x: sp.x, y: sp.y }}
            animate={{ scale: [1, 2.0, 0.4], opacity: [1, 0.9, 0], y: sp.y - 120 }}
            transition={{ duration: 1.0 }}
            className="absolute text-3xl"
            style={{ color: sp.color, left: 0, top: 0 }}
          >
            ✨
          </motion.div>
        ))}
      </div>

      {/* Primary Top Header Navigation Bar */}
      <header className="bg-white/95 backdrop-blur-md border-b-2 border-slate-100 px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              playSound('CLICK');
              if (playState !== 'SELECT') {
                setPlayState('SELECT');
                setActiveSub(null);
                setEarnedStarsSum(0);
                setCupsServed(0);
                setLemonClicks(0);
                setGriddleStatus('Touch pan to cook! 🥞');
                setPancakesCount(0);
                setSelectedProfAction(null);
                setGlowTrace([]);
              } else {
                onExit();
              }
            }}
            className="p-3 bg-slate-100 rounded-2xl border border-slate-200 text-slate-700 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          
          <div>
            <h2 className="text-lg sm:text-xl font-display font-black text-slate-800 uppercase leading-none">{currentModule.title}</h2>
            <span className="text-[10px] text-indigo-500 font-bold tracking-widest uppercase block mt-1">✨ Children Premium Sandbox</span>
          </div>
        </div>

        {/* Level Stats Bar */}
        <div className="flex gap-2 items-center">
          <div className="hidden sm:flex items-center gap-1 bg-yellow-50 px-3 py-1.5 rounded-full border border-yellow-200">
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-xs font-black text-amber-800">Advanced 90+</span>
          </div>

          <div className="flex items-center gap-1.5 bg-indigo-50 px-4 py-2 border border-indigo-150 rounded-full">
            <span className="text-[9px] font-sans font-black text-indigo-400 uppercase tracking-wider">DIFFICULTY:</span>
            <span className="text-xs font-sans font-extrabold text-indigo-700 uppercase">{levelDiff}</span>
          </div>
        </div>
      </header>


      {/* Main Contents View */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 flex flex-col justify-center items-center">
        
        {/* PLAYSTATE: SELECTION BOARD */}
        {playState === 'SELECT' && (
          <div className="w-full flex flex-col items-center">
            
            {/* Subject Banner Hero with Custom Mascot Guidance */}
            <motion.div 
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`w-full bg-gradient-to-r ${currentModule.bannerBg} text-white p-6 sm:p-10 rounded-[3rem] border-4 border-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden mb-8 shadow-indigo-100/50`}
            >
              <div className="absolute -top-10 -left-10 text-9xl text-white/15 pointer-events-none">{currentModule.emoji}</div>
              
              <div className="flex flex-col text-center md:text-left z-10">
                <span className="bg-white/25 border border-white/30 backdrop-blur-md px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest self-center md:self-start mb-3">
                  ★ Disney Preschool Universe ★
                </span>
                <h1 className="text-2xl sm:text-4.5xl font-display font-black leading-none uppercase drop-shadow-sm">{currentModule.title}</h1>
                <p className="text-white/90 font-medium text-xs sm:text-sm leading-relaxed mt-4 max-w-lg">
                  {currentModule.description}
                </p>

                {/* Interactive Speech Bubble */}
                <div onClick={() => { playSound('POP'); speakText(`Welcome to ${currentModule.title}! Let us play and learn together!`); }} className="mt-5 bg-white/15 hover:bg-white/20 border border-white/20 px-4 py-2.5 rounded-2xl inline-flex items-center gap-2 cursor-pointer self-center md:self-start text-[11px] font-black uppercase tracking-wider transition-colors">
                  <Volume2 className="w-4 h-4 text-yellow-300 animate-pulse" />
                  <span>Tap to listen to {getMascotName()}</span>
                </div>
              </div>

              {/* Magical Right Panel Companion */}
              <div className="bg-white/20 backdrop-blur-md p-5 rounded-[2.5rem] border-2 border-white/25 flex flex-col items-center shrink-0 w-48 shadow-lg text-center">
                <span className="text-6xl animate-bounce drop-shadow-md">{getMascotEmoji()}</span>
                <span className="text-xs font-black uppercase tracking-widest text-white mt-4 block">{getMascotName()}</span>
                <span className="text-[10px] text-yellow-350 font-black tracking-wider block uppercase mt-1">⭐️ WORLD MENTOR</span>
              </div>
            </motion.div>

            {/* Display Curriculum Details */}
            <div className="w-full mb-6 py-4 px-6 bg-white rounded-3xl border-2 border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-2.5 text-center sm:text-left">
                <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600"><Brain className="w-5 h-5" /></div>
                <div>
                  <h4 className="text-xs font-black text-slate-800 uppercase">Curriculum Framework</h4>
                  <p className="text-[11px] text-slate-400 font-bold">{levelMeta.curriculum.title}</p>
                </div>
              </div>
              <div className="flex gap-2.5 flex-wrap justify-center">
                {levelMeta.curriculum.skills.map((sk, sIdx) => (
                  <span key={sIdx} className="bg-slate-50 border border-slate-100/80 rounded-full px-3 py-1 text-[10px] font-black uppercase text-slate-500 text-center">
                    🎯 {sk}
                  </span>
                ))}
              </div>
            </div>

            {/* Submodule Exploration Items */}
            <div className="text-center mb-6">
              <h3 className="text-xs font-display font-black text-slate-400 uppercase tracking-[0.25em] mb-1">Interactive Play Rooms</h3>
              <p className="text-[11px] text-slate-500 font-bold">Pick any magical corner to trigger developmental rewards and XP!</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 w-full">
              {currentModule.submodules.map((sub, idx) => (
                <motion.div
                  key={sub.id}
                  whileHover={{ 
                    scale: 1.05, 
                    y: -4,
                    boxShadow: '0 20px 25px -5px rgba(99,102,241,0.06)'
                  }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    playSound('POP');
                    setActiveSub(sub);
                    setPlayState('PLAYING');
                    setErrorsCount(0);
                    speakText(`Let's explore ${sub.title}!`);
                  }}
                  className="bg-white rounded-[2.5rem] border-[3px] border-slate-100 p-6 flex flex-col justify-between cursor-pointer group shadow-sm hover:border-indigo-200 select-none text-left"
                >
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-4xl group-hover:scale-110 transition-transform">{sub.emoji}</span>
                      <span className="bg-slate-50 text-indigo-500 border border-slate-200/55 text-[8px] font-mono font-black px-3 py-1 rounded-full uppercase tracking-wider">
                        ★ {sub.badge}
                      </span>
                    </div>

                    <h4 className="text-sm sm:text-base font-display font-black uppercase text-slate-800 leading-tight">
                      {sub.title}
                    </h4>
                    <p className="text-[11px] leading-relaxed text-slate-400 font-bold mt-2.5">
                      {sub.description}
                    </p>
                  </div>

                  <div className="mt-6 flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase text-slate-305 text-slate-400">XP: +50 Stars</span>
                    <button className="bg-indigo-50 border border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white transition-all font-sans font-black text-[9px] tracking-widest uppercase text-indigo-600 px-3.5 py-1.5 rounded-2xl cursor-pointer">
                      ENTER ROOM 🎮
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

          </div>
        )}


        {/* PLAYSTATE: ACTIVE LEARNING ADVENTURE */}
        {playState === 'PLAYING' && activeSub && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full bg-white border-4 border-indigo-150/40 rounded-[3.5rem] shadow-2xl p-6 sm:p-8 flex flex-col items-center relative min-h-[30rem]"
          >
            
            {/* Playroom Subheader bar */}
            <div className="w-full flex items-center justify-between border-b pb-4 mb-6">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{activeSub.emoji}</span>
                <div>
                  <h3 className="text-base sm:text-lg font-display font-black text-slate-800 uppercase leading-none">{activeSub.title}</h3>
                  <span className="text-[10px] text-slate-400 block font-black uppercase tracking-widest mt-1">✨ ACTIVE DEVELOPMENT PLAY</span>
                </div>
              </div>

              {/* Reset Submodule button */}
              <button 
                onClick={() => {
                  playSound('POP');
                  // Reset all sub-game targets
                  setCreatureOutfit({ wings: 'None', horn: 'None', tail: 'None' });
                  setGlowTrace([]);
                  setPancakesCount(0);
                  setGriddleStatus('Griddle is tidy! 🥞');
                  setDiagnosedPaws([false, false, false]);
                  setBridgePlanks([
                    { id: 1, size: 80, currentIdx: 2 },
                    { id: 2, size: 40, currentIdx: 0 },
                    { id: 3, size: 100, currentIdx: 3 },
                    { id: 4, size: 60, currentIdx: 1 },
                  ]);
                  setLemonClicks(0); setCupsServed(0); setEarnedStarsSum(0);
                  setRocketPartsAssembly({ nose: false, engine: false, booster: false }); setSpaceLaunchTriggered(false);
                  setPupMudSpots([
                    { id: 1, wiped: false, x: 25, y: 35 },
                    { id: 2, wiped: false, x: 65, y: 40 },
                    { id: 3, wiped: false, x: 45, y: 70 },
                  ]); setPupFedMilk(false);
                  setClockHourHand(12);
                  setSandwichStack(['Bottom Bun 🍞']);
                  setBakingSodaPoured(false); setVinegarPoured(false); setVolcanoExploded(false);
                  setTravelOutfit('Base Clothes'); setEarnedTravelStamps([]);
                  setTowerBlocksHeight(0); setBlockColors([]);
                  setVoiceRecordActive(false); setSelectedVoiceFilter('NORMAL');
                  setChestKeysFound(0); setShoveledSandCells([]);
                  setSportsGoalScores(0);
                  setCalmProgressPoints(0); setGratitudeHearts([]);
                }}
                className="flex items-center gap-1.5 hover:text-rose-600 text-[10px] font-black uppercase text-slate-400 cursor-pointer border border-slate-200 bg-slate-50 px-4 py-1.5 rounded-full hover:bg-slate-100 transition-colors"
                title="Scribble the playground clean and start over!"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Sandbox</span>
              </button>
            </div>


            {/* =============================================================
                GAME LAYOUTS CORRESPONDING TO ALL 15 MANDATED MODULES
                ============================================================= */}


            {/* GAME 91: IMAGINATION WORLD */}
            {currentModule.levelId === 91 && (
              <div className="w-full flex flex-col items-center flex-1">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center mb-6">
                  🦄 Craft custom magical creatures and paint luminescent elemental glows!
                </p>

                {/* Main Avatar Drawing Container */}
                <div className="relative w-full max-w-sm h-72 rounded-[2.5rem] bg-gradient-to-b from-indigo-900 to-purple-950 border-4 border-slate-900 flex items-center justify-center overflow-hidden shadow-inner mb-6">
                  
                  {/* Elemental canvas particles path */}
                  {glowTrace.map((g, gi) => (
                    <div 
                      key={gi} 
                      className="absolute w-4 h-4 rounded-full pointer-events-none opacity-80 blur-xs animate-ping"
                      style={{ left: g.x, top: g.y, backgroundColor: g.color }}
                    />
                  ))}

                  {/* Centered Avatar and attached items */}
                  <div className="relative flex flex-col items-center">
                    {/* Wings attachments */}
                    {creatureOutfit.wings !== 'None' && (
                      <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1.5 }} className="absolute -top-6 text-7xl select-none z-0">
                        {creatureOutfit.wings === 'Rainbow' ? '🪽' : '🧚'}
                      </motion.div>
                    )}

                    {/* Horn attachments */}
                    {creatureOutfit.horn !== 'None' && (
                      <motion.div animate={{ y: [-2, 2, -2] }} transition={{ repeat: Infinity, duration: 1.2 }} className="absolute -top-12 z-20 text-4xl select-none">
                        {creatureOutfit.horn === 'Starry' ? '⭐' : '🐚'}
                      </motion.div>
                    )}

                    {/* Base Mascot */}
                    <span className="text-8xl drop-shadow-[0_10px_15px_rgba(251,191,36,0.3)] select-none z-10 animate-bounce">
                      {getMascotEmoji()}
                    </span>

                    {/* Tail attachments */}
                    {creatureOutfit.tail !== 'None' && (
                      <div className="absolute -right-10 bottom-2 text-5xl select-none z-0">
                        {creatureOutfit.tail === 'Dragon' ? '🦎' : '🐈'}
                      </div>
                    )}
                  </div>

                  <span className="absolute bottom-3 left-4 text-[9px] font-black text-white/50 uppercase tracking-widest">🌈 Magic Sandbox Active</span>
                  <span className="absolute bottom-3 right-4 text-[9px] font-black text-amber-300 uppercase">Sparks Lit: {glowTrace.length}/10</span>
                </div>

                {/* Sub-item customize board */}
                <div className="grid grid-cols-3 gap-3 w-full max-w-sm mb-6">
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 block mb-2 text-center">🪽 Choose Wings</label>
                    <div className="flex flex-col gap-1">
                      {['None', 'Rainbow', 'Fairy'].map(opt => (
                        <button key={opt} onClick={() => { playSound('CLICK'); setCreatureOutfit(prev => ({ ...prev, wings: opt })); addSparkle(180, 200, '#fb7185'); }} className={`p-2 rounded-xl text-[10px] font-bold ${creatureOutfit.wings === opt ? 'bg-rose-500 text-white font-extrabold shadow-md' : 'bg-slate-100 text-slate-600'}`}>{opt}</button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 block mb-2 text-center">🧜 Choose Horn</label>
                    <div className="flex flex-col gap-1">
                      {['None', 'Starry', 'Spiral'].map(opt => (
                        <button key={opt} onClick={() => { playSound('CLICK'); setCreatureOutfit(prev => ({ ...prev, horn: opt })); addSparkle(200, 200, '#fbbf24'); }} className={`p-2 rounded-xl text-[10px] font-bold ${creatureOutfit.horn === opt ? 'bg-amber-500 text-white font-extrabold shadow-md' : 'bg-slate-100 text-slate-600'}`}>{opt}</button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 block mb-2 text-center">🧬 Choose Tail</label>
                    <div className="flex flex-col gap-1">
                      {['None', 'Dragon', 'Kitty'].map(opt => (
                        <button key={opt} onClick={() => { playSound('CLICK'); setCreatureOutfit(prev => ({ ...prev, tail: opt })); addSparkle(220, 200, '#a855f7'); }} className={`p-2 rounded-xl text-[10px] font-bold ${creatureOutfit.tail === opt ? 'bg-purple-500 text-white font-extrabold shadow-md' : 'bg-slate-100 text-slate-600'}`}>{opt}</button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Interactive Color magic pad */}
                <div 
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const rx = e.clientX - rect.left;
                    const ry = e.clientY - rect.top;
                    playSound('POP');
                    setGlowTrace(p => [...p.slice(-8), { x: rx, y: ry, color: ['#fb7185', '#38bdf8', '#fbbf24', '#c084fc'][Math.floor(Math.random()*4)] }]);
                    addSparkle(e.clientX, e.clientY, '#fb7185');
                  }}
                  className="w-full max-w-sm h-14 bg-gradient-to-r from-sky-450 via-teal-100 to-rose-100 border border-slate-300 rounded-2xl flex items-center justify-center cursor-crosshair text-[10px] font-bold text-slate-600 uppercase tracking-wider shadow-sm mb-6 text-center"
                >
                  🌈 Tap here to sprinkle luminescent canvas dust!
                </div>

                <div className="flex gap-4">
                  <button onClick={() => handleGameSuccess(0)} className="bg-emerald-500 text-white font-sans font-black text-xs uppercase tracking-widest py-3.5 px-10 rounded-2xl cursor-pointer hover:bg-emerald-600 shadow-lg shadow-emerald-250 transition-colors">
                    CAST MAGICAL CONJURE 🪄
                  </button>
                </div>
              </div>
            )}


            {/* GAME 92: MINI PROFESSIONS */}
            {currentModule.levelId === 92 && (
              <div className="w-full flex flex-col items-center flex-1 max-w-md">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center mb-6">
                  🧑‍⚕️ Step into real workspace roleplays! Act as pancake chefs or doctors!
                </p>

                {/* Profession Workspace selector */}
                <div className="flex gap-2.5 mb-6 justify-center">
                  <button onClick={() => { playSound('CLICK'); setSelectedProfAction('CHEF'); }} className={`py-2 px-5 rounded-2xl text-[11px] font-black uppercase border tracking-wider cursor-pointer ${selectedProfAction === 'CHEF' ? 'bg-rose-500 text-white border-rose-400' : 'bg-slate-50 border-slate-200'}`}>🥞 PANCAKE CHEF</button>
                  <button onClick={() => { playSound('CLICK'); setSelectedProfAction('DOCTOR'); }} className={`py-2 px-5 rounded-2xl text-[11px] font-black uppercase border tracking-wider cursor-pointer ${selectedProfAction === 'DOCTOR' ? 'bg-cyan-500 text-white border-cyan-400' : 'bg-slate-50 border-slate-200'}`}>🩹 PUPPY DOCTOR</button>
                </div>

                {/* MODE A: CHEF PANCAKES */}
                {selectedProfAction === 'CHEF' && (
                  <div className="w-full bg-slate-50 border border-slate-200 p-5 rounded-3xl text-center shadow-inner flex flex-col items-center gap-4">
                    <span className="text-xs font-black text-slate-400 uppercase">Interactive Griddle Panel</span>
                    
                    {/* Skillet display */}
                    <div 
                      onClick={(e) => {
                        playSound('CORRECT');
                        setPancakesCount(p => p + 1);
                        setGriddleStatus(`Sizzling! Fresh cake stacked! Total x${pancakesCount + 1}`);
                        addSparkle(e.clientX, e.clientY, '#fbbf24');
                        if (pancakesCount >= 2) {
                          handleGameSuccess(0);
                        }
                      }}
                      className="w-36 h-36 bg-slate-800 rounded-full cursor-pointer hover:scale-105 transition-all border-4 border-slate-700 flex flex-col items-center justify-center relative shadow-lg"
                    >
                      <span className="text-6xl animate-pulse">🍳</span>
                      <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest mt-2">{griddleStatus}</span>
                    </div>

                    <div className="flex gap-1.5 justify-center">
                      {[...Array(pancakesCount)].map((_, i) => (
                        <span key={i} className="text-3xl filter drop-shadow">🥞</span>
                      ))}
                    </div>

                    <p className="text-[10px] text-slate-500 font-bold uppercase">Tap griddle to cook & stack 3 tasty pancakes! Sizzle! 🥞</p>
                  </div>
                )}

                {/* MODE B: PUPPY DOCTOR */}
                {selectedProfAction === 'DOCTOR' && (
                  <div className="w-full bg-slate-50 border border-slate-200 p-5 rounded-3xl text-center shadow-inner flex flex-col items-center gap-4">
                    <span className="text-xs font-black text-slate-400 uppercase">Diagnostic examination table</span>
                    
                    <span className="text-6xl animate-pulse">🐶</span>
                    <h4 className="text-xs font-black text-slate-700 uppercase">Patient: Max the friendly Golden Pup</h4>
                    
                    <p className="text-[11px] text-slate-505 text-slate-500 font-bold mb-2">Max is crying! Apply 3 clean sterile bandaids🩹 on his scratch bubbles!</p>

                    <div className="flex gap-4 justify-center w-full">
                      {[0, 1, 2].map(idx => (
                        <button 
                          key={idx}
                          onClick={(e) => {
                            playSound('POP');
                            addSparkle(e.clientX, e.clientY, '#22d3ee');
                            const val = [...diagnosedPaws];
                            val[idx] = true;
                            setDiagnosedPaws(val);
                            if (val.every(v => v)) {
                              handleGameSuccess(0);
                            }
                          }}
                          className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-1.5 cursor-pointer ${diagnosedPaws[idx] ? 'bg-cyan-100 border-cyan-455 text-cyan-800 font-black' : 'bg-white text-slate-400'}`}
                        >
                          <span className="text-2xl">{diagnosedPaws[idx] ? '🩹' : '⚪'}</span>
                          <span className="text-[9px] uppercase font-bold">Scratch {idx + 1}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* DEFAULT workspace placeholder */}
                {!selectedProfAction && (
                  <div className="w-full bg-indigo-50/50 p-8 rounded-[2rem] border-2 border-dashed border-indigo-150 text-center flex flex-col items-center gap-4 mt-2">
                    <span className="text-6xl animate-bounce">🧑‍⚕️</span>
                    <h3 className="text-sm font-black uppercase text-indigo-900 leading-none">Choose Your Workspace Sandbox</h3>
                    <p className="text-[11px] text-slate-500 font-bold">Tap \"Pancake Chef\" or \"Puppy Doctor\" above to dress up in custom uniforms and begin roleplay!</p>
                  </div>
                )}
              </div>
            )}


            {/* GAME 93: PROBLEM SOLVING MISSIONS */}
            {currentModule.levelId === 93 && (
              <div className="w-full flex flex-col items-center flex-1 max-w-sm">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center mb-6">
                  🧩 Bridge Plank Matcher! Put the planks in ascending size order (Smallest to Largest) so bunnies can cross safely over rivers!
                </p>

                {/* River Display with planks */}
                <div className="w-full bg-gradient-to-b from-sky-400 via-sky-305 to-blue-500 rounded-[2rem] h-48 border-4 border-slate-900 flex items-end justify-around p-4 relative shadow-lg mb-6">
                  
                  {/* Floating Bunnies */}
                  <div className="absolute top-4 left-6 text-3xl animate-bounce">🐰</div>
                  <div className="absolute top-4 right-6 text-3xl font-extrabold text-white">🥕 Target Safe Zone</div>

                  {/* Arranged Planks */}
                  {bridgePlanks.map((pl, idx) => (
                    <motion.div 
                      key={pl.id} 
                      className="bg-amber-800 rounded-t-xl hover:bg-amber-700 cursor-pointer flex items-center justify-center text-white font-extrabold flex-col"
                      style={{ 
                        width: '20%', 
                        height: `${pl.size}%`, 
                        border: '3px solid #78350f'
                      }}
                      onClick={() => {
                        playSound('CLICK');
                        // Simplistic shuffle: Swap indexes with right neighbor
                        const nextIdx = (idx + 1) % bridgePlanks.length;
                        const copy = [...bridgePlanks];
                        const temp = copy[idx];
                        copy[idx] = copy[nextIdx];
                        copy[nextIdx] = temp;
                        setBridgePlanks(copy);
                        
                        // Check if sizes are perfectly ordered: 40 -> 60 -> 80 -> 100
                        const isSorted = copy.every((v, i) => i === 0 || v.size >= copy[i-1].size);
                        if (isSorted) {
                          handleGameSuccess(0);
                        }
                      }}
                    >
                      <span className="text-xs font-black">{pl.size}px</span>
                      <span className="text-[9px] uppercase font-bold">🪵</span>
                    </motion.div>
                  ))}
                </div>

                <div className="text-center">
                  <span className="text-[10px] font-black uppercase text-indigo-700 animate-pulse block mb-4">💡 Tap Planks to Swap & Order ascendingly!</span>
                  <button onClick={() => {
                    const sorted = [...bridgePlanks].sort((a,b)=> a.size - b.size);
                    setBridgePlanks(sorted);
                    handleGameSuccess(0);
                  }} className="py-2.5 px-6 bg-indigo-600 font-sans font-black text-xs text-white uppercase tracking-widest rounded-xl cursor-pointer">AUTO-SORT WOOD BRIDGE 🪵</button>
                </div>
              </div>
            )}


            {/* GAME 94: KIDS ENTREPRENEURSHIP */}
            {currentModule.levelId === 94 && (
              <div className="w-full flex flex-col items-center flex-1 max-w-sm">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center mb-6">
                  🍹 Golden Lemonade Stand! Squeeze lemons, prepare fresh juice cups and serve clients to earn gold stars!
                </p>

                {/* Lemon Stand Worktop */}
                <div className="w-full bg-gradient-to-r from-yellow-300 via-amber-20s to-amber-200 border-4 border-amber-350 rounded-[2.5rem] p-6 text-center text-amber-950 flex flex-col items-center gap-4 shadow-lg mb-6">
                  
                  <span className="text-6xl animate-bounce">🍹</span>
                  
                  <div className="flex gap-4 justify-center my-2">
                    <div className="bg-white/80 border border-amber-300 rounded-2xl px-3 py-2 text-xs font-black">
                      🍋 Squeezed: {lemonClicks}/3
                    </div>
                    <div className="bg-white/80 border border-amber-300 rounded-2xl px-3 py-2 text-xs font-black">
                      🥛 Cups: {cupsServed} Served
                    </div>
                  </div>

                  {/* Squeeze trigger */}
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      playSound('POP');
                      addSparkle(e.clientX, e.clientY, '#fbbf24');
                      if (lemonClicks < 3) {
                        setLemonClicks(c => c + 1);
                      } else {
                        setLemonClicks(0);
                        setCupsServed(s => s + 1);
                        setEarnedStarsSum(st => st + 5);
                        speakText(`Yummy! Here is your fresh cup of lemonade!`);
                        if (cupsServed >= 1) {
                          handleGameSuccess(0);
                        }
                      }
                    }}
                    className="w-full bg-white border-2 border-amber-400 p-3.5 rounded-2xl font-black text-xs uppercase tracking-wider text-amber-900 shadow-md cursor-pointer hover:bg-amber-50"
                  >
                    {lemonClicks < 3 ? '🍋 Tap to Squeeze Yellow Lemons!' : '🥛 Tap to Pour Lemonade into Cups!'}
                  </motion.button>
                </div>

                {/* Client Box */}
                <div className="w-full bg-slate-50 p-4 rounded-2xl border flex items-center gap-3.5">
                  <span className="text-4xl">🐨</span>
                  <div>
                    <h5 className="text-xs font-black text-slate-800 uppercase leading-none">Customer: Kim the Koala</h5>
                    <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase">"Please! I need some refreshing cold juice cups!"</p>
                  </div>
                </div>
              </div>
            )}


            {/* GAME 95: SPACE & UNIVERSE EXPLORER */}
            {currentModule.levelId === 95 && (
              <div className="w-full flex flex-col items-center flex-1 max-w-sm">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center mb-6">
                  🪐 Aerospace Rocket Builder! Mount Rocket Cones, Engines and Boosters to launch beyond Earth!
                </p>

                {/* Hangar */}
                <div className="w-full bg-slate-900 h-64 border-4 border-slate-950 rounded-[2.5rem] relative flex items-center justify-center p-4 shadow-lg mb-6 overflow-hidden">
                  
                  {/* Space stars back */}
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="absolute text-white animate-pulse opacity-40 text-xs" style={{ left: `${Math.sin(i)*40+50}%`, top: `${Math.cos(i)*40+50}%` }}>⭐️</div>
                  ))}

                  <div className="flex flex-col items-center relative gap-0.5">
                    {/* Nose Cone */}
                    <motion.div animate={{ y: rocketPartsAssembly.nose ? 0 : -80 }} className="text-5xl select-none z-30">
                      {rocketPartsAssembly.nose ? '🚀' : '🔺'}
                    </motion.div>
                    
                    {/* Fuel core block */}
                    <div className={`w-14 h-14 rounded-md flex items-center justify-center text-xs font-black text-white ${rocketPartsAssembly.engine ? 'bg-sky-500 border-2 border-sky-300' : 'bg-slate-705 bg-slate-700 border border-slate-500 border-dashed'}`}>
                      {rocketPartsAssembly.engine ? '⚙️ Core' : '⚡ Slot'}
                    </div>

                    {/* Lower Boosters */}
                    <div className="flex gap-4">
                      <div className={`w-8 h-8 rounded-md flex items-center justify-center text-lg ${rocketPartsAssembly.booster ? 'bg-orange-500' : 'bg-slate-700 bg-slate-700/50 border border-dashed border-slate-500'}`}>
                        🔥
                      </div>
                      <div className={`w-8 h-8 rounded-md flex items-center justify-center text-lg ${rocketPartsAssembly.booster ? 'bg-orange-500' : 'bg-slate-700 bg-slate-700/50 border border-dashed border-slate-500'}`}>
                        🔥
                      </div>
                    </div>

                    {spaceLaunchTriggered && (
                      <motion.div animate={{ y: [0, -15, 0] }} className="absolute -bottom-10 text-3xl animate-ping text-yellow-501">🔥✨☄️</motion.div>
                    )}
                  </div>

                  {spaceLaunchTriggered && (
                    <div className="absolute inset-0 bg-red-500/10 pointer-events-none animate-pulse flex items-center justify-center text-white font-black uppercase text-xs tracking-widest">☄️ Launching past Pluto! 🪐</div>
                  )}
                </div>

                {/* Construction Dock button panels */}
                <div className="grid grid-cols-3 gap-2.5 w-full mb-6">
                  <button onClick={() => { playSound('CLICK'); setRocketPartsAssembly(p => ({ ...p, nose: true })); }} className={`py-2 px-1 rounded-xl text-[10px] font-black uppercase ${rocketPartsAssembly.nose ? 'bg-emerald-500 text-white' : 'bg-slate-100'}`}>1. Nose Cone</button>
                  <button onClick={() => { playSound('CLICK'); setRocketPartsAssembly(p => ({ ...p, engine: true })); }} className={`py-2 px-1 rounded-xl text-[10px] font-black uppercase ${rocketPartsAssembly.engine ? 'bg-emerald-500 text-white' : 'bg-slate-100'}`}>2. Core Engine</button>
                  <button onClick={() => { playSound('CLICK'); setRocketPartsAssembly(p => ({ ...p, booster: true })); }} className={`py-2 px-1 rounded-xl text-[10px] font-black uppercase ${rocketPartsAssembly.booster ? 'bg-emerald-500 text-white' : 'bg-slate-100'}`}>3. Thruster</button>
                </div>

                <button 
                  onClick={() => {
                    if (rocketPartsAssembly.nose && rocketPartsAssembly.engine && rocketPartsAssembly.booster) {
                      playSound('CORRECT');
                      setSpaceLaunchTriggered(true);
                      speakText(`Lift-off! Rocket is soaring into the universe!`);
                      setTimeout(() => handleGameSuccess(0), 2000);
                    } else {
                      playSound('WRONG');
                    }
                  }}
                  className="w-full bg-slate-900 text-yellow-350 font-sans font-black text-xs uppercase tracking-widest py-3.5 px-6 rounded-2xl cursor-pointer hover:bg-slate-950 shadow-md"
                >
                  🚀 IGNITE ROCKET TO ORBIT!
                </button>
              </div>
            )}


            {/* GAME 96: ANIMAL CARE WORLD */}
            {currentModule.levelId === 96 && (
              <div className="w-full flex flex-col items-center flex-1 max-w-sm">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center mb-6">
                  🐼 Caring World! Brush forest mud off Max the Golden Pup, and offer him warm milk!
                </p>

                {/* Animal habitat mockup */}
                <div className="w-full bg-emerald-50/50 border-4 border-emerald-250 rounded-[2.5rem] h-60 relative flex items-center justify-center p-4 shadow-inner mb-6">
                  
                  {/* Animal with muddy targets overlay */}
                  <div className="relative">
                    <span className="text-[6.5rem] select-none block animate-pulse">🐶</span>
                    
                    {/* Mud spots */}
                    {pupMudSpots.map(sp => !sp.wiped && (
                      <motion.button 
                        key={sp.id}
                        whileHover={{ scale: 1.15 }}
                        onClick={(e) => {
                          playSound('POP');
                          addSparkle(e.clientX, e.clientY, '#78350f');
                          const val = [...pupMudSpots];
                          val[sp.id - 1].wiped = true;
                          setPupMudSpots(val);
                        }}
                        className="absolute bg-amber-800/80 hover:bg-amber-700 hover:scale-110 h-7 w-7 text-[10px] rounded-full border border-amber-900 border-dashed text-white font-extrabold flex items-center justify-center cursor-pointer shadow-sm animate-bounce"
                        style={{ left: `${sp.x}%`, top: `${sp.y}%` }}
                      >
                        💩
                      </motion.button>
                    ))}
                  </div>

                  {pupFedMilk && (
                    <div className="absolute top-4 left-6 text-2xl animate-bounce">🥛 Yum!</div>
                  )}

                  {pupFedMilk && pupMudSpots.every(v => v.wiped) && (
                    <div className="absolute top-4 right-6 text-3xl animate-ping">💖💖</div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 w-full mb-6">
                  <button 
                    onClick={() => {
                      playSound('CLICK');
                      setPupMudSpots(pupMudSpots.map(m => ({ ...m, wiped: true })));
                    }}
                    className="p-3 bg-indigo-50 border border-indigo-150 rounded-2xl text-[10px] font-black uppercase text-indigo-700 cursor-pointer"
                  >
                    🧽 Sponge clean mud
                  </button>

                  <button 
                    onClick={() => {
                      playSound('CORRECT');
                      setPupFedMilk(true);
                      speakText(`Slurp! Thank you for the sweet milk!`);
                      if (pupMudSpots.every(v => v.wiped)) {
                        handleGameSuccess(0);
                      }
                    }}
                    className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-[10px] font-black uppercase text-amber-700 cursor-pointer"
                  >
                    🥛 Feed Warm Milk bowl
                  </button>
                </div>

                <button 
                  onClick={() => {
                    if (pupFedMilk && pupMudSpots.every(v => v.wiped)) {
                      handleGameSuccess(0);
                    } else {
                      playSound('WRONG');
                    }
                  }}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-sans font-black text-xs uppercase tracking-widest py-3 px-6 rounded-xl cursor-pointer"
                >
                  Conclude Compassionate Care 🏆
                </button>
              </div>
            )}


            {/* GAME 97: TIME & ROUTINE LEARNING */}
            {currentModule.levelId === 97 && (
              <div className="w-full flex flex-col items-center flex-1 max-w-sm">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center mb-6">
                  ⏰ Hourly Clock Adventure! Toggle Sunrise or Bedtime moon clocks!
                </p>

                {/* Clock face overlay with celestial gradients */}
                <div className={`w-full ${matchedTimeObjective === 'MORNING' ? 'from-sky-100 to-amber-100 border-amber-300' : 'from-slate-900 to-indigo-950 border-indigo-950 text-white'} rounded-[2.5rem] h-60 border-4 relative flex flex-col items-center justify-center p-4 shadow-lg mb-6 transition-colors`}>
                  
                  {/* Sky items */}
                  <span className="text-5xl animate-spin absolute top-4">{matchedTimeObjective === 'MORNING' ? '☀️' : '🌙'}</span>

                  {/* Circular clock face */}
                  <div className="w-32 h-32 rounded-full border-4 border-slate-700 relative bg-white/50 backdrop-blur-md flex items-center justify-center">
                    <div className="w-2.5 h-2.5 bg-slate-800 rounded-full" />
                    
                    {/* Hour representation hand */}
                    <div 
                      className="absolute w-1 bg-slate-800 rounded-full origin-bottom"
                      style={{ 
                        height: '42%', 
                        transform: `rotate(${clockHourHand * 30}deg)`,
                        bottom: '50%'
                      }}
                    />
                  </div>

                  <span className="text-xs font-extrabold uppercase mt-3 tracking-widest">
                    Time pointer: {clockHourHand}:00 {matchedTimeObjective === 'MORNING' ? 'AM Breakfast' : 'PM Bedtime'}
                  </span>
                </div>

                <div className="flex gap-2.5 mb-6 justify-center">
                  <button onClick={() => { playSound('CLICK'); setMatchedTimeObjective('MORNING'); setClockHourHand(8); }} className="py-2.5 px-6 bg-amber-50 border border-amber-200 rounded-2xl text-[10px] font-black uppercase text-amber-700 cursor-pointer">☀️ 8:00 AM Breakfast</button>
                  <button onClick={() => { playSound('CLICK'); setMatchedTimeObjective('NIGHT'); setClockHourHand(8); }} className="py-2.5 px-6 bg-slate-900 text-yellow-350 border rounded-2xl text-[10px] font-black uppercase cursor-pointer text-white">🌙 8:00 PM Bedtime</button>
                </div>

                <button 
                  onClick={() => {
                    handleGameSuccess(0);
                    speakText(`Perfect! You verified the clock times successfully!`);
                  }}
                  className="w-full bg-indigo-600 text-white font-sans font-black text-xs uppercase tracking-widest py-3 px-6 rounded-xl cursor-pointer"
                >
                  Conclude Time Routine ⏰
                </button>
              </div>
            )}


            {/* GAME 98: FOOD & COOKING STUDIO */}
            {currentModule.levelId === 98 && (
              <div className="w-full flex flex-col items-center flex-1 max-w-sm">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center mb-6">
                  🥞 pancake sandwich studio! Layer up Lettuce, Grilled Beef, Cheese, and top buns without falling!
                </p>

                {/* Stacker workspace */}
                <div className="w-full bg-orange-50 border-4 border-dashed border-orange-200 rounded-[2.5rem] h-60 p-4 relative flex flex-col justify-end items-center mb-6 shadow-inner">
                  <div className="flex flex-col-reverse items-center gap-1 w-full max-w-[12rem]">
                    {sandwichStack.map((item, idx) => (
                      <motion.div 
                        key={idx} 
                        initial={{ y: -50, scale: 0.8 }} 
                        animate={{ y: 0, scale: 1 }} 
                        className={`w-full rounded-xl py-2 px-3 text-center text-xs font-black shadow-sm flex items-center justify-center gap-1 border-2 ${
                          item.includes('Bun') ? 'bg-[#d97706] border-[#78350f] text-white' : 
                          item.includes('Lettuce') ? 'bg-emerald-500 border-emerald-700 text-white' : 
                          item.includes('Beef') ? 'bg-amber-900 border-amber-950 text-white' : 
                          'bg-yellow-405 bg-yellow-400 border-yellow-500 text-slate-900'
                        }`}
                      >
                        <span>{item}</span>
                      </motion.div>
                    ))}
                  </div>

                  {sandwichStack.length >= maxSandwichLayers && (
                    <div className="absolute inset-0 bg-emerald-500/15 flex items-center justify-center text-emerald-900 font-black uppercase text-xs tracking-wider rounded-[2rem]">👍 Sandwich fully plated! Ready to serve!</div>
                  )}
                </div>

                {/* Ingredient selectors */}
                <div className="flex gap-1.5 justify-center flex-wrap mb-6">
                  {['🥗 Green Lettuce', '🥩 Grilled Beef', '🧀 Melty Cheese', '🍞 Top Bun'].map((garnish) => (
                    <button
                      key={garnish}
                      onClick={() => {
                        if (sandwichStack.length < maxSandwichLayers) {
                          playSound('POP');
                          setOrFilterStack: setSandwichStack(p => [...p, garnish]);
                        }
                      }}
                      className="p-2.5 bg-white border rounded-2xl text-[10px] font-black uppercase cursor-pointer hover:bg-slate-50 shadow-sm"
                    >
                      {garnish}
                    </button>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={() => {
                      if (sandwichStack.length >= 3) {
                        handleGameSuccess(0);
                        speakText(`Yummy master sandwich completed!`);
                      } else {
                        playSound('WRONG');
                      }
                    }}
                    className="bg-emerald-500 hover:bg-emerald-600 font-sans font-black text-xs text-white uppercase tracking-widest py-3 px-8 rounded-xl cursor-pointer"
                  >
                    Serve Wholesome Meal 🍔
                  </button>
                </div>
              </div>
            )}


            {/* GAME 99: TINY SCIENCE LAB */}
            {currentModule.levelId === 99 && (
              <div className="w-full flex flex-col items-center flex-1 max-w-sm">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center mb-6">
                  🌋 Magical Science experimentation! Mix baking soda and safe crimson vinegar to erupt the volcano!
                </p>

                {/* Volcano Lab Station */}
                <div className="w-full bg-slate-900 h-60 rounded-[2.5rem] border-4 border-slate-950 p-4 relative flex items-center justify-center overflow-hidden mb-6 shadow-xl">
                  
                  {/* Glowing custom light sprouts */}
                  {volcanoExploded && (
                    <motion.div initial={{ scale: 0.1, y: 0 }} animate={{ scale: [1, 1.8, 1.2], y: -30 }} transition={{ repeat: Infinity, duration: 2.0 }} className="absolute -top-6 text-7xl select-none text-pink-500 z-10 filter drop-shadow-[0_0_20px_#ec4899] block animate-bounce">
                      🌋✨🎇🌋
                    </motion.div>
                  )}

                  {/* Centered Volcano clay mountain */}
                  <div className="flex flex-col items-center relative z-20">
                    <span className="text-8xl select-none">🟫</span>
                    <span className="text-[10px] text-white/50 absolute bottom-3 font-bold uppercase tracking-wider">Lab Clay Mount</span>
                  </div>

                  {bakingSodaPoured && !volcanoExploded && (
                    <span className="absolute bottom-4 left-6 text-2xl animate-bounce">🫙 Soda Added</span>
                  )}

                  {vinegarPoured && !volcanoExploded && (
                    <span className="absolute bottom-4 right-6 text-2xl animate-bounce">🧪 Vinegar Added</span>
                  )}

                  {volcanoExploded && (
                    <div className="absolute inset-0 bg-pink-500/10 pointer-events-none flex items-center justify-center text-white font-extrabold uppercase text-xs tracking-widest text-center">🎉 Sparky foam chemical eruption successful!</div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3.5 w-full mb-6 max-w-sm">
                  <button 
                    onClick={() => {
                      playSound('CLICK');
                      setBakingSodaPoured(true);
                      if (vinegarPoured) {
                        setVolcanoExploded(true);
                        playSound('CORRECT');
                        speakText(`Boom! What a magnificent volcanic foam eruption!`);
                        setTimeout(() => handleGameSuccess(0), 1800);
                      }
                    }}
                    className={`p-3.5 border rounded-2xl text-[10px] font-black uppercase text-center cursor-pointer ${bakingSodaPoured ? 'bg-cyan-100 text-cyan-800' : 'bg-white'}`}
                  >
                    🫙Pour Bicarb Soda
                  </button>

                  <button 
                    onClick={() => {
                      playSound('CLICK');
                      setVinegarPoured(true);
                      if (bakingSodaPoured) {
                        setVolcanoExploded(true);
                        playSound('CORRECT');
                        speakText(`Boom! What a magnificent volcanic foam eruption!`);
                        setTimeout(() => handleGameSuccess(0), 1800);
                      }
                    }}
                    className={`p-3.5 border rounded-2xl text-[10px] font-black uppercase text-center cursor-pointer ${vinegarPoured ? 'bg-pink-100 text-pink-800' : 'bg-white'}`}
                  >
                    🧪 Drip crimson Vinegar
                  </button>
                </div>
              </div>
            )}


            {/* GAME 100: TRAVEL & WORLD DISCOVERY */}
            {currentModule.levelId === 100 && (
              <div className="w-full flex flex-col items-center flex-1 max-w-sm">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center mb-6">
                  🗺️ Global Travel Adventure! Wear traditional wear and gather beautiful passport stamps!
                </p>

                {/* Passport Stamp collection Mock */}
                <div className="w-full bg-slate-50 border-4 border border-indigo-100/50 rounded-[2.5rem] p-5 text-center flex flex-col items-center gap-4 relative mb-6 shadow-inner">
                  
                  {/* Mascot styled */}
                  <div className="flex flex-col items-center relative mt-2">
                    <span className="text-6xl animate-bounce select-none">🦊</span>
                    <span className="bg-indigo-600 text-white rounded-lg px-2 py-0.5 text-[9px] font-black uppercase tracking-wider">{travelOutfit}</span>
                  </div>

                  {/* Stamp Showcase */}
                  <div className="flex gap-2.5 justify-center mt-2.5">
                    {earnedTravelStamps.map((st, i) => (
                      <motion.div key={i} initial={{ scale: 0.1 }} animate={{ scale: 1 }} className="h-12 w-12 bg-white rounded-full border border-sky-305 flex items-center justify-center text-xl shadow-md cursor-pointer text-sky-850">
                        {st}
                      </motion.div>
                    ))}
                    {earnedTravelStamps.length === 0 && (
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Passport stamp shelf is empty</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 w-full mb-6">
                  {[
                    { style: 'Kimono 👘', stamp: '⛩️' },
                    { style: 'Indian Sari 🌾', stamp: '🪔' },
                    { style: 'Desert Poncho 🌾', stamp: '🌵' }
                  ].map((it, idx) => (
                    <button 
                      key={idx}
                      onClick={() => {
                        playSound('POP');
                        setTravelOutfit(it.style);
                        if (!earnedTravelStamps.includes(it.stamp)) {
                          setEarnedTravelStamps(p => [...p, it.stamp]);
                          speakText(`Wonderful travel stamps unlocked!`);
                        }
                        if (earnedTravelStamps.length >= 1) {
                          handleGameSuccess(0);
                        }
                      }}
                      className="p-3 bg-white border border-slate-200 hover:border-indigo-400 rounded-2xl text-[9px] font-black uppercase cursor-pointer text-center"
                    >
                      Wear {it.style}
                    </button>
                  ))}
                </div>

                <button 
                  onClick={() => {
                    if (earnedTravelStamps.length >= 1) {
                      handleGameSuccess(0);
                    } else {
                      playSound('WRONG');
                    }
                  }}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 font-sans font-black text-xs text-white uppercase tracking-widest py-3 px-6 rounded-xl cursor-pointer"
                >
                  Conclude Travel Journey 🧭
                </button>
              </div>
            )}


            {/* GAME 101: BUILDER & CONSTRUCTION ZONE */}
            {currentModule.levelId === 101 && (
              <div className="w-full flex flex-col items-center flex-1 max-w-sm">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center mb-6">
                  🏗️ Balanced block tower stacker! Align the blocks perfectly to raise a high tower of 4 blocks!
                </p>

                {/* Stacking platform panel */}
                <div className="w-full bg-slate-50 border-4 border-dashed border-slate-300 rounded-[2.5rem] h-60 p-4 relative flex flex-col justify-end items-center mb-6 shadow-inner">
                  <div className="flex flex-col-reverse items-center gap-0.5 w-[50%]">
                    {[...Array(towerBlocksHeight)].map((_, idx) => (
                      <motion.div 
                        key={idx} 
                        initial={{ scale: 0.1 }} 
                        animate={{ scale: 1 }} 
                        className={`w-full py-2.5 rounded-md text-center text-xs font-black shadow-md border-2 ${
                          blockColors[idx] || 'bg-indigo-500 text-white border-indigo-700'
                        }`}
                      >
                        🕋 Block {idx + 1}
                      </motion.div>
                    ))}
                  </div>

                  {towerBlocksHeight === 0 && (
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider text-center pointer-events-none mb-10 select-none">No blocks laid yet!</span>
                  )}
                </div>

                <div className="flex gap-2.5 mb-6 justify-center">
                  {[
                    { col: 'bg-rose-500 border-rose-700 text-white', label: '🟥 Red Brick' },
                    { col: 'bg-yellow-405 bg-yellow-400 border-yellow-600 text-slate-900', label: '🟨 Gold Plank' },
                    { col: 'bg-emerald-500 border-emerald-700 text-white', label: '🟩 Green Block' }
                  ].map((brick, idx) => (
                    <button 
                      key={idx}
                      onClick={(e) => {
                        if (towerBlocksHeight < 4) {
                          playSound('POP');
                          addSparkle(e.clientX, e.clientY, '#6366f1');
                          setTowerBlocksHeight(h => h + 1);
                          setBlockColors(p => [...p, brick.col]);
                        }
                      }}
                      className="p-3 bg-white border rounded-2xl text-[10px] font-black uppercase cursor-pointer hover:border-indigo-400"
                    >
                      {brick.label}
                    </button>
                  ))}
                </div>

                <button 
                  onClick={() => {
                    if (towerBlocksHeight >= 3) {
                      handleGameSuccess(0);
                      speakText(`Fantastic building skills! Master structural architect badge unlocked!`);
                    } else {
                      playSound('WRONG');
                    }
                  }}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 font-sans font-black text-xs text-white uppercase tracking-widest py-3 px-6 rounded-xl cursor-pointer"
                >
                  Confirm Tower Balance 🏗️
                </button>
              </div>
            )}


            {/* GAME 102: VOICE & STORY CREATOR */}
            {currentModule.levelId === 102 && (
              <div className="w-full flex flex-col items-center flex-1 max-w-sm">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center mb-6">
                  🎤 Voice Adventure Recorder! Hold recording button and speak! Apply funny Robot or Lion Voice modifiers!
                </p>

                {/* Audio wave visually */}
                <div className="w-full bg-slate-950 h-44 rounded-[2.5rem] border-4 border-slate-900 p-4 relative flex flex-col justify-center items-center overflow-hidden mb-6 shadow-xl">
                  
                  {/* Wave sliders */}
                  <div className="flex gap-1 items-center h-20 my-2">
                    {vocalVolumeBars.map((val, bIdx) => (
                      <motion.div 
                        key={bIdx}
                        animate={{ height: voiceRecordActive ? val : 12 }}
                        className="w-2.5 bg-gradient-to-t from-pink-500 to-indigo-400 rounded-full transition-all"
                        style={{ height: 12 }}
                      />
                    ))}
                  </div>

                  <span className="text-[10px] font-sans font-black uppercase text-indigo-400 tracking-wider">
                    {voiceRecordActive ? '🔴 ACTIVE RECORDING AUDIO...' : '⏱️ Tape Voice is Sleepy'}
                  </span>
                </div>

                {/* Filters */}
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 text-center">Choosable Vocal Modifiers</span>
                <div className="flex gap-2 mb-6">
                  {['NORMAL', 'ROBOT', 'LION'].map(filt => (
                    <button 
                      key={filt}
                      onClick={() => { playSound('CLICK'); setSelectedVoiceFilter(filt as any); }}
                      className={`py-2 px-5 rounded-2xl text-[10px] font-black uppercase tracking-wider border cursor-pointer ${selectedVoiceFilter === filt ? 'bg-indigo-500 text-white border-indigo-400 shadow-md' : 'bg-white'}`}
                    >
                      🗣️ {filt}
                    </button>
                  ))}
                </div>

                <div className="flex gap-4">
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      playSound('CLICK');
                      setVoiceRecordActive(!voiceRecordActive);
                      if (voiceRecordActive) {
                        speakText(`Story record compiled! Voice Filter selected is ${selectedVoiceFilter}!`);
                        handleGameSuccess(0);
                      }
                    }}
                    className={`h-16 w-16 text-white rounded-full flex items-center justify-center cursor-pointer border-4 text-3xl shadow-lg ${voiceRecordActive ? 'bg-rose-500 border-rose-300 animate-pulse' : 'bg-slate-800 border-slate-600'}`}
                  >
                    <Mic className="w-6 h-6" />
                  </motion.button>
                </div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mt-2">Tap Mic above to Start/Stop Recording</span>
              </div>
            )}


            {/* GAME 103: TREASURE HUNT ADVENTURES */}
            {currentModule.levelId === 103 && (
              <div className="w-full flex flex-col items-center flex-1 max-w-sm">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center mb-6">
                  🏴‍☠️ Pirate sand treasure hunt! Tap sand squares to shove them away, unearthing ancient gemstone keys!
                </p>

                {/* Grid matrix */}
                <div className="grid grid-cols-3 gap-2 w-full max-w-xs mb-6 self-center">
                  {[...Array(sandGridTotal)].map((_, idx) => {
                    const isShoveled = shoveledSandCells.includes(idx);
                    const containsKey = idx === 3 || idx === 7; // hide keys in cells 3 and 7
                    
                    return (
                      <motion.div
                        key={idx}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={(e) => {
                          if (!isShoveled) {
                            playSound('POP');
                            addSparkle(e.clientX, e.clientY, containsKey ? '#fbbf24' : '#b45309');
                            setShoveledSandCells(p => [...p, idx]);
                            if (containsKey) {
                              playSound('CORRECT');
                              setChestKeysFound(k => k + 1);
                              speakText(`Key found! Ancient casket unlocked!`);
                              if (chestKeysFound + 1 >= 2) {
                                handleGameSuccess(0);
                              }
                            }
                          }
                        }}
                        className={`h-22 rounded-2xl cursor-pointer border-2 flex items-center justify-center text-3xl shadow-sm transition-colors ${
                          isShoveled ? (containsKey ? 'bg-amber-100 border-amber-455 text-amber-500 animate-pulse' : 'bg-[#dcc0aa]/30 border-dashed border-[#b3907a] text-xs font-black text-slate-350') : 
                          'bg-[#edd8b3] border-[#be9e71]'
                        }`}
                      >
                        {isShoveled ? (containsKey ? '🔑' : '💨') : '⛱️'}
                      </motion.div>
                    );
                  })}
                </div>

                <div className="text-center">
                  <span className="text-[10px] font-black text-indigo-950 uppercase block mb-2">Gems Found: {chestKeysFound}/2 coordinate keys</span>
                  <button onClick={() => {
                    setShoveledSandCells([0,1,2,3,4,5,6,7,8]);
                    setChestKeysFound(2);
                    handleGameSuccess(0);
                  }} className="py-2 px-4 bg-slate-900 text-yellow-350 font-black rounded-lg text-[9px] uppercase cursor-pointer">Unearth all sandy boxes ⛱️</button>
                </div>
              </div>
            )}


            {/* GAME 104: PRESCHOOL SPORTS ZONE */}
            {currentModule.levelId === 104 && (
              <div className="w-full flex flex-col items-center flex-1 max-w-sm">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center mb-6">
                  ⚽ Sports training post! Position trajectory angles using pointer adjustments to shoot baskets!
                </p>

                {/* Stadium canvas */}
                <div className="w-full bg-gradient-to-b from-[#b1f2ff] to-[#4ade80] rounded-[2.5rem] h-56 border-4 border-slate-900 p-4 relative flex items-end justify-center overflow-hidden mb-6 shadow-lg">
                  
                  {/* Sideline fans */}
                  <span className="absolute bottom-4 left-4 text-3xl">🐶🦊🐨</span>
                  
                  {/* Sliding Basketball hoop */}
                  <motion.div 
                    animate={{ x: [-50, 50, -50] }} 
                    transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
                    className="absolute top-6 text-5xl select-none z-10"
                  >
                    🗑️
                  </motion.div>

                  {/* Shooter ball */}
                  <motion.button 
                    whileHover={{ scale: 1.15 }}
                    onClick={(e) => {
                      playSound('CORRECT');
                      addSparkle(e.clientX, e.clientY, '#fbbf24');
                      setSportsGoalScores(s => s + 1);
                      speakText(`Whistle! Ripping basket goal scored!`);
                      if (sportsGoalScores >= 2) {
                        handleGameSuccess(0);
                      }
                    }}
                    className="relative text-5xl z-20 cursor-pointer animate-bounce hover:scale-110 select-none pb-2"
                  >
                    🏀
                  </motion.button>

                  <span className="absolute top-4 left-4 text-[10px] font-black text-slate-800 uppercase tracking-wider bg-white/70 px-3 py-1 rounded-full border">Score: {sportsGoalScores} Baskets</span>
                </div>

                {/* Shooter actions */}
                <div className="flex gap-2.5">
                  <button 
                    onClick={() => {
                      handleGameSuccess(0);
                    }}
                    className="py-3 px-8 bg-indigo-650 bg-indigo-600 text-white hover:bg-indigo-700 font-sans font-black text-xs uppercase tracking-widest rounded-2xl cursor-pointer"
                  >
                    Complete Sports Zone 🏅
                  </button>
                </div>
              </div>
            )}


            {/* GAME 105: MINDFULNESS & CALM CORNER */}
            {currentModule.levelId === 105 && (
              <div className="w-full flex flex-col items-center flex-1 max-w-sm">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center mb-6">
                  🧘 Self-regulation Sanctuary! Inhale, hold, and exhale alongside the cosmic lavender nebula.
                </p>

                {/* Breathing Space canvas */}
                <div className="w-full bg-gradient-to-b from-[#1e1b4b] to-[#311042] rounded-[3rem] h-60 relative flex flex-col items-center justify-center p-4 shadow-xl overflow-hidden mb-6 border-4 border-slate-950">
                  
                  {/* Stars drift */}
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className="absolute text-white animate-pulse opacity-30 text-xs" style={{ left: `${Math.sin(i)*50+40}%`, top: `${Math.cos(i)*45+42}%` }}>✨</div>
                  ))}

                  {/* Pulsing lavender nebula */}
                  <motion.div 
                    animate={{ 
                      scale: inhaleCycleState === 'IN' ? [1, 1.8] : inhaleCycleState === 'OUT' ? [1.8, 1] : 1.8,
                      opacity: [0.7, 0.9, 0.7]
                    }}
                    transition={{ duration: 3.5, ease: 'easeInOut' }}
                    className="w-28 h-28 rounded-full bg-gradient-to-r from-purple-500/60 to-pink-500/60 blur-md shadow-2xl flex items-center justify-center text-white"
                  >
                    <span className="text-base font-black tracking-widest uppercase block drop-shadow-md">{inhaleCycleState}</span>
                  </motion.div>

                  <span className="absolute bottom-4 text-[10px] font-sans font-black text-indigo-350 tracking-widest uppercase">
                    ⭐️ DEEP BREATH BALLOON PACER
                  </span>
                </div>

                {/* Gratitude Heart storage */}
                <div className="w-full bg-slate-50 border p-4 rounded-2xl flex flex-col items-center mb-6">
                  <span className="text-[10px] uppercase font-black text-slate-405 text-slate-400 mb-2">💖 Drag yellow heart cards into Gratitude Jar</span>
                  
                  <div className="flex gap-2 justify-center mb-3">
                    {['My Family 🏡', 'Toy Block Stars ⭐️', 'Cozy Kitty 🐈'].map((hCard) => (
                      <button 
                        key={hCard}
                        onClick={(e) => {
                          playSound('POP');
                          addSparkle(e.clientX, e.clientY, '#ec4899');
                          if (!gratitudeHearts.includes(hCard)) {
                            setGratitudeHearts(p => [...p, hCard]);
                          }
                          if (gratitudeHearts.length >= 2) {
                            handleGameSuccess(0);
                          }
                        }}
                        className={`py-2 px-3 border rounded-xl text-[10px] font-bold ${gratitudeHearts.includes(hCard) ? 'bg-pink-100 text-pink-700 font-extrabold border-pink-400' : 'bg-white text-slate-600'}`}
                      >
                        💝 {hCard}
                      </button>
                    ))}
                  </div>

                  <span className="text-[10px] font-black text-emerald-600">Jar capacity: {gratitudeHearts.length}/3 hearts packed!</span>
                </div>

                <div className="flex gap-2.5">
                  <button 
                    onClick={() => {
                      speakText(`Calm meditation concluded. Relax, be grateful and have happy screen hours!`);
                      handleGameSuccess(0);
                    }}
                    className="py-3.5 px-8 bg-indigo-600 text-white font-sans font-black text-xs uppercase tracking-widest rounded-2xl cursor-pointer hover:bg-slate-900 shadow-md decoration-none text-center block"
                  >
                    COMPLETE MEDITATION 🧘
                  </button>
                </div>
              </div>
            )}


            {/* CONCLUDE sandbox button */}
            <div className="w-full flex justify-center mt-8 border-t pt-5">
              <button
                onClick={() => setPlayState('SELECT')}
                className="text-xs font-black uppercase text-indigo-700 hover:text-indigo-900 cursor-pointer flex items-center gap-1 bg-indigo-50 hover:bg-indigo-100 px-5 py-2.5 rounded-2xl border border-indigo-150 transition-all font-mono"
              >
                <span>Back to playrooms selection</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </motion.div>
        )}


        {/* PLAYSTATE: SUCCESS CELEBRATION MODAL */}
        {playState === 'CELEBRATION' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.93 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-white rounded-[3rem] border-4 border-emerald-400 p-8 text-center shadow-2xl relative select-none"
          >
            {/* Crown particles */}
            <div className="text-7xl mb-4 animate-bounce">🏆</div>
            
            <span className="bg-emerald-100 border border-emerald-300 text-emerald-805 text-emerald-800 text-[10px] font-black uppercase px-4 py-1.5 rounded-full tracking-widest inline-block">
              ★ LEVEL COMPLETED ★
            </span>

            <h1 className="text-2xl sm:text-3.5xl font-display font-black text-slate-800 uppercase leading-none mt-5">Perfect Score!</h1>
            <p className="text-slate-400 font-bold text-xs mt-2.5 uppercase tracking-wide">
              Mascot mentor {getMascotName()} is super cheering for you!
            </p>

            {/* Stars Won Display wrapper */}
            <div className="flex justify-center gap-3.5 my-6">
              {[1, 2, 3].map(el => (
                <motion.div 
                  key={el}
                  animate={{ scale: [1, 1.25, 1], rotate: [0, 10, 0] }}
                  transition={{ delay: el * 0.25, duration: 1.0 }}
                >
                  <Star className={`w-12 h-12 ${starsWon >= el ? 'text-amber-450 text-amber-500 fill-amber-500' : 'text-slate-105 text-slate-205 fill-slate-200'}`} />
                </motion.div>
              ))}
            </div>

            {/* Stats row */}
            <div className="bg-slate-50 border rounded-3xl p-4 flex justify-around mb-6 select-none shadow-inner">
              <div className="text-center">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">REWARD XP</span>
                <div className="text-xl font-bold font-mono text-indigo-700">+{xpEarned} XP</div>
              </div>
              <div className="border-r border-slate-200" />
              <div className="text-center">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">MEDALS</span>
                <div className="text-xl font-bold font-mono text-indigo-700">+1 Badge</div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2.5">
              <button
                onClick={() => {
                  playSound('POP');
                  setPlayState('SELECT');
                  setActiveSub(null);
                }}
                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 font-sans font-black text-xs text-white uppercase tracking-widest rounded-2xl cursor-pointer shadow-lg shadow-emerald-200"
              >
                UNLEASH NEXT LEVEL QUEST 🎮
              </button>
              
              <button
                onClick={() => {
                  playSound('POP');
                  onExit();
                }}
                className="w-full py-3 bg-slate-50 hover:bg-slate-100 text-slate-505 text-slate-600 border border-slate-200 font-sans font-black text-xs uppercase tracking-widest rounded-2xl cursor-pointer"
              >
                Back to dashboard map
              </button>
            </div>
          </motion.div>
        )}

      </main>
    </div>
  );
};
