import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, Info, RefreshCw, Key, Heart } from 'lucide-react';
import { Mascot } from '../Mascot';
import { MascotCustomization } from '../../types';
import { useSound } from '../SoundManager';

interface MagicMemoryForestProps {
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  onComplete: (stars: number) => void;
  customization: MascotCustomization;
}

interface ForestCard {
  uniqueId: number;
  itemId: string;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const FOREST_ITEMS = [
  { id: 'pixie', emoji: '🧚' },
  { id: 'mushroom', emoji: '🍄' },
  { id: 'firefly', emoji: '🪱' },
  { id: 'deer', emoji: '🦌' },
  { id: 'owl', emoji: '🦉' },
  { id: 'unicorn', emoji: '🦄' },
  { id: 'key', emoji: '🔑' },
  { id: 'squirrel', emoji: '🐿️' }
];

export const MagicMemoryForest: React.FC<MagicMemoryForestProps> = ({ difficulty, onComplete, customization }) => {
  const { playSound } = useSound();
  const [cards, setCards] = useState<ForestCard[]>([]);
  const [selectedCards, setSelectedCards] = useState<number[]>([]);
  const [movesCount, setMovesCount] = useState(0);
  const [isBusy, setIsBusy] = useState(false);
  const [mascotBubble, setMascotBubble] = useState('Unveil pairs of hidden forest pets! Remember where they sleep in the grove.');
  const [mascotAnim, setMascotAnim] = useState<'idle' | 'cheering' | 'proud' | 'confusion'>('idle');

  // Configure grid based on difficulty
  const pairsCount = difficulty === 'EASY' ? 3 : difficulty === 'MEDIUM' ? 6 : 8;

  const initGame = () => {
    // Take subset of items based on pairsCount
    const selectedItems = FOREST_ITEMS.slice(0, pairsCount);
    // Double them
    const cardsPool = [...selectedItems, ...selectedItems].map((item, idx) => ({
      uniqueId: idx,
      itemId: item.id,
      emoji: item.emoji,
      isFlipped: false,
      isMatched: false
    }));

    // Beautiful Fisher-Yates shuffle
    for (let i = cardsPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cardsPool[i], cardsPool[j]] = [cardsPool[j], cardsPool[i]];
    }

    setCards(cardsPool);
    setSelectedCards([]);
    setMovesCount(0);
    setIsBusy(false);
    setMascotBubble('The Enchanted Forest has reset! Start flipping cards 🌲✨');
    setMascotAnim('idle');
  };

  useEffect(() => {
    initGame();
  }, [difficulty]);

  const handleCardTap = (uniqueId: number) => {
    if (isBusy) return;
    const clickedCard = cards.find(c => c.uniqueId === uniqueId);
    if (!clickedCard || clickedCard.isFlipped || clickedCard.isMatched) return;

    playSound('POP');
    
    // Toggle flipped state
    setCards(prev => prev.map(c => c.uniqueId === uniqueId ? { ...c, isFlipped: true } : c));
    const newSelected = [...selectedCards, uniqueId];
    setSelectedCards(newSelected);

    if (newSelected.length === 2) {
      setIsBusy(true);
      setMovesCount(m => m + 1);

      const [firstId, secondId] = newSelected;
      const card1 = cards.find(c => c.uniqueId === firstId)!;
      const card2 = cards.find(c => c.uniqueId === secondId)!;

      if (card1.itemId === card2.itemId) {
        // MATCH found!
        setTimeout(() => {
          playSound('CORRECT');
          setCards(prev => prev.map(c => 
            c.uniqueId === firstId || c.uniqueId === secondId 
              ? { ...c, isMatched: true, isFlipped: true } 
              : c
          ));
          setSelectedCards([]);
          setIsBusy(false);
          setMascotAnim('cheering');
          setMascotBubble(`Incredible! You matched the magical ${card1.emoji}! The grove glows brighter!`);

          // Check if game complete
          const allMatched = cards.every(c => 
            c.uniqueId === firstId || c.uniqueId === secondId ? true : c.isMatched
          );
          if (allMatched) {
            setTimeout(() => {
              playSound('CELEBRATE');
              setMascotAnim('proud');
              
              // Calculate stars based on efficiency
              let stars = 3;
              const perfectThreshold = pairsCount * 2;
              if (movesCount > perfectThreshold + 4) stars = 1;
              else if (movesCount > perfectThreshold + 2) stars = 2;
              
              onComplete(stars);
            }, 1000);
          }
        }, 600);
      } else {
        // MISS matched
        setTimeout(() => {
          playSound('WRONG');
          setCards(prev => prev.map(c => 
            c.uniqueId === firstId || c.uniqueId === secondId 
              ? { ...c, isFlipped: false } 
              : c
          ));
          setSelectedCards([]);
          setIsBusy(false);
          setMascotAnim('confusion');
          setMascotBubble("Ops! Those two are resting in different parts of the forest. Remember their spots!");
        }, 1200);
      }
    }
  };

