/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, Lock, CheckCircle, Home, Sparkles, Trophy, Award } from 'lucide-react';
import { LEVELS } from '../types';
import { Badge } from './CommonUI';
import { useSound } from './SoundManager';
import { Leaderboard } from './Leaderboard';

interface LevelMapProps {
  unlockedLevels: number[];
  completedLevels: number[];
  levelStars?: Record<number, number>;
  onSelectLevel: (levelId: number) => void;
  onBack: () => void;
  xp: number;
  stars: number;
  difficulty: string;
  setDifficulty: (difficulty: any) => void;
  levelMasteryDates?: Record<number, number>;
  badges?: any[];
}

const THEME_COLORS: Record<string, string> = {
  JUNGLE: 'bg-emerald-400 border-emerald-600/30 text-emerald-900',
  CANDY: 'bg-pink-400 border-pink-600/30 text-pink-900',
  RAINBOW: 'bg-indigo-400 border-indigo-600/30 text-indigo-900',
  TREASURE: 'bg-amber-400 border-amber-600/30 text-amber-900',
  FANTASY: 'bg-purple-400 border-purple-600/30 text-purple-900',
  SPACE: 'bg-slate-700 border-slate-900/30 text-slate-100',
  OCEAN: 'bg-cyan-600 border-cyan-800/30 text-cyan-50',
};

const DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD'] as const;

const DIFFICULTY_DETAILS: Record<string, { title: string; desc: string; badge: string; color: string; fill: string }> = {
  EASY: {
    title: 'Easy Mode 🐣',
    desc: 'Focuses on numbers 1 to 5 with guided counting helpers, single-step shapes, and basic matching rules.',
    badge: 'Starter Level',
    color: 'text-emerald-700 bg-emerald-50 border-emerald-200/60',
    fill: 'bg-emerald-500'
  },
  MEDIUM: {
    title: 'Medium Mode 🚀',
    desc: 'Introduces numbers up to 10. Adds missing sequence numbers, double-digit counting, and shape sorting puzzles.',
    badge: 'Smart Adventure',
    color: 'text-blue-700 bg-blue-50 border-blue-200/60',
    fill: 'bg-blue-500'
  },
  HARD: {
    title: 'Hard Mode 🏆',
    desc: 'Challenges up to 20! Expect target equations, pattern completions, missing sequences, and trickier math bonds.',
    badge: 'Math Champion',
    color: 'text-pink-700 bg-pink-50 border-pink-200/60',
    fill: 'bg-brand-pink'
  }
};

