import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, HelpCircle, Eye, AlertTriangle, RefreshCw } from 'lucide-react';
import { Mascot } from '../Mascot';
import { MascotCustomization } from '../../types';
import { useSound } from '../SoundManager';

interface SpotDifferenceProps {
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  onComplete: (stars: number) => void;
  customization: MascotCustomization;
}

interface DifferenceItem {
  id: string;
  name: string;
  // Position percentage bounding box coordinates
  x: number;
  y: number;
  radius: number; // Click target radius
  found: boolean;
  leftEmoji: string;
  rightEmoji: string;
}

interface DifferenceTheme {
  id: string;
  title: string;
  emoji: string;
  bgGradient: string;
  landscapeDecor: { emoji: string; x: number; y: number; scale: number }[];
  differences: DifferenceItem[];
}

const SPOT_THEMING: Record<string, DifferenceTheme> = {
  PLAYGROUND: {
    id: 'PLAYGROUND',
    title: 'Happy Playground',
    emoji: '🎠',
    bgGradient: 'from-amber-50 to-orange-100',
    landscapeDecor: [
      { emoji: '🌳', x: 10, y: 30, scale: 2 },
      { emoji: '🌲', x: 80, y: 35, scale: 1.8 },
      { emoji: '🦕', x: 20, y: 70, scale: 1.2 },
      { emoji: '🦖', x: 75, y: 72, scale: 1 }
    ],
    differences: [
      { id: 'diff1', name: 'Balloon Color Match', x: 42, y: 22, radius: 8, found: false, leftEmoji: '🎈', rightEmoji: '🟢' },
      { id: 'diff2', name: 'Peak Star Icon', x: 50, y: 10, radius: 8, found: false, leftEmoji: '⭐', rightEmoji: '🔔' },
      { id: 'diff3', name: 'Swings Seat', x: 14, y: 55, radius: 10, found: false, leftEmoji: '🟩', rightEmoji: '🟥' }
    ]
  },
  SWEETLAND: {
    id: 'SWEETLAND',
    title: 'Candy Castle',
    emoji: '🍭',
    bgGradient: 'from-pink-50 to-rose-100',
    landscapeDecor: [
      { emoji: '🍬', x: 15, y: 40, scale: 1.5 },
      { emoji: '🍩', x: 85, y: 45, scale: 1.6 },
      { emoji: '🍦', x: 20, y: 72, scale: 1.3 },
      { emoji: '🍪', x: 72, y: 75, scale: 1.1 }
    ],
    differences: [
      { id: 'diff1', name: 'Lollipop Flavour', x: 48, y: 28, radius: 8, found: false, leftEmoji: '🍭', rightEmoji: '🍬' },
      { id: 'diff2', name: 'Main Gate Cherry', x: 50, y: 55, radius: 9, found: false, leftEmoji: '🍒', rightEmoji: '🍓' },
      { id: 'diff3', name: 'Water-fountain Water', x: 12, y: 45, radius: 10, found: false, leftEmoji: '💦', rightEmoji: '🔥' }
    ]
  }
};

