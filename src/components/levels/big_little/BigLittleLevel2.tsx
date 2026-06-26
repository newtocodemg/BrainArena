import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, HelpCircle, Star } from 'lucide-react';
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

interface JuiceCup {
  id: string;
  fillPercentage: number; // 20, 55, 95
  color: string;
  itemEmoji: string;
  juiceName: string;
}

interface CupRoundConfig {
  cups: JuiceCup[];
  promptType: 'MORE' | 'LESS';
}

const CONST_ROUND_DATA: CupRoundConfig[] = [
  {
    promptType: 'MORE',
    cups: [
      { id: 'cup_low', fillPercentage: 25, color: 'bg-orange-500', itemEmoji: '🍊', juiceName: 'Orange Splash' },
      { id: 'cup_mid', fillPercentage: 60, color: 'bg-orange-500', itemEmoji: '🍊', juiceName: 'Orange Splash' },
      { id: 'cup_high', fillPercentage: 95, color: 'bg-orange-500', itemEmoji: '🍊', juiceName: 'Orange Splash' },
    ]
  },
  {
    promptType: 'LESS',
    cups: [
      { id: 'cup2_high', fillPercentage: 90, color: 'bg-purple-500', itemEmoji: '🍇', juiceName: 'Grape Fusion' },
      { id: 'cup2_low', fillPercentage: 15, color: 'bg-purple-500', itemEmoji: '🍇', juiceName: 'Grape Fusion' },
      { id: 'cup2_mid', fillPercentage: 55, color: 'bg-purple-500', itemEmoji: '🍇', juiceName: 'Grape Fusion' },
    ]
  },
  {
    promptType: 'MORE',
    cups: [
      { id: 'cup3_mid', fillPercentage: 50, color: 'bg-rose-500', itemEmoji: '🍓', juiceName: 'Strawberry Chill' },
      { id: 'cup3_high', fillPercentage: 98, color: 'bg-rose-500', itemEmoji: '🍓', juiceName: 'Strawberry Chill' },
      { id: 'cup3_low', fillPercentage: 30, color: 'bg-rose-500', itemEmoji: '🍓', juiceName: 'Strawberry Chill' },
    ]
  }
];

