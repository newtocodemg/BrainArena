import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Music, AlertCircle, Heart, Star, Sparkles } from 'lucide-react';
import { Mascot } from '../Mascot';
import { MascotCustomization } from '../../types';
import { useSound } from '../SoundManager';

interface RhymeRescueProps {
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  onComplete: (stars: number) => void;
  customization: MascotCustomization;
}

interface RhymeQuestion {
  targetWord: string;
  targetEmoji: string;
  phrase: string;
  correctOption: string;
  options: { word: string; emoji: string; textUrl?: string }[];
  helperSpeech: string;
}

const QUESTIONS_DATA: Record<'EASY' | 'MEDIUM' | 'HARD', RhymeQuestion[]> = {
  EASY: [
    {
      targetWord: 'Cat',
      targetEmoji: '🐱',
      phrase: 'The little brown cat sat on the...',
      correctOption: 'Hat',
      options: [
        { word: 'Dog', emoji: '🐶' },
        { word: 'Hat', emoji: '🎩' },
        { word: 'Car', emoji: '🚗' }
      ],
      helperSpeech: "Help the kitten find a word that rhymes with Cat!"
    },
    {
      targetWord: 'Bee',
      targetEmoji: '🐝',
      phrase: 'Look at the happy yellow bee, sitting high in the...',
      correctOption: 'Tree',
      options: [
        { word: 'Tree', emoji: '🌲' },
        { word: 'Star', emoji: '⭐' },
        { word: 'Book', emoji: '📖' }
      ],
      helperSpeech: "Rhyme with Bee!"
    },
    {
      targetWord: 'Frog',
      targetEmoji: '🐸',
      phrase: 'A green friendly frog, jumped over the tiny brown...',
      correctOption: 'Log',
      options: [
        { word: 'Fish', emoji: '🐟' },
        { word: 'Ball', emoji: '⚽' },
        { word: 'Log', emoji: '🪵' }
      ],
      helperSpeech: "Which word sounds like Frog?"
    }
  ],
  MEDIUM: [
    {
      targetWord: 'Star',
      targetEmoji: '⭐',
      phrase: 'Twinkle high, beautiful star, I wonder how sweet you...',
      correctOption: 'Are',
      options: [
        { word: 'Far', emoji: '🚀' },
        { word: 'Are', emoji: '🌟' },
        { word: 'Sun', emoji: '☀️' }
      ],
      helperSpeech: "Find the rhythm match for Star!"
    },
    {
      targetWord: 'Cake',
      targetEmoji: '🍰',
      phrase: 'Look at the big yummy cake, cooked by the beautiful blue...',
      correctOption: 'Lake',
      options: [
        { word: 'Plate', emoji: '🍽️' },
        { word: 'Lake', emoji: '🏞️' },
        { word: 'Cup', emoji: '🥤' }
      ],
      helperSpeech: "Which word rhymes with Cake?"
    },
    {
      targetWord: 'Moon',
      targetEmoji: '🌙',
      phrase: 'Floating silver smiley moon, eating space-soup with a...',
      correctOption: 'Spoon',
      options: [
        { word: 'Star', emoji: '⭐' },
        { word: 'Spoon', emoji: '🥄' },
        { word: 'Bowl', emoji: '🥣' }
      ],
      helperSpeech: "Match the sound of Moon!"
    },
    {
      targetWord: 'Boat',
      targetEmoji: '⛵',
      phrase: 'Sailing along in a small wooden boat, wearing a warm yellow...',
      correctOption: 'Coat',
      options: [
        { word: 'Coat', emoji: '🧥' },
        { word: 'Hat', emoji: '👒' },
        { word: 'Boot', emoji: '🥾' }
      ],
      helperSpeech: "Find the coat that rhymes with Boat!"
    }
  ],
  HARD: [
    {
      targetWord: 'Sheep',
      targetEmoji: '🐑',
      phrase: 'Little fluffy white sheep, lying quietly fast...',
      correctOption: 'Asleep',
      options: [
        { word: 'Awake', emoji: '⏰' },
        { word: 'Asleep', emoji: '😴' },
        { word: 'Grass', emoji: '🌱' }
      ],
      helperSpeech: "Can you rhyme with Sheep?"
    },
    {
      targetWord: 'Mouse',
      targetEmoji: '🐭',
      phrase: 'A cute tiny mouse, dancing inside the big green...',
      correctOption: 'House',
      options: [
        { word: 'Yard', emoji: '🏡' },
        { word: 'Cheese', emoji: '🧀' },
        { word: 'House', emoji: '🏠' }
      ],
      helperSpeech: "Rhyme with Mouse!"
    },
    {
      targetWord: 'Bear',
      targetEmoji: '🐻',
      phrase: 'I saw a big funny teddy bear, sitting on an old wooden...',
      correctOption: 'Chair',
      options: [
        { word: 'Chair', emoji: '🪑' },
        { word: 'Tree', emoji: '🌳' },
        { word: 'Bed', emoji: '🛏️' }
      ],
      helperSpeech: "Select a rhyming word for Bear!"
    },
    {
      targetWord: 'Duck',
      targetEmoji: '🦆',
      phrase: 'A tiny sweet yellow duck, wishing us all good...',
      correctOption: 'Luck',
      options: [
        { word: 'Luck', emoji: '🍀' },
        { word: 'Quack', emoji: '📣' },
        { word: 'Sond', emoji: '🌊' }
      ],
      helperSpeech: "Help the duck find Luck!"
    },
    {
      targetWord: 'Train',
      targetEmoji: '🚂',
      phrase: 'All aboard the magical train, driving through the warm summer...',
      correctOption: 'Rain',
      options: [
        { word: 'Track', emoji: '🛤️' },
        { word: 'Rain', emoji: '🌧️' },
        { word: 'Day', emoji: '☀️' }
      ],
      helperSpeech: "Find what rhymes with Train!"
    }
  ]
};

