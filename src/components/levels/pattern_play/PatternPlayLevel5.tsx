import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, HelpCircle, RotateCcw, Star, BookOpen, Clock, Sunset, CheckCircle } from 'lucide-react';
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

interface StoryCard {
  id: string;
  name: string;
  emoji: string;
  stepOrder: number; // 1 = Wakeup, 2 = Breakfast, 3 = Brush, 4 = School/Backpack
  description: string;
  narration: string;
  illustration: string;
  bgClass: string;
  borderClass: string;
}

const STORY_CARDS: StoryCard[] = [
  {
    id: 'sc_wake',
    name: 'Wake & Rise',
    emoji: '🌅',
    stepOrder: 1,
    description: 'Golden sun rays rise high!',
    narration: 'Yawwn! The golden sun stretches out and fills our bedroom with happy rays!',
    illustration: '🌅🛌🐤',
    bgClass: 'from-amber-100 to-amber-50 border-amber-200 text-amber-600',
    borderClass: 'border-amber-300'
  },
  {
    id: 'sc_yummy',
    name: 'Warm Pancakes',
    emoji: '🥞',
    stepOrder: 2,
    description: 'Sweet berry cakes yummy power!',
    narration: 'Chomp! Cozy butter pancakes give us super strong energy for the day!',
    illustration: '🥞🍽️🥛',
    bgClass: 'from-orange-100 to-orange-50 border-orange-200 text-orange-655',
    borderClass: 'border-orange-300'
  },
  {
    id: 'sc_brush',
    name: 'Bubble Brush',
    emoji: '🪥',
    stepOrder: 3,
    description: 'Squeaky clean bubble shine!',
    narration: 'Scrub-scrub! Tasty minty toothpaste makes our teeth shine like sparkling stars!',
    illustration: '🪥🦷✨',
    bgClass: 'from-sky-100 to-sky-50 border-sky-200 text-sky-600',
    borderClass: 'border-sky-305'
  },
  {
    id: 'sc_travel',
    name: 'Adventure Run',
    emoji: '🎒',
    stepOrder: 4,
    description: 'March to the yellow bus!',
    narration: 'Pack packed! Slide on our little backpacks and head out for a grand discovery day!',
    illustration: '🎒🏫🚌',
    bgClass: 'from-emerald-100 to-emerald-50 border-emerald-250 text-emerald-600',
    borderClass: 'border-emerald-305'
  }
];

