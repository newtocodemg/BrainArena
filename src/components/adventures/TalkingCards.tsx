import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, MessageCircle, Volume2, ArrowRight } from 'lucide-react';
import { Mascot } from '../Mascot';
import { MascotCustomization } from '../../types';
import { useSound } from '../SoundManager';

interface TalkingCardsProps {
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  onComplete: (stars: number) => void;
  customization: MascotCustomization;
}

interface CardItem {
  id: string;
  emoji: string;
  label: string;
  pronounce: string;
  soundCue: string;
  funFact: string;
  color: string;
  bgColor: string;
}

const CARDS_DATA: Record<string, CardItem[]> = {
  ANIMALS: [
    { id: 'lion', emoji: '🦁', label: 'Lion', pronounce: 'Liyun', soundCue: 'Roar! I am the king of the jungle!', funFact: 'Lions live in families called prides!', color: 'text-amber-600', bgColor: 'bg-amber-100 hover:bg-amber-200 border-amber-300' },
    { id: 'cow', emoji: '🐄', label: 'Cow', pronounce: 'Kow', soundCue: 'Moo! I give delicious sweet milk!', funFact: 'Cows have four chambers in their stomach!', color: 'text-stone-700', bgColor: 'bg-stone-100 hover:bg-stone-200 border-stone-300' },
    { id: 'frog', emoji: '🐸', label: 'Frog', pronounce: 'Frog', soundCue: 'Ribbit! I love jumping in puddles!', funFact: 'Frogs can breathe through their wet skin!', color: 'text-green-600', bgColor: 'bg-green-100 hover:bg-green-200 border-green-300' },
    { id: 'duck', emoji: '🦆', label: 'Duck', pronounce: 'Duk', soundCue: 'Quack! Splashing in the blue water is fun!', funFact: 'Duck feathers are waterproof!', color: 'text-yellow-600', bgColor: 'bg-yellow-150 hover:bg-yellow-250 border-yellow-350 bg-amber-50' },
    { id: 'monkey', emoji: '🐒', label: 'Monkey', pronounce: 'Mungkey', soundCue: 'Ooh-aah-aah! I love sweet yellow bananas!', funFact: 'Monkeys use their tails for balance!', color: 'text-orange-600', bgColor: 'bg-orange-100 hover:bg-orange-200 border-orange-300' },
    { id: 'cat', emoji: '🐱', label: 'Cat', pronounce: 'Kat', soundCue: 'Meow! Purr... stroking my soft fur is nice!', funFact: 'Cats fall on their feet most of the time!', color: 'text-indigo-600', bgColor: 'bg-indigo-100 hover:bg-indigo-200 border-indigo-300' },
  ],
  FRUITS: [
    { id: 'apple', emoji: '🍎', label: 'Apple', pronounce: 'Apul', soundCue: 'Apple! Crunchy, sweet and very healthy!', funFact: 'An apple tree can live for over 100 years!', color: 'text-red-600', bgColor: 'bg-red-100 hover:bg-red-250 border-red-300' },
    { id: 'banana', emoji: '🍌', label: 'Banana', pronounce: 'Banana', soundCue: 'Banana! Peel my smooth yellow skin to eat!', funFact: 'Bananas are high in energy and potassium!', color: 'text-yellow-500', bgColor: 'bg-yellow-105 hover:bg-yellow-200 border-yellow-300' },
    { id: 'grapes', emoji: '🍇', label: 'Grapes', pronounce: 'Greiyps', soundCue: 'Grapes! Pop juicy sweet berries in your mouth!', funFact: 'Grapes are actually botanically berries!', color: 'text-purple-600', bgColor: 'bg-purple-100 hover:bg-purple-200 border-purple-300' },
    { id: 'strawberry', emoji: '🍓', label: 'Strawberry', pronounce: 'Strawbry', soundCue: 'Strawberry! Sweet, sour, and full of little seeds!', funFact: 'Strawberries are the only fruit with seeds on the outside!', color: 'text-rose-500', bgColor: 'bg-rose-100 hover:bg-rose-250 border-rose-300' },
  ],
  SHAPES: [
    { id: 'circle', emoji: '🔴', label: 'Circle', pronounce: 'Ser-kul', soundCue: 'Circle! Round and round, like a rolling wheel!', funFact: 'Circles have no sharp corners or edges!', color: 'text-red-500', bgColor: 'bg-red-50 hover:bg-red-100 border-red-200' },
    { id: 'triangle', emoji: '🔺', label: 'Triangle', pronounce: 'Try-ang-gul', soundCue: 'Triangle! I have three straight sides and pointy tips!', funFact: 'A pizza slice is shaped like a triangle!', color: 'text-orange-500', bgColor: 'bg-orange-50 hover:bg-orange-100 border-orange-200' },
    { id: 'star', emoji: '⭐', label: 'Star', pronounce: 'Star', soundCue: 'Star! Twinkle, twinkle in the night sky!', funFact: 'Stars guides explorers across lands!', color: 'text-yellow-500', bgColor: 'bg-yellow-50 hover:bg-yellow-100 border-yellow-200' },
    { id: 'heart', emoji: '💖', label: 'Heart', pronounce: 'Hart', soundCue: 'Heart! The shape of love and kindness!', funFact: 'Your heart beats over 100,000 times a day!', color: 'text-pink-500', bgColor: 'bg-pink-50 hover:bg-pink-100 border-pink-200' },
  ],
  LETTERS: [
    { id: 'a', emoji: '🅰️', label: 'A', pronounce: 'Ei', soundCue: 'A is for Apple! Crisp and sweet!', funFact: 'First letter of the alphabet!', color: 'text-rose-600', bgColor: 'bg-rose-55 hover:bg-rose-100 border-rose-200' },
    { id: 'b', emoji: '🎈', label: 'B', pronounce: 'Bee', soundCue: 'B is for Balloon! Watch me float away!', funFact: 'B is the second alphabet letter!', color: 'text-blue-500', bgColor: 'bg-blue-50 hover:bg-blue-100 border-blue-200' },
    { id: 'c', emoji: '🐱', label: 'C', pronounce: 'See', soundCue: 'C is for Cat! Whiskers and paws!', funFact: 'Cats sleep for about 12 to 16 hours a day!', color: 'text-amber-500', bgColor: 'bg-amber-50 hover:bg-amber-100 border-amber-200' },
    { id: 'd', emoji: '🥁', label: 'D', pronounce: 'Dee', soundCue: 'D is for Drum! Boom, clack, boom!', funFact: 'Drums are key instruments keeping a musical beat!', color: 'text-emerald-500', bgColor: 'bg-emerald-55 hover:bg-emerald-110 border-emerald-200' },
  ]
};