  return (
    <div className="flex flex-col items-center w-full px-4 max-w-4xl mx-auto">
      {/* Top Header Panel */}
      <div className="w-full flex justify-between items-center bg-white p-4 rounded-3xl border-2 border-emerald-100 shadow-md select-none mb-6">
        <div className="flex items-center gap-3">
          <div className="text-4xl">🌲</div>
          <div>
            <h3 className="font-display font-black text-slate-800 text-lg uppercase leading-none">Memory Forest</h3>
            <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider block mt-1">Enchanted Grid Match</span>
          </div>
        </div>

        {/* Moves & Reset */}
        <div className="flex items-center gap-3">
          <div className="bg-emerald-50 text-emerald-800 font-display font-black text-xs px-4 py-2 rounded-full border border-emerald-150">
            🌳 Moves: {movesCount}
          </div>
          <motion.button
            whileHover={{ scale: 1.05, rotate: 180 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 200 }}
            onClick={() => { playSound('CLICK'); initGame(); }}
            className="p-2.5 bg-white border border-slate-100 shadow-sm text-slate-500 hover:text-emerald-600 hover:border-emerald-300 rounded-full cursor-pointer shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Magical Glowing Forest Environment */}
      <div className="w-full relative min-h-[16rem] rounded-[2.5rem] bg-gradient-to-b from-[#0f172a] via-[#111827] to-[#020617] border-4 border-slate-800 shadow-inner p-6 flex flex-col justify-center items-center select-none mb-6 overflow-hidden">
        {/* Soft magical lights/particles */}
        <div className="absolute top-8 left-8 w-1.5 h-1.5 bg-cyan-400 rounded-full blur-[1px] animate-ping" />
        <div className="absolute bottom-10 right-14 w-2.5 h-2.5 bg-emerald-400 rounded-full blur-[1px] animate-pulse" />
        <div className="absolute top-1/2 left-20 w-1 h-1 bg-yellow-300 rounded-full blur-[1px] animate-ping" style={{ animationDuration: '4s' }} />

        {/* Central Tree Overlay and Sparkle details */}
        <div className="absolute top-2 w-full text-center text-emerald-500/25 text-8xl font-black shrink-0 pointer-events-none select-none select-none">
          ✨🌲✨
        </div>

        {/* Grid of memory forest cards */}
        <div className={`grid gap-4 w-full justify-center max-w-lg relative z-10 ${
          difficulty === 'EASY' ? 'grid-cols-3' : difficulty === 'MEDIUM' ? 'grid-cols-4' : 'grid-cols-4'
        }`}>
          {cards.map((card, idx) => {
            const showFace = card.isFlipped || card.isMatched;

            return (
              <motion.div
                key={card.uniqueId}
                whileHover={{ scale: isBusy ? 1 : 1.05 }}
                whileTap={{ scale: isBusy ? 1 : 0.95 }}
                onClick={() => handleCardTap(card.uniqueId)}
                className={`relative w-20 h-24 sm:w-24 sm:h-28 rounded-2xl cursor-pointer select-none border-3 transition-colors ${
                  showFace
                    ? 'bg-gradient-to-br from-emerald-900 to-teal-950 border-emerald-400 text-white'
                    : 'bg-gradient-to-br from-slate-850 via-slate-800 to-slate-900 border-slate-700 hover:border-slate-500 text-cyan-300/40'
                }`}
                style={{ transformStyle: 'preserve-3d' }}
              >
                <AnimatePresence mode="wait">
                  {showFace ? (
                    <motion.div
                      key="face"
                      initial={{ scale: 0.8, rotateY: 90 }}
                      animate={{ scale: 1, rotateY: 0 }}
                      exit={{ scale: 0.8, rotateY: 90 }}
                      className="absolute inset-0 flex flex-col items-center justify-center gap-1 p-2"
                    >
                      <span className="text-4xl filter drop-shadow-[0_4px_6px_rgba(52,211,153,0.3)]">{card.emoji}</span>
                      {card.isMatched && (
                        <span className="text-[8px] bg-emerald-550/30 text-emerald-400 font-extrabold px-1.5 py-0.5 rounded-full border border-emerald-500/10 uppercase tracking-widest">
                          Matched
                        </span>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="back"
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      className="absolute inset-0 flex items-center justify-center text-2xl select-none"
                    >
                      🔮
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Companion mascot advice panel */}
      <div className="w-full flex items-center justify-center gap-4 bg-emerald-50/20 p-4 rounded-3xl border-2 border-emerald-100/20 shadow-inner mb-6 relative">
        <Mascot customization={customization} size="sm" animation={mascotAnim} />
        <div className="relative bg-white border-2 border-emerald-200 p-4 rounded-2xl text-xs font-bold text-slate-700 max-w-sm shadow-sm">
          <div className="absolute top-1/2 -left-2.5 w-0 h-0 border-y-[6px] border-y-transparent border-r-[8px] border-r-white filter drop-shadow-[-2px_0_0_#a7f3d0]" />
          <motion.p
            key={mascotBubble}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {mascotBubble}
          </motion.p>
        </div>
      </div>
    </div>
  );
};
