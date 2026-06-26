import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Eye, Filter, CheckCircle, RefreshCw } from 'lucide-react';
import { Mascot } from '../Mascot';
import { MascotCustomization } from '../../types';
import { useSound } from '../SoundManager';

interface HideSeekWorldProps {
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  onComplete: (stars: number) => void;
  customization: MascotCustomization;
}

interface HideSeekItem {
  id: string;
  emoji: string;
  label: string;
  // Position percentage
  x: number;
  y: number;
  found: boolean;
  scale: number;
  speed: number; // for floating movement
}

interface SeekScene {
  id: string;
  title: string;
  emoji: string;
  bgGradient: string;
  decorEmojis: string[];
  playableItems: HideSeekItem[];
}

const INITIAL_SCENES: Record<string, Omit<SeekScene, 'playableItems'>> = {
  JUNGLE: {
    id: 'JUNGLE',
    title: 'Happy Dino Jungle',
    emoji: '🌴',
    bgGradient: 'from-emerald-950 via-emerald-900 to-green-950',
    decorEmojis: ['🌴', '🌿', '🌱', '🍃', '🦕', '🦖', '🦕', '🍀', '🌳', '🌺']
  },
  OCEAN: {
    id: 'OCEAN',
    title: 'Deep Blue Kingdom',
    emoji: '🌊',
    bgGradient: 'from-sky-950 via-blue-900 to-indigo-950',
    decorEmojis: ['🌊', '🐟', '🐙', '🦑', '🐠', '🐚', '🌊', '🐡', '🍀', '🌱']
  },
  TOYROOM: {
    id: 'TOYROOM',
    title: 'Magical Toy Box',
    emoji: '🧸',
    bgGradient: 'from-rose-950 via-rose-900 to-amber-950',
    decorEmojis: ['🧸', '🎲', '🧩', '🎨', '🪁', '🎠', '🍼', '🍭', '🌂', '🎁']
  }
};

// Target items to generate dynamically for each scene
const ITEMS_BLUEPRINTS: Record<string, { id: string; emoji: string; label: string }[]> = {
  JUNGLE: [
    { id: 'monkey', emoji: '🐒', label: 'Monkey' },
    { id: 'banana', emoji: '🍌', label: 'Yellow Banana' },
    { id: 'parrot', emoji: '🦜', label: 'Green Parrot' },
    { id: 'coconut', emoji: '🥥', label: 'Brown Coconut' },
    { id: 'butterfly', emoji: '🦋', label: 'Sparkly Butterfly' }
  ],
  OCEAN: [
    { id: 'dolphin', emoji: '🐬', label: 'Purple Dolphin' },
    { id: 'crab', emoji: '🦀', label: 'Little Red Crab' },
    { id: 'key', emoji: '🔑', label: 'Golden Key' },
    { id: 'starfish', emoji: '⭐', label: 'Smiley Starfish' },
    { id: 'turtle', emoji: '🐢', label: 'Sea Turtle' }
  ],
  TOYROOM: [
    { id: 'car', emoji: '🚗', label: 'Red Racecar' },
    { id: 'duck', emoji: '🦆', label: 'Yellow Duck' },
    { id: 'balloon', emoji: '🎈', label: 'Ruby Balloon' },
    { id: 'lollipop', emoji: '🍭', label: 'Swirl Lollipop' },
    { id: 'robot', emoji: '🤖', label: 'Mini Robot' }
  ]
};

