import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sun, Moon, CloudRain, Star, Shield, LayoutGrid, Check, RefreshCw } from 'lucide-react';
import { Mascot } from '../Mascot';
import { MascotCustomization } from '../../types';
import { useSound } from '../SoundManager';

interface MiniCityPlanningProps {
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  onComplete: (stars: number) => void;
  customization: MascotCustomization;
}

interface SandboxAsset {
  id: string;
  emoji: string;
  label: string;
  soundPhrase: string;
  category: 'BUILDING' | 'VEHICLE' | 'DECOR' | 'CITIZEN';
}

const SANDBOX_ASSETS: SandboxAsset[] = [
  { id: 'house', emoji: '🏡', label: 'Cozy House', soundPhrase: 'Home sweet home!', category: 'BUILDING' },
  { id: 'school', emoji: '🏫', label: 'Play School', soundPhrase: 'Ding dong! Welcome students!', category: 'BUILDING' },
  { id: 'icecream', emoji: '🍨', label: 'Ice Cream Shop', soundPhrase: 'Ding-a-ling! Sweet ice creams!', category: 'BUILDING' },
  { id: 'tree', emoji: '🌲', label: 'Park Tree', soundPhrase: 'Rustle rustle! Soft winds!', category: 'DECOR' },
  { id: 'playground', emoji: '🎠', label: 'Swings Park', soundPhrase: 'Wheee! Playground fun!', category: 'DECOR' },
  { id: 'bus', emoji: '🚌', label: 'School Bus', soundPhrase: 'Beep beep! All aboard!', category: 'VEHICLE' },
  { id: 'fire', emoji: '🚒', label: 'Fire Truck', soundPhrase: 'Wee-woo wee-woo!', category: 'VEHICLE' },
  { id: 'citizen', emoji: '👦', label: 'Happy Citizen', soundPhrase: 'Hello friend! Nice city!', category: 'CITIZEN' }
];

