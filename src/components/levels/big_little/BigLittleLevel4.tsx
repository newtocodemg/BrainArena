import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, HelpCircle } from 'lucide-react';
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

interface CarnivalObject {
  id: string;
  name: string;
  emoji: string;
  weightClass: 'HEAVY' | 'LIGHT' | 'MEDIUM';
  weightValue: number; // 10 = Heavy, 1 = Light, 5 = Medium
  balloonColor: string;
}

interface WeightRoundConfig {
  items: CarnivalObject[];
  questionType: 'HEAVIER' | 'LIGHTER';
}

const CONSTS_ITEMS: Record<string, CarnivalObject> = {
  rock: { id: 'rock', name: 'Heavy Rock', emoji: '🪨', weightClass: 'HEAVY', weightValue: 10, balloonColor: 'bg-red-400' },
  feather: { id: 'feather', name: 'Light Feather', emoji: '🪶', weightClass: 'LIGHT', weightValue: 1, balloonColor: 'bg-sky-400' },
  soccerBall: { id: 'soccer', name: 'Toy Soccer Ball', emoji: '⚽', weightClass: 'MEDIUM', weightValue: 5, balloonColor: 'bg-yellow-400' },
  anvil: { id: 'anvil', name: 'Heavy Anvil', emoji: '⚙️', weightClass: 'HEAVY', weightValue: 12, balloonColor: 'bg-indigo-400' },
  cloud: { id: 'cloud', name: 'Puffy Cloud', emoji: '☁️', weightClass: 'LIGHT', weightValue: 0.5, balloonColor: 'bg-pink-300' }
};

const ROUNDS: WeightRoundConfig[] = [
  {
    questionType: 'HEAVIER',
    items: [CONSTS_ITEMS.rock, CONSTS_ITEMS.feather]
  },
  {
    questionType: 'LIGHTER',
    items: [CONSTS_ITEMS.soccerBall, CONSTS_ITEMS.feather]
  },
  {
    questionType: 'HEAVIER',
    items: [CONSTS_ITEMS.soccerBall, CONSTS_ITEMS.rock]
  }
];