export const PatternPlayLevel5: React.FC<LevelProps> = ({
  onComplete,
  onExit,
  shownTutorials,
  onMarkTutorialShown,
  customization,
  triggerParticleBurst,
}) => {
  const { playSound } = useSound();
  const [selectedCards, setSelectedCards] = useState<StoryCard[]>([]);
  const [wrongAnimation, setWrongAnimation] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Active story illustration and narrator text based on placement
  const [activeCoverText, setActiveCoverText] = useState('Build your beautiful morning sequence book!');
  const [activeEms, setActiveEms] = useState('📖🌞🏡');

  const [showTutorial, setShowTutorial] = useState(!(shownTutorials || []).includes('pattern-play-l5-bedtime'));
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [mascotBubble, setMascotBubble] = useState("Good morning, pilot! 🏡 Let's arrange our cozy Morning storybook scenes from wakeup sunrise 🌅 to bus takeoff 🎒!");

  // Synthesizers
  const synthWobbleDown = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.setValueAtTime(150, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch (e) {}
  };

  const handleCardTap = (card: StoryCard) => {
    if (isSuccess || wrongAnimation) return;

    if (selectedCards.some(sc => sc.id === card.id)) {
      // De-select, clean story active frame
      playSound('POP');
      const filtered = selectedCards.filter(sc => sc.id !== card.id);
      setSelectedCards(filtered);
      if (filtered.length > 0) {
        const last = filtered[filtered.length - 1];
        setActiveCoverText(last.narration);
        setActiveEms(last.illustration);
      } else {
        setActiveCoverText('Build your beautiful morning sequence book!');
        setActiveEms('📖🌞🏡');
      }
      return;
    }

    if (selectedCards.length >= 4) return;

    playSound('CLICK');
    const newSelected = [...selectedCards, card];
    setSelectedCards(newSelected);

    // Narrate actual story progression step immediately
    setActiveCoverText(card.narration);
    setActiveEms(card.illustration);

    if (newSelected.length === 4) {
      // Validate full chronological sequential alignment (1, 2, 3, 4)
      const isSequenceAligned = 
        newSelected[0].stepOrder === 1 && 
        newSelected[1].stepOrder === 2 && 
        newSelected[2].stepOrder === 3 && 
        newSelected[3].stepOrder === 4;

      if (isSequenceAligned) {
        playSound('CORRECT');
        setIsSuccess(true);
        setActiveCoverText("Marvelous story cohesion! 🌅🥞🪥🎒 We rise, chomp pancakes, polish teeth, and head to school with smiles!");
        setActiveEms('👑🕺🌈');
        setMascotBubble("Storyteller Genius! You built the magical loop beautifully! Turn page to complete!");

        if (triggerParticleBurst) {
          triggerParticleBurst('morning_routine');
        } else {
          confetti({
            particleCount: 60,
            spread: 90,
            origin: { y: 0.4 },
            colors: ['#34d399', '#facc15', '#60a5fa', '#f43f5e']
          });
        }

        setTimeout(() => {
          playSound('CELEBRATE');
          setShowRewardModal(true);
        }, 3400);

      } else {
        synthWobbleDown();
        playSound('WRONG');
        setWrongAnimation(true);
        setMascotBubble("Some morning events went out of track order! Let's watch them slide back to try sunrise wakeup first!");
        
        setTimeout(() => {
          setSelectedCards([]);
          setWrongAnimation(false);
          setActiveCoverText('Build your beautiful morning sequence book!');
          setActiveEms('📖🌞🏡');
        }, 1500);
      }
    }
  };

  const handleRestart = () => {
    playSound('CLICK');
    setSelectedCards([]);
    setWrongAnimation(false);
    setIsSuccess(false);
    setShowRewardModal(false);
    setActiveCoverText('Build your beautiful morning sequence book!');
    setActiveEms('📖🌞🏡');
    setMascotBubble("Let's place our cozy wakeup and packing routine tiles start-to-finish again! 🌞");
  };

  const claimReward = () => {
    playSound('CELEBRATE');
    onComplete(3);
  };

  const progressPercent = isSuccess ? 100 : Math.floor((selectedCards.length / 4) * 100);

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-[#f0f9ff] via-[#f7fee7] to-[#ecfdf5] flex flex-col items-center p-4 select-none overflow-hidden font-sans">
      
      {/* HUD Header */}
      <div className="w-full max-w-4xl flex justify-between items-center z-40 mb-3">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onExit}
          className="bg-white hover:bg-slate-50 p-3 rounded-2xl text-emerald-700 flex items-center justify-center border-2 border-emerald-100 transition-all cursor-pointer shadow-md"
          id="btn-back-pattern-l5"
        >
          <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </motion.button>

        <div className="flex-1 max-w-xs mx-4 sm:mx-8">
          <div className="text-center text-[10px] sm:text-xs font-black uppercase tracking-wider text-emerald-700 mb-1 leading-none">
            📖 Story Book Sequencing
          </div>
          <ProgressBar 
            progress={progressPercent} 
            color="bg-gradient-to-r from-emerald-400 via-yellow-450 to-sky-400 shadow-[0_0_12px_rgba(52,211,153,0.3)]" 
          />
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { playSound('CLICK'); setShowTutorial(true); }}
            className="bg-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-emerald-700 border border-emerald-100 shadow-sm font-black text-xs sm:text-sm flex items-center gap-1 cursor-pointer"
            id="btn-help-pattern-l5"
          >
            Help
          </motion.button>
          
          <motion.button
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.4 }}
            onClick={handleRestart}
            className="bg-white p-2.5 rounded-xl text-slate-700 border border-emerald-100 shadow-sm cursor-pointer"
            id="btn-reset-pattern-l5"
          >
            <RotateCcw className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Main Sandbox Frame */}
      <div className="flex-1 w-full max-w-4xl flex flex-col justify-between gap-4 z-10 py-1">
        
        <div className="text-center p-3.5 bg-white border border-emerald-50 rounded-[2.2rem] shadow-sm">
          <div className="inline-block px-3 py-0.5 mb-1 bg-emerald-50 border border-emerald-150 rounded-full text-[9px] font-black uppercase tracking-wider text-emerald-600">
            🌅 Story Time World • Storytelling
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-wide uppercase leading-none">
            Morning Routine Story Flow
          </h2>
          <p className="text-stone-500 text-[11px] sm:text-xs font-extrabold mt-1.5 leading-none">
            Arrange the wakeup events in order to compile and read our magical morning storybook!
          </p>
        </div>

        {/* Storybook interactive central station */}
        <div className="w-full bg-gradient-to-b from-[#f0fdf4]/50 to-[#ecfdf5]/50 min-h-[355px] sm:min-h-[405px] rounded-[3.2rem] border-4 border-dashed border-emerald-200/90 shadow-lg p-5 flex flex-col justify-between items-center relative overflow-hidden z-11 gap-4">
          
          <div className="absolute top-3 left-6 text-[8px] sm:text-[9.5px] font-black text-emerald-600 tracking-widest uppercase">📖 Morning Routine Book Cover</div>
          <div className="absolute top-3 right-6 text-[8px] sm:text-[9.5px] font-black text-emerald-600 uppercase">FINAL FINALE LEVEL</div>

          {/* Core Story Narrator Screen Block */}
          <div className="w-full flex-1 flex flex-col items-center justify-center py-2 relative gap-4">
            
            <motion.div 
              layout
              className="bg-white border-3 border-emerald-200 p-4 rounded-[2.24rem] shadow-md flex flex-col items-center text-center max-w-sm w-full min-h-[130px] justify-center relative overflow-hidden select-none"
            >
              <div className="absolute inset-y-0 left-0 w-2.5 bg-emerald-400" />
              <div className="text-4xl mb-1.5 animate-bounce select-none">{activeEms}</div>
              <p className="text-slate-800 text-[11.5px] sm:text-xs md:text-sm font-black leading-snug px-3">
                {activeCoverText}
              </p>
            </motion.div>

            {/* Stage Order Slots Box row: 1st, 2nd, 3rd, 4th */}
            <div className="grid grid-cols-4 gap-2 md:gap-4 w-full max-w-2xl relative z-10">
              {STORY_CARDS.map((_, stageIdx) => {
                const placedCard = selectedCards[stageIdx];
                const displayLabel = stageIdx === 0 ? 'WAKE' : stageIdx === 1 ? 'EAT' : stageIdx === 2 ? 'BRUSH' : 'OUT';
                
                return (
                  <motion.div
                    key={`routine-spot-${stageIdx}`}
                    animate={wrongAnimation ? { x: [-5, 5, -3, 3, 0] } : {}}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <div className="text-[7.5px] sm:text-[9px] font-black uppercase text-emerald-600 tracking-widest leading-none">
                      STEP {stageIdx + 1}
                    </div>

                    <div className="w-full h-20 sm:h-24 rounded-3xl border-2 border-dashed border-emerald-205 bg-white/80 shadow-inner flex flex-col items-center justify-center p-1 relative overflow-visible select-none">
                      <AnimatePresence mode="wait">
                        {placedCard ? (
                          <motion.div
                            key={`selected-${placedCard.id}`}
                            initial={{ scale: 0.1, rotate: -15 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0, opacity: 0 }}
                            onClick={() => handleCardTap(placedCard)}
                            className={`absolute inset-1 rounded-2xl bg-gradient-to-t ${placedCard.bgClass} border-2 flex flex-col items-center justify-center p-1 shadow-md cursor-pointer hover:brightness-103`}
                          >
                            <span className="text-2xl filter drop-shadow">{placedCard.emoji}</span>
                            <span className="text-[7.5px] font-black uppercase tracking-wider block text-center leading-none mt-1 truncate w-full">
                              {placedCard.name}
                            </span>
                          </motion.div>
                        ) : (
                          <div className="flex flex-col items-center opacity-30 select-none">
                            <span className="text-sm font-black text-emerald-450">{displayLabel}</span>
                          </div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                );
              })}
            </div>

          </div>

          {/* Conductor Speech bubble */}
          <div className="w-full bg-white/95 border-2 border-emerald-100 rounded-[2.2rem] p-3 sm:p-4 flex items-center gap-3 sm:gap-4 shadow-sm z-20 select-none max-w-2xl mt-1">
            <div className="shrink-0">
              <Mascot customization={customization} size="sm" />
            </div>
            <div className="flex-1 text-left">
              <span className="text-[8px] sm:text-[9px] font-black tracking-wider text-emerald-505 uppercase block mb-0.5 leading-none">STORY COMPANION COACH</span>
              <div className="text-[11px] sm:text-xs md:text-sm font-black text-slate-800 leading-normal">
                {mascotBubble}
              </div>
            </div>
          </div>

        </div>

        {/* BOTTOM ORDER CHOICE SELECTOR ROW */}
        <div className="w-full max-w-lg mx-auto z-10 flex flex-col items-center gap-2">
          <p className="text-[9.5px] font-black uppercase tracking-widest text-[#065f46] leading-none select-none my-1">
            👉 TAP ACTIVITIES TO ARRANGE IN TIMELINE:
          </p>

          <div className="flex items-center justify-center gap-2 sm:gap-3 w-full">
            {STORY_CARDS.map((card) => {
              const isPlaced = selectedCards.some(sc => sc.id === card.id);
              return (
                <motion.button
                  key={`sc-choice-${card.id}`}
                  whileHover={!isPlaced ? { scale: 1.05 } : {}}
                  whileTap={!isPlaced ? { scale: 0.95 } : {}}
                  onClick={() => handleCardTap(card)}
                  disabled={isSuccess || wrongAnimation}
                  className={`flex-1 min-h-[64px] sm:min-h-[72px] rounded-2xl border-2 p-1 flex flex-col justify-center items-center shadow-md active:shadow-sm transition-all text-slate-700 bg-gradient-to-t relative ${
                    isPlaced ? 'opacity-35 grayscale-[50%] bg-slate-100 border-slate-200 scale-95' : 'bg-white hover:border-emerald-400 cursor-pointer border-slate-200'
                  }`}
                  id={`btn-story-c-${card.id}`}
                >
                  <span className="text-2xl filter drop-shadow select-none">{card.emoji}</span>
                  <span className="text-[9px] font-black uppercase tracking-wider block text-center leading-none mt-1">
                    {card.name}
                  </span>
                  {isPlaced && (
                    <span className="absolute text-[7px] font-black text-emerald-500 bottom-1">RECORDED</span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

      </div>

      {/* Completion reward modal popup */}
      <AnimatePresence>
        {showRewardModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white border-4 border-emerald-300 p-6 rounded-[3.2rem] shadow-2xl flex flex-col items-center text-center max-w-sm w-full relative"
            >
              <div className="text-6xl mb-2 animate-bounce">🌅🥞🎒</div>
              <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-500 uppercase tracking-wider leading-none">
                Finale Solved!
              </h3>
              <p className="text-stone-605 text-xs font-semibold mt-2.5 leading-snug">
                Sensational logic ordering storyteller! You arranged every single mini-scene perfectly to read the morning cartoon routine!
              </p>

              <div className="my-5 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-dashed border-emerald-200 rounded-3xl w-full flex flex-col items-center shadow-inner relative">
                <div className="p-3 bg-white rounded-2xl shadow-xl border border-emerald-100 flex items-center justify-center w-20 h-20 text-4xl select-none animate-bounce-slow">
                  🏅
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 mt-2 block">
                  "CHRONOLOGICAL LOGIC HERO"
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
                className="bg-gradient-to-r from-emerald-500 to-teal-650 text-white font-black text-xs tracking-widest uppercase px-6 py-4 rounded-2xl border-2 border-white shadow-lg inline-flex items-center gap-1 cursor-pointer"
              >
                Let’s Celebrate! 🏆✨
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Tutorial popup Guidance */}
      <AnimatePresence>
        {showTutorial && (
          <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white border-4 border-emerald-200 p-6 rounded-[2.5rem] shadow-2xl max-w-sm w-full relative flex flex-col items-center text-center select-none"
            >
              <button 
                onClick={() => { playSound('CLICK'); setShowTutorial(false); onMarkTutorialShown('pattern-play-l5-bedtime'); }}
                className="absolute top-4 right-4 bg-slate-100 text-slate-700 w-8 h-8 rounded-full border border-slate-200 cursor-pointer font-black text-xs hover:bg-slate-200"
              >
                ✕
              </button>

              <div className="text-5xl mb-2 animate-bounce">🌅🥞🪥🎒</div>
              <h3 className="text-lg font-black text-slate-850 uppercase tracking-wide">Storybook Planner</h3>
              <p className="text-emerald-505 text-[9px] font-black tracking-wider uppercase mt-0.5 leading-none">Level 5 Tutorial</p>

              <div className="my-4 text-left w-full flex flex-col gap-3">
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">👀</span>
                  <p className="text-[12px] text-slate-600 font-semibold leading-relaxed">
                    Bedtime and morning sequencing requires chronological storytelling logical steps!
                  </p>
                </div>
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">👉</span>
                  <p className="text-[12px] text-slate-600 font-semibold leading-relaxed">
                    Tap the cards at the bottom to arrange wakeup 🌅 first, pankey breakfast 🥞 next, and the school bus departure 🎒 last!
                  </p>
                </div>
                <div className="flex gap-2 items-start">
                  <span className="text-2xl shrink-0">🔊</span>
                  <p className="text-[12px] text-slate-600 font-semibold leading-relaxed">
                    Watch our animated cover update narratively and complete the entire toddler sequencing book!
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { playSound('CELEBRATE'); setShowTutorial(false); onMarkTutorialShown('pattern-play-l5-bedtime'); }}
                className="bg-gradient-to-r from-emerald-450 to-teal-550 text-white font-black text-xs tracking-wider uppercase px-6 py-3 rounded-2xl border-2 border-white shadow-md cursor-pointer"
              >
                Start Storybook! 📖✨
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