export const MiniCityPlanning: React.FC<MiniCityPlanningProps> = ({ difficulty, onComplete, customization }) => {
  const { playSound } = useSound();
  const [grid, setGrid] = useState<Record<string, SandboxAsset>>({});
  const [selectedAsset, setSelectedAsset] = useState<SandboxAsset | null>(SANDBOX_ASSETS[0]);
  const [timeMode, setTimeMode] = useState<'DAY' | 'NIGHT'>('DAY');
  const [weatherMode, setWeatherMode] = useState<'SUNNY' | 'RAINY' | 'RAINBOW'>('SUNNY');
  const [mascotBubble, setMascotBubble] = useState('Select a cute toy building or car below, then click any tile on the sandbox grid to place it!');
  const [mascotAnim, setMascotAnim] = useState<'idle' | 'cheering' | 'proud' | 'nod'>('idle');

  // Requirements based on difficulty (Unique items placed)
  const targetUniquePlaced = difficulty === 'EASY' ? 4 : difficulty === 'MEDIUM' ? 6 : 8;

  const handleTileClick = (row: number, col: number) => {
    if (!selectedAsset) return;

    playSound('POP');
    const key = `${row}-${col}`;
    
    // Add to grid
    const updatedGrid = { ...grid, [key]: selectedAsset };
    setGrid(updatedGrid);



    setMascotBubble(`Placed ${selectedAsset.label}! "${selectedAsset.soundPhrase}"`);
    setMascotAnim('cheering');

    setTimeout(() => {
      setMascotAnim('idle');
    }, 1200);
  };

  // Get list of unique assets placed
  const placedAssetsList = Object.values(grid) as SandboxAsset[];
  const uniqueCount = Array.from(new Set(placedAssetsList.map(a => a.id))).length;

  const handleResetCity = () => {
    playSound('CLICK');
    setGrid({});
    setMascotBubble('City cleared! Let\'s draft a brand new layout!');
  };

  const handleFinishCity = () => {
    playSound('CELEBRATE');
    // Award 3 stars on meeting layout guidelines, else 2 stars
    const stars = uniqueCount >= targetUniquePlaced ? 3 : 2;
    onComplete(stars);
  };

  return (
    <div className="flex flex-col items-center w-full px-4 max-w-4xl mx-auto">
      {/* Top Header Panel */}
      <div className="w-full flex justify-between items-center bg-white p-4 rounded-3xl border-2 border-teal-100 shadow-md select-none mb-6">
        <div className="flex items-center gap-3">
          <div className="text-4xl">🏙️</div>
          <div>
            <h3 className="font-display font-black text-slate-800 text-lg uppercase leading-none">Mini City Planner</h3>
            <span className="text-[10px] text-teal-500 font-bold uppercase tracking-wider block mt-1">Creative Sandbox Studio</span>
          </div>
        </div>

        {/* Dynamic State Indicators */}
        <div className="flex items-center gap-2">
          {/* Day/Night */}
          <button
            onClick={() => { playSound('CLICK'); setTimeMode(t => t === 'DAY' ? 'NIGHT' : 'DAY'); }}
            className={`p-2.5 rounded-full border cursor-pointer hover:scale-105 transition-transform ${
              timeMode === 'DAY' 
                ? 'bg-amber-100 text-amber-700 border-amber-250 shadow-sm' 
                : 'bg-indigo-950 text-indigo-300 border-indigo-900 shadow-sm'
            }`}
          >
            {timeMode === 'DAY' ? <Sun className="w-4 h-4 fill-amber-500" /> : <Moon className="w-4 h-4 fill-indigo-400" />}
          </button>

          {/* Weather */}
          <button
            onClick={() => {
              playSound('CLICK');
              setWeatherMode(w => w === 'SUNNY' ? 'RAINY' : w === 'RAINY' ? 'RAINBOW' : 'SUNNY');
            }}
            className={`px-3 py-2 text-[10px] font-black rounded-full border shadow-sm cursor-pointer hover:scale-103 transition-transform ${
              weatherMode === 'SUNNY' 
                ? 'bg-amber-50 text-amber-600 border-amber-200' 
                : weatherMode === 'RAINY' 
                ? 'bg-cyan-50 text-cyan-600 border-cyan-200' 
                : 'bg-gradient-to-r from-pink-100 to-indigo-150 text-indigo-850 border-indigo-200'
            }`}
          >
            {weatherMode === 'SUNNY' && '☀️ SUNNY'}
            {weatherMode === 'RAINY' && '🌧️ RAINY'}
            {weatherMode === 'RAINBOW' && '🌈 RAINBOW'}
          </button>
        </div>
      </div>

      {/* Target Progress Bar block */}
      <div className="w-full bg-white border-2 border-teal-100 p-4 rounded-3xl shadow-sm mb-6 select-none flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-gray-400 font-black tracking-wider uppercase">Planning Quest:</span>
          <span className="text-sm font-display font-black text-teal-700">
            {uniqueCount} / {targetUniquePlaced} unique models placed
          </span>
        </div>
        <div className="w-1/2 h-3.5 bg-slate-100 rounded-full overflow-hidden border-2 border-white relative shadow-inner">
          <motion.div 
            className="h-full bg-gradient-to-r from-teal-500 to-emerald-500"
            animate={{ width: `${Math.min((uniqueCount / targetUniquePlaced) * 100, 100)}%` }}
          />
        </div>
      </div>

      {/* Main 4x4 Sandbox Grid Canvas */}
      <div className={`w-full relative min-h-[20rem] rounded-[3rem] border-4 shadow-xl p-6 flex items-center justify-center select-none mb-6 overflow-hidden transition-all duration-700 ${
        timeMode === 'DAY'
          ? 'bg-gradient-to-b from-[#e0f2fe] via-[#f0f9ff] to-[#bae6fd] border-sky-200'
          : 'bg-gradient-to-b from-[#0f172a] via-[#1e293b] to-[#020617] border-slate-800'
      }`}>
        {/* Rainy weather effects overlays overlay */}
        {weatherMode === 'RAINY' && (
          <div className="absolute inset-0 bg-blue-950/10 backdrop-blur-[0.5px] pointer-events-none z-10 flex flex-wrap gap-2 text-wrap justify-between h-full select-none select-none">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ y: [-20, 360] }}
                transition={{ repeat: Infinity, duration: Math.random() * 1.5 + 1.0, ease: 'linear' }}
                className="w-[1.5px] h-4 bg-sky-200/40 rounded-full"
              />
            ))}
          </div>
        )}

        {/* Rainbow weather overlay */}
        {weatherMode === 'RAINBOW' && (
          <div className="absolute top-2 w-full flex justify-center opacity-30 select-none scale-150 pointer-events-none select-none leading-none">
            🌈
          </div>
        )}

        {/* Grid cells mapping */}
        <div className="grid grid-cols-4 gap-3 bg-white/20 backdrop-blur-md p-4 rounded-[2rem] border border-white/30 z-10 w-full max-w-sm shrink-0">
          {[...Array(16)].map((_, idx) => {
            const r = Math.floor(idx / 4);
            const c = idx % 4;
            const key = `${r}-${c}`;
            const assetOnCol = grid[key];

            return (
              <motion.div
                key={idx}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleTileClick(r, c)}
                className={`relative aspect-square border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer select-none transition-all ${
                  assetOnCol
                    ? 'bg-gradient-to-br from-white to-emerald-50 border-emerald-300 shadow-md'
                    : timeMode === 'DAY'
                    ? 'bg-white/40 border-sky-305/70 hover:bg-white/60 hover:border-sky-501'
                    : 'bg-slate-800/40 border-slate-700 hover:bg-slate-700/60 hover:border-indigo-500'
                }`}
              >
                <AnimatePresence mode="wait">
                  {assetOnCol ? (
                    <motion.div
                      key="present"
                      initial={{ scale: 0.5, y: -10 }}
                      animate={{ scale: 1, y: 0 }}
                      exit={{ scale: 0.5, y: -10 }}
                      className="flex flex-col items-center"
                    >
                      <span className="text-4xl filter drop-shadow-sm select-none">{assetOnCol.emoji}</span>
                      <span className="text-[7px] font-black uppercase text-slate-400 mt-1 truncate max-w-[4rem] text-center">
                        {assetOnCol.label}
                      </span>
                    </motion.div>
                  ) : (
                    <span className="text-slate-400 font-black text-xs opacity-20">➕</span>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Asset Picker Menu row */}
      <div className="w-full select-none mb-6">
        <span className="text-[10px] uppercase font-sans font-black text-gray-400 tracking-wider block mb-3 text-center">
          🛒 TOY BOX MODELS ENGINE (TAP TO SELECT)
        </span>
        <div className="flex gap-2.5 overflow-x-auto pb-3 px-1">
          {SANDBOX_ASSETS.map(asset => {
            const isSelected = selectedAsset?.id === asset.id;

            return (
              <motion.button
                key={asset.id}
                whileHover={{ scale: 1.06, y: -3 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { playSound('CLICK'); setSelectedAsset(asset); }}
                className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border-3 transition-all shrink-0 min-w-[5.8rem] cursor-pointer bg-white ${
                  isSelected
                    ? 'border-teal-500 bg-teal-50/50 shadow-md ring-3 ring-teal-100'
                    : 'border-slate-100 hover:border-teal-200'
                }`}
              >
                <span className="text-3xl filter drop-shadow-sm select-none">{asset.emoji}</span>
                <span className="text-[9px] font-sans font-black uppercase text-slate-700 mt-1.5 leading-none">
                  {asset.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Companion mascot advice panel */}
      <div className="w-full flex items-center justify-center gap-4 bg-teal-50/20 p-4 rounded-3xl border-2 border-teal-100/20 shadow-inner mb-6 relative">
        <Mascot customization={customization} size="sm" animation={mascotAnim} />
        <div className="relative bg-white border-2 border-teal-200 p-4 rounded-2xl text-xs font-bold text-slate-700 max-w-sm shadow-sm relative z-10 items-center">
          <div className="absolute top-1/2 -left-2.5 w-0 h-0 border-y-[6px] border-y-transparent border-r-[8px] border-r-white filter drop-shadow-[-2px_0_0_#99f6e4]" />
          <motion.p
            key={mascotBubble}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {mascotBubble}
          </motion.p>
        </div>
      </div>

      {/* Clear/Finish controls */}
      <div className="w-full flex justify-center gap-4 pb-12 select-none">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleResetCity}
          className="px-6 py-4 rounded-2xl text-xs font-sans font-black uppercase tracking-wider text-slate-600 bg-white border-2 border-slate-100 cursor-pointer hover:bg-slate-50 flex items-center gap-1.5 shrink-0"
        >
          <RefreshCw className="w-4 h-4" /> Reset City Draft
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleFinishCity}
          className={`flex items-center gap-2 px-8 py-4 rounded-2xl text-xs font-sans font-black uppercase tracking-wider text-white shadow-lg transition-transform cursor-pointer ${
            uniqueCount >= targetUniquePlaced 
              ? 'bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 shadow-teal-300' 
              : 'bg-slate-400 cursor-not-allowed opacity-75'
          }`}
        >
          Approve City Sandbox! <Check className="w-4 h-4 text-white" />
        </motion.button>
      </div>
    </div>
  );
};