export const SpotDifference: React.FC<SpotDifferenceProps> = ({ difficulty, onComplete, customization }) => {
  const { playSound } = useSound();
  const [activeTheme, setActiveTheme] = useState<'PLAYGROUND' | 'SWEETLAND'>('PLAYGROUND');
  const [differences, setDifferences] = useState<DifferenceItem[]>([]);
  const [missesCount, setMissesCount] = useState(0);
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [mascotBubble, setMascotBubble] = useState('Compare left and right boxes side by side! Tap areas where items differ.');
  const [mascotAnim, setMascotAnim] = useState<'idle' | 'cheering' | 'proud' | 'confusion'>('idle');

  // Load theme differences
  const initThemeGame = () => {
    // Determine pool
    const selectedTheme = SPOT_THEMING[activeTheme];
    // Clone differences to reset found flags
    const clonedDiffs = selectedTheme.differences.map(d => ({ ...d, found: false }));
    setDifferences(clonedDiffs);
    setFoundIds([]);
    setMissesCount(0);
    setMascotBubble(`Welcome to the Spot-the-Difference game in ${selectedTheme.title}! Compare carefully! 🧐`);
  };

  useEffect(() => {
    initThemeGame();
  }, [activeTheme]);

  const handleSpotClick = (clickX: number, clickY: number) => {
    // Check if clicked close to any target bounding box
    let caughtItem: DifferenceItem | null = null;
    
    for (const diff of differences) {
      if (diff.found) continue;
      // Calculate distance percentage-wise
      const dist = Math.sqrt(Math.pow(diff.x - clickX, 2) + Math.pow(diff.y - clickY, 2));
      if (dist <= diff.radius) {
        caughtItem = diff;
        break;
      }
    }

    if (caughtItem) {
      playSound('CORRECT');
      setMascotAnim('cheering');
      
      const updatedIds = [...foundIds, caughtItem.id];
      setFoundIds(updatedIds);



      setMascotBubble(`Brilliant eye! You found: ${caughtItem.name}!`);

      // Update diffs list
      const updatedDiffs = differences.map(item => item.id === caughtItem!.id ? { ...item, found: true } : item);
      setDifferences(updatedDiffs);

      // Check if finished
      if (updatedIds.length === differences.length) {
        setTimeout(() => {
          playSound('CELEBRATE');
          setMascotAnim('proud');
          onComplete(3);
        }, 1000);
      } else {
        setTimeout(() => {
          setMascotAnim('idle');
        }, 1200);
      }
    } else {
      // Missed!
      playSound('WRONG');
      setMascotAnim('confusion');
      setMissesCount(p => p + 1);
      setMascotBubble("Oops! That spot looks identical in both grids. Look closer! 🔍");
      setTimeout(() => {
        setMascotAnim('idle');
      }, 1200);
    }
  };

  const currentTheme = SPOT_THEMING[activeTheme];

  const handleTriggerHint = () => {
    const unfound = differences.find(d => !d.found);
    if (unfound) {
      playSound('POP');
      setMascotBubble(`HINT: Look around coordinates x: ${Math.floor(unfound.x)}%... near there is a mismatch! 🎈`);
    }
  };

  return (
    <div className="flex flex-col items-center w-full px-4 max-w-4xl mx-auto">
      {/* Top bar header */}
      <div className="w-full flex justify-between items-center bg-white p-4 rounded-3xl border-2 border-sky-100 shadow-md select-none mb-6">
        <div className="flex items-center gap-3">
          <div className="text-4xl">⚖️</div>
          <div>
            <h3 className="font-display font-black text-slate-800 text-lg uppercase leading-none">Spot It</h3>
            <span className="text-[10px] text-sky-500 font-bold uppercase tracking-wider block mt-1">Symmetry & Visual Comparison</span>
          </div>
        </div>

        {/* Scene navigation toggler */}
        <div className="flex gap-2 bg-slate-50 border p-1 rounded-full shrink-0">
          {(['PLAYGROUND', 'SWEETLAND'] as const).map(themeName => (
            <button
              key={themeName}
              onClick={() => { playSound('CLICK'); setActiveTheme(themeName); }}
              className={`px-3 py-1.5 text-[10px] font-black rounded-full cursor-pointer transition-colors leading-none uppercase ${
                activeTheme === themeName
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-slate-800 hover:bg-zinc-100'
              }`}
            >
              {SPOT_THEMING[themeName].emoji} {themeName === 'PLAYGROUND' ? 'Playground' : 'Candy Castle'}
            </button>
          ))}
        </div>
      </div>

      {/* Checklist differences */}
      <div className="w-full bg-slate-50 border-2 border-dashed border-sky-200/60 p-4 rounded-3xl mb-6 select-none flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10px] text-gray-400 font-black tracking-wider uppercase">mismatches found:</span>
          <span className="text-sm font-display font-black text-sky-600 bg-white border border-sky-100 px-3 py-1 rounded-full">{foundIds.length}/{differences.length}</span>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleTriggerHint}
          className="px-4 py-2 bg-white text-[10px] font-black text-amber-600 rounded-full border border-amber-250 shadow-sm cursor-pointer uppercase tracking-wider flex items-center gap-1"
        >
          💡 Trigger Spot Hint
        </motion.button>
      </div>

      {/* Side-by-Side Double View Box */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full select-none mb-6">
        
        {/* LEFT COMPANION WORKSPACE */}
        <div className="flex flex-col items-center">
          <span className="bg-sky-500 text-white text-[9px] font-black uppercase tracking-wider px-3 py-1 border border-white rounded-full shadow-sm mb-2 select-none leading-none z-10">
            Original Scene 👈
          </span>
          <div 
            onClick={(e) => {
              const bounds = e.currentTarget.getBoundingClientRect();
              const pctX = ((e.clientX - bounds.left) / bounds.width) * 100;
              const pctY = ((e.clientY - bounds.top) / bounds.height) * 100;
              handleSpotClick(pctX, pctY);
            }}
            className={`w-full relative min-h-[15rem] rounded-[2rem] bg-gradient-to-b ${currentTheme.bgGradient} border-4 border-white shadow-lg p-4 select-none overflow-hidden cursor-crosshair`}
          >
            {/* Landscape elements */}
            {currentTheme.landscapeDecor.map((dec, idx) => (
              <span key={idx} className="absolute opacity-15" style={{ left: `${dec.x}%`, top: `${dec.y}%`, transform: `scale(${dec.scale})` }}>
                {dec.emoji}
              </span>
            ))}

            {/* Differential Items Left Side state */}
            {differences.map(item => (
              <div 
                key={item.id} 
                className="absolute text-5xl" 
                style={{ left: `${item.x}%`, top: `${item.y}%`, transform: 'translate(-50%, -50%)' }}
              >
                {/* Glowing ring if found */}
                {item.found && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 bg-emerald-500 rounded-full border border-white scale-125 animate-ping opacity-25 pointer-events-none" />
                )}
                {item.leftEmoji}
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COMPANION WORKSPACE */}
        <div className="flex flex-col items-center">
          <span className="bg-orange-500 text-white text-[9px] font-black uppercase tracking-wider px-3 py-1 border border-white rounded-full shadow-sm mb-2 select-none leading-none z-10">
            Altered Scene 🔍
          </span>
          <div 
            onClick={(e) => {
              const bounds = e.currentTarget.getBoundingClientRect();
              const pctX = ((e.clientX - bounds.left) / bounds.width) * 100;
              const pctY = ((e.clientY - bounds.top) / bounds.height) * 100;
              handleSpotClick(pctX, pctY);
            }}
            className={`w-full relative min-h-[15rem] rounded-[2rem] bg-gradient-to-b ${currentTheme.bgGradient} border-4 border-white shadow-lg p-4 select-none overflow-hidden cursor-crosshair`}
          >
            {/* Landscape elements */}
            {currentTheme.landscapeDecor.map((dec, idx) => (
              <span key={idx} className="absolute opacity-15" style={{ left: `${dec.x}%`, top: `${dec.y}%`, transform: `scale(${dec.scale})` }}>
                {dec.emoji}
              </span>
            ))}

            {/* Differential Items Right Side state */}
            {differences.map(item => (
              <div 
                key={item.id} 
                className="absolute text-5xl" 
                style={{ left: `${item.x}%`, top: `${item.y}%`, transform: 'translate(-50%, -50%)' }}
              >
                {/* Glowing ring if found */}
                {item.found && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 bg-emerald-500 rounded-full border border-white scale-125 animate-ping opacity-25 pointer-events-none" />
                )}
                {item.found ? item.leftEmoji : item.rightEmoji}
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Companion mascot advice panel */}
      <div className="w-full flex items-center justify-center gap-4 bg-sky-50/20 p-4 rounded-3xl border-2 border-sky-100/20 shadow-inner mb-12">
        <Mascot customization={customization} size="sm" animation={mascotAnim} />
        <div className="relative bg-white border-2 border-sky-200 p-4 rounded-2xl text-xs font-bold text-slate-700 max-w-sm shadow-sm relative z-10">
          <div className="absolute top-1/2 -left-2.5 w-0 h-0 border-y-[6px] border-y-transparent border-r-[8px] border-r-white filter drop-shadow-[-2px_0_0_#93c5fd]" />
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