export const HideSeekWorld: React.FC<HideSeekWorldProps> = ({ difficulty, onComplete, customization }) => {
  const { playSound } = useSound();
  const [activeTheme, setActiveTheme] = useState<'JUNGLE' | 'OCEAN' | 'TOYROOM'>('JUNGLE');
  const [items, setItems] = useState<HideSeekItem[]>([]);
  const [decorPositions, setDecorPositions] = useState<{ emoji: string; x: number; y: number; scale: number }[]>([]);
  const [mascotBubble, setMascotBubble] = useState('Explore! Scan the moving canvas closely and tap on the target items listed above.');
  const [mascotAnim, setMascotAnim] = useState<'idle' | 'cheering' | 'proud' | 'confusion'>('idle');

  // How many items need to be found to win based on difficulty
  const targetCount = difficulty === 'EASY' ? 3 : difficulty === 'MEDIUM' ? 4 : 5;

  const initScene = () => {
    // Generate random decor positions in environment
    const docorsList = INITIAL_SCENES[activeTheme].decorEmojis;
    const decors = [...Array(30)].map(() => ({
      emoji: docorsList[Math.floor(Math.random() * docorsList.length)],
      x: Math.random() * 85 + 5,
      y: Math.random() * 75 + 10,
      scale: Math.random() * 0.7 + 0.6
    }));
    setDecorPositions(decors);

    // Generate targets with randomized positions (but spread out)
    const blueprints = ITEMS_BLUEPRINTS[activeTheme].slice(0, targetCount);
    const targets = blueprints.map((bp, i) => {
      // Divide canvas into sectors to prevent clumping
      const sectorWidth = 85 / targetCount;
      const xSectorStart = i * sectorWidth + 5;
      
      return {
        ...bp,
        x: xSectorStart + Math.random() * (sectorWidth - 5),
        y: Math.random() * 65 + 15,
        found: false,
        scale: Math.random() * 0.35 + 1.15, // Make them nice & big for kids
        speed: (Math.random() * 1.5 + 0.5) * (Math.random() > 0.5 ? 1 : -1)
      };
    });
    setItems(targets);
    setMascotBubble(`Welcome to the ${INITIAL_SCENES[activeTheme].title}! Can you spot all hidden assets? 🧭`);
  };

  useEffect(() => {
    initScene();
  }, [activeTheme, difficulty]);

  // Gentle float loops simulation for candidates
  useEffect(() => {
    const timer = setInterval(() => {
      setItems(prev => prev.map(item => {
        if (item.found || difficulty === 'EASY') return item;
        // Float y-position slightly back and forth
        let nextY = item.y + item.speed * 0.15;
        // Bounce bounds
        if (nextY > 80 || nextY < 15) {
          return { ...item, y: Math.max(15, Math.min(nextY, 80)), speed: -item.speed };
        }
        return { ...item, y: nextY };
      }));
    }, 100);
    return () => clearInterval(timer);
  }, [difficulty]);

  const handleSeekItemTap = (clicked: HideSeekItem) => {
    if (clicked.found) return;

    playSound('CORRECT');
    setMascotAnim('cheering');
    


    setMascotBubble(`Wow! Perfect eye! You found the ${clicked.label} hidden in the grove!`);

    const updated = items.map(it => it.id === clicked.id ? { ...it, found: true } : it);
    setItems(updated);

    // Is game finished?
    const allFound = updated.every(it => it.found);
    if (allFound) {
      setTimeout(() => {
        playSound('CELEBRATE');
        setMascotAnim('proud');
        onComplete(3);
      }, 1000);
    } else {
      setTimeout(() => {
        setMascotAnim('idle');
      }, 1500);
    }
  };

  const currentScene = INITIAL_SCENES[activeTheme];

  return (
    <div className="flex flex-col items-center w-full px-4 max-w-4xl mx-auto">
      {/* Top Header Selector & Status */}
      <div className="w-full flex justify-between items-center bg-white p-4 rounded-3xl border-2 border-amber-100 shadow-md select-none mb-6">
        <div className="flex items-center gap-3">
          <div className="text-4xl">🔎</div>
          <div>
            <h3 className="font-display font-black text-slate-800 text-lg uppercase leading-none">Hide & Seek</h3>
            <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider block mt-1">Focus & Search Quest</span>
          </div>
        </div>

        {/* Level theme navigation */}
        <div className="flex gap-1.5 bg-slate-50 border p-1 rounded-full shrink-0">
          {(['JUNGLE', 'OCEAN', 'TOYROOM'] as const).map(themeKey => (
            <button
              key={themeKey}
              onClick={() => { playSound('CLICK'); setActiveTheme(themeKey); }}
              className={`px-3 py-1.5 text-[10px] font-black rounded-full cursor-pointer transition-colors leading-none uppercase ${
                activeTheme === themeKey
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-slate-800 hover:bg-zinc-100'
              }`}
            >
              {INITIAL_SCENES[themeKey].emoji} {themeKey === 'TOYROOM' ? 'Toy Box' : themeKey}
            </button>
          ))}
        </div>
      </div>

      {/* Target Items Checklist Row */}
      <div className="w-full bg-white border-2 border-amber-100 p-4 rounded-3xl shadow-sm mb-6 select-none flex flex-wrap items-center justify-center gap-4">
        <span className="text-[10px] uppercase font-sans font-black text-gray-400 tracking-wider">SEARCH TARGETLIST:</span>
        <div className="flex flex-wrap gap-2.5 justify-center">
          {items.map(it => (
            <div 
              key={it.id}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 text-xs font-black transition-all ${
                it.found 
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700 line-through opacity-60' 
                  : 'bg-amber-55/40 border-amber-200 text-amber-900 animate-pulse'
              }`}
            >
              <span>{it.emoji}</span>
              <span>{it.label}</span>
              {it.found && <CheckCircle className="w-3.5 h-3.5 fill-emerald-500 text-white shrink-0" />}
            </div>
          ))}
        </div>
      </div>

      {/* Large Immersive Animated Seeking Canvas */}
      <div className={`w-full relative min-h-[19rem] rounded-[2.5rem] bg-gradient-to-b ${currentScene.bgGradient} border-4 border-slate-700 shadow-xl p-4 select-none mb-6 overflow-hidden`}>
        {/* Render decor items coordinates randomly */}
        {decorPositions.map((decor, idx) => (
          <div
            key={idx}
            className="absolute select-none pointer-events-none opacity-20 filter blur-[0.5px]"
            style={{
              left: `${decor.x}%`,
              top: `${decor.y}%`,
              transform: `scale(${decor.scale})`,
              transition: 'all 5s ease-in-out'
            }}
          >
            {decor.emoji}
          </div>
        ))}

        {/* Seekable Targets Layer (interactive) */}
        {items.map(it => (
          <motion.div
            key={it.id}
            whileHover={{ scale: it.found ? 1 : 1.3, rotate: it.found ? 0 : 8 }}
            whileTap={{ scale: it.found ? 1 : 0.9 }}
            onClick={() => handleSeekItemTap(it)}
            className="absolute select-none cursor-pointer p-4 rounded-full flex items-center justify-center relative touch-none shrink-0"
            style={{
              left: `${it.x}%`,
              top: `${it.y}%`,
            }}
            animate={{
              scale: it.found ? [1.1, 1.4, 0.9, 0] : it.scale,
              opacity: it.found ? 0.3 : 1
            }}
          >
            {/* Sparkle ring on found */}
            {it.found && (
              <div className="absolute inset-0 bg-yellow-400 rounded-full scale-150 animate-ping opacity-20 pointer-events-none" />
            )}
            <span className="text-5xl filter drop-shadow-md select-none">{it.emoji}</span>
          </motion.div>
        ))}

        {/* Quick hint details */}
        <div className="absolute bottom-3 left-4 bg-black/40 px-3 py-1 rounded-full text-[9px] text-white/70 font-mono tracking-widest uppercase">
          {difficulty} CHASE SCREEN
        </div>
      </div>

      {/* Companion mascot guide */}
      <div className="w-full flex items-center justify-center gap-4 bg-amber-50/20 p-4 rounded-3xl border-2 border-amber-100/20 shadow-inner mb-6">
        <Mascot customization={customization} size="sm" animation={mascotAnim} />
        <div className="relative bg-white border-2 border-amber-200 p-4 rounded-2xl text-xs font-bold text-slate-750 max-w-sm shadow-sm relative z-10">
          <div className="absolute top-1/2 -left-2.5 w-0 h-0 border-y-[6px] border-y-transparent border-r-[8px] border-r-white filter drop-shadow-[-2px_0_0_#fef3c7]" />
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
