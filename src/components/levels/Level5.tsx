import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { useSound } from '../SoundManager';
import { TutorialOverlay } from '../TutorialOverlay';
import { ProgressBar } from '../ProgressBar';
import { MascotCustomization } from '../../types';
import { TrainTrack as Track, Cloud, Star as StarIcon, Zap } from 'lucide-react';

interface LevelProps {
  onComplete: (stars: number) => void;
  onExit: () => void;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  shownTutorials: string[];
  onMarkTutorialShown: (id: string) => void;
  customization: MascotCustomization;
}

type Mode = 'BEFORE' | 'AFTER' | 'BETWEEN' | 'SEQUENCE';
type InteractionType = 'TUNNEL' | 'DRAG_CART' | 'SWITCH';

interface RoundData {
  mode: Mode;
  interaction: InteractionType;
  target: number;
  correct: number;
  options: number[];
}

const RainbowBridge = React.memo(() => (
  <motion.div 
    initial={{ opacity: 0, scaleX: 0 }}
    animate={{ opacity: 1, scaleX: 1 }}
    exit={{ opacity: 0 }}
    className="absolute inset-x-0 bottom-40 h-24 pointer-events-none z-10 origin-left will-change-transform transform-gpu"
  >
    <div className="h-full w-full bg-gradient-to-r from-red-400 via-yellow-400 via-green-400 via-blue-400 to-purple-400 opacity-20 blur-2xl" />
    <div className="absolute inset-0 flex items-center justify-around overflow-hidden opacity-40">
       {[...Array(12)].map((_, i) => (
         <motion.div
           key={i}
           animate={{ 
             y: [0, -20, 0],
             opacity: [0.2, 1, 0.2]
           }}
           transition={{ 
             duration: 2, 
             repeat: Infinity, 
             delay: i * 0.1 
           }}
           className="w-1 h-1 bg-white rounded-full shadow-[0_0_10px_white]"
         />
       ))}
    </div>
  </motion.div>
));

const SparkleTrail = React.memo(({ x }: { x: number }) => (
  <motion.div 
    className="absolute pointer-events-none z-50 text-2xl will-change-transform transform-gpu"
    style={{ left: x, bottom: '160px' }}
  >
     {[...Array(5)].map((_, i) => (
       <motion.div
         key={i}
         initial={{ scale: 0, opacity: 0 }}
         animate={{ 
           scale: [0, 1, 0], 
           opacity: [0, 1, 0],
           x: [0, -(Math.random() * 100 + 50)],
           y: [0, -(Math.random() * 50)]
         }}
         transition={{ 
           duration: 1, 
           repeat: Infinity, 
           delay: i * 0.2 
         }}
         className="absolute text-brand-yellow"
       >
         ✨
       </motion.div>
     ))}
  </motion.div>
));

