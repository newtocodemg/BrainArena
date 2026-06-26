import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, HelpCircle, Sparkles } from 'lucide-react';
import { useSound } from '../../SoundManager';
import { ProgressBar } from '../../ProgressBar';
import { MascotCustomization } from '../../../types';
import { Mascot } from '../../Mascot';

interface LevelProps {
  onComplete: (stars: number) => void;
  onExit: () => void;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  shownTutorials: string[];
  onMarkTutorialShown: (id: string) => void;
  customization: MascotCustomization;
}

interface AnimalItem {
  id: string;
  name: string;
  emoji: string;
  sizeRating: number; // higher is bigger
  colorTheme: string;
}

interface RoundConfig {
  animalA: AnimalItem;
  animalB: AnimalItem;
  questionType: 'BIGGER' | 'SMALLER';
}

// Sparkly animated elements to make safari feel premium and magical
const Butterfly = ({ delay, left, top }: { delay: number; left: string; top: string }) => (
  <motion.span
    animate={{
      y: [0, -20, 5, -15, 0],
      x: [0, 10, -10, 8, 0],
      rotate: [0, 15, -15, 0],
      scale: [1, 1.1, 0.9, 1],
    }}
    transition={{
      repeat: Infinity,
      duration: 5,
      delay,
      ease: "easeInOut",
    }}
    className="absolute text-3xl select-none pointer-events-none z-0 filter drop-shadow"
    style={{ left, top }}
  >
    🦋
  </motion.span>
);

const Cloud = ({ delay, top, duration }: { delay: number; top: string; duration: number }) => (
  <motion.span
    initial={{ x: '-20vw' }}
    animate={{ x: '120vw' }}
    transition={{
      repeat: Infinity,
      duration,
      delay,
      ease: "linear",
    }}
    className="absolute text-5xl sm:text-7xl select-none pointer-events-none z-0 opacity-25"
    style={{ top }}
  >
    ☁️
  </motion.span>
);

const SwayingElement = ({ emoji, left, bottom, delay, size = 'text-5xl sm:text-7xl' }: { emoji: string; left: string; bottom: string; delay: number; size?: string }) => (
  <motion.span
    animate={{
      rotate: [-4, 4, -4],
      scaleY: [1, 1.02, 1],
    }}
    transition={{
      repeat: Infinity,
      duration: 5,
      delay,
      ease: "easeInOut",
    }}
    className={`absolute ${size} select-none pointer-events-none z-0 origin-bottom`}
    style={{ left, bottom }}
  >
    {emoji}
  </motion.span>
);

const BouncingFlower = ({ emoji, left, bottom, delay }: { emoji: string; left: string; bottom: string; delay: number }) => (
  <motion.span
    animate={{
      scaleY: [1, 1.18, 0.95, 1],
      scaleX: [1, 0.9, 1.05, 1],
      rotate: [-5, 5, -5],
    }}
    transition={{
      repeat: Infinity,
      duration: 4,
      delay,
      ease: "easeInOut",
    }}
    className="absolute text-2xl sm:text-3xl select-none pointer-events-none z-0 origin-bottom"
    style={{ left, bottom }}
  >
    {emoji}
  </motion.span>
);

const FlyingParrot = ({ delay, top, duration }: { delay: number; top: string; duration: number }) => (
  <motion.span
    initial={{ x: '-20vw', y: '10%' }}
    animate={{
      x: '120vw',
      y: ['10%', '20%', '5%', '15%', '10%'],
    }}
    transition={{
      repeat: Infinity,
      duration,
      delay,
      ease: "easeInOut",
    }}
    className="absolute text-5xl select-none pointer-events-none z-0 opacity-30"
    style={{ top }}
  >
    🦜
  </motion.span>
);