export const TalkingCards: React.FC<TalkingCardsProps> = ({ difficulty, onComplete, customization }) => {
  const { playSound } = useSound();
  const [activeTab, setActiveTab] = useState<'ANIMALS' | 'FRUITS' | 'SHAPES' | 'LETTERS'>('ANIMALS');
  const [selectedCard, setSelectedCard] = useState<CardItem | null>(null);
  const [tappedCount, setTappedCount] = useState<number>(0);
  const [exploredList, setExploredList] = useState<string[]>([]);
  const [mascotBubble, setMascotBubble] = useState<string>('Hello explorer! Tap a magical card to hear it speak!');
  const [mascotAnim, setMascotAnim] = useState<'idle' | 'cheering' | 'proud' | 'nod'>('idle');

  // Core goal based on difficulty
  const targetTaps = difficulty === 'EASY' ? 4 : difficulty === 'MEDIUM' ? 6 : 8;

  const handleCardTap = (card: CardItem) => {
    playSound('POP');
    setSelectedCard(card);
    setMascotAnim('cheering');
    
    // Add to unique list
    if (!exploredList.includes(card.id)) {
      const newList = [...exploredList, card.id];
      setExploredList(newList);
      setTappedCount(newList.length);
    }



    // Set bubble text and mascot reaction
    setMascotBubble(`Wow! That's a ${card.label}. Did you know? ${card.funFact}`);
    
    setTimeout(() => {
      setMascotAnim('idle');
    }, 1500);
  };

  const handleFinish = () => {
    playSound('CELEBRATE');
    // Award stars based on progress proportion
    const pct = Math.min(tappedCount / targetTaps, 1);
    let stars = 1;
    if (pct >= 1.0) stars = 3;
    else if (pct >= 0.6) stars = 2;
    onComplete(stars);
  };

  return (
    <div className="flex flex-col items-center w-full px-4 max-w-4xl mx-auto">
      {/* Game Head */}
      <div className="w-full flex justify-between items-center bg-white p-4 rounded-3xl border-2 border-fuchsia-100 shadow-md select-none mb-6">
        <div className="flex items-center gap-3">
          <div className="text-4xl">🃏</div>
          <div>
            <h3 className="font-display font-black text-slate-800 text-lg uppercase leading-none">Talking Cards</h3>
            <span className="text-[10px] text-fuchsia-500 font-bold uppercase tracking-wider block mt-1">Exploration Quest</span>
          </div>
        </div>
        {/* Progress Tracker */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-xs font-black text-slate-500 block uppercase leading-none">Cards Discovered</span>
            <span className="text-sm font-display font-black text-fuchsia-600">
              {Math.min(tappedCount, targetTaps)} / {targetTaps}
            </span>
          </div>
          <div className="w-24 h-3 bg-zinc-100 rounded-full overflow-hidden border-2 border-white relative shadow-inner">
            <motion.div 
              className="h-full bg-gradient-to-r from-fuchsia-500 to-purple-500"
              animate={{ width: `${Math.min((tappedCount / targetTaps) * 100, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex flex-wrap gap-2 justify-center mb-6 w-full max-w-lg select-none">
        {(['ANIMALS', 'FRUITS', 'SHAPES', 'LETTERS'] as const).map(tab => (
          <motion.button
            key={tab}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              playSound('CLICK');
              setActiveTab(tab);
            }}
            className={`px-4 py-2 text-xs font-black rounded-full uppercase tracking-wider border-2 transition-all cursor-pointer ${
              activeTab === tab 
                ? 'bg-fuchsia-500 text-white border-fuchsia-600 shadow-md' 
                : 'bg-white text-slate-600 border-slate-100 hover:border-fuchsia-200'
            }`}
          >
            {tab === 'ANIMALS' && '🦁 Animals'}
            {tab === 'FRUITS' && '🍎 Fruits'}
            {tab === 'SHAPES' && '📐 Shapes'}
            {tab === 'LETTERS' && '🔠 Letters'}
          </motion.button>
        ))}
      </div>

      {/* Mascot and Balloon Prompt Row */}
      <div className="w-full flex items-center justify-center gap-4 bg-purple-50/50 p-4 rounded-3xl border-2 border-purple-100/50 shadow-inner mb-6 relative">
        <Mascot customization={customization} size="sm" animation={mascotAnim} />
        <div className="relative bg-white border-2 border-purple-200 p-4 rounded-2xl text-xs font-bold text-slate-700 max-w-sm shadow-sm">
          <div className="absolute top-1/2 -left-2.5 w-0 h-0 border-y-[6px] border-y-transparent border-r-[8px] border-r-white filter drop-shadow-[-2px_0_0_#e9d5ff]" />
          <motion.p
            key={mascotBubble}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="leading-relaxed"
          >
            {mascotBubble}
          </motion.p>
        </div>
      </div>

      {/* Active Grid Items */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full select-none mb-10">
        <AnimatePresence mode="wait">
          {CARDS_DATA[activeTab].map((card, idx) => {
            const isTapped = exploredList.includes(card.id);
            const isSelected = selectedCard?.id === card.id;

            return (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: idx * 0.04 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCardTap(card)}
                className={`relative cursor-pointer p-5 rounded-[2rem] border-4 flex flex-col items-center justify-between min-h-[11rem] transition-all shadow-md group ${card.bgColor} ${
                  isSelected ? 'ring-4 ring-fuchsia-400 scale-103 shadow-lg' : ''
                }`}
              >
                {/* Sparkles on tapped */}
                {isTapped && (
                  <div className="absolute top-2 right-2 flex items-center gap-0.5 bg-fuchsia-500 text-white rounded-full p-1 border border-white text-[8px] font-black shadow-sm shrink-0">
                    <Sparkles className="w-2.5 h-2.5 animate-pulse" />
                    <span>TAPD</span>
                  </div>
                )}

                {/* Speaker icon inside card */}
                <div className="w-full flex justify-start opacity-75">
                  <Volume2 className="w-5 h-5 text-gray-400 group-hover:text-fuchsia-500 transition-colors" />
                </div>

                <div className="text-5xl my-2 group-hover:scale-110 transition-transform filter drop-shadow-sm select-none">
                  {card.emoji}
                </div>

                <div className="text-center">
                  <h4 className="text-sm font-sans font-black text-slate-800 uppercase leading-none">{card.label}</h4>
                  <span className="text-[9px] font-mono font-bold text-gray-400 block mt-1 uppercase tracking-widest">{card.pronounce}</span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Action Footer */}
      <div className="w-full flex justify-center pb-8 select-none">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleFinish}
          className={`flex items-center gap-2 px-8 py-4 rounded-2xl text-xs font-sans font-black uppercase tracking-wider text-white shadow-lg transition-transform ${
            tappedCount >= targetTaps 
              ? 'bg-gradient-to-r from-fuchsia-500 to-purple-600 hover:from-fuchsia-600 hover:to-purple-700 shadow-fuchsia-300' 
              : 'bg-slate-400 cursor-not-allowed opacity-75'
          }`}
        >
          {tappedCount >= targetTaps ? 'Complete Quest! 🏆' : 'Explore More Cards! 🧭'} <ArrowRight className="w-4 h-4 text-white" />
        </motion.button>
      </div>
    </div>
  );
};