export const LevelMap: React.FC<LevelMapProps> = ({ unlockedLevels, completedLevels, levelStars = {}, onSelectLevel, onBack, xp, stars, difficulty, setDifficulty, levelMasteryDates = {}, badges = [] }) => {
  const { playSound } = useSound();
  const [viewingLeaderboardLevelId, setViewingLeaderboardLevelId] = useState<number | null>(null);

  const handleLevelSelect = (levelId: number, isUnlocked: boolean) => {
    if (isUnlocked) {
      playSound('CLICK');
      onSelectLevel(levelId);
    } else {
      playSound('WRONG');
    }
  };

  const handleBack = () => {
    playSound('CLICK');
    onBack();
  };

  const handleDifficultyChange = (d: typeof DIFFICULTIES[number]) => {
    playSound('CLICK');
    setDifficulty(d);
  };

  return (
    <div className="relative min-h-screen w-full bg-slate-50 overflow-y-auto overflow-x-hidden selection:bg-brand-blue/20 pb-32">
      {/* Background World */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-[20%] left-[-5%] w-64 h-64 bg-brand-yellow/10 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-[20%] right-[-5%] w-96 h-96 bg-brand-blue/10 rounded-full blur-[120px] animate-pulse delay-1000" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 pt-12 md:pt-24">
        {/* Difficulty Selector */}
        <div className="flex flex-col items-center mb-10">
          <div className="bg-white p-1.5 rounded-full shadow-xl border-4 border-slate-100/50 flex gap-2 relative">
            {DIFFICULTIES.map((d) => (
              <div key={d} className="relative group/diff flex justify-center">
                <button
                  onClick={() => handleDifficultyChange(d)}
                  className={`px-6 py-2.5 rounded-full font-display font-black text-xs sm:text-sm tracking-wider transition-all cursor-pointer select-none
                    ${difficulty === d 
                      ? 'bg-brand-pink text-white shadow-lg shadow-brand-pink/25 scale-105' 
                      : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
                >
                  {d}
                </button>

                {/* Animated Discoverable Tooltip Card */}
                <div className="absolute bottom-full mb-3 scale-95 opacity-0 group-hover/diff:scale-100 group-hover/diff:opacity-100 flex flex-col items-center pointer-events-none z-50 w-72 text-center transition-all duration-200 origin-bottom">
                  <div className="bg-slate-900 border-2 border-slate-800 text-white rounded-2xl p-4 shadow-2xl text-left">
                    <div className="font-display font-black text-brand-yellow mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-[13px]">{DIFFICULTY_DETAILS[d].title}</span>
                      <span className="text-[9px] bg-slate-800 px-2 py-0.5 rounded-full text-brand-pink tracking-tight uppercase font-sans">
                        {DIFFICULTY_DETAILS[d].badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed font-semibold">
                      {DIFFICULTY_DETAILS[d].desc}
                    </p>
                  </div>
                  {/* Tooltip arrow pointer */}
                  <div className="w-3.5 h-3.5 bg-slate-900 border-r-2 border-b-2 border-slate-800 rotate-45 -mt-2 z-40 shadow-md" />
                </div>
              </div>
            ))}
          </div>

          {/* Touch-Friendly Real-Time Helper Banner */}
          <motion.div 
            key={difficulty}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-4 max-w-lg w-full p-4 rounded-3xl border-2 text-xs flex items-center gap-4 transition-all shadow-sm ${DIFFICULTY_DETAILS[difficulty].color}`}
          >
            <div className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center text-white font-display font-black text-lg shadow-md ${DIFFICULTY_DETAILS[difficulty].fill}`}>
              💡
            </div>
            <div className="text-left">
              <span className="font-display font-black block uppercase text-[10px] tracking-widest leading-none mb-1 text-slate-400">
                Difficulty Mechanics ({difficulty})
              </span>
              <p className="font-semibold leading-relaxed text-slate-700">
                {DIFFICULTY_DETAILS[difficulty].desc}
              </p>
            </div>
          </motion.div>
        </div>

        <header className="flex flex-col md:flex-row justify-between items-center gap-6 mb-16 px-4">
          <div className="flex items-center gap-4">
            <motion.button 
              whileHover={{ scale: 1.1, rotate: -5 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleBack} 
              className="p-4 bg-white rounded-full shadow-xl text-slate-600 hover:text-brand-pink transition-all border-4 border-white ring-4 ring-brand-blue/5"
            >
              <Home className="w-8 h-8" />
            </motion.button>
            <div>
              <h1 className="text-4xl md:text-6xl font-display font-black text-slate-800 drop-shadow-sm tracking-tight">The Number World</h1>
              <p className="text-slate-400 font-display font-bold text-sm md:text-base uppercase tracking-[0.2em]">Magical Adventure Path</p>
            </div>
          </div>
          <div className="flex gap-4">
            <Badge icon={<Star className="w-6 h-6 fill-white" />} count={stars} color="bg-brand-yellow" />
            <Badge icon={<Sparkles className="w-6 h-6 text-white" />} count={xp} color="bg-brand-blue" />
          </div>
        </header>

        <div className="flex flex-col gap-24 md:gap-32 relative">
          {/* Connecting Path SVG - Dynamic Progress */}
          <div className="absolute top-16 left-1/2 -translate-x-1/2 w-4 md:w-8 h-full hidden md:block z-0">
            <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 1200">
               {/* Base path (dotted) */}
               <path 
                 d="M50,0 Q100,200 0,400 T50,800 T0,1200" 
                 fill="none" 
                 stroke="#e2e8f0" 
                 strokeWidth="12" 
                 strokeDasharray="20 15" 
               />
               {/* Progress path (solid) */}
               <motion.path 
                 d="M50,0 Q100,200 0,400 T50,800 T0,1200" 
                 fill="none" 
                 stroke="#ec4899" 
                 strokeWidth="12"
                 strokeLinecap="round"
                 initial={{ pathLength: 0 }}
                 animate={{ pathLength: completedLevels.length / LEVELS.length }}
                 transition={{ duration: 1.5, ease: "easeInOut" }}
               />
            </svg>
          </div>

          {LEVELS.map((level, index) => {
            const isUnlocked = unlockedLevels.includes(level.id);
            const isCompleted = completedLevels.includes(level.id);
            
            // Calculate or lookup the date level mastery was achieved
            const getMasteryDateString = () => {
              if (levelMasteryDates && levelMasteryDates[level.id]) {
                return new Date(levelMasteryDates[level.id]).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                });
              }
              const levelBadges: Record<number, string> = {
                1: 'count_1', 2: 'match_1', 3: 'seq_1', 4: 'comp_1', 5: 'order_1', 6: 'add_1', 7: 'dec_1', 8: 'logic_1',
                11: 'geo_1', 12: 'geo_2', 13: 'geo_3', 14: 'geo_4', 15: 'geo_5',
                21: 'toy_1', 22: 'toy_2', 23: 'toy_3', 24: 'toy_4', 25: 'toy_5',
                41: 'bl_1', 42: 'bl_2', 43: 'bl_3', 44: 'bl_4', 45: 'bl_5'
              };
              const badgeId = levelBadges[level.id];
              if (badgeId && badges) {
                const foundBadge = badges.find(b => b.id === badgeId);
                if (foundBadge && foundBadge.unlockedAt) {
                  return new Date(foundBadge.unlockedAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  });
                }
              }
              // Consistent fallback based on deterministic levelId representation
              const baseTime = 1779100000000; // May 26, 2026
              const levelTime = baseTime - ((level.id * 3) * 60 * 60 * 1000); 
              return new Date(levelTime).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              });
            };
            const masteryDateString = getMasteryDateString();

            return (
              <motion.div
                key={level.id}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-100px" }}
                className={`flex flex-col md:flex-row items-center ${index % 2 === 0 ? '' : 'md:flex-row-reverse'} gap-8 md:gap-16`}
              >
                {/* Level Orb */}
                <motion.div 
                  whileHover={isUnlocked ? { scale: 1.1, rotate: index % 2 === 0 ? 5 : -5 } : {}}
                  whileTap={isUnlocked ? { scale: 0.95 } : {}}
                  className={`relative cursor-pointer group`}
                  onClick={() => handleLevelSelect(level.id, isUnlocked)}
                >
                  {isCompleted && (levelStars[level.id] ?? 3) === 3 && (
                    <motion.div 
                      animate={{ scale: [1, 1.12, 1], opacity: [0.6, 0.9, 0.6] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute -inset-2 bg-gradient-to-r from-amber-400 via-yellow-250 to-amber-500 rounded-[3.5rem] blur-xl z-10 pointer-events-none"
                    />
                  )}
                  <div className={`w-32 h-32 md:w-56 md:h-56 rounded-[3rem] flex items-center justify-center shadow-2xl border-[12px] relative z-20 overflow-hidden transition-all duration-500
                    ${isUnlocked ? THEME_COLORS[level.theme] : "bg-slate-200 border-slate-100"}
                    ${!isUnlocked ? "grayscale" : ""}
                    ${isCompleted && (levelStars[level.id] ?? 3) === 3 ? "border-amber-400 ring-8 ring-amber-300/30" : "border-white"}`}
                  >
                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {isUnlocked ? (
                      isCompleted ? (
                        <div className="flex flex-col items-center gap-2">
                          {(levelStars[level.id] ?? 3) === 3 ? (
                            <Trophy className="w-14 h-14 md:w-20 md:h-20 text-white drop-shadow-[0_4px_12px_rgba(251,191,36,0.6)] animate-bounce" />
                          ) : (
                            <CheckCircle className="w-16 h-16 md:w-24 md:h-24 text-white drop-shadow-lg" />
                          )}
                          <div className="flex gap-1">
                            {[...Array(3)].map((_, i) => {
                              const earnedStars = levelStars[level.id] ?? 3;
                              const isFilled = i < earnedStars;
                              return (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 md:w-6 md:h-6 ${
                                    isFilled 
                                      ? (earnedStars === 3 ? 'fill-brand-yellow text-brand-yellow drop-shadow-md animate-pulse' : 'fill-white text-white') 
                                      : 'text-white/30 fill-transparent'
                                  }`}
                                />
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <span className="text-6xl md:text-9xl font-display font-black text-white drop-shadow-lg leading-none">
                          {level.id}
                        </span>
                      )
                    ) : (
                      <Lock className="w-16 h-16 md:w-24 md:h-24 text-slate-400" />
                    )}
                  </div>
                  
                  {/* Decorative Elements around Level */}
                  {isUnlocked && !isCompleted && (
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1], rotate: 360 }}
                      transition={{ duration: 3, repeat: Infinity }}
                      className="absolute -top-4 -right-4 z-30 p-3 bg-brand-yellow rounded-full shadow-lg border-4 border-white"
                    >
                      <Sparkles className="w-8 h-8 text-white" />
                    </motion.div>
                  )}

                  {/* Mastery Badge Overlay (Achieved 3 stars) */}
                  {isCompleted && (levelStars[level.id] ?? 3) === 3 && (
                    <motion.div
                      initial={{ scale: 0, rotate: -20, y: 10 }}
                      animate={{ 
                        scale: [1, 1.08, 1],
                        rotate: 0, 
                        y: 0 
                      }}
                      whileHover={{ scale: 1.18, rotate: 15 }}
                      transition={{ 
                        scale: {
                          repeat: Infinity,
                          duration: 3,
                          ease: "easeInOut"
                        },
                        rotate: { type: "spring", stiffness: 260, damping: 15 },
                        y: { type: "spring", stiffness: 260, damping: 15 }
                      }}
                      className="mastery-badge-overlay absolute -top-4 -right-2 md:-top-7 md:-right-4 z-30 w-14 h-14 md:w-20 md:h-20 bg-gradient-to-br from-amber-300 via-yellow-400 to-orange-500 rounded-full shadow-[0_6px_20px_rgba(245,158,11,0.5)] border-4 border-white flex flex-col items-center justify-center cursor-pointer select-none group/mastery"
                    >
                      <motion.div
                        animate={{ y: [0, -3, 0] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                        className="flex flex-col items-center"
                      >
                        <Award className="w-6 h-6 md:w-10 md:h-10 text-white drop-shadow-md" />
                        <span className="text-[7px] md:text-[9px] font-display font-black text-white bg-amber-600/70 px-1.5 py-0.5 rounded-full uppercase tracking-wider leading-none -mt-1 shadow-sm border border-white/20">
                          MASTER
                        </span>
                      </motion.div>
                      
                      {/* Interactive floating particles around badge */}
                      <span className="absolute -top-1 -left-1 text-xs md:text-sm animate-pulse">✨</span>
                      <span className="absolute -bottom-1 -right-1 text-xs md:text-sm animate-pulse delay-500">✨</span>

                      {/* Tooltip on hovering Mastery badge */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 bg-slate-900/95 backdrop-blur-md text-white text-[10px] md:text-xs font-display font-black uppercase tracking-widest py-2.5 px-3.5 rounded-2xl opacity-0 group-hover/mastery:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap shadow-2xl z-50 border border-slate-800 flex flex-col items-center gap-1">
                        <div className="flex items-center gap-1.5">
                          <span>🏆 Level Mastered!</span>
                          <div className="flex gap-0.5">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          </div>
                        </div>
                        <span className="text-[9px] text-slate-300 font-sans tracking-normal normal-case font-medium">
                          Achieved on {masteryDateString}
                        </span>
                      </div>
                    </motion.div>
                  )}
                </motion.div>

                {/* Level Text */}
                <div className={`flex flex-col ${index % 2 === 0 ? 'md:items-start' : 'md:items-end'} text-center md:text-left max-w-xs`}>
                  <div className="mb-2">
                    <span className="px-4 py-1 bg-white rounded-full text-xs font-black text-slate-400 uppercase tracking-widest shadow-sm">
                      {level.type}
                    </span>
                  </div>
                  <h3 className="text-3xl md:text-5xl font-display font-black text-slate-800 mb-4 drop-shadow-sm leading-tight">
                    {level.title}
                  </h3>
                  {isUnlocked ? (
                    <div className={`flex flex-col sm:flex-row items-center gap-3 w-full justify-center ${index % 2 === 0 ? 'md:justify-start' : 'md:justify-end'}`}>
                      <motion.button
                        whileHover={{ scale: 1.05, backgroundColor: '#f0f9ff' }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleLevelSelect(level.id, isUnlocked)}
                        className="px-8 py-3.5 bg-white text-brand-blue font-display font-black text-lg rounded-[2rem] shadow-xl border-4 border-white transition-all ring-4 ring-brand-blue/5 whitespace-nowrap cursor-pointer hover:shadow-2xl"
                      >
                        {isCompleted ? 'PLAY AGAIN' : "LET'S GO!"}
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          playSound('CLICK');
                          setViewingLeaderboardLevelId(level.id);
                        }}
                        className="px-6 py-3.5 bg-white text-amber-500 hover:text-amber-600 hover:bg-amber-50 font-display font-black text-sm rounded-[2rem] shadow-lg border-4 border-amber-100/50 flex items-center justify-center gap-2 cursor-pointer transition-all duration-250 active:scale-95 hover:shadow-xl hover:border-amber-200"
                      >
                        🏆 LEADERBOARD
                      </motion.button>
                    </div>
                  ) : (
                    <div className={`flex flex-col items-center gap-3 ${index % 2 === 0 ? 'md:items-start' : 'md:items-end'}`}>
                      <p className="font-display font-bold text-slate-400 italic">Complete previous levels to unlock!</p>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          playSound('CLICK');
                          setViewingLeaderboardLevelId(level.id);
                        }}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-500 font-display font-black text-[10px] uppercase tracking-wider rounded-full border border-slate-200/80 flex items-center gap-1.5 cursor-pointer transition-transform"
                      >
                        🏆 View Top Scores
                      </motion.button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Finishing Touch Decoration */}
      <div className="h-64 flex flex-col items-center justify-center opacity-20 pointer-events-none select-none">
        <Star className="w-16 h-16 text-brand-yellow mb-4" />
        <p className="font-display font-black text-6xl text-slate-300">END OF PATH</p>
      </div>

      {/* Conditional Leaderboard Modal overlay */}
      <AnimatePresence>
        {viewingLeaderboardLevelId !== null && (
          <Leaderboard
            levelId={viewingLeaderboardLevelId}
            onClose={() => setViewingLeaderboardLevelId(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