const ANIMALS_POOL: AnimalItem[] = [
  { id: 'elephant', name: 'Elephant', emoji: '🐘', sizeRating: 10, colorTheme: 'from-slate-100 to-slate-200' },
  { id: 'mouse', name: 'Mouse', emoji: '🐭', sizeRating: 1, colorTheme: 'from-amber-50 to-amber-100' },
  { id: 'lion', name: 'Lion', emoji: '🦁', sizeRating: 8, colorTheme: 'from-orange-50 to-orange-100' },
  { id: 'ladybug', name: 'Ladybug', emoji: '🐞', sizeRating: 1, colorTheme: 'from-rose-50 to-rose-100' },
  { id: 'giraffe', name: 'Giraffe', emoji: '🦒', sizeRating: 9, colorTheme: 'from-yellow-50 to-yellow-100' },
  { id: 'frog', name: 'Frog', emoji: '🐸', sizeRating: 2, colorTheme: 'from-green-50 to-green-100' },
  { id: 'whale', name: 'Whale', emoji: '🐳', sizeRating: 11, colorTheme: 'from-sky-50 to-sky-100' },
  { id: 'crab', name: 'Crab', emoji: '🦀', sizeRating: 2, colorTheme: 'from-rose-50 to-pink-100' },
  { id: 'bear', name: 'Bear', emoji: '🐻', sizeRating: 8, colorTheme: 'from-amber-100 to-amber-200' },
  { id: 'ant', name: 'Ant', emoji: '🐜', sizeRating: 0.5, colorTheme: 'from-stone-50 to-stone-100' },
];

const EASY_PAIRS: RoundConfig[] = [
  { animalA: ANIMALS_POOL[0], animalB: ANIMALS_POOL[1], questionType: 'BIGGER' }, // Elephant vs Mouse
  { animalA: ANIMALS_POOL[2], animalB: ANIMALS_POOL[3], questionType: 'BIGGER' }, // Lion vs Ladybug
  { animalA: ANIMALS_POOL[5], animalB: ANIMALS_POOL[4], questionType: 'SMALLER' }, // Frog vs Giraffe
];

const MEDIUM_PAIRS: RoundConfig[] = [
  { animalA: ANIMALS_POOL[0], animalB: ANIMALS_POOL[1], questionType: 'SMALLER' }, // Elephant vs Mouse
  { animalA: ANIMALS_POOL[6], animalB: ANIMALS_POOL[7], questionType: 'BIGGER' }, // Whale vs Crab
  { animalA: ANIMALS_POOL[3], animalB: ANIMALS_POOL[8], questionType: 'SMALLER' }, // Ladybug vs Bear
];

const HARD_PAIRS: RoundConfig[] = [
  { animalA: ANIMALS_POOL[9], animalB: ANIMALS_POOL[5], questionType: 'SMALLER' }, // Ant vs Frog (Close size)
  { animalA: ANIMALS_POOL[2], animalB: ANIMALS_POOL[0], questionType: 'BIGGER' }, // Lion vs Elephant (Close size)
  { animalA: ANIMALS_POOL[6], animalB: ANIMALS_POOL[4], questionType: 'BIGGER' }, // Whale vs Giraffe (Huge sizes)
];