export const RhymeRescue: React.FC<RhymeRescueProps> = ({ difficulty, onComplete, customization }) => {
  const { playSound } = useSound();
  const list = QUESTIONS_DATA[difficulty];
  const [qIndex, setQIndex] = useState(0);
  const [savedCount, setSavedCount] = useState(0);
  const [lives, setLives] = useState(3);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [mascotBubble, setMascotBubble] = useState<string>('Help save our musical buddies! Tap the matching rhyming bubble!');
  const [isWrong, setIsWrong] = useState(false);
  const [mascotAnim, setMascotAnim] = useState<'idle' | 'cheering' | 'proud' | 'confusion'>('idle');

  const currentQ = list[qIndex];



  const handleOptionTap = (word: string) => {
    if (selectedWord) return; // Prevent double taps during animation
    setSelectedWord(word);

    if (word === currentQ.correctOption) {
      playSound('CORRECT');
      setMascotAnim('cheering');
      setSavedCount(p => p + 1);
      setMascotBubble("Perfect rhythm match! Look at the musical critter dance!");

      // Wait and proceed
      setTimeout(() => {
        setSelectedWord(null);
        if (qIndex < list.length - 1) {
          setQIndex(prev => prev + 1);
          setMascotAnim('idle');
          setMascotBubble('Onto our next musical friend! Can you rhyme this?');
        } else {
          // Finished level!
          playSound('CELEBRATE');
          onComplete(lives === 3 ? 3 : lives === 2 ? 2 : 1);
        }
      }, 1800);
    } else {
      playSound('WRONG');
      setMascotAnim('confusion');
      setIsWrong(true);
      setLives(p => Math.max(p - 1, 1));
      setMascotBubble(`Oh no, they do not rhyme! Try listening closely to "${currentQ.targetWord}"!`);

      setTimeout(() => {
        setSelectedWord(null);
        setIsWrong(false);
        setMascotAnim('idle');
      }, 1500);
    }
  };

  return (
    <div className="flex flex-col items-center w-full px-4 max-w-4xl mx-auto">
      {/* Top Header Panel */}
      <div className="w-full flex justify-between items-center bg-white p-4 rounded-3xl border-2 border-indigo-100 shadow-md select-none mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center animate-bounce">
            <Music className="w-5 h-5 text-indigo-500" />
          </div>
          <div>
            <h3 className="font-display font-black text-slate-800 text-lg uppercase leading-none">Rhyme Rescue</h3>
            <span className="text-[10px] text-indigo-500 font-bold uppercase tracking-wider block mt-1">Syllables & Resonance</span>
          </div>
        </div>

        {/* Level details / health bar */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-1.5 bh-white px-3 py-1 rounded-full border border-indigo-100 shadow-sm">
            <span className="text-[10px] text-gray-400 font-black tracking-wider uppercase">Saved</span>
            <span className="text-sm font-display font-black text-indigo-600">{savedCount}/{list.length}</span>
          </div>

          <div className="flex gap-1 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-100">
            {[...Array(3)].map((_, idx) => (
              <Heart 
                key={idx} 
                className={`w-4 h-4 ${idx < lives ? 'fill-rose-500 text-rose-500 animate-pulse' : 'text-zinc-200'}`} 
              />
            ))}
          </div>
        </div>
      </div>

      {/* Rhythmic environment canvas */}
      <div className="w-full relative min-h-[14rem] rounded-[2.5rem] bg-gradient-to-b from-[#ecfeff] to-[#f0f9ff] border-4 border-white shadow-xl p-6 flex flex-col items-center justify-between select-none mb-6 overflow-hidden">
        {/* Floating background sound waves bubbles */}
        <div className="absolute top-4 left-6 opacity-30 text-3xl animate-pulse">🎵</div>
        <div className="absolute bottom-6 right-10 opacity-30 text-3xl animate-bounce">🎼</div>
        <div className="absolute top-1/2 left-10 opacity-15 text-7xl select-none">💬</div>

        {/* Centered Rescue Animal Bubble */}
        <div className="flex flex-col items-center relative z-10 shrink-0">
          <motion.div
            animate={{ 
              y: [0, -12, 0],
              scale: [1, 1.05, 1]
            }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="w-24 h-24 rounded-full bg-white border-4 border-indigo-300 shadow-lg flex items-center justify-center text-5xl relative cursor-pointer"
            onClick={() => playSound('POP')}
          >
            <div className="absolute -top-1 -right-1 bg-yellow-400 text-white p-1 rounded-full border border-white text-xs font-black rotate-12">
              HELP!
            </div>
            {currentQ.targetEmoji}
          </motion.div>
          <span className="bg-indigo-500 text-white text-[10px] uppercase font-black tracking-widest py-1 px-3.5 rounded-full mt-3 border-2 border-white shadow-sm leading-none">
            {currentQ.targetWord}
          </span>
        </div>

        {/* Animated Rhythmic Wave lines SVG */}
        <div className="w-full h-8 flex justify-center items-center gap-1.5 mt-2 opacity-60">
          {[...Array(14)].map((_, i) => (
            <motion.div
              key={i}
              animate={{ height: [12, Math.random() * 32 + 10, 12] }}
              transition={{ repeat: Infinity, duration: Math.random() * 0.8 + 0.6, ease: 'easeInOut' }}
              className="w-1.5 bg-gradient-to-t from-cyan-400 to-indigo-500 rounded-full"
            />
          ))}
        </div>

        {/* Speech Phrase in the middle */}
        <div className="text-center mt-3 bg-white/70 backdrop-blur-sm p-4 rounded-2xl border border-white shadow-sm w-full max-w-lg z-10">
          <p className="text-slate-700 font-sans font-black text-sm sm:text-base leading-relaxed italic">
            "{currentQ.phrase}"
          </p>
        </div>
      </div>

      {/* Mascot bubble guide */}
      <div className="w-full flex items-center justify-center gap-4 bg-indigo-50/40 p-4 rounded-3xl border-2 border-indigo-100/40 shadow-inner mb-6">
        <Mascot customization={customization} size="sm" animation={mascotAnim} />
        <div className="relative bg-white border-2 border-indigo-200 p-4 rounded-2xl text-xs font-bold text-slate-700 max-w-sm shadow-sm relative z-10">
          <div className="absolute top-1/2 -left-2.5 w-0 h-0 border-y-[6px] border-y-transparent border-r-[8px] border-r-white filter drop-shadow-[-2px_0_0_#c7d2fe]" />
          <motion.p
            key={mascotBubble}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {mascotBubble}
          </motion.p>
        </div>
      </div>

      {/* Sound Options bubbles */}
      <div className="grid grid-cols-3 gap-4 w-full select-none pb-12">
        {currentQ.options.map((opt, i) => {
          const isSelected = selectedWord === opt.word;
          const isCorrect = opt.word === currentQ.correctOption;

          return (
            <motion.div
              key={opt.word}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleOptionTap(opt.word)}
              className={`p-4 rounded-[2rem] border-4 cursor-pointer flex flex-col items-center justify-center gap-3 shadow-md min-h-[9rem] bg-white transition-all ${
                isSelected
                  ? isCorrect
                    ? 'bg-emerald-50 border-emerald-450 ring-4 ring-emerald-300'
                    : 'bg-rose-50 border-rose-450 ring-4 ring-rose-300'
                  : 'hover:border-indigo-300 border-zinc-150'
              }`}
            >
              <div className="text-4xl filter drop-shadow-sm select-none">{opt.emoji}</div>
              <span className={`text-xs font-sans font-black uppercase tracking-wider ${
                isSelected && isCorrect ? 'text-emerald-700' : isSelected && !isCorrect ? 'text-rose-700' : 'text-slate-800'
              }`}>
                {opt.word}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