export const BigLittleLevel4: React.FC<LevelProps> = ({
  onComplete,
  onExit,
  difficulty = 'EASY',
  shownTutorials,
  onMarkTutorialShown,
  customization,
}) => {
  const { playSound } = useSound();
  const [roundIdx, setRoundIdx] = useState(0);
  const [roundsList, setRoundsList] = useState<WeightRoundConfig[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [scalePlacedItem, setScalePlacedItem] = useState<CarnivalObject | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [tutorialOpen, setTutorialOpen] = useState(true);

  useEffect(() => {
    let list = JSON.parse(JSON.stringify(ROUNDS)) as WeightRoundConfig[];
    if (difficulty === 'MEDIUM') {
      list[1] = { questionType: 'LIGHTER', items: [CONSTS_ITEMS.soccerBall, CONSTS_ITEMS.feather] };
      list[2] = { questionType: 'HEAVIER', items: [CONSTS_ITEMS.rock, CONSTS_ITEMS.anvil] }; // heavy rock vs anvil
    } else if (difficulty === 'HARD') {
      list[0] = { questionType: 'LIGHTER', items: [CONSTS_ITEMS.feather, CONSTS_ITEMS.cloud] }; // close lightweights
      list[1] = { questionType: 'HEAVIER', items: [CONSTS_ITEMS.soccerBall, CONSTS_ITEMS.rock] };
      list[2] = { questionType: 'HEAVIER', items: [CONSTS_ITEMS.anvil, CONSTS_ITEMS.rock] };
    }
    // Shuffle floating row positions randomly
    list.forEach(r => {
      r.items.sort(() => Math.random() - 0.5);
    });
    setRoundsList(list);
    setRoundIdx(0);
    setFeedback(null);
    setScalePlacedItem(null);
    setSelectedItemId(null);
  }, [difficulty]);

  if (roundsList.length === 0) return null;

  const currentRound = roundsList[roundIdx];
  const { items, questionType } = currentRound;

  // Determine correct answer
  const correctItem = questionType === 'HEAVIER'
    ? items.reduce((prev, curr) => prev.weightValue > curr.weightValue ? prev : curr)
    : items.reduce((prev, curr) => prev.weightValue < curr.weightValue ? prev : curr);

  const handleItemSelect = (item: CarnivalObject) => {
    if (feedback === 'correct') return;

    setSelectedItemId(item.id);

    if (item.id === correctItem.id) {
      playSound('CORRECT');
      setFeedback('correct');
      setScalePlacedItem(item);
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 }
      });

      setTimeout(() => {
        if (roundIdx + 1 < roundsList.length) {
          setRoundIdx(prev => prev + 1);
          setFeedback(null);
          setScalePlacedItem(null);
          setSelectedItemId(null);
        } else {
          onComplete(3);
        }
      }, 2500);
    } else {
      playSound('WRONG');
      setFeedback('wrong');
      setTimeout(() => {
        setFeedback(null);
        setSelectedItemId(null);
      }, 1000);
    }
  };

  return (
    <div className="flex-1 w-full min-h-screen bg-gradient-to-b from-sky-100 via-rose-50 to-indigo-50 p-4 md:p-8 flex flex-col justify-between overflow-hidden select-none">
      
      {/* Background carnival elements */}
      <div className="absolute inset-0 pointer-events-none opacity-20 z-0">
        <span className="absolute top-[15%] left-[5%] text-[10rem] select-none">🎡</span>
        <span className="absolute bottom-[20%] right-[3%] text-9xl select-none">🎪</span>
        <span className="absolute bottom-[5%] left-[10%] text-6xl select-none">🍿</span>
      </div>

      {/* Header */}
      <div className="relative z-10 w-full max-w-5xl mx-auto flex justify-between items-center bg-white/70 backdrop-blur-md px-4 py-2.5 rounded-2xl border-4 border-white/85 shadow-md">
        <button
          onClick={() => { playSound('CLICK'); onExit(); }}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-display font-black text-xs uppercase rounded-full border-2 border-slate-300/55 transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>
        <div className="flex flex-col items-center flex-1 mx-4 max-w-xs md:max-w-md">
          <ProgressBar progress={((roundIdx) / roundsList.length) * 100} />
          <div className="flex items-center gap-2 mt-1">
            <span className="font-display font-black text-[10px] tracking-widest text-[#6366f1] uppercase">
              Balloon WEIGHT Carnival • Round {roundIdx + 1} of {roundsList.length}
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
          className="w-10 h-10 flex items-center justify-center bg-indigo-500/10 hover:bg-indigo-500/20 text-[#6366f1] rounded-full border-2 border-indigo-500/30 transition-all"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
      </div>

      {/* Sandbox Grid */}
      <div className="relative z-10 w-full max-w-4xl mx-auto flex-1 flex flex-col justify-center items-center my-4 gap-6">
        
        {/* Call to action bubble */}
        <div className="flex items-center gap-4 bg-white/95 p-5 rounded-3xl border-4 border-indigo-200 shadow-xl max-w-lg text-center relative">
          <div className="hidden sm:block">
            <Mascot customization={customization} size="sm" />
          </div>
          <div className="text-left">
            <p className="text-stone-400 font-bold text-[10px] uppercase tracking-widest leading-none mb-1">Carnival Ringmaster</p>
            <h3 className="text-xl sm:text-2xl font-display font-black text-indigo-700 leading-none">
              🎈 {questionType === 'HEAVIER' ? 'Which object is HEAVIER?' : 'Which object is LIGHTER?'}
            </h3>
            <p className="text-[11px] font-bold text-stone-500 mt-1 uppercase">Tap the correct floating balloon object to weigh it!</p>
          </div>
        </div>

        {/* Mid Row: Floating Balloons and scale */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 w-full items-center justify-center max-w-3xl">
          
          {/* Left panel: Balloon Items Row */}
          <div className="flex gap-6 justify-center items-center h-[260px]">
            {items.map((item, i) => {
              const isSelected = selectedItemId === item.id;
              const hasPlaced = scalePlacedItem?.id === item.id;
              
              if (hasPlaced) {
                // hide from floating list since it's on scale
                return (
                  <div key={item.id} className="w-24 h-24" />
                );
              }

              return (
                <motion.div
                  key={item.id}
                  onClick={() => handleItemSelect(item)}
                  whileHover={{ scale: 1.08 }}
                  className={`relative flex flex-col items-center cursor-pointer p-3 rounded-2xl bg-white/40 hover:bg-white/70 border-4 border-transparent hover:border-indigo-100 transition-all shadow-md
                    ${isSelected && feedback === 'wrong' ? 'ring-4 ring-rose-400 bg-rose-50' : ''}
                  `}
                >
                  {/* Balloon Circle Balloon Bubble */}
                  <div className={`w-14 h-16 sm:w-16 sm:h-20 rounded-full ${item.balloonColor} flex flex-col items-center relative shadow-lg`}>
                    <div className="absolute -bottom-2 border-l-[6px] border-r-[6px] border-t-[8px] border-transparent border-t-inherit" />
                    {/* string link */}
                    <div className="absolute top-[100%] left-1/2 -translate-x-1/2 w-0.5 h-12 bg-stone-400" />
                  </div>

                  {/* Sitting Object Emojis tied below */}
                  <motion.div
                    animate={
                      isSelected && feedback === 'wrong'
                        ? { x: [-8, 8, -8, 8, 0] }
                        : { y: [0, -12, 0] }
                    }
                    transition={
                      isSelected && feedback === 'wrong'
                        ? { duration: 0.5 }
                        : { repeat: Infinity, duration: 1.8 + i * 0.4, ease: 'easeInOut' }
                    }
                    className="text-4xl sm:text-5xl mt-12 z-10 drop-shadow-md select-none"
                  >
                    {item.emoji}
                  </motion.div>

                  {/* Item Label below */}
                  <span className="text-[10px] font-display font-black text-stone-600 uppercase bg-white px-2 py-0.5 rounded-full border border-slate-100 shadow-sm mt-2">
                    {item.name}
                  </span>
                </motion.div>
              );
            })}
          </div>

          {/* Right panel: Class Balancing Scale */}
          <div className="flex flex-col items-center h-[260px] justify-end">
            <div className="relative w-full max-w-[280px]">
              
              {/* Scale Arm Beam (Tilts under weight) */}
              <motion.div
                animate={{
                  rotate: scalePlacedItem
                    ? scalePlacedItem.weightClass === 'HEAVY' ? 18 : 6
                    : 0
                }}
                transition={{ type: 'spring', damping: 10, stiffness: 60 }}
                className="relative w-full h-3 bg-stone-400 rounded-full origin-center flex justify-between px-2 items-center"
              >
                {/* Central pivot point notch */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-amber-500 rounded-full border-2 border-stone-300 shadow-md" />

                {/* Left scale basket (weight stays here) */}
                <div className="absolute left-0 -top-2 translate-x-[-15%] flex flex-col items-center w-24">
                  {/* String hanger lines */}
                  <div className="w-14 h-12 border-b-2 border-l border-r border-stone-400 rounded-b-md flex justify-center items-end bg-white/20 relative shadow-sm">
                    {/* Item inside left scale tray */}
                    {scalePlacedItem && (
                      <motion.div
                        initial={{ scale: 0, y: -40 }}
                        animate={{ scale: 1, y: 0 }}
                        className="text-4xl absolute -top-4"
                      >
                        {scalePlacedItem.emoji}
                      </motion.div>
                    )}
                  </div>
                </div>

                {/* Right tray (empty balance weight baseline counterweight) */}
                <div className="absolute right-0 -top-2 translate-x-[15%] flex flex-col items-center w-24">
                  <div className="w-14 h-12 border-b-2 border-l border-r border-stone-400 rounded-b-md flex justify-center items-end bg-white/20">
                    <span className="text-[9px] font-black text-stone-400 uppercase tracking-tight">Counter</span>
                  </div>
                </div>
              </motion.div>

              {/* Central base pyramid pedestal */}
              <div className="w-6 h-40 bg-stone-500 mx-auto rounded-t-sm -mt-1.5 shadow-md flex items-end justify-center">
                <div className="w-20 h-4 bg-stone-600 rounded-t-lg shadow" />
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Success banner footer */}
      <div className="h-10 text-center relative z-15">
        <AnimatePresence>
          {feedback === 'correct' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-brand-green text-white font-display font-black text-xs tracking-wider uppercase px-6 py-2.5 rounded-full shadow-lg inline-flex items-center gap-1"
            >
              🎉 Realistic tipping! Scale measures gravity perfectly!
            </motion.div>
          )}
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
              className="bg-white rounded-[2.5rem] p-8 max-w-md w-full border-8 border-indigo-200/50 shadow-2xl flex flex-col items-center text-center relative"
            >
              <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center text-4xl border-4 border-indigo-100 drop-shadow-md mb-6">
                🎈
              </div>

              <h3 className="text-3xl font-display font-black text-slate-800 tracking-wide uppercase">
                Weight Carnival
              </h3>
              <p className="text-slate-500 font-semibold text-sm leading-relaxed mt-3">
                Welcome to the Balloon Weight Balance arena! Compare floating objects tied to balloons. Tap the correct item that is HEAVIER or LIGHTER as instructed to balance the weighing tray!
              </p>

              <button
                onClick={() => { playSound('CLICK'); setTutorialOpen(false); }}
                className="mt-8 w-full py-4 bg-brand-green hover:bg-emerald-500 text-white font-display font-black text-sm tracking-widest uppercase rounded-2xl shadow-lg transition-all"
              >
                Let&apos;s Weigh!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