export const BigLittleLevel1: React.FC<LevelProps> = ({
  onComplete,
  onExit,
  difficulty = 'EASY',
  shownTutorials,
  onMarkTutorialShown,
  customization,
}) => {
  const { playSound } = useSound();
  const [roundIdx, setRoundIdx] = useState(0);
  const [rounds, setRounds] = useState<RoundConfig[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [selectedAnimalId, setSelectedAnimalId] = useState<string | null>(null);
  const [tutorialOpen, setTutorialOpen] = useState(true);
  const [scores, setScores] = useState<boolean[]>([]); // record of attempts

  useEffect(() => {
    // Determine rounds based on difficulty
    let roundSources = EASY_PAIRS;
    if (difficulty === 'MEDIUM') {
      roundSources = MEDIUM_PAIRS;
    } else if (difficulty === 'HARD') {
      roundSources = HARD_PAIRS;
    }
    // Shuffle options order or just load them up
    setRounds(roundSources);
    setScores([]);
    setRoundIdx(0);
    setFeedback(null);
    setSelectedAnimalId(null);
  }, [difficulty]);

  if (rounds.length === 0) return null;

  const currentRound = rounds[roundIdx];
  const { animalA, animalB, questionType } = currentRound;

  // Decide correct answer
  const isA_bigger = animalA.sizeRating > animalB.sizeRating;
  const correctAnimal = questionType === 'BIGGER' 
    ? (isA_bigger ? animalA : animalB) 
    : (isA_bigger ? animalB : animalA);

  const handleAnimalTap = (animal: AnimalItem) => {
    if (feedback === 'correct') return; // wait for next

    setSelectedAnimalId(animal.id);

    if (animal.id === correctAnimal.id) {
      playSound('CORRECT');
      setFeedback('correct');
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 }
      });
      setScores(prev => [...prev, true]);

      // Move to next round or finish after 1.8 seconds delay
      setTimeout(() => {
        if (roundIdx + 1 < rounds.length) {
          setRoundIdx(prev => prev + 1);
          setFeedback(null);
          setSelectedAnimalId(null);
        } else {
          // Finished level! Give 3 stars.
          onComplete(3);
        }
      }, 2000);
    } else {
      playSound('WRONG');
      setFeedback('wrong');
      // Shake animation triggers, then reset feedback so they can guess again
      setTimeout(() => {
        setFeedback(null);
        setSelectedAnimalId(null);
      }, 1000);
    }
  };

  const textQuestion = questionType === 'BIGGER' 
    ? `Who is BIGGER?` 
    : `Who is SMALLER?`;

  return (
    <div className="flex-1 w-full min-h-screen bg-gradient-to-b from-sky-100 via-emerald-50 to-yellow-50 p-4 md:p-8 flex flex-col justify-between relative overflow-hidden select-none">
      {/* Animated Safari Environment backgrounds */}
      <div className="absolute inset-0 pointer-events-none z-0 opacity-60">
        {/* Clouds */}
        <Cloud delay={0} top="12%" duration={80} />
        <Cloud delay={30} top="22%" duration={95} />
        
        {/* Birds */}
        <FlyingParrot delay={12} top="18%" duration={35} />
        
        {/* Butterflies */}
        <Butterfly delay={1} left="14%" top="42%" />
        <Butterfly delay={3.5} left="82%" top="32%" />
        <Butterfly delay={6} left="48%" top="18%" />

        {/* Swaying Jungle Palms & Vegetation */}
        <SwayingElement emoji="🌴" left="3%" bottom="7%" delay={0.5} size="text-6xl sm:text-8xl" />
        <SwayingElement emoji="🌳" left="88%" bottom="10%" delay={1.8} size="text-7xl sm:text-9xl" />
        <SwayingElement emoji="🌿" left="15%" bottom="3%" delay={1.0} size="text-4xl sm:text-6xl" />
        <SwayingElement emoji="🌿" left="78%" bottom="5%" delay={2.2} size="text-4xl sm:text-6xl" />

        {/* Bouncing Flowers */}
        <BouncingFlower emoji="🌸" left="24%" bottom="6%" delay={0.3} />
        <BouncingFlower emoji="🌺" left="68%" bottom="8%" delay={1.5} />
        <BouncingFlower emoji="🌻" left="41%" bottom="4%" delay={0.9} />
      </div>

      {/* Header Bar */}
      <div className="relative z-10 w-full max-w-5xl mx-auto flex justify-between items-center bg-white/60 backdrop-blur-md px-4 py-2.5 rounded-2xl border-4 border-white/80 shadow-md">
        <button
          onClick={() => { playSound('CLICK'); onExit(); }}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-display font-black text-xs uppercase rounded-full border-2 border-slate-300/50 transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>
        <div className="flex flex-col items-center flex-1 mx-4 max-w-xs md:max-w-md">
          <ProgressBar progress={((roundIdx) / rounds.length) * 100} />
          <div className="flex items-center gap-2 mt-1">
            <span className="font-display font-black text-[10px] tracking-widest text-[#a855f7] uppercase">
              Safari Safari • Round {roundIdx + 1} of {rounds.length}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border-2 shadow-sm
              ${difficulty === 'EASY' ? 'bg-emerald-50 border-emerald-200 text-emerald-600' :
                difficulty === 'MEDIUM' ? 'bg-amber-50 border-amber-200 text-amber-600' :
                'bg-rose-50 border-rose-200 text-rose-600'}`}
            >
              {difficulty}
            </span>
          </div>
        </div>
        <button
          onClick={() => { playSound('CLICK'); setTutorialOpen(true); }}
          className="w-10 h-10 flex items-center justify-center bg-[#a855f7]/10 hover:bg-[#a855f7]/20 text-[#a855f7] rounded-full border-2 border-[#a855f7]/30 transition-all"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
      </div>

      {/* Main Sandbox */}
      <div className="relative z-10 w-full max-w-5xl mx-auto flex-1 flex flex-col justify-center items-center my-6 md:my-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={roundIdx}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="w-full flex flex-col items-center gap-8 md:gap-12"
          >
            {/* Mascot Bubbled prompt */}
            <div className="flex items-center gap-4 bg-white/85 px-8 py-5 rounded-3xl border-4 border-brand-green/30 shadow-xl max-w-xl text-center relative">
              <div className="hidden sm:block shrink-0">
                <Mascot customization={customization} size="sm" />
              </div>
              <div className="flex-1 text-left sm:text-left">
                <p className="text-stone-400 font-bold text-[10px] uppercase tracking-widest leading-none mb-1">Mascot Guide</p>
                <h3 className="text-2xl sm:text-3xl font-display font-black text-stone-800 leading-none">
                  🔍 {textQuestion}
                </h3>
              </div>
            </div>

            {/* Animals Side-by-Side Area */}
            <div className="grid grid-cols-2 gap-6 sm:gap-12 w-full max-w-3xl items-center justify-center relative p-2">
              {[animalA, animalB].map((item, index) => {
                const isSelected = selectedAnimalId === item.id;
                const isItemCorrect = item.id === correctAnimal.id;
                
                // Visual scales are defined relative to true scale difference to emphasize the size!
                const isLargerItem = item.sizeRating > (index === 0 ? animalB.sizeRating : animalA.sizeRating);
                const itemVisualScale = isLargerItem ? 'scale-125 sm:scale-135' : 'scale-90 sm:scale-100';

                return (
                  <motion.div
                    key={item.id}
                    whileHover={{ scale: 1.04, y: -4 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleAnimalTap(item)}
                    animate={
                      isSelected && feedback === 'wrong'
                        ? { x: [0, -12, 12, -10, 10, -5, 5, 0], rotate: [0, -3, 3, -2, 2, 0] }
                        : isSelected && feedback === 'correct'
                        ? { y: [0, -50, 15, -15, 0], scale: [1, 1.15, 0.9, 1.05, 1], rotate: [0, 8, -8, 4, 0] }
                        : {}
                    }
                    transition={{ duration: isSelected && feedback === 'correct' ? 0.8 : 0.5, ease: "easeInOut" }}
                    className={`relative cursor-pointer rounded-[2.5rem] bg-gradient-to-br ${item.colorTheme} border-4 sm:border-8 border-white p-6 sm:p-10 flex flex-col items-center justify-center shadow-xl aspect-square transition-all duration-200 select-none
                      ${isSelected && feedback === 'correct' ? 'ring-8 ring-emerald-400 bg-emerald-50/50 z-20 shadow-emerald-250/50 shadow-2xl scale-105' : ''}
                      ${isSelected && feedback === 'wrong' ? 'ring-8 ring-rose-300 bg-rose-50/60 z-10 shadow-lg shadow-rose-200 border-rose-300' : 'hover:shadow-2xl'}
                    `}
                  >
                    {/* Size scale visualization directly */}
                    <motion.div
                      animate={
                        isSelected && feedback === 'correct'
                          ? { scale: [1, 1.3, 1.15], rotate: [0, 15, -15, 0] }
                          : isSelected && feedback === 'wrong'
                          ? { scale: [1, 0.85, 1], rotate: [0, -10, 10, -10, 0] }
                          : { y: [0, -8, 0], scaleY: [1, 1.06, 0.96, 1], scaleX: [1, 0.95, 1.04, 1] }
                      }
                      transition={
                        isSelected
                          ? { duration: 0.6 }
                          : { repeat: Infinity, duration: 2.2 + index * 0.4, ease: 'easeInOut' }
                      }
                      className={`text-7xl sm:text-9xl md:text-[11rem] drop-shadow-lg select-none ${itemVisualScale}`}
                    >
                      {item.emoji}
                    </motion.div>

                    <div className="absolute bottom-4 bg-white/95 backdrop-blur border border-slate-100 px-4 py-1.5 rounded-full shadow-md">
                      <span className="font-display font-black text-stone-700 text-xs sm:text-sm tracking-wide uppercase">
                        {item.name}
                      </span>
                    </div>

                    {/* Dizzy overlay for wrong animal (funny confused face) */}
                    <AnimatePresence>
                      {isSelected && feedback === 'wrong' && (
                        <motion.div
                          key="confused"
                          initial={{ opacity: 0, scale: 0.4, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: -45 }}
                          exit={{ opacity: 0, scale: 0.2 }}
                          transition={{ duration: 0.4 }}
                          className="absolute text-5xl pointer-events-none z-30"
                        >
                          💫🥴💨
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Sparkling stars for correct animal */}
                    <AnimatePresence>
                      {isSelected && feedback === 'correct' && (
                        <>
                          <motion.span
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: [0, 1, 0], scale: [0.5, 2, 1], x: [-40, -80], y: [-40, -100] }}
                            transition={{ duration: 1.2, repeat: 1 }}
                            className="absolute text-4xl pointer-events-none z-30"
                          >
                            ✨
                          </motion.span>
                          <motion.span
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: [0, 1, 0], scale: [0.5, 2, 1], x: [40, 80], y: [-30, -90] }}
                            transition={{ duration: 1.1, repeat: 1, delay: 0.15 }}
                            className="absolute text-5xl pointer-events-none z-30"
                          >
                            ✨
                          </motion.span>
                          <motion.span
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.8, 1], x: [0, 20], y: [-70, -120] }}
                            transition={{ duration: 1.3, repeat: 1, delay: 0.25 }}
                            className="absolute text-4xl pointer-events-none z-30"
                          >
                            🌟
                          </motion.span>
                        </>
                      )}
                    </AnimatePresence>

                    {/* Celebration indicator overlay */}
                    <AnimatePresence>
                      {isSelected && feedback === 'correct' && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.4 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 bg-emerald-500/10 rounded-[2.5rem] flex items-center justify-center pointer-events-none border-4 border-emerald-400"
                        >
                          <span className="text-5xl drop-shadow-md select-none">🤩🎉🌈</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>

            {/* Prompt explanation helper */}
            <div className="h-6">
              <AnimatePresence>
                {feedback === 'correct' && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="bg-brand-green text-white font-display font-black text-sm tracking-widest uppercase px-6 py-2 rounded-full shadow-lg"
                  >
                    ✨ Splendid Safari Explorer! +50 XP
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Tutorial Overlay */}
      <AnimatePresence>
        {tutorialOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-[2.5rem] p-8 max-w-md w-full border-8 border-yellow-200/50 shadow-2xl flex flex-col items-center text-center relative"
            >
              {/* Star header */}
              <div className="w-20 h-20 bg-amber-100 rounded-3xl flex items-center justify-center text-4xl border-4 border-yellow-300 drop-shadow-md mb-6">
                🐘
              </div>

              <h3 className="text-3xl font-display font-black text-slate-800 tracking-wide uppercase">
                Safari Safari
              </h3>
              <p className="text-slate-500 font-semibold text-sm leading-relaxed mt-3">
                Welcome to the Cute Jungle Safari adventure! Listen and look carefully at the cartoon animal sizing. Tap the correct animal who matches our size question!
              </p>

              <button
                onClick={() => { playSound('CLICK'); setTutorialOpen(false); }}
                className="mt-8 w-full py-4 bg-brand-green hover:bg-emerald-500 text-white font-display font-black text-sm tracking-widest uppercase rounded-2xl shadow-lg hover:shadow-xl hover:translate-y-[-2px] active:translate-y-[1px] transition-all"
              >
                Let&apos;s Play!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