export const BigLittleLevel2: React.FC<LevelProps> = ({
  onComplete,
  onExit,
  difficulty = 'EASY',
  shownTutorials,
  onMarkTutorialShown,
  customization,
}) => {
  const { playSound } = useSound();
  const [roundIdx, setRoundIdx] = useState(0);
  const [rounds, setRounds] = useState<CupRoundConfig[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [selectedCupId, setSelectedCupId] = useState<string | null>(null);
  const [tutorialOpen, setTutorialOpen] = useState(true);

  useEffect(() => {
    // Generate Rounds based on difficulty differences (less fill differences for harder level)
    let dynamicRounds = JSON.parse(JSON.stringify(CONST_ROUND_DATA)) as CupRoundConfig[];
    if (difficulty === 'MEDIUM') {
      // cups have slightly closer fills
      dynamicRounds[0].cups[0].fillPercentage = 40;
      dynamicRounds[0].cups[1].fillPercentage = 70;
      dynamicRounds[0].cups[2].fillPercentage = 95;
      dynamicRounds[1].cups[0].fillPercentage = 85;
      dynamicRounds[1].cups[1].fillPercentage = 30;
      dynamicRounds[1].cups[2].fillPercentage = 60;
    } else if (difficulty === 'HARD') {
      // extremely tight differences
      dynamicRounds[0].cups[0].fillPercentage = 55;
      dynamicRounds[0].cups[1].fillPercentage = 75;
      dynamicRounds[0].cups[2].fillPercentage = 95;
      dynamicRounds[1].cups[0].fillPercentage = 80;
      dynamicRounds[1].cups[1].fillPercentage = 45;
      dynamicRounds[1].cups[2].fillPercentage = 60;
    }
    // Shuffle individual lists to keep it interesting
    dynamicRounds.forEach(r => {
      r.cups.sort(() => Math.random() - 0.5);
    });
    setRounds(dynamicRounds);
    setRoundIdx(0);
    setFeedback(null);
    setSelectedCupId(null);
  }, [difficulty]);

  if (rounds.length === 0) return null;

  const currentRound = rounds[roundIdx];
  const { cups, promptType } = currentRound;

  // Identify correct cup based on filter
  const targetPercentage = promptType === 'MORE' 
    ? Math.max(...cups.map(c => c.fillPercentage))
    : Math.min(...cups.map(c => c.fillPercentage));

  const correctCup = cups.find(c => c.fillPercentage === targetPercentage)!;

  const handleCupTap = (cup: JuiceCup) => {
    if (feedback === 'correct') return;

    setSelectedCupId(cup.id);

    if (cup.id === correctCup.id) {
      playSound('CORRECT');
      setFeedback('correct');
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 }
      });

      setTimeout(() => {
        if (roundIdx + 1 < rounds.length) {
          setRoundIdx(prev => prev + 1);
          setFeedback(null);
          setSelectedCupId(null);
        } else {
          onComplete(3);
        }
      }, 2000);
    } else {
      playSound('WRONG');
      setFeedback('wrong');
      setTimeout(() => {
        setFeedback(null);
        setSelectedCupId(null);
      }, 1000);
    }
  };

  return (
    <div className="flex-1 w-full min-h-screen bg-gradient-to-b from-pink-100 via-purple-50 to-amber-50 p-4 md:p-8 flex flex-col justify-between overflow-hidden select-none">
      {/* Background Cafe Decorations */}
      <div className="absolute inset-0 pointer-events-none opacity-20 z-0">
        <span className="absolute top-[20%] left-[8%] text-8xl">🍒</span>
        <span className="absolute top-[30%] right-[10%] text-9xl">🧁</span>
        <span className="absolute bottom-[10%] left-[30%] text-7xl">🎈</span>
        <div className="absolute bottom-0 inset-x-0 h-20 bg-amber-200 border-t-8 border-amber-300" />
      </div>

      {/* Header */}
      <div className="relative z-10 w-full max-w-5xl mx-auto flex justify-between items-center bg-white/70 backdrop-blur-md px-4 py-2.5 rounded-2xl border-4 border-white/80 shadow-md">
        <button
          onClick={() => { playSound('CLICK'); onExit(); }}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-display font-black text-xs uppercase rounded-full border-2 border-slate-300/55 transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>
        <div className="flex flex-col items-center flex-1 mx-4 max-w-xs md:max-w-md">
          <ProgressBar progress={((roundIdx) / rounds.length) * 100} />
          <div className="flex items-center gap-2 mt-1">
            <span className="font-display font-black text-[10px] tracking-widest text-brand-pink uppercase">
              Juice Fill Party • Round {roundIdx + 1} of {rounds.length}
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
          className="w-10 h-10 flex items-center justify-center bg-brand-pink/10 hover:bg-brand-pink/20 text-brand-pink rounded-full border-2 border-brand-pink/30 transition-all"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
      </div>

      {/* Main Game Screen */}
      <div className="relative z-10 w-full max-w-4xl mx-auto flex-1 flex flex-col justify-center items-center my-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={roundIdx}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="w-full flex flex-col items-center gap-8 md:gap-14"
          >
            {/* Cartoon Cafe Poster / Banner Ask */}
            <div className="flex items-center gap-4 bg-white/90 p-6 rounded-3xl border-4 border-pink-300/50 shadow-xl max-w-lg text-center relative">
              <div className="hidden sm:block">
                <Mascot customization={customization} size="sm" />
              </div>
              <div className="text-left">
                <p className="text-stone-400 font-bold text-[10px] uppercase tracking-widest leading-none mb-1">Cafe Chef mascot</p>
                <h3 className="text-2xl sm:text-3xl font-display font-black text-pink-600 leading-none">
                  {promptType === 'MORE' ? '🥤 Which cup has MORE juice?' : '🥤 Which cup has LESS juice?'}
                </h3>
              </div>
            </div>

            {/* Juice Cups Row */}
            <div className="grid grid-cols-3 gap-4 sm:gap-10 w-full max-w-3xl justify-center items-end h-[340px]">
              {cups.map((cup, i) => {
                const isSelected = selectedCupId === cup.id;
                const isCorrectCup = cup.id === correctCup.id;
                const percent = cup.fillPercentage;
                
                return (
                  <motion.div
                    key={cup.id}
                    onClick={() => handleCupTap(cup)}
                    whileHover={{ scale: 1.04, y: -5 }}
                    className={`relative cursor-pointer flex flex-col items-center justify-end h-full w-full max-w-[170px] mx-auto`}
                  >
                    {/* Glass Cup Shape */}
                    <motion.div
                      animate={
                        isSelected && feedback === 'correct'
                          ? { scale: [1, 1.12, 1], rotate: [0, 5, -5, 5, 0] }
                          : isSelected && feedback === 'wrong'
                          ? { x: [-10, 10, -10, 10, 0] }
                          : {}
                      }
                      transition={{ duration: 0.5 }}
                      className={`relative w-28 sm:w-36 h-56 sm:h-64 border-4 border-white bg-white/70 rounded-b-[2.5rem] rounded-t-sm shadow-xl flex flex-col justify-end overflow-hidden
                        ${isSelected && feedback === 'correct' ? 'ring-4 ring-emerald-400 border-emerald-100' : ''}
                        ${isSelected && feedback === 'wrong' ? 'ring-4 ring-rose-300' : ''}
                      `}
                    >
                      {/* Straw (slides in when correct) */}
                      <AnimatePresence>
                        {isSelected && feedback === 'correct' && (
                          <motion.div
                            initial={{ y: -100, x: -10, rotate: -25 }}
                            animate={{ y: -40, x: 5 }}
                            exit={{ y: -100 }}
                            className="absolute top-0 right-4 w-4 h-56 bg-gradient-to-b from-indigo-400 via-pink-400 to-yellow-400 border-2 border-white rounded-full origin-bottom z-20 shadow-md"
                          />
                        )}
                      </AnimatePresence>

                      {/* Liquid level */}
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${percent}%` }}
                        transition={{ duration: 1.2, ease: 'easeOut' }}
                        className={`w-full relative shadow-inner ${cup.color} origin-bottom flex items-center justify-center`}
                      >
                        {/* Wave fluid pattern effect */}
                        <div className="absolute top-0 inset-x-0 h-4 bg-white/20 rounded-full animate-pulse" />
                        
                        {/* Splashey particle overlay */}
                        {isSelected && feedback === 'correct' && (
                          <span className="absolute text-3xl animate-bounce">🎈🎉✨</span>
                        )}
                      </motion.div>
                    </motion.div>

                    {/* Fruit and label details below */}
                    <div className="mt-4 flex flex-col items-center">
                      <span className="text-3xl sm:text-4xl drop-shadow-md z-15">{cup.itemEmoji}</span>
                      <span className="text-[10px] sm:text-xs font-display font-black text-rose-800 bg-white/80 px-2 py-0.5 rounded-full border border-pink-100 shadow-sm mt-1 uppercase">
                        {cup.juiceName}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Prompt response block */}
            <div className="h-6">
              <AnimatePresence>
                {feedback === 'correct' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-1.5 bg-brand-pink text-white font-display font-black text-xs tracking-wider uppercase px-5 py-2 rounded-full shadow-lg"
                  >
                    🍹 Yum! Delightful Cafe juice served!
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Tutorial */}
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
              className="bg-white rounded-[2.5rem] p-8 max-w-md w-full border-8 border-pink-200/50 shadow-2xl flex flex-col items-center text-center relative"
            >
              <div className="w-20 h-20 bg-pink-50 rounded-3xl flex items-center justify-center text-4xl border-4 border-pink-100 drop-shadow-md mb-6">
                🥤
              </div>

              <h3 className="text-3xl font-display font-black text-slate-800 tracking-wide uppercase">
                Juice Fill Party
              </h3>
              <p className="text-slate-500 font-semibold text-sm leading-relaxed mt-3">
                Welcome to the juice café! Look closely at the fruit cups. Tap the exact cup that has MORE juice or LESS juice as requested by our Mascot!
              </p>

              <button
                onClick={() => { playSound('CLICK'); setTutorialOpen(false); }}
                className="mt-8 w-full py-4 bg-brand-pink hover:bg-pink-550 text-white font-display font-black text-sm tracking-widest uppercase rounded-2xl shadow-lg transition-all"
              >
                Let&apos;s Sip!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