const CelebratingMascot = React.memo(() => (
  <motion.div
    initial={{ scale: 0, y: 100, rotate: -20 }}
    animate={{ 
      scale: [0, 1.2, 1], 
      y: [100, -20, 0],
      rotate: [ -20, 20, -20, 20, 0 ],
    }}
    className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[100] pointer-events-none flex flex-col items-center will-change-transform transform-gpu"
  >
    <div className="text-8xl sm:text-9xl mb-2 drop-shadow-2xl">🦁</div>
    <div className="bg-white px-6 py-2 rounded-full shadow-xl border-4 border-brand-green text-brand-green font-display font-black text-2xl animate-pulse">
      AWESOME!
    </div>
    <div className="flex gap-2 mt-2">
      {[...Array(3)].map((_, i) => (
        <motion.div
          key={i}
          animate={{ y: [0, -40, 0], rotate: [0, 360] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
          className="text-4xl"
        >
          ⭐
        </motion.div>
      ))}
    </div>
  </motion.div>
));

export const Level5: React.FC<LevelProps> = ({ onComplete, onExit, difficulty = 'EASY', shownTutorials, onMarkTutorialShown, customization }) => {
  const { playSound } = useSound();
  const [showTutorial, setShowTutorial] = useState(!shownTutorials.includes('ORDERING'));
  const [roundData, setRoundData] = useState<RoundData | null>(null);
  const [round, setRound] = useState(1);
  const [isSuccess, setIsSuccess] = useState(false);
  const [trainState, setTrainState] = useState<'IDLE' | 'MOVING' | 'EXITING'>('IDLE');
  const dropZoneRef = useRef<HTMLDivElement>(null);
  
  const maxRounds = 5;

  const generateRound = () => {
    const modes: Mode[] = ['BEFORE', 'AFTER', 'BETWEEN', 'SEQUENCE'];
    const interactions: InteractionType[] = ['TUNNEL', 'DRAG_CART', 'SWITCH'];
    
    const newMode = modes[Math.floor(Math.random() * modes.length)];
    const newInteraction = interactions[Math.floor(Math.random() * interactions.length)];
    
    let range = 10;
    if (difficulty === 'MEDIUM') range = 20;
    else if (difficulty === 'HARD') range = 100;

    const startNum = Math.floor(Math.random() * (range - 5)) + 2;
    let target = startNum;
    let correct = 0;

    if (newMode === 'AFTER') {
      correct = target + 1;
    } else if (newMode === 'BEFORE') {
      correct = target - 1;
    } else if (newMode === 'BETWEEN') {
      correct = target + 1;
    } else {
      correct = target + 2;
    }

    const optionCount = difficulty === 'EASY' ? 1 : 2;
    const others = new Set<number>();
    while(others.size < optionCount) {
      const wrong = Math.max(1, correct + (Math.random() < 0.5 ? -1 : 1) * (Math.floor(Math.random() * 5) + 1));
      if (wrong !== correct && wrong !== target && wrong !== target + 1 && wrong !== target - 1) {
        others.add(wrong);
      }
    }

    setRoundData({
      mode: newMode,
      interaction: newInteraction,
      target,
      correct,
      options: [correct, ...Array.from(others)].sort(() => Math.random() - 0.5)
    });
    
    setIsSuccess(false);
    setTrainState('IDLE');
  };

  useEffect(() => {
    generateRound();
  }, []);

  const handleCorrect = () => {
    setIsSuccess(true);
    playSound('CORRECT');
    setTrainState('MOVING');

    confetti({ 
      particleCount: 150, 
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#FFD700', '#FF4500', '#1E90FF', '#00FF00']
    });

    setTimeout(() => {
      playSound('UNLOCK'); // Train whistle
      setTrainState('EXITING');
    }, 1500);

    setTimeout(() => {
      if (round >= maxRounds) {
        playSound('CELEBRATE');
        onComplete(3);
      } else {
        setRound(r => r + 1);
        generateRound();
      }
    }, 3500);
  };

  const handleDragEnd = (event: any, info: any, val: number) => {
    if (!dropZoneRef.current || roundData?.interaction !== 'DRAG_CART') return;
    
    const rect = dropZoneRef.current.getBoundingClientRect();
    if (
      info.point.x > rect.left && 
      info.point.x < rect.right && 
      info.point.y > rect.top && 
      info.point.y < rect.bottom
    ) {
      if (val === roundData.correct) {
        handleCorrect();
      } else {
        playSound('WRONG');
      }
    }
  };

  const onSelectTunnel = (val: number) => {
    if (isSuccess) return;
    if (val === roundData?.correct) {
      handleCorrect();
    } else {
      playSound('WRONG');
    }
  };

  if (!roundData) return null;

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-brand-purple/20 via-brand-blue/10 to-brand-green/20 flex flex-col items-center p-4 md:p-8 overflow-hidden select-none">
      <AnimatePresence>
        {showTutorial && (
          <TutorialOverlay
            levelId={5}
            levelType="ORDERING"
            steps={[
              { emoji: '🚂', text: 'Build the Magical Train!' },
              { emoji: '🏘️', text: 'Numbers like to live in order.' },
              { emoji: '✨', text: 'Find the number that comes before, after, or between!' }
            ]}
            onComplete={() => {
              setShowTutorial(false);
              onMarkTutorialShown('ORDERING');
            }}
            customization={customization}
          />
        )}
      </AnimatePresence>

      {/* HUD */}
      <div className="w-full flex justify-between items-center z-50 mb-4 max-w-5xl mx-auto">
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => { playSound('CLICK'); onExit(); }} 
          className="p-2 sm:p-3 bg-white rounded-full shadow-lg text-slate-600 font-bold border-2 border-brand-purple/20 text-xs sm:text-base"
        >
          🏠 HOME
        </motion.button>

        <ProgressBar 
          current={round} 
          total={maxRounds} 
          color="bg-brand-purple"
          className="flex-1 max-w-sm sm:max-w-md mx-4"
        />
      </div>

      <div className="flex flex-col items-center w-full max-w-6xl mx-auto flex-1 relative justify-center gap-4">
        {/* Magic Question Display */}
        <motion.div 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="relative z-20 text-center px-4"
        >
          <h2 className="text-2xl sm:text-4xl md:text-6xl font-display font-black text-slate-800 leading-tight drop-shadow-lg">
             {roundData.interaction === 'TUNNEL' && "Pick the Right Tunnel!"}
             {roundData.interaction === 'DRAG_CART' && "Connect the Magic Cart!"}
             {roundData.interaction === 'SWITCH' && "Flip the Railway Switch!"}
          </h2>
          <div className="mt-2 text-lg sm:text-2xl font-display font-bold text-brand-purple bg-white/60 inline-block px-8 py-2 rounded-full border-2 border-white shadow-sm">
            {roundData.mode === 'BEFORE' && <>What comes BEFORE {roundData.target}?</>}
            {roundData.mode === 'AFTER' && <>What comes AFTER {roundData.target}?</>}
            {roundData.mode === 'BETWEEN' && <>What's BETWEEN {roundData.target} and {roundData.target + 2}?</>}
            {roundData.mode === 'SEQUENCE' && <>Next in sequence: {roundData.target}, {roundData.target + 1}, ...?</>}
          </div>
        </motion.div>

        {/* The World */}
        <div className="relative w-full flex-1 flex flex-col items-center justify-center min-h-[400px] overflow-visible">
          
          {/* Parallax Scenery */}
          <div className="absolute inset-x-0 top-0 h-64 opacity-30 pointer-events-none">
             <div className="flex justify-around items-start pt-10">
               <motion.div animate={{ x: [-20, 20], y: [0, -10, 0] }} transition={{ duration: 10, repeat: Infinity, ease: "linear" }}><Cloud className="w-24 h-24 text-white" /></motion.div>
               <motion.div animate={{ x: [20, -20], y: [0, 10, 0] }} transition={{ duration: 12, repeat: Infinity, ease: "linear" }}><Cloud className="w-32 h-32 text-white" /></motion.div>
               <motion.div animate={{ x: [-30, 30] }} transition={{ duration: 15, repeat: Infinity, ease: "linear" }}><Cloud className="w-16 h-16 text-white" /></motion.div>
             </div>
          </div>

          {/* Rainbow Tracks */}
          <div className="absolute inset-x-0 bottom-40 h-10 flex flex-col justify-center">
             <div className="h-2 w-full bg-slate-400 rounded-full" />
             <div className="absolute inset-x-0 flex justify-around">
               {Array.from({length: 30}).map((_, i) => (
                 <div key={i} className="w-3 h-10 bg-orange-700/40 rounded-sm border-x border-orange-800/20" />
               ))}
             </div>
             {/* Glow Effect */}
             <div className="absolute inset-x-0 h-4 bg-brand-yellow/20 blur-xl animate-pulse" />
             
             {/* Magical Rainbow Bridge */}
             <AnimatePresence>
               {isSuccess && <RainbowBridge />}
             </AnimatePresence>
          </div>

          {/* Interaction Area */}
          <div className="relative w-full h-[300px] flex items-end justify-center perspective-[1000px]">
            
            {/* Celebratory Mascot */}
            <AnimatePresence>
              {isSuccess && <CelebratingMascot />}
            </AnimatePresence>

            {/* TUNNEL INTERACTION */}
            {roundData.interaction === 'TUNNEL' && (
              <div className="flex gap-4 md:gap-12 mb-12">
                {roundData.options.map((opt, i) => (
                  <motion.div
                    key={`${i}-${opt}`}
                    initial={{ y: 0, opacity: 0, scale: 0.8 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    whileHover={!isSuccess ? { scale: 1.1, y: -20 } : {}}
                    onClick={() => onSelectTunnel(opt)}
                    className={`relative w-24 h-32 sm:w-40 sm:h-52 rounded-t-full border-8 border-slate-600 shadow-2xl flex flex-col items-center justify-end overflow-hidden cursor-pointer
                      ${isSuccess && opt === roundData.correct ? 'border-brand-green bg-brand-green/20' : 'bg-slate-800/90'}`}
                  >
                    <div className="absolute top-4 text-3xl sm:text-6xl font-display font-black text-white z-10">{opt}</div>
                    <div className="w-full h-1/2 bg-gradient-to-t from-slate-900 to-transparent" />
                    {isSuccess && opt === roundData.correct && (
                      <motion.div initial={{ scale: 0 }} animate={{ scale: [1, 1.5, 1] }} className="absolute inset-0 flex items-center justify-center">
                        <StarIcon className="w-20 h-20 text-brand-yellow fill-brand-yellow" />
                      </motion.div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}

            {/* TRAIN MOVING TOWARDS TUNNELS */}
            {roundData.interaction === 'TUNNEL' && (
              <motion.div
                animate={{ 
                  x: isSuccess ? 0 : 0, 
                  y: isSuccess ? -100 : 0,
                  opacity: isSuccess ? 0 : 1,
                  scale: isSuccess ? 0.2 : 1
                }}
                transition={{ duration: 1.5 }}
                className="absolute -bottom-10 flex gap-2 items-end z-20"
              >
                <div className="w-24 h-24 md:w-40 md:h-40 bg-brand-purple rounded-3xl flex items-center justify-center text-4xl md:text-7xl font-display font-black text-white relative shadow-2xl">
                  {roundData.target}
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2"><Cloud className="w-12 h-12 text-slate-300 fill-slate-300 animate-bounce" /></div>
                  {isSuccess && <SparkleTrail x={0} />}
                </div>
                <div className="w-20 h-20 md:w-32 md:h-32 bg-brand-blue rounded-3xl flex items-center justify-center text-2xl md:text-4xl font-display font-black text-white shadow-xl opacity-80 italic">Choo!</div>
              </motion.div>
            )}

            {/* DRAG CART INTERACTION */}
            {roundData.interaction === 'DRAG_CART' && (
              <div className="flex items-end gap-4 mb-20">
                {/* Fixed Carts */}
                {roundData.mode === 'BEFORE' && (
                  <>
                    <div ref={dropZoneRef} className={`w-28 h-28 md:w-48 md:h-48 border-4 border-dashed border-brand-purple/40 rounded-3xl flex items-center justify-center transition-all ${isSuccess ? 'bg-brand-green/20 border-brand-green border-solid' : 'bg-white/20'}`}>
                      {isSuccess ? <div className="text-4xl md:text-8xl font-display font-black text-brand-green">{roundData.correct}</div> : <Zap className="w-12 h-12 text-brand-purple animate-pulse" />}
                    </div>
                    <div className="w-28 h-28 md:w-48 md:h-48 bg-brand-purple rounded-3xl flex items-center justify-center text-4xl md:text-8xl font-display font-black text-white shadow-2xl relative">
                       {roundData.target}
                       <div className="absolute -bottom-4 flex gap-4 w-full justify-center">
                          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} className="w-8 h-8 bg-slate-800 rounded-full border-4 border-white" />
                          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} className="w-8 h-8 bg-slate-800 rounded-full border-4 border-white" />
                       </div>
                    </div>
                  </>
                )}
                {roundData.mode === 'AFTER' && (
                  <>
                    <div className="w-28 h-28 md:w-48 md:h-48 bg-brand-purple rounded-3xl flex items-center justify-center text-4xl md:text-8xl font-display font-black text-white shadow-2xl">
                      {roundData.target}
                    </div>
                    <div ref={dropZoneRef} className={`w-28 h-28 md:w-48 md:h-48 border-4 border-dashed border-brand-purple/40 rounded-3xl flex items-center justify-center transition-all ${isSuccess ? 'bg-brand-green/20 border-brand-green border-solid' : 'bg-white/20'}`}>
                      {isSuccess ? <div className="text-4xl md:text-8xl font-display font-black text-brand-green">{roundData.correct}</div> : <Zap className="w-12 h-12 text-brand-purple animate-pulse" />}
                    </div>
                  </>
                )}
                {(roundData.mode === 'BETWEEN' || roundData.mode === 'SEQUENCE') && (
                   <>
                    <div className="w-24 h-24 md:w-36 md:h-36 bg-brand-purple/80 rounded-3xl flex items-center justify-center text-3xl md:text-6xl font-display font-black text-white">{roundData.target}</div>
                    <div ref={dropZoneRef} className={`w-28 h-28 md:w-48 md:h-48 border-4 border-dashed border-brand-purple/40 rounded-3xl flex items-center justify-center transition-all ${isSuccess ? 'bg-brand-green/20 border-brand-green border-solid' : 'bg-white/20'}`}>
                      {isSuccess && <div className="text-4xl md:text-8xl font-display font-black text-brand-green">{roundData.correct}</div>}
                    </div>
                    {roundData.mode === 'BETWEEN' && <div className="w-24 h-24 md:w-36 md:h-36 bg-brand-purple/80 rounded-3xl flex items-center justify-center text-3xl md:text-6xl font-display font-black text-white">{roundData.target + 2}</div>}
                    {roundData.mode === 'SEQUENCE' && <div className="w-24 h-24 md:w-36 md:h-36 bg-brand-purple/80 rounded-3xl flex items-center justify-center text-3xl md:text-6xl font-display font-black text-white">{roundData.target + 1}</div>}
                   </>
                )}
              </div>
            )}

            {/* SWITCH INTERACTION */}
            {roundData.interaction === 'SWITCH' && (
              <div className="flex flex-col items-center mb-16 gap-12">
                 <div className="flex gap-4 items-end">
                    <div className="w-32 h-44 bg-slate-700 rounded-t-xl border-4 border-white flex flex-col items-center justify-start p-4 shadow-2xl relative">
                       <div className="text-4xl font-display font-black text-white mb-2">NOW</div>
                       <div className="w-20 h-20 bg-brand-purple rounded-2xl flex items-center justify-center text-4xl font-display font-black text-white">{roundData.target}</div>
                       <div className="absolute -bottom-10 h-10 w-4 bg-slate-600" />
                    </div>
                    <div className="w-48 h-56 bg-brand-yellow rounded-t-3xl border-8 border-white flex flex-col items-center justify-start p-6 shadow-2xl relative">
                       <div className="text-2xl font-display font-black text-slate-800 mb-4 uppercase tracking-widest">Next?</div>
                       <div className={`w-24 h-24 bg-white rounded-2xl flex items-center justify-center text-5xl font-display font-black transition-all ${isSuccess ? 'text-brand-green scale-110' : 'text-slate-300'}`}>
                          {isSuccess ? roundData.correct : '?'}
                       </div>
                       <div className="absolute -bottom-12 h-12 w-6 bg-brand-yellow border-x-4 border-white" />
                    </div>
                 </div>
              </div>
            )}

          </div>

          {/* Steam/Fireworks when Success */}
          <AnimatePresence>
            {isSuccess && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 pointer-events-none z-40 overflow-hidden"
              >
                 {[...Array(12)].map((_, i) => (
                   <motion.div
                     key={i}
                     initial={{ scale: 0, opacity: 0, x: 0, y: 300 }}
                     animate={{ 
                       scale: [0, 1.5], 
                       opacity: [0, 1, 0], 
                       x: (Math.random() - 0.5) * 800,
                       y: 0
                     }}
                     transition={{ duration: 1, delay: i * 0.1 }}
                     className="absolute left-1/2 text-5xl"
                   >
                     {Math.random() > 0.5 ? '💨' : '✨'}
                   </motion.div>
                 ))}
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* User Actions - Different for each interaction type */}
        <div className="w-full max-w-5xl px-4 z-50 mb-12">
          {roundData.interaction === 'DRAG_CART' && !isSuccess && (
            <div className="flex flex-col items-center gap-6">
               <p className="text-slate-500 font-display font-bold text-xl uppercase tracking-widest">Drag correct track to connect!</p>
               <div className="flex gap-6 md:gap-12">
                  {roundData.options.map((opt, i) => (
                    <motion.div
                      key={`${i}-${opt}`}
                      drag
                      dragConstraints={{ left: -500, right: 500, top: -500, bottom: 500 }}
                      onDragEnd={(e, info) => handleDragEnd(e, info, opt)}
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      whileDrag={{ scale: 1.2, zIndex: 100 }}
                      className="w-24 h-24 md:w-40 md:h-40 bg-white rounded-3xl shadow-2xl border-b-8 border-slate-200 flex flex-col items-center justify-center cursor-grab active:cursor-grabbing hover:border-brand-purple"
                    >
                       <div className="text-4xl md:text-7xl font-display font-black text-brand-purple">{opt}</div>
                       <Track className="w-8 h-8 text-slate-300 mt-2" />
                    </motion.div>
                  ))}
               </div>
            </div>
          )}

          {roundData.interaction === 'SWITCH' && !isSuccess && (
             <div className="flex flex-col items-center gap-6">
                <p className="text-slate-500 font-display font-bold text-xl uppercase tracking-widest">Tap the right switch!</p>
                <div className="flex gap-6 md:gap-10">
                   {roundData.options.map((opt, i) => (
                     <motion.button
                       key={`${i}-${opt}`}
                       whileHover={{ scale: 1.05, y: -5 }}
                       whileTap={{ scale: 0.95 }}
                       onClick={() => onSelectTunnel(opt)}
                       className="group relative"
                     >
                        <div className="w-24 h-32 md:w-36 md:h-48 bg-slate-200 rounded-2xl border-4 border-white shadow-xl flex flex-col items-center justify-between p-4 group-hover:bg-brand-yellow/20 transition-colors">
                           <div className="text-4xl md:text-6xl font-display font-black text-slate-700">{opt}</div>
                           <div className="w-full h-8 bg-slate-400 rounded-full flex items-center px-1">
                              <motion.div animate={{ x: 0 }} className="w-6 h-6 bg-slate-600 rounded-full" />
                           </div>
                        </div>
                     </motion.button>
                   ))}
                </div>
             </div>
          )}

          {/* ProgressBar handled in header now */}
        </div>

      </div>

      {/* Exiting Train Animation */}
      <AnimatePresence>
        {trainState === 'EXITING' && (
          <motion.div
            initial={{ x: -1000 }}
            animate={{ x: 1500 }}
            transition={{ duration: 2, ease: "easeIn" }}
            className="fixed bottom-32 left-0 h-48 md:h-72 flex items-end gap-2 md:gap-4 z-[60] pointer-events-none"
          >
             {/* Rainbow Trail */}
             <motion.div 
               initial={{ width: 0 }}
               animate={{ width: 2000 }}
               transition={{ duration: 2, ease: "easeIn" }}
               className="absolute right-full h-20 bg-gradient-to-r from-transparent via-red-400/40 via-yellow-400/40 via-green-400/40 via-blue-400/40 to-purple-400/40 blur-xl -mr-20"
             />
             <div className="w-48 h-48 md:w-72 md:h-72 bg-brand-purple rounded-3xl flex items-center justify-center text-6xl md:text-9xl font-display font-black text-white shadow-2xl relative">
                🚂
                <div className="absolute -top-10 flex gap-4">
                  <motion.div animate={{ y: [-10, -50], opacity: [1, 0] }} transition={{ duration: 0.5, repeat: Infinity }} className="w-10 h-10 bg-slate-300 rounded-full" />
                </div>
                {/* Sparkle Trail following the exiting train */}
                <SparkleTrail x={0} />
             </div>
             {[...Array(3)].map((_, i) => (
                <div key={i} className="w-32 h-32 md:w-56 md:h-56 bg-brand-blue rounded-3xl flex items-center justify-center text-4xl md:text-7xl font-display font-black text-white/50 shadow-xl border-4 border-white/20">
                   {roundData.target + i}
                </div>
             ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
