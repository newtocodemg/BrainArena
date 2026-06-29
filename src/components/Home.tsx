/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Sticker, Star, Lock, CheckCircle, Gift, Sparkles, UserCircle, 
  Trophy, ArrowLeft, Heart, Award, ShieldAlert, BadgeInfo, Settings, 
  Volume2, VolumeX, Music, ShieldCheck, Maximize, Minimize
} from 'lucide-react';
import { BadgeCollection } from './BadgeCollection';
import { Mascot } from './Mascot';
import { MascotCustomizer } from './MascotCustomizer';
import { Leaderboard } from './Leaderboard';
import { MathIslandExpanded } from './MathIslandExpanded';
import { Badge, LEVELS, XP_PER_LEVEL, MascotCustomization } from '../types';
import { useSound } from './SoundManager';
import { GEOMETRY_LEVELS } from './levels/geometry/GeometryData';
import { TOY_SORTING_LEVELS } from './levels/toy_sorting/ToySortingData';
import { PATTERN_PLAY_LEVELS } from './levels/pattern_play/PatternPlayData';
import { BIG_LITTLE_LEVELS } from './levels/big_little/BigLittleData';
import { ENGLISH_SUBMODULES, ENGLISH_LEVELS } from './english/EnglishData';
import { HINDI_SUBMODULES, HINDI_LEVELS } from './hindi/HindiData';
import { ADVENTURES_SUBMODULES, ADVENTURES_LEVELS } from './adventures/AdventuresData';
import { ADVANCED_MODULES } from './advanced/AdvancedData';
import { DailyGoalTracker } from './DailyGoalTracker';
import { triggerSideCannons, triggerStaggeredFireworks } from '../lib/confetti';
import brainArenaLogo from '../assets/images/brain_arena_logo_1782485266410.jpg';

interface HomeProps {
  onStart: (levelId: number) => void;
  xp: number;
  stars: number;
  playerLevel: number;
  badges: Badge[];
  unlockedLevels: number[];
  completedLevels: number[];
  levelStars: Record<number, number>;
  streak: number;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  onSetDifficulty: (d: 'EASY' | 'MEDIUM' | 'HARD') => void;
  customization: MascotCustomization;
  onUpdateCustomization: (u: Partial<MascotCustomization>) => void;
  
  // Custom navigation & reward callbacks
  onOpenTalk?: () => void;
  onOpenStudentDashboard?: () => void;
  onOpenParentDashboard?: () => void;
  onOpenTeacherDashboard?: () => void;
  onOpenAdminPlatform?: () => void;
  onAwardReward?: (xp: number, stars: number) => void;
  onUpdateProfileFields?: (fields: Partial<any>) => void;
}

const THEME_COLORS: Record<string, string> = {
  JUNGLE: 'bg-emerald-400 border-emerald-600/30 text-emerald-950',
  CANDY: 'bg-pink-400 border-pink-600/30 text-pink-950',
  RAINBOW: 'bg-indigo-400 border-indigo-600/30 text-indigo-950',
  TREASURE: 'bg-amber-400 border-amber-600/30 text-amber-950',
  FANTASY: 'bg-purple-400 border-purple-600/30 text-purple-950',
  SPACE: 'bg-slate-700 border-slate-900/30 text-slate-100',
  OCEAN: 'bg-cyan-600 border-cyan-800/30 text-cyan-50',
};

// Playful background items
const Cloud = ({ delay, top, duration }: { delay: number; top: string; duration: number }) => (
  <motion.span
    initial={{ x: '-20vw' }}
    animate={{ x: '120vw' }}
    transition={{
      repeat: Infinity,
      duration,
      delay,
      ease: "linear",
    }}
    className="absolute text-5xl sm:text-7xl select-none pointer-events-none z-0 opacity-20"
    style={{ top }}
  >
    ☁️
  </motion.span>
);

const Butterfly = ({ delay, left, top }: { delay: number; left: string; top: string }) => (
  <motion.span
    animate={{
      y: [0, -15, 5, -10, 0],
      x: [0, 8, -8, 6, 0],
      rotate: [0, 15, -15, 0],
    }}
    transition={{
      repeat: Infinity,
      duration: 5,
      delay,
      ease: "easeInOut",
    }}
    className="absolute text-2xl select-none pointer-events-none z-0 filter drop-shadow opacity-40"
    style={{ left, top }}
  >
    🦋
  </motion.span>
);

const SwayingPlant = ({ emoji, left, bottom, delay }: { emoji: string; left: string; bottom: string; delay: number }) => (
  <motion.span
    animate={{
      rotate: [-5, 5, -5],
      scaleY: [1, 1.03, 1],
    }}
    transition={{
      repeat: Infinity,
      duration: 6,
      delay,
      ease: "easeInOut",
    }}
    className="absolute text-5xl sm:text-6xl select-none pointer-events-none z-0 origin-bottom opacity-30"
    style={{ left, bottom }}
  >
    {emoji}
  </motion.span>
);

const StarElement = ({ delay, left, top, sizeClass = "text-xl" }: { delay: number; left: string; top: string; sizeClass?: string }) => (
  <motion.span
    animate={{
      scale: [1, 1.3, 1],
      opacity: [0.35, 0.9, 0.35],
      rotate: [0, 15, -15, 0],
    }}
    transition={{
      repeat: Infinity,
      duration: 3 + Math.random() * 2,
      delay,
      ease: "easeInOut",
    }}
    className={`absolute ${sizeClass} select-none pointer-events-none z-0 filter drop-shadow-[0_2px_5px_rgba(253,224,71,0.45)]`}
    style={{ left, top }}
  >
    ⭐
  </motion.span>
);

const DecorativeElement = ({ emoji, delay, left, top, duration = 6, sizeClass = "text-3xl" }: { emoji: string; delay: number; left: string; top: string; duration?: number; sizeClass?: string }) => (
  <motion.span
    animate={{
      y: [0, -12, 0],
      rotate: [-8, 8, -8],
    }}
    transition={{
      repeat: Infinity,
      duration,
      delay,
      ease: "easeInOut",
    }}
    className={`absolute ${sizeClass} select-none pointer-events-none z-0 opacity-25 filter drop-shadow font-sans`}
    style={{ left, top }}
  >
    {emoji}
  </motion.span>
);

export const Home: React.FC<HomeProps> = ({ 
  onStart, xp, stars, playerLevel, badges, unlockedLevels, completedLevels, levelStars, streak, difficulty, onSetDifficulty, customization, onUpdateCustomization,
  onOpenTalk, onOpenStudentDashboard, onOpenParentDashboard, onOpenTeacherDashboard, onOpenAdminPlatform, onAwardReward, onUpdateProfileFields
}) => {
  const ALL_LEVELS_IN_ORDER = [
    // Math: Numbers
    1, 2, 3, 4, 5, 6, 7, 8,
    // Geometry
    11, 12, 13, 14, 15,
    // Toy Sorting
    21, 22, 23, 24, 25,
    // Pattern Play
    31, 32, 33, 34, 35,
    // Big Little
    41, 42, 43, 44, 45,
    // English
    51, 52, 53, 54, 55, 56,
    // Hindi
    61, 62, 63, 64, 65, 66,
    // Adventures
    71, 72, 73, 74, 75, 76, 77,
    // Advanced
    91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105
  ];

  const getContinueLevelId = (): number => {
    if (!completedLevels || completedLevels.length === 0) {
      return 1;
    }
    
    // 1. Try to find the level right after the most recently completed one
    const lastCompletedId = completedLevels[completedLevels.length - 1];
    const lastIdx = ALL_LEVELS_IN_ORDER.indexOf(lastCompletedId);
    if (lastIdx !== -1 && lastIdx + 1 < ALL_LEVELS_IN_ORDER.length) {
      const nextLevelId = ALL_LEVELS_IN_ORDER[lastIdx + 1];
      if (!completedLevels.includes(nextLevelId)) {
        return nextLevelId;
      }
    }

    // 2. Fallback: Find the first unlocked level that is not completed
    const firstUnlockedIncomplete = ALL_LEVELS_IN_ORDER.find(id => {
      const isUnlocked = id === 1 || id === 11 || id === 21 || id === 31 || id === 41 || unlockedLevels.includes(id);
      return isUnlocked && !completedLevels.includes(id);
    });

    if (firstUnlockedIncomplete !== undefined) {
      return firstUnlockedIncomplete;
    }

    // 3. Fallback: Find any incomplete level
    const firstIncomplete = ALL_LEVELS_IN_ORDER.find(id => !completedLevels.includes(id));
    if (firstIncomplete !== undefined) {
      return firstIncomplete;
    }

    // If literally everything is completed, go back to level 1
    return 1;
  };

  const getLevelNameAndCategory = (levelId: number): { name: string; category: string } => {
    // 1. Math block
    const lMath = LEVELS.find(l => l.id === levelId);
    if (lMath) return { name: lMath.title, category: "Math Numbers" };

    const lGeom = GEOMETRY_LEVELS.find(l => l.id === levelId);
    if (lGeom) return { name: lGeom.title, category: "Geometry" };

    const lToy = TOY_SORTING_LEVELS.find(l => l.id === levelId);
    if (lToy) return { name: lToy.title, category: "Toy Sorting" };

    const lPat = PATTERN_PLAY_LEVELS.find(l => l.id === levelId);
    if (lPat) return { name: lPat.title, category: "Patterns" };

    const lBig = BIG_LITTLE_LEVELS.find(l => l.id === levelId);
    if (lBig) return { name: lBig.title, category: "Comparisons" };

    // 2. English block
    const lEng = ENGLISH_LEVELS.find(l => l.id === levelId);
    if (lEng) return { name: lEng.title, category: "English" };

    // 3. Hindi block
    const lHin = HINDI_LEVELS.find(l => l.id === levelId);
    if (lHin) return { name: lHin.title, category: "Hindi" };

    // 4. Adventures block
    const lAdv = ADVENTURES_LEVELS.find(l => l.id === levelId);
    if (lAdv) return { name: lAdv.title, category: "Adventures" };

    // 5. Advanced block
    const lAdvc = ADVANCED_MODULES.find(l => l.levelId === levelId);
    if (lAdvc) return { name: lAdvc.title, category: "Advanced" };

    return { name: `Level ${levelId}`, category: "Learning Quest" };
  };

  const [isBadgesOpen, setIsBadgesOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [leaderboardLevelId, setLeaderboardLevelId] = useState<number | null>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    playSound('CLICK');
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        } else if ((document.documentElement as any).webkitRequestFullscreen) {
          await (document.documentElement as any).webkitRequestFullscreen();
        } else if ((document.documentElement as any).msRequestFullscreen) {
          await (document.documentElement as any).msRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen();
        } else if ((document as any).msExitFullscreen) {
          await (document as any).msExitFullscreen();
        }
      }
    } catch (err) {
      console.warn("Fullscreen toggle failed:", err);
    }
  };
  
  // Navigation states: 'GRID' for cards overview, 'MATH_SUBMODULES' for Mathematics, 'ENGLISH_SUBMODULES' for English, 'HINDI_SUBMODULES' for Hindi, 'ADVENTURES_SUBMODULES' for Adventures, 'LEVELS' when selecting a specific module
  const [viewMode, setViewMode] = useState<'GRID' | 'MATH_SUBMODULES' | 'ENGLISH_SUBMODULES' | 'HINDI_SUBMODULES' | 'ADVENTURES_SUBMODULES' | 'LEVELS'>('GRID');
  const [showDifficultyScreen, setShowDifficultyScreen] = useState<boolean>(false);
  const [hoveredDifficulty, setHoveredDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD' | null>(null);
  const [currentModule, setCurrentModule] = useState<'NUMBERS' | 'GEOMETRY' | 'TOY_SORTING' | 'PATTERN_PLAY' | 'BIG_LITTLE'>('NUMBERS');
  const [expandedSubmodule, setExpandedSubmodule] = useState<string | null>(null);
  const [dashboardTab, setDashboardTab] = useState<'CORE' | 'ADVANCED'>('CORE');
  
  // Interactive rotating greeting text state
  const [speechText, setSpeechText] = useState("Let’s play and learn today! 🎒");
  const [messageIndex, setMessageIndex] = useState(0);

  // Daily Surprise modal state
  const [showDailySurprise, setShowDailySurprise] = useState(false);
  const [surpriseRolling, setSurpriseRolling] = useState(false);
  const [surprisePrize, setSurprisePrize] = useState<{ xp: number; stars: number; title: string; text: string; icon: string } | null>(null);

  // Parent Gate state for Premium locks
  const [parentGateOpen, setParentGateOpen] = useState(false);
  const [parentGateQuest, setParentGateQuest] = useState({ a: 0, b: 0, answer: 0 });
  const [parentInput, setParentInput] = useState("");
  const [parentError, setParentError] = useState(false);
  const [premiumModalOpen, setPremiumModalOpen] = useState(false);
  const [selectedLockedTitle, setSelectedLockedTitle] = useState("");
  const [personalityRewardModalOpen, setPersonalityRewardModalOpen] = useState(false);

  // Island Completion Analytics
  const mathLevelsCount = 28;
  const mathCompletedCount = completedLevels.filter(id => id < 50).length;
  const isMathCompleted = mathCompletedCount >= mathLevelsCount;

  const englishLevelsCount = 6;
  const englishCompletedCount = completedLevels.filter(id => id >= 51 && id <= 56).length;
  const isEnglishCompleted = englishCompletedCount >= englishLevelsCount;

  const hindiLevelsCount = 6;
  const hindiCompletedCount = completedLevels.filter(id => id >= 61 && id <= 66).length;
  const isHindiCompleted = hindiCompletedCount >= hindiLevelsCount;

  const adventuresLevelsCount = 7;
  const adventuresCompletedCount = completedLevels.filter(id => id >= 71 && id <= 77).length;
  const isAdventuresCompleted = adventuresCompletedCount >= adventuresLevelsCount;

  const completedIslandsCount = 
    (isMathCompleted ? 1 : 0) + 
    (isEnglishCompleted ? 1 : 0) + 
    (isHindiCompleted ? 1 : 0) + 
    (isAdventuresCompleted ? 1 : 0);

  const areAllIslandsCompleted = completedIslandsCount === 4;

  // Auto celebration trigger
  useEffect(() => {
    if (areAllIslandsCompleted) {
      const alreadyPlayed = localStorage.getItem('personality_celebration_played');
      if (!alreadyPlayed) {
        localStorage.setItem('personality_celebration_played', 'true');
        playSound('CORRECT');
        triggerSideCannons(120);
        setTimeout(() => {
          triggerStaggeredFireworks(2500);
        }, 600);
      }
    } else {
      localStorage.removeItem('personality_celebration_played');
    }
  }, [areAllIslandsCompleted]);

  const { 
    playSound, 
    isMuted, 
    toggleMute, 
    isMusicPlaying, 
    toggleMusic, 
    masterVolume, 
    setMasterVolume, 
    musicVolume, 
    setMusicVolume 
  } = useSound();

  // Rotate Mascot sentences
  useEffect(() => {
    const messages = [
      "Let’s play and learn today! 🎒",
      "Ready for a fun adventure? 🌈",
      "Time to explore! 🚀",
      "You are doing amazing! 🌟",
      "Tap any world to start! 🧸",
      "Double tap me to style my outfit! 👑",
    ];

    const interval = setInterval(() => {
      setMessageIndex(prev => {
        const next = (prev + 1) % messages.length;
        setSpeechText(messages[next]);
        return next;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Soft mount greeting pop
  useEffect(() => {
    const timer = setTimeout(() => {
      playSound('CLICK');
    }, 800);
    return () => clearTimeout(timer);
  }, [playSound]);

  const handleLevelSelect = (levelId: number, isLocked: boolean) => {
    if (!isLocked) {
      playSound('CLICK');
      onStart(levelId);
    } else {
      playSound('WRONG');
    }
  };

  const handleModuleCardClick = (moduleId: typeof currentModule) => {
    playSound('POP');
    setCurrentModule(moduleId);
    setShowDifficultyScreen(true);
    setViewMode('LEVELS');
  };

  // Launch Parent Gate verification
  const triggerParentGate = (worldTitle: string) => {
    playSound('DRAG');
    const a = Math.floor(Math.random() * 5) + 4; // 4 to 8
    const b = Math.floor(Math.random() * 5) + 3; // 3 to 7
    setParentGateQuest({ a, b, answer: a + b });
    setParentInput("");
    setParentError(false);
    setSelectedLockedTitle(worldTitle);
    setParentGateOpen(true);
  };

  const verifyParentCheck = () => {
    if (parseInt(parentInput, 10) === parentGateQuest.answer) {
      playSound('CORRECT');
      setParentGateOpen(false);
      setPremiumModalOpen(true);
    } else {
      playSound('WRONG');
      setParentError(true);
      setTimeout(() => setParentError(false), 550);
    }
  };

  // Fast-Track Demo Unlock helper for Secret Personality Island
  const handleDemoUnlock = (e: React.MouseEvent) => {
    e.stopPropagation();
    playSound('CORRECT');
    
    // Auto-complete all requirements
    const allLevelIds = [
      1, 2, 3, 4, 5, 6, 7, 8, // Numbers
      11, 12, 13, 14, 15,     // Geometry
      21, 22, 23, 24, 25,     // Toy Sorting
      31, 32, 33, 34, 35,     // Pattern Play
      41, 42, 43, 44, 45,     // Big Little
      51, 52, 53, 54, 55, 56, // English Island
      61, 62, 63, 64, 65, 66, // Hindi Island
      71, 72, 73, 74, 75, 76, 77 // Fun Adventures
    ];

    if (onUpdateProfileFields) {
      onUpdateProfileFields({
        completedLevels: allLevelIds
      });
    }
  };

  // Roll the Daily Mystery Surprise Box!
  const rollSurprise = () => {
    if (surpriseRolling) return;
    playSound('DRAG');
    setSurpriseRolling(true);
    setSurprisePrize(null);
    setShowDailySurprise(true);

    setTimeout(() => {
      setSurpriseRolling(false);
      const prizes = [
        { xp: 40, stars: 15, title: "Golden Star Bundle! 🌟", text: "Yay! You found 15 sparkly golden stars & 40 XP!", icon: "🎁🌟" },
        { xp: 80, stars: 5, title: "Magic EXP Potion! ✨", text: "Gulp! Enjoy 80 magical experience adventure points!", icon: "🧪✨" },
        { xp: 50, stars: 20, title: "Cute Jungle Sticker! 🏆🦁", text: "Sweet! You claimed 20 gold stars & a magic habitat sticker!", icon: "🌴🦁" },
        { xp: 30, stars: 10, title: "Sweet Candy Box! 🍭🍬", text: "Yummy! You discovered 10 stars & 30 XP in the surprise bowl!", icon: "🍬🍭" }
      ];
      const rolled = prizes[Math.floor(Math.random() * prizes.length)];
      setSurprisePrize(rolled);
      playSound('CELEBRATE');
      if (onAwardReward) {
        onAwardReward(rolled.xp, rolled.stars);
      }
    }, 1500);
  };

  const progressToNext = (xp % XP_PER_LEVEL);

  // Active Modules Array for the premium Preschool Playground Grid
  const modulesData = [
    {
      id: 'NUMBERS' as const,
      emoji: '🌟',
      title: 'Math Adventure',
      subtitle: 'Counting & Numbers',
      color: 'from-amber-200 via-yellow-100 to-orange-200 border-amber-300 text-amber-950 shadow-amber-200/50',
      description: 'Learn to count, set match and explore values with playfood!',
      badge: 'Level 1-8',
      starsCount: completedLevels.filter(id => id <= 8).length,
      starsTotal: LEVELS.length,
    },
    {
      id: 'PATTERN_PLAY' as const,
      emoji: '🌈',
      title: 'Patterns World',
      subtitle: 'Rhythms & Music',
      color: 'from-teal-100 via-emerald-50 to-green-200 border-emerald-250 text-emerald-950 shadow-emerald-200/50',
      description: 'Repeat rhythmic tapping beats & construct colorful bridge series!',
      badge: 'Level 31-35',
      starsCount: completedLevels.filter(id => id >= 31 && id <= 35).length,
      starsTotal: PATTERN_PLAY_LEVELS.length,
    },
    {
      id: 'BIG_LITTLE' as const,
      emoji: '🧃',
      title: 'Measurement World',
      subtitle: 'Safaris & Size',
      color: 'from-sky-100 via-blue-50 to-indigo-200 border-blue-200 text-blue-950 shadow-blue-200/50',
      description: 'Compare heights, identify bigger animals & guide little ones!',
      badge: 'Level 41-45',
      starsCount: completedLevels.filter(id => id >= 41 && id <= 45).length,
      starsTotal: BIG_LITTLE_LEVELS.length,
    },
    {
      id: 'GEOMETRY' as const,
      emoji: '🔷',
      title: 'Geometry World',
      subtitle: 'Shapes & Blocks',
      color: 'from-pink-100 via-purple-50 to-pink-200 border-purple-200 text-purple-950 shadow-pink-200/50',
      description: 'Step into shape portals, fill structures & snap perfect matching blueprints!',
      badge: 'Level 11-15',
      starsCount: completedLevels.filter(id => id >= 11 && id <= 15).length,
      starsTotal: GEOMETRY_LEVELS.length,
    },
    {
      id: 'TOY_SORTING' as const,
      emoji: '🧸',
      title: 'Sorting World',
      subtitle: 'Organize & Match',
      color: 'from-rose-100 via-orange-50 to-yellow-250 border-orange-200 text-amber-950 shadow-orange-200/50',
      description: 'Divide toys, classify picnic treats & coordinate animal habitats!',
      badge: 'Level 21-25',
      starsCount: completedLevels.filter(id => id >= 21 && id <= 25).length,
      starsTotal: TOY_SORTING_LEVELS.length,
    },
  ];

  const lockedModulesData = [
    {
      id: 'ENGLISH_WORLD',
      emoji: '🔤',
      title: 'English World',
      subtitle: 'Phonics Stories',
      description: 'Trace uppercase & lowercase letters, build phonetic combos & play story sight games!',
      color: 'from-slate-100 via-zinc-100 to-slate-200 border-slate-300 text-slate-700 shadow-slate-100/40',
      badge: 'Locked',
    },
    {
      id: 'HINDI_WORLD',
      emoji: '🎨',
      title: 'Hindi World',
      subtitle: 'Akshar Sounds',
      description: 'Discover Hindi Swara, Vyanjana letters & simple words with live sound cards!',
      color: 'from-slate-100 via-zinc-100 to-slate-200 border-slate-300 text-slate-700 shadow-slate-100/40',
      badge: 'Locked',
    },
    {
      id: 'BRAIN_BOOST',
      emoji: '🧠',
      title: 'Brain Boost',
      subtitle: 'Memory puzzles',
      description: 'Exercise attention in logical visual matching matrices, timers & card flips!',
      color: 'from-slate-100 via-zinc-100 to-slate-250 border-slate-300 text-slate-700 shadow-slate-150/40',
      badge: 'Coming Soon',
    },
  ];

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-[#e0f2fe] via-[#fbcfe8]/20 to-[#fef08a]/20 flex flex-col items-center overflow-x-hidden selection:bg-brand-blue/20 pb-24 font-sans">
      
      {/* Animated Preschool Ambiance Elements */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {/* Floating Clouds */}
        <Cloud delay={0} top="8%" duration={120} />
        <Cloud delay={40} top="22%" duration={140} />
        <Cloud delay={80} top="45%" duration={110} />
        <Cloud delay={20} top="65%" duration={160} />
        <Cloud delay={60} top="80%" duration={130} />
        
        {/* Fluttering Butterflies */}
        <Butterfly delay={1} left="6%" top="32%" />
        <Butterfly delay={6} left="88%" top="18%" />
        <Butterfly delay={12} left="45%" top="52%" />
        <Butterfly delay={3} left="14%" top="68%" />
        <Butterfly delay={9} left="82%" top="75%" />

        {/* Twinkling Kids Stars */}
        <StarElement delay={0.2} left="15%" top="12%" sizeClass="text-2xl sm:text-3xl" />
        <StarElement delay={1.5} left="78%" top="10%" sizeClass="text-xl sm:text-2xl" />
        <StarElement delay={0.8} left="28%" top="48%" sizeClass="text-lg" />
        <StarElement delay={2.3} left="85%" top="40%" sizeClass="text-2xl" />
        <StarElement delay={1.1} left="4%" top="70%" sizeClass="text-xl" />
        <StarElement delay={3.1} left="80%" top="82%" sizeClass="text-2xl md:text-3xl" />
        <StarElement delay={0.5} left="52%" top="28%" sizeClass="text-lg" />

        {/* Oscillating Playful School Emojis */}
        <DecorativeElement emoji="🌈" delay={0.5} left="4%" top="18%" duration={8} sizeClass="text-4xl md:text-5xl opacity-20" />
        <DecorativeElement emoji="✏️" delay={1.2} left="82%" top="30%" duration={5} sizeClass="text-2xl md:text-3xl opacity-25" />
        <DecorativeElement emoji="📚" delay={2.5} left="12%" top="58%" duration={7} sizeClass="text-3xl opacity-20" />
        <DecorativeElement emoji="🎨" delay={1.8} left="89%" top="60%" duration={6} sizeClass="text-3xl opacity-25" />
        <DecorativeElement emoji="🍎" delay={3.0} left="48%" top="85%" duration={6.5} sizeClass="text-2xl opacity-20" />

        {/* Cute floor flora */}
        <SwayingPlant emoji="🌴" left="1%" bottom="4%" delay={0.2} />
        <SwayingPlant emoji="🌿" left="12%" bottom="1%" delay={1.8} />
        <SwayingPlant emoji="🌳" left="89%" bottom="3%" delay={1.1} />
        <SwayingPlant emoji="🌸" left="81%" bottom="1%" delay={0.5} />
      </div>

      {/* Top Banner Status Bar (Kid-Friendly / Parental Peace of Mind) */}
      <div className="fixed top-0 inset-x-0 z-50 bg-white/85 backdrop-blur-xl border-b-4 border-slate-100/70 px-6 sm:px-8 h-20 sm:h-[92px] lg:h-[112px] flex items-center shadow-sm">
        <div className="max-w-6xl mx-auto flex justify-between items-center gap-4 w-full">
          
          {/* Level Badge / XP progress */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 md:gap-4">
            {/* BrainArena BRAND LOGO (Primary Focus) */}
            <div 
              onClick={() => { playSound('CLICK'); setViewMode('GRID'); }}
              className="flex items-center gap-2 cursor-pointer group select-none mr-2 sm:mr-4 h-full"
              title="Go to Subject Map"
            >
              <img 
                src={brainArenaLogo} 
                alt="BrainArena Logo" 
                className="w-[50px] h-[50px] sm:w-[60px] sm:h-[60px] lg:w-[70px] lg:h-[70px] object-contain shrink-0 transition-transform group-hover:scale-105 duration-300 mix-blend-multiply"
                referrerPolicy="no-referrer"
              />
              <span className="font-display text-xl sm:text-2xl md:text-3xl font-black tracking-tight flex items-center select-none leading-none h-full group-hover:scale-105 transition-transform duration-300">
                <span className="text-[#2e1065]">Brain</span>
                <span className="bg-gradient-to-r from-[#7A4DFF] to-[#FF6FAF] bg-clip-text text-transparent">Arena</span>
              </span>
            </div>

            <motion.div 
              whileHover={{ scale: 1.05 }}
              onClick={() => { playSound('CLICK'); setShowCustomizer(true); }}
              className="relative cursor-pointer"
            >
              <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-[#3b82f6] to-[#06b6d4] rounded-[1rem] flex items-center justify-center text-xl md:text-2xl font-display font-black text-white shadow-md border-2 border-white ring-4 ring-blue-500/10">
                {playerLevel}
              </div>
              <div className="absolute -bottom-1 -right-1 bg-[#fbbf24] px-1.5 py-0.5 rounded-full text-[7px] md:text-[8px] font-black text-amber-950 border-2 border-white shadow-sm">LVL</div>
            </motion.div>
            <div className="hidden sm:block">
              <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1 select-none">EXP POINT PATH</div>
              <div className="w-28 md:w-44 h-3 bg-slate-100/80 rounded-full overflow-hidden border-2 border-white shadow-inner">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progressToNext}%` }}
                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 shadow-[0_0_10px_rgba(30,144,255,0.4)]" 
                />
              </div>
            </div>
          </div>

          {/* Difficulty & Stars / Badges Counter */}
          <div className="flex gap-2 md:gap-4 items-center">
            
            {/* Quick Mute Mode Trigger */}
            <div className="flex bg-slate-100/70 p-1 rounded-2xl border-2 border-white/60 shadow-inner scale-80 md:scale-100">
              {(['EASY', 'MEDIUM', 'HARD'] as const).map((diff) => {
                const colors = {
                  EASY: 'text-[#10b981] bg-white shadow-emerald-100',
                  MEDIUM: 'text-[#f59e0b] bg-white shadow-amber-100',
                  HARD: 'text-[#ef4444] bg-white shadow-rose-100'
                };
                return (
                  <button
                    key={diff}
                    onClick={() => { playSound('CLICK'); onSetDifficulty?.(diff); }}
                    className={`px-3 py-1 rounded-xl text-[9px] font-black transition-all ${
                      difficulty === diff 
                        ? `${colors[diff]} shadow-md scale-103` 
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    {diff}
                  </button>
                );
              })}
            </div>

            {/* Customizer */}
            <motion.button 
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { playSound('CLICK'); setShowCustomizer(true); }}
              className="flex items-center gap-1.5 bg-sky-150/10 hover:bg-sky-50 px-3 py-2 rounded-2xl border-2 border-sky-400/20 transition-all cursor-pointer bg-white"
            >
              <UserCircle className="w-5 h-5 text-sky-500" />
              <span className="hidden sm:inline font-display font-black text-sky-500 text-xs uppercase">Style</span>
            </motion.button>

            {/* Badges */}
            <motion.button 
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { playSound('POP'); setIsBadgesOpen(true); }}
              className="flex items-center gap-1.5 bg-pink-150/10 hover:bg-pink-50 px-3 py-2 rounded-2xl border-2 border-pink-400/20 transition-all cursor-pointer bg-white"
            >
              <Sticker className="w-5 h-5 text-pink-500" />
              <span className="font-display font-black text-pink-500 text-sm md:text-base">{badges.length}</span>
            </motion.button>

            {/* Audio Settings Slider Panel Button */}
            <motion.button 
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { playSound('POP'); setIsSettingsOpen(true); }}
              className="flex items-center gap-1.5 bg-purple-50 hover:bg-purple-100/60 px-3 py-2 rounded-2xl border-2 border-purple-400/20 transition-all cursor-pointer bg-white"
            >
              <Settings className="w-5 h-5 text-purple-600 animate-[spin_10s_linear_infinite]" />
              <span className="hidden sm:inline font-display font-black text-purple-600 text-xs uppercase font-sans">Settings</span>
            </motion.button>

            {/* Quick Mute Toggle Button */}
            <motion.button 
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                toggleMute();
                if (isMuted) {
                  setTimeout(() => {
                    try { playSound('CLICK'); } catch (err) {}
                  }, 50);
                }
              }}
              className="flex items-center justify-center bg-purple-50 hover:bg-purple-100/60 p-2 sm:p-2.5 rounded-2xl border-2 border-purple-400/20 transition-all cursor-pointer bg-white"
              title={isMuted ? "Unmute sounds" : "Mute sounds"}
              aria-label={isMuted ? "Unmute sounds" : "Mute sounds"}
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-rose-500 animate-pulse" />
              ) : (
                <Volume2 className="w-5 h-5 text-purple-600" />
              )}
            </motion.button>

            {/* Global Fullscreen Toggle Button */}
            <motion.button 
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleFullscreen}
              className="flex items-center gap-1.5 bg-orange-50 hover:bg-orange-100/60 px-3 py-2 rounded-2xl border-2 border-orange-400/20 transition-all cursor-pointer bg-white"
              title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
            >
              {isFullscreen ? (
                <Minimize className="w-5 h-5 text-orange-500 animate-pulse" />
              ) : (
                <Maximize className="w-5 h-5 text-orange-500" />
              )}
              <span className="hidden sm:inline font-display font-black text-orange-600 text-xs uppercase font-sans">
                {isFullscreen ? "Exit Full" : "Fullscreen"}
              </span>
            </motion.button>

            {/* Stars */}
            <div className="flex items-center gap-1.5 bg-[#fef08a] px-3.5 py-2 rounded-2xl border-2 border-[#fde047] shadow-sm">
              <Star className="w-5 h-5 fill-[#eab308] text-[#eab308] animate-pulse" />
              <span className="font-display font-black text-amber-950 text-sm md:text-base">{stars}</span>
            </div>

            {/* Days Streak */}
            <div className="hidden md:flex items-center gap-2 bg-emerald-100/60 px-4 py-2 rounded-2xl border-2 border-emerald-400/20">
              <Gift className="w-5 h-5 text-emerald-600" />
              <span className="font-display font-black text-emerald-700 text-sm">{streak} Day Streak</span>
            </div>
          </div>

        </div>
      </div>

      <div className="relative z-10 w-full pt-[92px] sm:pt-[104px] lg:pt-[124px]">
        
        {/* VIEW 1: THE PLAYGROUND GRID METHOD */}
        {viewMode === 'GRID' && (
          <div className="flex flex-col items-center w-full px-4 max-w-6xl mx-auto">
            
            {/* Mascot Greeting Area & speech bubble */}
            <div className="flex flex-col items-center select-none text-center mt-3 mb-8 sm:mb-10">
              <motion.div
                animate={{ 
                  y: [0, -10, 0],
                  scaleY: [1, 1.05, 0.96, 1],
                  scaleX: [1, 0.96, 1.05, 1],
                }}
                transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
                onClick={() => { playSound('POP'); setShowCustomizer(true); }}
                className="relative cursor-pointer group active:scale-95 transition-transform"
              >
                <Mascot customization={customization} size="lg" />
                <motion.span 
                  animate={{ rotate: [0, -25, 25, -25, 0] }}
                  transition={{ repeat: Infinity, duration: 2, repeatDelay: 1.5 }}
                  className="absolute -top-4 -right-1.5 text-4xl"
                >
                  👋
                </motion.span>
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-slate-900/40 text-white font-black text-[8px] px-2.5 py-0.5 rounded-full uppercase scale-0 group-hover:scale-100 transition-transform tracking-widest">
                  Outfit
                </div>
              </motion.div>
 
               {/* Magical Speech Bubble with bounce */}
              <motion.div 
                key={messageIndex}
                initial={{ scale: 0.8, opacity: 0, y: 15 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                className="relative mt-5 bg-white/95 backdrop-blur-md px-6 sm:px-8 py-4 rounded-[2rem] shadow-xl border-4 border-white max-w-sm sm:max-w-md shadow-pink-200/40"
              >
                {/* Speech Bubble Tail */}
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 border-[10px] border-transparent border-b-white" />
                <div className="absolute -top-[20px] left-1/2 -translate-x-1/2 border-[10px] border-transparent" />
                
                <p className="text-[#3b82f6] font-display font-black text-sm sm:text-base tracking-wide flex items-center justify-center gap-2">
                  <span>✨</span> {speechText} <span>✨</span>
                </p>
              </motion.div>
 
              <h1 className="mt-6 text-3xl sm:text-4xl md:text-5xl lg:text-3xl font-display font-black text-slate-800 drop-shadow-sm tracking-tight leading-none uppercase text-center max-w-3xl">
                Magical <span className="text-[#ec4899] drop-shadow-[0_2px_4px_rgba(236,72,153,0.15)]">Learning</span> Playground
              </h1>
              <p className="mt-2 text-slate-400 font-display font-bold text-xs sm:text-sm md:text-xs uppercase tracking-[0.2em]">TAP ANY SUBJECT TO START YOUR JOURNEY!</p>
              
              {/* Daily Star Goal Tracker */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="mt-5 w-full flex justify-center"
              >
                <DailyGoalTracker currentStars={stars} xp={xp} onAwardReward={onAwardReward} />
              </motion.div>

              {/* STUNNING CONTINUE LEARNING CTA ROADMAP CARD */}
              {(() => {
                const nextLvlId = getContinueLevelId();
                const info = getLevelNameAndCategory(nextLvlId);
                const isResume = completedLevels.length > 0;
                
                return (
                  <motion.div
                    initial={{ opacity: 0, y: 15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.18 }}
                    className="w-full max-w-md mt-6 select-none"
                  >
                    <motion.button
                      id="continue-learning-btn"
                      whileHover={{ scale: 1.04, boxShadow: "0 20px 30px -5px rgba(16, 185, 129, 0.28)" }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        playSound('CELEBRATE');
                        onStart(nextLvlId);
                      }}
                      className="w-full relative overflow-hidden bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-600 text-white rounded-[2rem] p-5 shadow-xl border-4 border-white flex items-center justify-between gap-4 group cursor-pointer"
                    >
                      {/* Active glowing or shine effect */}
                      <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                      <div className="absolute -right-8 -top-8 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform duration-500" />
                      
                      <div className="flex items-center gap-4 text-left z-10">
                        {/* Animated bounce rocket icon */}
                        <div className="w-12 h-12 bg-white/20 rounded-[1.2rem] flex items-center justify-center text-2xl shadow-inner shrink-0 group-hover:animate-bounce">
                          🚀
                        </div>
                        <div>
                          <div className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-[#f0fdf4] opacity-90 flex items-center gap-1">
                            <span className="inline-block w-2 h-2 rounded-full bg-emerald-300 animate-ping" />
                            {isResume ? "Continue Learning" : "Start Learning"} • {info.category}
                          </div>
                          <h2 className="text-base sm:text-lg font-display font-black text-white leading-tight mt-0.5">
                            {info.name}
                          </h2>
                          <p className="text-[9px] sm:text-[10px] text-white/80 font-bold tracking-wide uppercase mt-1">
                            {isResume ? "Jump right back in where you left off!" : "Begin your magical math adventure!"}
                          </p>
                        </div>
                      </div>
                      
                      {/* Rounded play button badge */}
                      <div className="w-10 h-10 rounded-full bg-white text-emerald-600 flex items-center justify-center font-bold text-lg shadow-md group-hover:scale-110 group-hover:bg-[#f0fdf4] transition-all shrink-0">
                        ▶
                      </div>
                    </motion.button>
                  </motion.div>
                );
              })()}
              
              {/* Premium Dual Tab Switcher */}
              <div className="mt-5 bg-slate-100 p-1.5 rounded-full flex gap-1 shadow-inner border border-slate-200 w-full max-w-md select-none">
                <button
                  onClick={() => { playSound('POP'); setDashboardTab('CORE'); }}
                  className={`flex-1 py-3 px-4 rounded-full font-display font-black text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer ${
                    dashboardTab === 'CORE' 
                      ? 'bg-white text-indigo-700 shadow-md ring-1 ring-slate-100' 
                      : 'text-slate-450 hover:text-slate-700'
                  }`}
                >
                  <span>🎒</span> Core Journeys
                </button>
                <button
                  onClick={() => { playSound('POP'); setDashboardTab('ADVANCED'); }}
                  className={`flex-1 py-3 px-4 rounded-full font-display font-black text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer ${
                    dashboardTab === 'ADVANCED' 
                      ? 'bg-gradient-to-r from-indigo-505 to-purple-505 bg-indigo-600 text-white shadow-md' 
                      : 'text-slate-450 hover:text-slate-700'
                  }`}
                >
                  <span>🌟</span> Advanced Growth
                </button>
              </div>

            </div>

            {/* CONDITIONAL ECOSYSTEM RENDER GRID */}
            {dashboardTab === 'ADVANCED' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-5xl px-2">
                {ADVANCED_MODULES.map((mod, idx) => {
                  const subStars = completedLevels.includes(mod.levelId) ? (levelStars[mod.levelId] || 3) : 0;
                  return (
                    <motion.div
                      key={mod.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.04 }}
                      whileHover={{ 
                        scale: 1.04, 
                        y: -5,
                        boxShadow: '0 20px 35px -10px rgba(99,102,241,0.18)'
                      }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        playSound('POP');
                        onStart(mod.levelId);
                      }}
                      className={`relative cursor-pointer rounded-[2.5rem] bg-gradient-to-br ${mod.color} border-4 border-white p-7 flex flex-col justify-between min-h-[22rem] shadow-xl overflow-hidden group select-none`}
                    >
                      <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                      <div className="absolute -bottom-10 -right-10 w-24 h-24 bg-white/20 rounded-full blur-lg pointer-events-none" />
                      
                      <div className="flex justify-between items-start">
                        <span className={`border px-2.5 py-1 rounded-full text-[8px] sm:text-[9px] font-sans font-black uppercase ${mod.badgeColor} tracking-wider`}>
                          ★ {mod.title}
                        </span>
                        
                        <div className="flex items-center gap-0.5">
                          {[...Array(3)].map((_, i) => (
                            <Star 
                              key={`star-adv-${mod.id}-${i}`}
                              className={`w-3.5 h-3.5 ${i < subStars ? 'fill-yellow-405 text-yellow-500' : 'text-slate-205'}`}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="my-4 flex items-center justify-center">
                        <motion.span
                          animate={{ y: [0, -4, 0] }}
                          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                          className="text-7xl select-none group-hover:scale-115 group-hover:rotate-6 transition-transform block"
                        >
                          {mod.emoji}
                        </motion.span>
                      </div>

                      <div className="z-10 text-left">
                        <h3 className="text-lg sm:text-xl font-display font-black leading-none uppercase text-slate-800">
                          {mod.title}
                        </h3>
                        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mt-1.5">{mod.subtitle}</p>
                        <p className="text-[10px] text-slate-500 font-semibold leading-relaxed mt-3 opacity-95 line-clamp-3">
                          {mod.description}
                        </p>
                      </div>

                      <div className="absolute bottom-4 right-4 bg-white/95 text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border border-slate-100 shadow-sm opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300 scale-95 flex items-center gap-1 text-slate-700">
                        Explore Quest 🚀
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              // MAIN MAIN MODULE CARDS GRID - 4 SUBJECTS
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 w-full max-w-4xl px-4">
              
              {/* MATHEMATICS (ACTIVE) */}
              <motion.div
                whileHover={{ 
                  scale: 1.04, 
                  y: -6,
                  boxShadow: '0 20px 30px -10px rgba(251,191,36,0.2)'
                }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  playSound('POP');
                  setViewMode('MATH_SUBMODULES');
                }}
                className="relative cursor-pointer rounded-[2rem] bg-gradient-to-br from-amber-200 via-yellow-105 to-orange-200 border-4 md:border-6 border-white p-5 sm:p-6 flex flex-col justify-between min-h-[19rem] sm:min-h-[20rem] shadow-xl overflow-hidden group select-none transition-shadow"
              >
                <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none" />
                
                <div className="flex justify-between items-start">
                  <span className="bg-yellow-500/10 text-amber-800 border border-yellow-300 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                    ⭐ PRIMARY SUBJECT
                  </span>
                  
                  <div className="flex items-center gap-1 bg-white/90 px-2.5 py-0.5 rounded-full border border-yellow-200/50 shadow-sm">
                    <Star className="w-3.5 h-3.5 fill-[#eab308] text-[#eab308]" />
                    <span className="font-display font-black text-xs text-amber-950">
                      {completedLevels.length}/28 Quests
                    </span>
                  </div>
                </div>

                <div className="my-2 flex items-center justify-center">
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="text-6xl sm:text-7xl drop-shadow-md select-none group-hover:rotate-6 transition-transform"
                  >
                    🔢
                  </motion.div>
                </div>

                <div className="mt-1 text-center md:text-left z-10">
                  <h3 className="text-xl sm:text-2xl font-display font-black leading-none uppercase text-amber-955">
                    Mathematics
                  </h3>
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-amber-700/80 mt-1">
                    Playful Learning Universe
                  </h4>
                  <p className="text-[11px] text-amber-900/80 font-semibold leading-relaxed mt-2 opacity-90 line-clamp-3">
                    Explore Geometry & Spatial Awareness, Sorting & Classification, Patterns & Logic, and Measurement & Comparison inside our highly interactive gamified math world!
                  </p>
                </div>

                <div className="absolute bottom-4 right-4 bg-white/95 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border border-slate-100 shadow-sm opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300 scale-90 flex items-center gap-1.5 text-amber-955">
                  Step Inside 🚀
                </div>
              </motion.div>

              {/* ENGLISH / LANGUAGE (UNLOCKED) */}
              <motion.div
                whileHover={{ 
                  scale: 1.04, 
                  y: -6,
                  boxShadow: '0 20px 30px -10px rgba(168,85,247,0.2)'
                }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  playSound('POP');
                  setViewMode('ENGLISH_SUBMODULES');
                }}
                className="relative cursor-pointer rounded-[2rem] bg-gradient-to-br from-[#e0e7ff] via-[#fdf2f8] to-[#fce7f3] border-4 md:border-6 border-white p-5 sm:p-6 flex flex-col justify-between min-h-[19rem] sm:min-h-[20rem] shadow-xl overflow-hidden group select-none transition-shadow"
              >
                <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none" />
                
                <div className="flex justify-between items-start">
                  <span className="bg-[#a855f7]/15 text-[#6b21a8] border border-[#d8b4fe]/50 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                    🌸 LANGUAGE & SOUNDS
                  </span>
                  
                  <div className="flex items-center gap-1 bg-white/90 px-2.5 py-0.5 rounded-full border border-purple-200 shadow-sm">
                    <Star className="w-3.5 h-3.5 fill-[#a855f7] text-[#a855f7]" />
                    <span className="font-display font-black text-xs text-purple-950">
                      {completedLevels.filter(id => id >= 51 && id <= 56).length}/6 Quests
                    </span>
                  </div>
                </div>

                <div className="my-2 flex items-center justify-center">
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="text-6xl sm:text-7xl drop-shadow-md select-none group-hover:rotate-6 transition-transform"
                  >
                    🗣️
                  </motion.div>
                </div>

                <div className="mt-1 text-center md:text-left z-10">
                  <h3 className="text-xl sm:text-2xl font-display font-black leading-none uppercase text-purple-955">
                    English Island
                  </h3>
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-purple-700 mt-1">
                    Playful Phonics & Speaking Ecosystem
                  </h4>
                  <p className="text-[11px] text-[#581c87]/80 font-semibold leading-relaxed mt-2 opacity-90 line-clamp-3">
                    Unleash speaking confidence, phonics, story sequencing, letter recognition, tracing, and coordination skills!
                  </p>
                </div>

                <div className="absolute bottom-4 right-4 bg-white/95 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border border-slate-100 shadow-sm opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300 scale-90 flex items-center gap-1.5 text-purple-955">
                  Step Inside 🚀
                </div>
              </motion.div>

              {/* HINDI / REGIONAL (UNLOCKED) */}
              <motion.div
                whileHover={{ 
                  scale: 1.04, 
                  y: -6,
                  boxShadow: '0 20px 30px -10px rgba(249,115,22,0.2)'
                }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  playSound('POP');
                  setViewMode('HINDI_SUBMODULES');
                }}
                className="relative cursor-pointer rounded-[2rem] bg-gradient-to-br from-[#ffedd5] via-[#fffbeb] to-[#fee2e2] border-4 md:border-6 border-white p-5 sm:p-6 flex flex-col justify-between min-h-[19rem] sm:min-h-[20rem] shadow-xl overflow-hidden group select-none transition-shadow"
              >
                <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none" />
                
                <div className="flex justify-between items-start">
                  <span className="bg-orange-500/15 text-orange-700 border border-orange-200/50 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                    🌸 हिन्दी वर्णमाला और बोल
                  </span>
                  
                  <div className="flex items-center gap-1 bg-white/90 px-2.5 py-0.5 rounded-full border border-orange-200 shadow-sm">
                    <Star className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
                    <span className="font-display font-black text-xs text-orange-950">
                      {completedLevels.filter(id => id >= 61 && id <= 66).length}/6 Quests
                    </span>
                  </div>
                </div>

                <div className="my-2 flex items-center justify-center">
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="text-6xl sm:text-7xl drop-shadow-md select-none group-hover:rotate-6 transition-transform"
                  >
                    📝
                  </motion.div>
                </div>

                <div className="mt-1 text-center md:text-left z-10">
                  <h3 className="text-xl sm:text-2xl font-display font-black leading-none uppercase text-orange-955">
                    Hindi Island
                  </h3>
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-orange-700 mt-1">
                    खेल-खेल में स्वर और व्यंजन भाषा जगत
                  </h4>
                  <p className="text-[11px] text-orange-950/80 font-semibold leading-relaxed mt-2 opacity-90 line-clamp-3">
                    मस्कट के पीछे बोलना, गुब्बारे फोड़ना, अक्षरों का अनुरेखण, और आकर्षक हिंदी कहानियों का सफ़र!
                  </p>
                </div>

                <div className="absolute bottom-4 right-4 bg-white/95 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border border-slate-100 shadow-sm opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300 scale-90 flex items-center gap-1.5 text-orange-955">
                  अन्दर चलें 🚀
                </div>
              </motion.div>

              {/* FUN LEARNING ADVENTURES (UNLOCKED) */}
              <motion.div
                whileHover={{ 
                  scale: 1.04, 
                  y: -6,
                  boxShadow: '0 20px 30px -10px rgba(168,85,247,0.2)'
                }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  playSound('POP');
                  setViewMode('ADVENTURES_SUBMODULES');
                }}
                className="relative cursor-pointer rounded-[2rem] bg-gradient-to-br from-[#fdf2f8] via-[#f5f3ff] to-[#ecfeff] border-4 md:border-6 border-white p-5 sm:p-6 flex flex-col justify-between min-h-[19rem] sm:min-h-[20rem] shadow-xl overflow-hidden group select-none transition-shadow"
              >
                <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none" />
                
                <div className="flex justify-between items-start">
                  <span className="bg-fuchsia-500/15 text-fuchsia-700 border border-fuchsia-200/50 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                    🔮 Magical Adventures
                  </span>
                  
                  <div className="flex items-center gap-1 bg-white/90 px-2.5 py-0.5 rounded-full border border-fuchsia-200 shadow-sm">
                    <Star className="w-3.5 h-3.5 fill-fuchsia-500 text-fuchsia-500" />
                    <span className="font-display font-black text-xs text-fuchsia-950">
                      {completedLevels.filter(id => id >= 71 && id <= 77).length}/7 Quests
                    </span>
                  </div>
                </div>

                <div className="my-2 flex items-center justify-center">
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="text-6xl sm:text-7xl drop-shadow-md select-none group-hover:rotate-6 transition-transform"
                  >
                    🔮
                  </motion.div>
                </div>

                <div className="mt-1 text-center md:text-left z-10">
                  <h3 className="text-xl sm:text-2xl font-display font-black leading-none uppercase text-fuchsia-955">
                    Fun Adventures
                  </h3>
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-fuchsia-700 mt-1">
                    Talking Cards, Storybooks & Sandbox
                  </h4>
                  <p className="text-[11px] text-fuchsia-950/80 font-semibold leading-relaxed mt-2 opacity-90 line-clamp-3">
                    Play interactive Pixar storybooks, save musical creatures, match memory trees, and design your own miniature toy city!
                  </p>
                </div>

                <div className="absolute bottom-4 right-4 bg-white/95 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border border-slate-100 shadow-sm opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300 scale-90 flex items-center gap-1.5 text-fuchsia-955">
                  Play Sandbox 🎲
                </div>
              </motion.div>


              {/* PERSONALITY DEVELOPMENT (REDESIGNED) */}
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (areAllIslandsCompleted) {
                    playSound('POP');
                    setPersonalityRewardModalOpen(true);
                  } else {
                    playSound('DRAG'); // Play funny alert
                  }
                }}
                className={`relative cursor-pointer rounded-[2.5rem] p-8 flex flex-col justify-between min-h-[25rem] overflow-hidden group select-none transition-all duration-300 border-4 ${
                  areAllIslandsCompleted 
                    ? 'bg-gradient-to-br from-[#fafaf9] via-amber-100/60 to-purple-100 border-[#fbbf24] shadow-[0_15px_30px_-5px_rgba(251,191,36,0.3),_0_0_30px_10px_rgba(168,85,247,0.15)] hover:shadow-[0_20px_40px_-5px_rgba(251,191,36,0.4),_0_0_35px_15px_rgba(168,85,247,0.25)] animate-pulse-subtle' 
                    : 'bg-gradient-to-br from-slate-900 via-[#1e1b4b] to-slate-950 border-slate-800 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5),_0_0_20px_rgba(168,85,247,0.1)] hover:border-purple-900/60'
                }`}
              >
                {/* Subtle glow animation around the card for locked state */}
                {!areAllIslandsCompleted && (
                  <div className="absolute inset-0 bg-purple-500/[0.04] mix-blend-color-dodge animate-pulse rounded-[2.5rem] pointer-events-none" />
                )}

                {/* Card Header */}
                <div className="flex justify-between items-start z-10">
                  <span className={`py-1 px-3 border rounded-full text-[9px] font-black tracking-widest uppercase flex items-center gap-1 ${
                    areAllIslandsCompleted 
                      ? 'bg-amber-100 border-amber-300 text-amber-700' 
                      : 'bg-purple-950/70 border-purple-800/50 text-purple-300'
                  }`}>
                    {areAllIslandsCompleted ? '✨ GRADUATION QUEST' : '🔒 GRAND LOCK'}
                  </span>
                  
                  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-black uppercase tracking-wider ${
                    areAllIslandsCompleted 
                      ? 'bg-amber-400 border-amber-500 text-amber-950 shadow-inner' 
                      : 'bg-slate-900/80 border-slate-800 text-slate-300'
                  }`}>
                    {areAllIslandsCompleted ? '🎉 UNLOCKED' : `${completedIslandsCount}/4 Islands Complete`}
                  </div>
                </div>

                {/* Middle Interactive Emoji */}
                <div className="my-6 flex items-center justify-center z-10">
                  {areAllIslandsCompleted ? (
                    <motion.div
                      animate={{ 
                        scale: [1, 1.1, 1],
                        rotate: [0, -8, 8, 0],
                        y: [0, -8, 0]
                      }}
                      transition={{ 
                        repeat: Infinity, 
                        duration: 3, 
                        ease: "easeInOut" 
                      }}
                      className="text-8xl drop-shadow-[0_10px_20px_rgba(234,179,8,0.4)] select-none text-center"
                    >
                      👑
                    </motion.div>
                  ) : (
                    <motion.div
                      animate={{ 
                        y: [0, -4, 0],
                        scale: [1, 1.02, 1]
                      }}
                      transition={{ 
                        repeat: Infinity, 
                        duration: 4, 
                        ease: "easeInOut" 
                      }}
                      className="text-7xl opacity-95 drop-shadow-[0_5px_15px_rgba(168,85,247,0.3)] select-none text-center"
                    >
                      🔮
                    </motion.div>
                  )}
                </div>

                {/* Card Title & Subtitle */}
                <div className="mt-2 text-center md:text-left z-10 flex flex-col justify-start">
                  <h3 className={`text-2xl font-display font-black leading-none uppercase ${
                    areAllIslandsCompleted ? 'text-amber-950' : 'text-slate-100'
                  }`}>
                    {areAllIslandsCompleted ? "🔓 Secret Personality Island" : "🔒 Secret Personality Island"}
                  </h3>
                  <p className={`text-[11px] font-semibold leading-relaxed mt-2 opacity-90 ${
                    areAllIslandsCompleted ? 'text-amber-900/95 font-bold' : 'text-slate-300/85'
                  }`}>
                    {areAllIslandsCompleted 
                      ? "Ready to Discover Your Personality!"
                      : "Complete all learning islands to unlock your special personality adventure."}
                  </p>

                  {/* CORE CONTENT LAYOUT */}
                  {areAllIslandsCompleted ? (
                    <div className="mt-4 flex flex-col items-stretch">
                      <div className="bg-amber-400/10 border-2 border-amber-400/30 rounded-2xl p-4 text-center">
                        <p className="text-[11px] font-black text-amber-950 uppercase tracking-wider mb-2">🎉 YOUR GRADUATE REWARDS ARE READY 🎉</p>
                        <p className="text-[10px] font-bold text-amber-900/80">You've successfully cleared all islands! Touch here to meet your animal companion, check your special EQ profile, and claim your custom graduation badge.</p>
                      </div>
                      
                      <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          playSound('POP');
                          setPersonalityRewardModalOpen(true);
                        }}
                        className="mt-4 bg-gradient-to-r from-amber-500 via-purple-600 to-pink-500 p-4 rounded-2xl border-b-4 border-pink-700 text-white font-sans font-black uppercase text-xs tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                      >
                        Discover Your Personality! ✨
                      </motion.button>
                    </div>
                  ) : (
                    /* LOCKED STATE: PROGRESS CHECKBOXES AND REWARD REVIEWS */
                    <div className="flex flex-col gap-3 mt-4 text-left">
                      {/* Progress checklist */}
                      <div className="bg-slate-950/40 border border-slate-800/60 rounded-2xl p-4 text-left space-y-1.5 font-sans font-bold text-[11px]">
                        <div className="text-purple-400 uppercase tracking-widest text-[9px] mb-1 font-black">Learning Island Progress</div>
                        
                        <div className="flex items-center gap-2.5">
                          <span className={isMathCompleted ? "text-emerald-400 text-sm font-bold" : "text-slate-500 text-sm font-bold"}>
                            {isMathCompleted ? "☑" : "□"}
                          </span>
                          <span className={isMathCompleted ? "text-slate-405 line-through opacity-60" : "text-slate-205"}>
                            Mathematics <span className="font-mono text-[9px] text-slate-400">({mathCompletedCount}/{mathLevelsCount})</span>
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2.5">
                          <span className={isEnglishCompleted ? "text-emerald-400 text-sm font-bold" : "text-slate-500 text-sm font-bold"}>
                            {isEnglishCompleted ? "☑" : "□"}
                          </span>
                          <span className={isEnglishCompleted ? "text-slate-405 line-through opacity-60" : "text-slate-205"}>
                            English Island <span className="font-mono text-[9px] text-slate-400">({englishCompletedCount}/{englishLevelsCount})</span>
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2.5">
                          <span className={isHindiCompleted ? "text-emerald-400 text-sm font-bold" : "text-slate-500 text-sm font-bold"}>
                            {isHindiCompleted ? "☑" : "□"}
                          </span>
                          <span className={isHindiCompleted ? "text-slate-405 line-through opacity-60" : "text-slate-205"}>
                            Hindi Island <span className="font-mono text-[9px] text-slate-400">({hindiCompletedCount}/{hindiLevelsCount})</span>
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2.5">
                          <span className={isAdventuresCompleted ? "text-emerald-400 text-sm font-bold" : "text-slate-500 text-sm font-bold"}>
                            {isAdventuresCompleted ? "☑" : "□"}
                          </span>
                          <span className={isAdventuresCompleted ? "text-slate-405 line-through opacity-60" : "text-slate-205"}>
                            Fun Adventures <span className="font-mono text-[9px] text-slate-400">({adventuresCompletedCount}/{adventuresLevelsCount})</span>
                          </span>
                        </div>

                        <div className="border-t border-slate-800/60 pt-2 flex justify-between items-center text-[10px] uppercase tracking-wider text-purple-400 font-extrabold mt-2 leading-none">
                          <span>Show:</span>
                          <span className="bg-purple-950/60 border border-purple-800/50 px-2.5 py-0.5 rounded-full text-violet-300 font-mono">
                            {completedIslandsCount}/4 Islands Completed
                          </span>
                        </div>
                      </div>

                      {/* Reward Previews */}
                      <div className="border-t border-slate-800/40 pt-3 text-left">
                        <div className="text-indigo-400 uppercase tracking-widest text-[9px] font-black mb-2">Unlock Rewards:</div>
                        <div className="grid grid-cols-2 gap-2 text-[9px] font-extrabold text-slate-300">
                          <div className="flex items-center gap-1.5 bg-slate-900/50 px-2.5 py-1.5 rounded-xl border border-slate-800/40">
                            <span className="text-sm">✨</span>
                            <span>Learning Personality</span>
                          </div>
                          <div className="flex items-center gap-1.5 bg-slate-900/50 px-2.5 py-1.5 rounded-xl border border-slate-800/40">
                            <span className="text-sm">🦄</span>
                            <span>Special Companion</span>
                          </div>
                          <div className="flex items-center gap-1.5 bg-slate-900/50 px-2.5 py-1.5 rounded-xl border border-slate-800/40">
                            <span className="text-sm">🏅</span>
                            <span>Exclusive Badge</span>
                          </div>
                          <div className="flex items-center gap-1.5 bg-slate-900/50 px-2.5 py-1.5 rounded-xl border border-slate-800/40">
                            <span className="text-sm">🎉</span>
                            <span>Celebration Certificate</span>
                          </div>
                        </div>
                      </div>

                      {/* Fast-Track Demo Unlock */}
                      <button 
                        type="button"
                        onClick={handleDemoUnlock}
                        className="mt-1 w-full bg-gradient-to-r from-amber-500/15 via-purple-500/15 to-pink-500/15 hover:from-amber-500/25 hover:to-pink-500/25 border border-purple-500/25 hover:border-purple-500/40 text-[9px] font-black uppercase tracking-widest py-2 rounded-xl text-purple-300 hover:text-white transition-all cursor-pointer shadow-sm flex items-center justify-center gap-1"
                      >
                        <span>⚡</span> Fast-Track Demo Unlock (Auto-Complete)
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>

            </div>
            )}

            {/* ENGAGEMENT BUTTON: DAILY SURPRISE DICE WHEEL */}
            <div className="mt-20 mb-6 flex flex-col items-center">
              <motion.button
                whileHover={{ scale: 1.08, rotate: [0, -2, 2, 0] }}
                whileTap={{ scale: 0.95 }}
                onClick={rollSurprise}
                className="bg-gradient-to-r from-[#8b5cf6] via-[#ec4899] to-[#ef4444] text-white font-display font-black text-md sm:text-lg tracking-wider uppercase px-10 py-5 rounded-[2.2rem] shadow-[0_10px_30px_rgba(236,72,153,0.4)] border-b-6 border-pink-900 flex items-center gap-3 animate-pulse cursor-pointer select-none"
              >
                <span className="text-3xl animate-bounce">🎲</span>
                Tap for Surprise Box!
              </motion.button>
              <p className="mt-2 text-slate-400 font-display font-bold text-[10px] sm:text-xs uppercase tracking-widest text-center">CLAIM FREE GOLD STARS, REWARDS, OR MAGIC STICKERS TODAY!</p>
            </div>

          </div>
        )}

        {/* VIEW 1.5: MATHEMATICS INTERACTIVE SUBMODULES SECTION */}
        {viewMode === 'MATH_SUBMODULES' && (
          <MathIslandExpanded
            onExit={() => setViewMode('GRID')}
            profile={{ xp, stars, playerLevel, badges, completedLevels, levelStars } as any}
            xp={xp}
            stars={stars}
            playerLevel={playerLevel}
            completedLevels={completedLevels}
            levelStars={levelStars}
            onUpdateProfileFields={onUpdateProfileFields}
          />
        )}

        {/* VIEW 1.6: ENGLISH/LANGUAGE INTERACTIVE SUBMODULES SECTION */}
        {viewMode === 'ENGLISH_SUBMODULES' && (
          <div className="flex flex-col items-center w-full px-4 max-w-5xl mx-auto mt-6">
            
            {/* Header with back button */}
            <div className="w-full flex flex-col md:flex-row items-center justify-between gap-4 mb-10 select-none">
              <motion.button
                whileHover={{ scale: 1.05, x: -4 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { playSound('CLICK'); setViewMode('GRID'); }}
                className="flex items-center gap-2 bg-white px-5 py-3 rounded-2xl shadow-md border-2 border-slate-100 text-slate-700 hover:text-slate-900 cursor-pointer text-sm font-sans font-black uppercase tracking-wider"
              >
                <ArrowLeft className="w-4 h-4 text-slate-500" />
                🏡 Subject Map
              </motion.button>

              <div className="flex flex-col items-center md:items-end text-center md:text-right">
                <h2 className="text-3xl md:text-3xl font-display font-black text-slate-800 tracking-tight leading-none uppercase">
                  English Island
                </h2>
                <p className="text-slate-400 font-display font-bold text-[10px] sm:text-xs uppercase tracking-widest mt-1.5">
                  Delightful Preschool Language Playgrounds
                </p>
              </div>
            </div>

            {/* Visual Progress gauge */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full bg-white p-6 sm:p-8 rounded-[3rem] border-4 border-purple-200/50 shadow-xl shadow-purple-101/30 mb-10 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6"
            >
              <div className="absolute -top-12 -left-12 opacity-15 text-8xl pointer-events-none select-none">📖</div>
              <div className="absolute -bottom-10 -right-10 opacity-15 text-8xl pointer-events-none select-none">✨</div>
              
              <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
                <div className="w-16 h-16 bg-gradient-to-br from-[#a855f7] to-indigo-600 text-white rounded-3xl flex items-center justify-center text-4xl shadow-md border-2 border-white ring-4 ring-purple-100">
                  👑
                </div>
                <div>
                  <h4 className="text-lg font-display font-black text-slate-800 uppercase leading-none">English Master Track</h4>
                  <p className="text-[11px] text-slate-400 font-display font-bold uppercase tracking-widest mt-1">
                    Complete all quests to earn the Echo Legend badge!
                  </p>
                </div>
              </div>

              {/* Progress Bar widget */}
              <div className="w-full md:w-72 flex flex-col gap-1.5 shrink-0">
                <div className="flex justify-between items-center text-xs font-sans font-black uppercase text-slate-500">
                  <span>Islands Visited</span>
                  <span>{completedLevels.filter(id => id >= 51 && id <= 56).length}/6 Complete</span>
                </div>
                <div className="w-full h-4 bg-slate-100 rounded-full border-2 border-white overflow-hidden shadow-inner relative">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(completedLevels.filter(id => id >= 51 && id <= 56).length / 6) * 100}%` }}
                    className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full"
                  />
                </div>
              </div>
            </motion.div>

            {/* Submodules expandable list container */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mb-10">
              {ENGLISH_SUBMODULES.map((sub, idx) => {
                const getMappedLevelId = (id: string) => {
                  switch (id) {
                    case 'LISTENING_SPEAKING': return 51;
                    case 'ALPHABET': return 52;
                    case 'PHONICS': return 53;
                    case 'PRE_READING': return 54;
                    case 'PRE_WRITING': return 55;
                    case 'MOTOR_SKILLS': return 56;
                    default: return 51;
                  }
                };
                const lvlId = getMappedLevelId(sub.id);
                const isExpanded = expandedSubmodule === sub.id;
                const progressStars = levelStars[lvlId] || 0;

                return (
                  <motion.div
                    key={`eng-sub-${sub.id}`}
                    layout="position"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`bg-gradient-to-br ${sub.color} rounded-[2.5rem] border-4 border-white p-6 sm:p-8 flex flex-col justify-between shadow-xl overflow-hidden relative group`}
                  >
                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    
                    <div>
                      {/* Top status bar of sub card */}
                      <div className="flex justify-between items-center select-none w-full mb-4">
                        <span className={`border px-3 py-1 rounded-full text-[9px] font-sans font-black uppercase ${sub.badgeColor} tracking-wider`}>
                          {sub.badge}
                        </span>

                        {/* Stars award check */}
                        <div className="flex gap-0.5">
                          {[...Array(3)].map((_, i) => (
                            <Star 
                              key={`star-eng-${sub.id}-${i}`}
                              className={`w-4 h-4 ${i < progressStars ? 'fill-yellow-405 text-yellow-500' : 'text-slate-200'}`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Header details of sub card */}
                      <div className="flex items-center gap-4 mt-2 select-none">
                        <span className="text-5xl drop-shadow-sm select-none group-hover:scale-110 transition-transform">{sub.emoji}</span>
                        <div>
                          <h4 className="text-xl font-display font-black leading-none text-slate-800 uppercase">
                            {sub.title}
                          </h4>
                          <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-widest leading-none mt-1">
                            {sub.subtitle}
                          </span>
                        </div>
                      </div>

                      {/* Decription */}
                      <p className="text-[11px] leading-relaxed text-slate-600 font-semibold mt-4 min-h-[3rem]">
                        {sub.description}
                      </p>
                    </div>

                    {/* Launch Drawer details button */}
                    <div className="mt-6 flex justify-between items-center select-none">
                      <button
                        onClick={() => {
                          playSound('POP');
                          setExpandedSubmodule(isExpanded ? null : sub.id);
                        }}
                        className={`text-[10px] font-sans font-black tracking-wider uppercase bg-white/80 backdrop-blur-sm px-4 py-2 rounded-xl border border-white shadow-sm flex items-center gap-1 cursor-pointer hover:bg-white text-slate-600`}
                      >
                        {isExpanded ? 'Hide Details' : 'View Core Skills'} ⚙️
                      </button>

                      <button
                        onClick={() => {
                          playSound('CLICK');
                          onStart(lvlId); // Directly launch the standard level rendering loop in App.tsx!
                        }}
                        className={`font-sans font-black text-xs uppercase tracking-wider text-white px-6 py-3 rounded-xl shadow-md ${sub.playColor} border-b-3 border-black/10 cursor-pointer hover:scale-103 active:scale-97 transition-all leading-none`}
                      >
                        Launch Game 🚀
                      </button>
                    </div>

                    {/* Expandable shelf layout */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden mt-4 pt-4 border-t border-slate-200/30"
                        >
                          <div className="p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-white shadow-inner">
                            <span className="text-[9px] font-sans font-black text-slate-400 block tracking-wider uppercase mb-2">CURRICULUM KEY FOCUS POINTS</span>
                            <div className="flex flex-wrap gap-2">
                              {ENGLISH_LEVELS.find(l => l.id === lvlId)?.curriculum.skills.map((sk, k) => (
                                <span 
                                  key={k}
                                  className="bg-white px-2.5 py-1 rounded-xl text-[10px] text-slate-755 font-extrabold border border-slate-100 shadow-sm uppercase shrink-0"
                                >
                                  🎈 {sk}
                                </span>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                  </motion.div>
                );
              })}
            </div>

            <div className="mt-14 flex flex-col items-center gap-4 opacity-40 select-none pb-20">
              <Star className="w-16 h-16 text-[#a855f7] animate-spin" style={{ animationDuration: '8s' }} />
              <p className="font-display font-black text-2xl text-slate-400 uppercase tracking-widest text-center">ENGLISH PLAY ISLAND FULLY LOADED!</p>
            </div>
            
          </div>
        )}

        {/* VIEW 1.7: HINDI/LANGUAGE INTERACTIVE SUBMODULES SECTION */}
        {viewMode === 'HINDI_SUBMODULES' && (
          <div className="flex flex-col items-center w-full px-4 max-w-5xl mx-auto mt-6">
            
            {/* Header with back button */}
            <div className="w-full flex flex-col md:flex-row items-center justify-between gap-4 mb-10 select-none">
              <motion.button
                whileHover={{ scale: 1.05, x: -4 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { playSound('CLICK'); setViewMode('GRID'); }}
                className="flex items-center gap-2 bg-white px-5 py-3 rounded-2xl shadow-md border-2 border-slate-100 text-slate-700 hover:text-slate-900 cursor-pointer text-sm font-sans font-black uppercase tracking-wider"
              >
                <ArrowLeft className="w-4 h-4 text-slate-500" />
                🏡 Subject Map
              </motion.button>

              <div className="flex flex-col items-center md:items-end text-center md:text-right">
                <h2 className="text-3xl md:text-3xl font-display font-black text-slate-800 tracking-tight leading-none uppercase">
                  Hindi Island
                </h2>
                <p className="text-slate-400 font-display font-bold text-[10px] sm:text-xs uppercase tracking-widest mt-1.5">
                  खेल-खेल में स्वर और व्यंजन भाषा जगत
                </p>
              </div>
            </div>

            {/* Visual Progress gauge */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full bg-white p-6 sm:p-8 rounded-[3rem] border-4 border-orange-200/50 shadow-xl shadow-orange-101/30 mb-10 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6"
            >
              <div className="absolute -top-12 -left-12 opacity-15 text-8xl pointer-events-none select-none">📝</div>
              <div className="absolute -bottom-10 -right-10 opacity-15 text-8xl pointer-events-none select-none">✨</div>
              
              <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-550 to-amber-600 text-white rounded-3xl flex items-center justify-center text-4xl shadow-md border-2 border-white ring-4 ring-orange-100 bg-[#f97316]">
                  👑
                </div>
                <div>
                  <h4 className="text-lg font-display font-black text-slate-800 uppercase leading-none">Hindi Master Track</h4>
                  <p className="text-[11px] text-slate-400 font-display font-bold uppercase tracking-widest mt-1">
                    Complete all quests to earn the Shabad Samrat badge!
                  </p>
                </div>
              </div>

              {/* Progress Bar widget */}
              <div className="w-full md:w-72 flex flex-col gap-1.5 shrink-0">
                <div className="flex justify-between items-center text-xs font-sans font-black uppercase text-slate-500">
                  <span>Islands Visited</span>
                  <span>{completedLevels.filter(id => id >= 61 && id <= 66).length}/6 Complete</span>
                </div>
                <div className="w-full h-4 bg-slate-100 rounded-full border-2 border-white overflow-hidden shadow-inner relative">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(completedLevels.filter(id => id >= 61 && id <= 66).length / 6) * 100}%` }}
                    className="h-full bg-gradient-to-r from-orange-500 to-amber-550 rounded-full"
                  />
                </div>
              </div>
            </motion.div>

            {/* Submodules expandable list container */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mb-10">
              {HINDI_SUBMODULES.map((sub, idx) => {
                const getMappedLevelId = (id: string) => {
                  switch (id) {
                    case 'LISTENING_SPEAKING': return 61;
                    case 'VARNAMALA': return 62;
                    case 'PHONICS': return 63;
                    case 'PRE_READING': return 64;
                    case 'PRE_WRITING': return 65;
                    case 'MOTOR_SKILLS': return 66;
                    default: return 61;
                  }
                };
                const lvlId = getMappedLevelId(sub.id);
                const isExpanded = expandedSubmodule === sub.id;
                const progressStars = levelStars[lvlId] || 0;

                return (
                  <motion.div
                    key={`hin-sub-${sub.id}`}
                    layout="position"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`bg-gradient-to-br ${sub.color} rounded-[2.5rem] border-4 border-white p-6 sm:p-8 flex flex-col justify-between shadow-xl overflow-hidden relative group`}
                  >
                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    
                    <div>
                      {/* Top status bar of sub card */}
                      <div className="flex justify-between items-center select-none w-full mb-4">
                        <span className={`border px-3 py-1 rounded-full text-[9px] font-sans font-black uppercase ${sub.badgeColor} tracking-wider`}>
                          {sub.badge}
                        </span>

                        {/* Stars award check */}
                        <div className="flex gap-0.5">
                          {[...Array(3)].map((_, i) => (
                            <Star 
                              key={`star-hin-${sub.id}-${i}`}
                              className={`w-4 h-4 ${i < progressStars ? 'fill-yellow-405 text-yellow-500' : 'text-slate-200'}`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Header details of sub card */}
                      <div className="flex items-center gap-4 mt-2 select-none">
                        <span className="text-5xl drop-shadow-sm select-none group-hover:scale-110 transition-transform">{sub.emoji}</span>
                        <div>
                          <h4 className="text-xl font-display font-black leading-none text-slate-800 uppercase">
                            {sub.title}
                          </h4>
                          <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-widest leading-none mt-1">
                            {sub.subtitle}
                          </span>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-[11px] leading-relaxed text-slate-600 font-semibold mt-4 min-h-[3rem]">
                        {sub.description}
                      </p>
                    </div>

                    {/* Launch Drawer details button */}
                    <div className="mt-6 flex justify-between items-center select-none">
                      <button
                        onClick={() => {
                          playSound('POP');
                          setExpandedSubmodule(isExpanded ? null : sub.id);
                        }}
                        className={`text-[10px] font-sans font-black tracking-wider uppercase bg-white/80 backdrop-blur-sm px-4 py-2 rounded-xl border border-white shadow-sm flex items-center gap-1 cursor-pointer hover:bg-white text-slate-600`}
                      >
                        {isExpanded ? 'Hide Details' : 'View Core Skills'} ⚙️
                      </button>

                      <button
                        onClick={() => {
                          playSound('CLICK');
                          onStart(lvlId); // Directly launch the standard level rendering loop in App.tsx!
                        }}
                        className={`font-sans font-black text-xs uppercase tracking-wider text-white px-6 py-3 rounded-xl shadow-md ${sub.playColor} border-b-3 border-black/10 cursor-pointer hover:scale-103 active:scale-97 transition-all leading-none`}
                      >
                        Launch Game 🚀
                      </button>
                    </div>

                    {/* Expandable shelf layout */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden mt-4 pt-4 border-t border-slate-200/30"
                        >
                          <div className="p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-white shadow-inner">
                            <span className="text-[9px] font-sans font-black text-slate-400 block tracking-wider uppercase mb-2">CURRICULUM KEY FOCUS POINTS</span>
                            <div className="flex flex-wrap gap-2">
                              {HINDI_LEVELS.find(l => l.id === lvlId)?.curriculum.skills.map((sk, k) => (
                                <span 
                                  key={k}
                                  className="bg-white px-2.5 py-1 rounded-xl text-[10px] text-slate-755 font-extrabold border border-slate-100 shadow-sm uppercase shrink-0"
                                >
                                  🎈 {sk}
                                </span>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                  </motion.div>
                );
              })}
            </div>

            <div className="mt-14 flex flex-col items-center gap-4 opacity-40 select-none pb-20">
              <Star className="w-16 h-16 text-orange-500 animate-spin" style={{ animationDuration: '8s' }} />
              <p className="font-display font-black text-2xl text-slate-400 uppercase tracking-widest text-center">HINDI PLAY ISLAND FULLY LOADED!</p>
            </div>
            
          </div>
        )}

        {/* VIEW 1.8: FUN LEARNING ADVENTURES SUBMODULES SECTION */}
        {viewMode === 'ADVENTURES_SUBMODULES' && (
          <div className="flex flex-col items-center w-full px-4 max-w-5xl mx-auto mt-6">
            
            {/* Header with back button */}
            <div className="w-full flex flex-col md:flex-row items-center justify-between gap-4 mb-10 select-none">
              <motion.button
                whileHover={{ scale: 1.05, x: -4 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { playSound('CLICK'); setViewMode('GRID'); }}
                className="flex items-center gap-2 bg-white px-5 py-3 rounded-2xl shadow-md border-2 border-slate-100 text-slate-700 hover:text-slate-900 cursor-pointer text-sm font-sans font-black uppercase tracking-wider"
              >
                <ArrowLeft className="w-4 h-4 text-slate-500" />
                🏡 Subject Map
              </motion.button>

              <div className="flex flex-col items-center md:items-end text-center md:text-right">
                <h2 className="text-3xl md:text-3xl font-display font-black text-slate-800 tracking-tight leading-none uppercase">
                  Fun Adventures
                </h2>
                <p className="text-slate-400 font-display font-bold text-[10px] sm:text-xs uppercase tracking-widest mt-1.5">
                  Playful Interactive Mind Gym Landscapes
                </p>
              </div>
            </div>

            {/* Visual Progress gauge */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full bg-white p-6 sm:p-8 rounded-[3rem] border-4 border-fuchsia-200/50 shadow-xl shadow-fuchsia-100/30 mb-10 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6"
            >
              <div className="absolute -top-12 -left-12 opacity-15 text-8xl pointer-events-none select-none">👾</div>
              <div className="absolute -bottom-10 -right-10 opacity-15 text-8xl pointer-events-none select-none">✨</div>
              
              <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
                <div className="w-16 h-16 bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white rounded-3xl flex items-center justify-center text-4xl shadow-md border-2 border-white ring-4 ring-fuchsia-105 bg-[#d946ef]">
                  🏆
                </div>
                <div>
                  <h4 className="text-lg font-display font-black text-slate-800 uppercase leading-none">Adventure Champion Journey</h4>
                  <p className="text-[11px] text-slate-400 font-display font-bold uppercase tracking-widest mt-1">
                    Play all customized interactive tasks to earn a secret Badge!
                  </p>
                </div>
              </div>

              {/* Progress Bar widget */}
              <div className="w-full md:w-72 flex flex-col gap-1.5 shrink-0">
                <div className="flex justify-between items-center text-xs font-sans font-black uppercase text-slate-500">
                  <span>Worlds Explored</span>
                  <span>{completedLevels.filter(id => id >= 71 && id <= 77).length}/7 Complete</span>
                </div>
                <div className="w-full h-4 bg-slate-100 rounded-full border-2 border-white overflow-hidden shadow-inner relative">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(completedLevels.filter(id => id >= 71 && id <= 77).length / 7) * 100}%` }}
                    className="h-full bg-gradient-to-r from-fuchsia-550 to-purple-550 rounded-full bg-fuchsia-500"
                  />
                </div>
              </div>
            </motion.div>

            {/* Submodules expandable list container */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mb-10">
              {ADVENTURES_SUBMODULES.map((sub, idx) => {
                const getMappedLevelId = (id: string) => {
                  switch (id) {
                    case 'TALKING_CARDS': return 71;
                    case 'RHYME_RESCUE': return 72;
                    case 'STORY_ADVENTURE': return 73;
                    case 'MEMORY_FOREST': return 74;
                    case 'HIDE_SEEK': return 75;
                    case 'SPOT_DIFF': return 76;
                    case 'CITY_PLANNER': return 77;
                    default: return 71;
                  }
                };
                const lvlId = getMappedLevelId(sub.id);
                const isExpanded = expandedSubmodule === sub.id;
                const progressStars = levelStars[lvlId] || 0;

                return (
                  <motion.div
                    key={`adv-sub-${sub.id}`}
                    layout="position"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`bg-gradient-to-br ${sub.color} rounded-[2.5rem] border-4 border-white p-6 sm:p-8 flex flex-col justify-between shadow-xl overflow-hidden relative group`}
                  >
                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    
                    <div>
                      {/* Top status bar of sub card */}
                      <div className="flex justify-between items-center select-none w-full mb-4">
                        <span className={`border px-3 py-1 rounded-full text-[9px] font-sans font-black uppercase ${sub.badgeColor} tracking-wider`}>
                          {sub.badge}
                        </span>

                        {/* Stars award check */}
                        <div className="flex gap-0.5">
                          {[...Array(3)].map((_, i) => (
                            <Star 
                              key={`star-advsub-${sub.id}-${i}`}
                              className={`w-4 h-4 ${i < progressStars ? 'fill-yellow-405 text-yellow-500' : 'text-slate-205'}`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Header details of sub card */}
                      <div className="flex items-center gap-4 mt-2 select-none">
                        <span className="text-5xl drop-shadow-sm select-none group-hover:scale-110 transition-transform">{sub.emoji}</span>
                        <div>
                          <h4 className="text-xl font-display font-black leading-none text-slate-800 uppercase">
                            {sub.title}
                          </h4>
                          <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-widest leading-none mt-1">
                            {sub.subtitle}
                          </span>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-[11px] leading-relaxed text-slate-600 font-semibold mt-4 min-h-[3rem]">
                        {sub.description}
                      </p>
                    </div>

                    {/* Launch Drawer details button */}
                    <div className="mt-6 flex justify-between items-center select-none">
                      <button
                        onClick={() => {
                          playSound('POP');
                          setExpandedSubmodule(isExpanded ? null : sub.id);
                        }}
                        className={`text-[10px] font-sans font-black tracking-wider uppercase bg-white/80 backdrop-blur-sm px-4 py-2 rounded-xl border border-white shadow-sm flex items-center gap-1 cursor-pointer hover:bg-white text-slate-600`}
                      >
                        {isExpanded ? 'Hide Details' : 'View Core Skills'} ⚙️
                      </button>

                      <button
                        onClick={() => {
                          playSound('CLICK');
                          onStart(lvlId); // Directly launch standard level callback!
                        }}
                        className={`font-sans font-black text-xs uppercase tracking-wider text-white px-6 py-3 rounded-xl shadow-md ${sub.playColor} border-b-3 border-black/10 cursor-pointer hover:scale-103 active:scale-97 transition-all leading-none`}
                      >
                        Launch Game 🚀
                      </button>
                    </div>

                    {/* Expandable shelf layout */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden mt-4 pt-4 border-t border-slate-200/30"
                        >
                          <div className="p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-white shadow-inner">
                            <span className="text-[9px] font-sans font-black text-slate-400 block tracking-wider uppercase mb-2">CURRICULUM KEY FOCUS POINTS</span>
                            <div className="flex flex-wrap gap-2">
                              {ADVENTURES_LEVELS.find(l => l.id === lvlId)?.curriculum.skills.map((sk, k) => (
                                <span 
                                  key={k}
                                  className="bg-white px-2.5 py-1 rounded-xl text-[10px] text-slate-755 font-extrabold border border-slate-100 shadow-sm uppercase shrink-0"
                                >
                                  🎈 {sk}
                                </span>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                  </motion.div>
                );
              })}
            </div>

            <div className="mt-14 flex flex-col items-center gap-4 opacity-40 select-none pb-20">
              <Star className="w-16 h-16 text-fuchsia-500 animate-spin" style={{ animationDuration: '8s' }} />
              <p className="font-display font-black text-2xl text-slate-400 uppercase tracking-widest text-center">ADVENTURES POOL FULLY MOUNTED!</p>
            </div>
            
          </div>
        )}

        {/* VIEW 2: THE DETAILED WINDING LEVEL SELECTION PATH */}
        {viewMode === 'LEVELS' && (
          <div className="w-full relative px-4 max-w-6xl mx-auto">
            {showDifficultyScreen ? (
              <div className="max-w-4xl mx-auto py-8">
                {/* Back button */}
                <div className="flex justify-between items-center mb-8 select-none">
                  <motion.button
                    whileHover={{ scale: 1.05, x: -4 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { playSound('CLICK'); setViewMode('MATH_SUBMODULES'); }}
                    className="flex items-center gap-2 bg-white px-5 py-3 rounded-2xl shadow-md border-2 border-slate-100 text-slate-700 hover:text-slate-900 cursor-pointer text-sm font-sans font-black uppercase tracking-wider"
                  >
                    <ArrowLeft className="w-4 h-4 text-slate-500" />
                    🏡 Back To Mathematics
                  </motion.button>

                  <div className="bg-slate-100/80 px-4 py-1.5 rounded-2xl border-2 border-white/60 shadow-inner flex items-center">
                    <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                      Active: {currentModule === 'NUMBERS' ? 'Numbers & Counting' : currentModule === 'GEOMETRY' ? 'Geometry & Spatial Awareness' : currentModule === 'TOY_SORTING' ? 'Sorting & Classification' : currentModule === 'PATTERN_PLAY' ? 'Patterns & Logic' : 'Measurement & Comparison'}
                    </span>
                  </div>
                </div>

                {/* Main Heading with premium glowing design */}
                <div className="flex flex-col items-center justify-center text-center mb-10">
                  <span className="bg-[#fbbf24]/30 text-amber-955 font-sans font-black text-[10px] uppercase tracking-widest px-4 py-1.5 rounded-full border border-amber-300">
                    🌟 Step 1: Prep Your Rocket
                  </span>
                  <h3 className="text-3xl sm:text-4xl md:text-5xl font-display font-black text-slate-800 uppercase tracking-tight mt-3">
                    Choose Difficulty
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 font-semibold mt-1">
                    Select a core gameplay mode. Adjust at any time inside the trail below!
                  </p>
                </div>

                {/* Split Layout: Mascot Info left, Big glowing selectors right */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-10 text-left">
                  
                  {/* Left Column (4 cols) Mascot Speak card */}
                  <div className="lg:col-span-5 bg-white/95 rounded-[3rem] p-6 border-b-8 border-slate-200/90 shadow-xl flex flex-col items-center justify-center relative min-h-[22rem] ring-4 ring-blue-500/5">
                    {/* Floating mini sparkles */}
                    <div className="absolute top-6 left-6 text-xl">✨</div>
                    <div className="absolute bottom-6 right-6 text-xl">🌟</div>

                    <Mascot customization={customization} size="xl" />
                    
                    {/* Balloon Bubble Speech */}
                    <motion.div
                      key={hoveredDifficulty || difficulty}
                      initial={{ scale: 0.9, opacity: 0, y: 5 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      className="mt-6 bg-slate-50 border border-slate-100 rounded-[1.8rem] p-4 relative text-center w-full"
                    >
                      <div className="absolute -top-[12px] left-1/2 -translate-x-1/2 border-[6px] border-transparent border-[6px] border-b-slate-50" />
                      <p className="text-xs font-bold text-slate-600 leading-relaxed italic">
                        "{hoveredDifficulty ? (
                          hoveredDifficulty === 'EASY' 
                            ? "Yay! Let's learn the basics together with friendly guides and hints! 🟢👶" 
                            : hoveredDifficulty === 'MEDIUM' 
                              ? "Awesome! Time for practice! Let's solve fun challenges! 🟡🧩" 
                              : "Super charged! Let's build a genius brain! Ready for the challenge? 🔴🚀"
                        ) : (
                          difficulty === 'EASY'
                            ? "Yay! Let's learn the basics together with friendly guides and hints! 🟢👶"
                            : difficulty === 'MEDIUM'
                              ? "Awesome! Time for practice! Let's solve fun challenges! 🟡🧩"
                              : "Super charged! Let's build a genius brain! Ready for the challenge? 🔴🚀"
                        )}"
                      </p>
                    </motion.div>
                  </div>

                  {/* Right Column (7 cols) Option buttons */}
                  <div className="lg:col-span-7 flex flex-col justify-between gap-4">
                    
                    {/* 🟢 EASY MODE PANEL */}
                    <motion.div
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onMouseEnter={() => setHoveredDifficulty('EASY')}
                      onMouseLeave={() => setHoveredDifficulty(null)}
                      onClick={() => {
                        playSound('CLICK');
                        onSetDifficulty('EASY');
                        window.dispatchEvent(new Event('correct-answer'));
                        setTimeout(() => {
                          playSound('CORRECT');
                          setShowDifficultyScreen(false);
                        }, 500);
                      }}
                      className={`cursor-pointer rounded-[2.5rem] p-6 border-4 flex items-center justify-between gap-6 transition-all relative overflow-hidden select-none
                        ${difficulty === 'EASY' 
                          ? 'bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-transparent border-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.25)] ring-4 ring-emerald-400/20' 
                          : 'bg-white border-slate-200/60 hover:bg-slate-50/50 hover:border-emerald-300 shadow-sm'}`}
                    >
                      <div className="flex-1 text-left">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl select-none leading-none">🟢</span>
                          <h4 className="font-display font-black text-emerald-800 text-lg uppercase tracking-tight">
                            Easy Mode
                          </h4>
                          <span className="bg-emerald-100 text-emerald-800 font-sans font-black text-[9px] uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                            Learn
                          </span>
                        </div>
                        <p className="text-slate-500 font-semibold text-xs leading-normal max-w-sm">
                          Fully guided experience, obvious answer options, and highly visual friendly hints.
                        </p>
                      </div>
                      
                      <div className="shrink-0">
                        {difficulty === 'EASY' ? (
                          <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white font-extrabold text-sm shadow-md animate-bounce">
                            ✓
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 font-extrabold text-xs">
                            →
                          </div>
                        )}
                      </div>
                    </motion.div>

                    {/* 🟡 MEDIUM MODE PANEL */}
                    <motion.div
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onMouseEnter={() => setHoveredDifficulty('MEDIUM')}
                      onMouseLeave={() => setHoveredDifficulty(null)}
                      onClick={() => {
                        playSound('CLICK');
                        onSetDifficulty('MEDIUM');
                        window.dispatchEvent(new Event('correct-answer'));
                        setTimeout(() => {
                          playSound('CORRECT');
                          setShowDifficultyScreen(false);
                        }, 500);
                      }}
                      className={`cursor-pointer rounded-[2.5rem] p-6 border-4 flex items-center justify-between gap-6 transition-all relative overflow-hidden select-none
                        ${difficulty === 'MEDIUM' 
                          ? 'bg-gradient-to-r from-amber-500/15 via-orange-550/10 to-transparent border-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.25)] ring-4 ring-amber-400/20' 
                          : 'bg-white border-slate-200/60 hover:bg-slate-50/50 hover:border-amber-300 shadow-sm'}`}
                    >
                      <div className="flex-1 text-left">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl select-none leading-none">🟡</span>
                          <h4 className="font-display font-black text-amber-800 text-lg uppercase tracking-tight">
                            Medium Mode
                          </h4>
                          <span className="bg-amber-100 text-amber-800 font-sans font-black text-[9px] uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                            Practice
                          </span>
                        </div>
                        <p className="text-slate-550 font-semibold text-xs leading-normal max-w-sm text-slate-500">
                          Slightly reduced visual guidance, simple problem-solving, and 2-3 answer choices.
                        </p>
                      </div>
                      
                      <div className="shrink-0">
                        {difficulty === 'MEDIUM' ? (
                          <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white font-extrabold text-sm shadow-md animate-bounce">
                            ✓
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 font-extrabold text-xs">
                            →
                          </div>
                        )}
                      </div>
                    </motion.div>

                    {/* 🔴 HARD MODE PANEL */}
                    <motion.div
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onMouseEnter={() => setHoveredDifficulty('HARD')}
                      onMouseLeave={() => setHoveredDifficulty(null)}
                      onClick={() => {
                        playSound('CLICK');
                        onSetDifficulty('HARD');
                        window.dispatchEvent(new Event('correct-answer'));
                        setTimeout(() => {
                          playSound('CORRECT');
                          setShowDifficultyScreen(false);
                        }, 500);
                      }}
                      className={`cursor-pointer rounded-[2.5rem] p-6 border-4 flex items-center justify-between gap-6 transition-all relative overflow-hidden select-none
                        ${difficulty === 'HARD' 
                          ? 'bg-gradient-to-r from-rose-500/15 via-pink-550/10 to-transparent border-rose-400 shadow-[0_0_25px_rgba(239,68,68,0.25)] ring-4 ring-rose-400/20' 
                          : 'bg-white border-slate-200/60 hover:bg-slate-50/50 hover:border-rose-300 shadow-sm'}`}
                    >
                      <div className="flex-1 text-left">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl select-none leading-none">🔴</span>
                          <h4 className="font-display font-black text-rose-800 text-lg uppercase tracking-tight">
                            Hard Mode
                          </h4>
                          <span className="bg-rose-100 text-rose-800 font-sans font-black text-[9px] uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                            Challenge
                          </span>
                        </div>
                        <p className="text-slate-500 font-semibold text-xs leading-normal max-w-sm">
                          Complex variations of concepts, no visual hints, requiring concentration and multi-step reasoning.
                        </p>
                      </div>
                      
                      <div className="shrink-0">
                        {difficulty === 'HARD' ? (
                          <div className="w-8 h-8 rounded-full bg-rose-500 flex items-center justify-center text-white font-extrabold text-sm shadow-md animate-bounce">
                            ✓
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 font-extrabold text-xs">
                            →
                          </div>
                        )}
                      </div>
                    </motion.div>

                  </div>

                </div>

                <div className="flex items-center justify-center gap-4 mt-6">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      playSound('CORRECT');
                      setShowDifficultyScreen(false);
                    }}
                    className="bg-[#fbbf24] hover:bg-[#fde047] text-amber-955 font-display font-black text-xs sm:text-sm tracking-widest uppercase px-12 py-4 rounded-3xl shadow-[0_8px_25px_rgba(251,191,36,0.3)] border-b-6 border-amber-600 flex items-center gap-2 transform active:scale-95 transition-all"
                  >
                    <Play className="w-4 h-4 fill-amber-955" />
                    START THE MISSION!
                  </motion.button>
                </div>
              </div>
            ) : (
              <>
                {/* Header section with back to playground button */}
                <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 mb-10 mt-4 select-none">
                  <motion.button
                    whileHover={{ scale: 1.05, x: -4 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { playSound('CLICK'); setViewMode('MATH_SUBMODULES'); }}
                    className="flex items-center gap-2 bg-white px-5 py-3 rounded-2xl shadow-md border-2 border-slate-100 text-slate-700 hover:text-slate-900 cursor-pointer text-sm font-sans font-black uppercase tracking-wider"
                  >
                    <ArrowLeft className="w-4 h-4 text-slate-500" />
                    🏡 Back To Mathematics
                  </motion.button>

                  <div className="flex items-center gap-3 text-center sm:text-left flex-col sm:flex-row">
                    <div className="flex items-center gap-3">
                      <div className="text-4xl">
                        {currentModule === 'NUMBERS' ? '🌟' : currentModule === 'GEOMETRY' ? '🔷' : currentModule === 'TOY_SORTING' ? '🧸' : currentModule === 'PATTERN_PLAY' ? '🌈' : '🧃'}
                      </div>
                      <div>
                        <h2 className="text-2xl sm:text-3xl font-display font-black text-slate-800 uppercase leading-none">
                          {currentModule === 'NUMBERS' ? 'Numbers & Counting' : currentModule === 'GEOMETRY' ? 'Geometry & Spatial Awareness' : currentModule === 'TOY_SORTING' ? 'Sorting & Classification' : currentModule === 'PATTERN_PLAY' ? 'Patterns & Logic' : 'Measurement & Comparison'}
                        </h2>
                        <p className="text-slate-400 font-display font-bold text-[10.5px] uppercase tracking-widest mt-1">Adventure Selection Path</p>
                      </div>
                    </div>

                    {/* Change Play Mode Selector Badge */}
                    <div className="flex items-center gap-1.5 mt-2 sm:mt-0 bg-white shadow-sm border border-slate-100/80 px-3 py-1.5 rounded-2xl">
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Play Mode:</span>
                      <button
                        onClick={() => { playSound('CLICK'); setShowDifficultyScreen(true); }}
                        className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border transition-all cursor-pointer flex items-center gap-1 hover:scale-105 active:scale-95
                          ${difficulty === 'EASY' 
                            ? 'bg-emerald-50 border-emerald-250 text-emerald-600 shadow-sm shadow-emerald-100/50' 
                            : difficulty === 'MEDIUM' 
                              ? 'bg-amber-50 border-amber-250 text-amber-600 shadow-sm shadow-amber-100/50' 
                              : 'bg-rose-50 border-rose-250 text-rose-600 shadow-sm shadow-rose-100/50'}`}
                        title="Click to Choose Difficulty Screen"
                      >
                        <span>{difficulty === 'EASY' ? '🟢 Easy' : difficulty === 'MEDIUM' ? '🟡 Medium' : '🔴 Hard'}</span>
                        <span className="text-[7px] text-slate-400 uppercase font-black px-1 rounded bg-slate-200/50">Change</span>
                      </button>
                    </div>
                  </div>
                </div>

            {/* Standalone Geometry Header Clickable Hero Box (if Geometry) */}
            {currentModule === 'GEOMETRY' && (
              <div className="max-w-4xl mx-auto mb-14 relative z-30">
                <motion.div
                  initial={{ scale: 0.98, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => handleLevelSelect(11, false)}
                  className="relative bg-gradient-to-br from-[#10b981] via-[#8b5cf6] to-[#6366f1] rounded-[2.5rem] p-6 md:p-10 text-white shadow-xl border-b-6 border-indigo-900 cursor-pointer overflow-hidden group flex flex-col sm:flex-row items-center justify-between gap-6"
                >
                  <div className="relative z-10 text-center sm:text-left flex-1">
                    <span className="bg-yellow-400/30 text-yellow-300 font-sans font-black text-[10px] uppercase tracking-widest px-3 p-1 rounded-full border border-yellow-300/20">
                      🎨 Dynamic Interactive Module
                    </span>
                    <h2 className="text-3xl font-display font-black mt-3 text-white uppercase tracking-tight">
                      Shape Adventure World
                    </h2>
                    <p className="text-emerald-100 text-[11px] sm:text-xs max-w-lg mt-1 leading-relaxed font-semibold">
                      Join your custom mascot! Help her navigate shape transformation gates, construct composite blueprint castles, and trigger portal spells!
                    </p>
                  </div>
                  <div className="relative shrink-0 flex flex-col items-center gap-3">
                    <Mascot customization={customization} size="md" />
                    <div className="bg-[#fbbf24] hover:bg-[#fde047] text-amber-950 font-display font-black text-xs tracking-widest uppercase px-6 py-2 rounded-2xl shadow-md border-b-4 border-amber-600 flex items-center gap-1.5 transform active:scale-95 transition-all">
                      <Play className="w-3.5 h-3.5 fill-amber-955" />
                      PLAY MISSION!
                    </div>
                  </div>
                </motion.div>
              </div>
            )}

            {/* Level winding trail layout path */}
            <div className="max-w-4xl mx-auto relative mt-16">
              
              {/* Vertical SVG road path line */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 md:w-8 h-[92%] hidden md:block z-0">
                <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 1000">
                  <path 
                    d="M50,0 Q100,250 50,500 T50,1000" 
                    fill="none" 
                    stroke="#cbd5e1" 
                    strokeWidth="8" 
                    strokeDasharray="14 14" 
                  />
                  <motion.path 
                    d="M50,0 Q100,250 50,500 T50,1000" 
                    fill="none" 
                    stroke={currentModule === 'NUMBERS' ? '#f59e0b' : currentModule === 'GEOMETRY' ? '#ec4899' : currentModule === 'TOY_SORTING' ? '#f43f5e' : currentModule === 'PATTERN_PLAY' ? '#10b981' : '#3b82f6'} 
                    strokeWidth="8"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: (
                      currentModule === 'NUMBERS' ? completedLevels.filter(id => id <= 8).length / LEVELS.length : 
                      currentModule === 'GEOMETRY' ? completedLevels.filter(id => id >= 11 && id <= 15).length / GEOMETRY_LEVELS.length : 
                      currentModule === 'TOY_SORTING' ? completedLevels.filter(id => id >= 21 && id <= 25).length / TOY_SORTING_LEVELS.length :
                      currentModule === 'PATTERN_PLAY' ? completedLevels.filter(id => id >= 31 && id <= 35).length / PATTERN_PLAY_LEVELS.length :
                      completedLevels.filter(id => id >= 41 && id <= 45).length / BIG_LITTLE_LEVELS.length
                    ) }}
                    transition={{ duration: 1.4, ease: "easeInOut" }}
                  />
                </svg>
              </div>

              <div className="flex flex-col gap-20 md:gap-32 pb-16">
                {(
                  currentModule === 'NUMBERS' ? LEVELS : 
                  currentModule === 'GEOMETRY' ? GEOMETRY_LEVELS : 
                  currentModule === 'TOY_SORTING' ? TOY_SORTING_LEVELS : 
                  currentModule === 'PATTERN_PLAY' ? PATTERN_PLAY_LEVELS : 
                  BIG_LITTLE_LEVELS
                ).map((level, idx) => {
                  const isUnlocked = (level.id === 11 || level.id === 21 || level.id === 31 || level.id === 41) ? true : unlockedLevels.includes(level.id);
                  const isCompleted = completedLevels.includes(level.id);
                  const activeLevelsList = currentModule === 'NUMBERS' ? LEVELS : currentModule === 'GEOMETRY' ? GEOMETRY_LEVELS : currentModule === 'TOY_SORTING' ? TOY_SORTING_LEVELS : currentModule === 'PATTERN_PLAY' ? PATTERN_PLAY_LEVELS : BIG_LITTLE_LEVELS;
                  const isCurrent = isUnlocked && !isCompleted && (idx === 0 || completedLevels.includes(activeLevelsList[idx-1].id));

                  return (
                    <motion.div
                      key={level.id}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-120px" }}
                      className={`flex flex-col md:flex-row items-center gap-6 md:gap-12 ${idx % 2 === 0 ? '' : 'md:flex-row-reverse'}`}
                    >
                      
                      {/* Level Selection Orb Card */}
                      <motion.div
                        whileHover={isUnlocked ? { 
                          scale: 1.02, 
                          rotate: idx % 2 === 0 ? 1 : -1,
                          transition: { type: 'spring', stiffness: 280, damping: 18 }
                        } : {}}
                        whileTap={isUnlocked ? { scale: 0.98 } : {}}
                        className={`relative z-20 w-full max-w-sm md:max-w-md bg-white rounded-[2.8rem] p-4 md:p-5 shadow-xl border-b-8 border-slate-200/90 ring-4 ring-blue-500/5 flex flex-col md:flex-row items-center gap-5 cursor-pointer select-none
                          ${!isUnlocked ? 'opacity-85' : ''} transition-all`}
                        onClick={() => handleLevelSelect(level.id, !isUnlocked)}
                      >
                        
                        {/* Leaderboard Trophy Trigger */}
                        <button 
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            playSound('POP'); 
                            setLeaderboardLevelId(level.id); 
                          }}
                          className="absolute top-5 right-5 bg-slate-50 p-2.5 rounded-xl shadow-sm border border-slate-100 hover:bg-white hover:shadow-md transition-all z-40 group"
                          title="Leaderboard Score list"
                        >
                          <Trophy className="w-4 h-4 text-amber-500 group-hover:scale-115 transition-transform" />
                        </button>

                        {/* Lock Overlay */}
                        {!isUnlocked && (
                          <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-900/10 backdrop-blur-[1px] rounded-[2.8rem]">
                            <div className="bg-white p-4 rounded-full shadow-lg border-2 border-slate-100">
                              <Lock className="w-8 h-8 text-slate-400" />
                            </div>
                          </div>
                        )}

                        {/* Floating Orb number container */}
                        <div className={`shrink-0 w-28 h-28 md:w-36 md:h-36 rounded-full flex items-center justify-center shadow-inner border-4 border-white/50 relative
                          ${isUnlocked ? THEME_COLORS[level.theme] : 'bg-slate-300'}`}
                        >
                          <span className="text-3xl md:text-4xl font-display font-black text-white/40">{level.id}</span>
                          {isCompleted && (
                            <motion.div 
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute inset-0 flex items-center justify-center"
                            >
                              <CheckCircle className="w-16 h-16 md:w-22 md:h-22 text-white drop-shadow-md" />
                            </motion.div>
                          )}
                          {isCurrent && (
                            <motion.div 
                              animate={{ scale: [1, 1.15, 1], rotate: [0, 8, -8, 0] }}
                              transition={{ repeat: Infinity, duration: 2.2 }}
                              className="absolute -top-1.5 -right-1.5 bg-[#fbbf24] p-2 rounded-full border-4 border-white shadow-md z-45"
                            >
                              <Sparkles className="w-5 h-5 text-amber-955" />
                            </motion.div>
                          )}
                        </div>

                        {/* Title & curriculum skills descriptions */}
                        <div className="flex-1 text-center md:text-left">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 mb-1.5 justify-center md:justify-start">
                            <h3 className="text-lg md:text-xl font-display font-black text-slate-800 tracking-tight leading-tight uppercase">{level.title}</h3>
                            {currentModule === 'BIG_LITTLE' && (
                              <span className="bg-emerald-50 border border-emerald-200 text-emerald-600 px-2.5 py-0.5 rounded-full text-[8.5px] uppercase font-black">
                                {difficulty}
                              </span>
                            )}
                          </div>

                          {/* Preschool Skill Objectives Box */}
                          <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 mb-2 hidden sm:block text-left">
                            <div className="text-[9px] font-black text-blue-500 uppercase tracking-widest mb-0.5">{level.curriculum.title}</div>
                            <div className="flex flex-wrap gap-1">
                              {level.curriculum.skills.slice(0, 2).map((skill: string, sIdx: number) => (
                                <span key={`skill-${level.id}-${sIdx}`} className="text-[8px] font-bold bg-white px-2 py-0.5 rounded-full text-slate-500 border border-slate-100 uppercase tracking-wide">
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>

                          <p className="text-slate-400 font-sans font-semibold text-xs leading-normal mb-2 line-clamp-2 md:line-clamp-none max-w-[22rem]">
                            {level.description}
                          </p>

                          {/* Star Score Indicators */}
                          {isUnlocked ? (
                            <div className="flex gap-1 justify-center md:justify-start">
                              {isCompleted && [...Array(3)].map((_, starIdx) => (
                                <Star 
                                  key={`level-star-${level.id}-${starIdx}`} 
                                  className={`w-4 h-4 ${starIdx < (levelStars[level.id] ?? 3) ? 'fill-[#eab308] text-[#eab308]' : 'text-slate-205 fill-slate-100'}`} 
                                />
                              ))}
                              {!isCompleted && (
                                <span className="text-[#10b981] font-display font-black text-[9px] uppercase tracking-widest bg-emerald-50/70 border border-emerald-100 px-2.5 py-1 rounded-full">
                                  Explore Now!
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="bg-slate-50 px-3 py-1 rounded-xl inline-block mt-1">
                              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">
                                Complete lvl {level.id === 12 ? 11 : level.id === 22 ? 21 : level.id === 32 ? 31 : level.id - 1} first
                              </span>
                            </div>
                          )}
                        </div>

                      </motion.div>
                      
                      {/* Mascot encouragement overlay shown conditionally */}
                      {(idx === 0 || isCurrent) && (
                        <motion.div
                          initial={{ scale: 0.8, opacity: 0 }}
                          whileInView={{ scale: 1, opacity: 1 }}
                          className="hidden lg:flex flex-col items-center gap-3 z-10 shrink-0"
                        >
                          <Mascot customization={customization} size="md" />
                          <div className="bg-white px-5 py-2.5 rounded-2xl shadow-md border-2 border-slate-50 relative after:content-[''] after:absolute after:-top-3 after:left-1/2 after:-translate-x-1/2 after:border-[12px] after:border-transparent after:border-b-white">
                            <p className="text-blue-500 font-display font-black text-xs italic tracking-wide">
                              {isCurrent ? "You're doing great! Go!" : "Ready for more fun?"}
                            </p>
                          </div>
                        </motion.div>
                      )}

                    </motion.div>
                  );
                })}
              </div>

            </div>

            <div className="mt-20 flex flex-col items-center gap-4 opacity-40 select-none pb-20">
              <Star className="w-16 h-16 text-[#eab308] animate-spin" style={{ animationDuration: '8s' }} />
              <p className="font-display font-black text-3xl text-slate-400 uppercase tracking-widest">KEEP ADVENTURING!</p>
            </div>
          </>
        )}

          </div>
        )}

      </div>

      {/* 5. ENGAGEMENT POPUP: DAILY SURPRISE MYSTERY OUTCOMES */}
      <AnimatePresence>
        {showDailySurprise && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-[9999]">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-[3rem] p-6 sm:p-10 max-w-sm sm:max-w-md w-full border-4 border-purple-300 text-center relative shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 inset-x-0 h-3 bg-gradient-to-r from-purple-400 via-pink-400 to-red-400" />
              
              <h2 className="text-2xl sm:text-3xl font-display font-black text-[#8b5cf6] uppercase tracking-tight mb-4">
                Daily Mystery Box!
              </h2>

              <div className="flex flex-col items-center my-6">
                <AnimatePresence mode="wait">
                  {surpriseRolling ? (
                    <motion.div
                      key="rolling"
                      animate={{ 
                        rotate: [0, -12, 12, -12, 12, 0],
                        scale: [1, 1.15, 0.9, 1.1, 1]
                      }}
                      transition={{ repeat: Infinity, duration: 0.6 }}
                      className="text-8xl select-none"
                    >
                      🎁
                    </motion.div>
                  ) : (
                    <motion.div
                      key="finished"
                      initial={{ scale: 0, rotate: -45 }}
                      animate={{ scale: [0, 1.35, 1], rotate: 0 }}
                      className="flex flex-col items-center gap-4"
                    >
                      <span className="text-8xl select-none filter drop-shadow">
                        {surprisePrize?.icon || '⭐'}
                      </span>
                      <div className="bg-yellow-105 border border-yellow-200 px-5 py-2 rounded-full mt-2">
                        <span className="text-[#8b5cf6] font-display font-black text-lg uppercase">
                          {surprisePrize?.title}
                        </span>
                      </div>
                      <p className="text-slate-500 font-sans font-bold text-xs sm:text-sm max-w-xs leading-relaxed">
                        {surprisePrize?.text}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {surpriseRolling && (
                <p className="text-[#ec4899] font-sans font-black text-xs uppercase tracking-widest animate-pulse my-4">
                  🪄 SHAKING THE BOX...
                </p>
              )}

              <div className="flex gap-3 justify-center mt-6">
                {!surpriseRolling && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { playSound('CLICK'); setShowDailySurprise(false); }}
                    className="bg-gradient-to-r from-[#8b5cf6] to-[#ec4899] text-white px-8 py-3 rounded-2xl font-display font-black text-xs uppercase tracking-widest shadow-md hover:shadow-lg cursor-pointer"
                  >
                    Keep Exploring! 🚀
                  </motion.button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PARENTAL MATHEMATICS VERIFICATION SHIELD GATES (FOR LOCKS) */}
      <AnimatePresence>
        {parentGateOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-[9999]">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[3rem] p-6 sm:p-8 max-w-sm w-full border-4 border-slate-300 text-center relative shadow-2xl"
            >
              <div className="flex items-center justify-center gap-2 mb-3">
                <ShieldAlert className="w-6 h-6 text-orange-500 animate-pulse" />
                <h3 className="text-lg font-sans font-black text-orange-600 uppercase tracking-wide">Parent verification</h3>
              </div>
              <p className="text-slate-500 font-sans font-bold text-xs leading-relaxed mb-6">
                To explore <span className="text-slate-800 font-black">{selectedLockedTitle}</span>, please ask a parent to solve this puzzle check:
              </p>

              {/* The Sum Check Area */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 mb-5 flex flex-col items-center">
                <span className="text-3xl font-display font-black text-slate-800 tracking-wider">
                  {parentGateQuest.a} + {parentGateQuest.b} = ?
                </span>
                <input
                  type="number"
                  placeholder="Type answer here"
                  value={parentInput}
                  onChange={(e) => setParentInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') verifyParentCheck(); }}
                  className={`mt-4 w-full bg-white border-2 rounded-xl py-2 px-3 text-center text-lg font-black tracking-widest transition-all outline-none
                    ${parentError ? 'border-red-400 bg-red-50/50 animate-shake' : 'border-slate-200 focus:border-slate-300'}`}
                />
                {parentError && (
                  <span className="text-red-500 font-black text-[9px] uppercase mt-2">Try again, grown-up! 🍎</span>
                )}
              </div>

              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => { playSound('CLICK'); setParentGateOpen(false); }}
                  className="bg-slate-100 px-6 py-2.5 rounded-xl text-slate-500 font-black text-[11px] uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  onClick={verifyParentCheck}
                  className="bg-orange-500 text-white px-6 py-2.5 rounded-xl font-display font-black text-[11px] uppercase tracking-wider"
                >
                  Confirm Answer Check
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PREMIUM WORLD PRE-ONBOARDING SUCCESS INFO MODAL */}
      <AnimatePresence>
        {premiumModalOpen && (
          <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-md flex items-center justify-center p-4 z-[9999]">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[3rem] p-6 sm:p-10 max-w-sm sm:max-w-md w-full border-4 border-yellow-300 text-center relative shadow-2xl"
            >
              <div className="absolute -top-12 -left-12 opacity-15 text-8xl pointer-events-none">✨</div>
              
              <h2 className="text-2xl font-display font-black text-amber-950 uppercase mb-4 tracking-tight flex items-center justify-center gap-1.5">
                <span>🌟</span> Premium locked world! <span>🌟</span>
              </h2>

              <p className="text-slate-500 font-semibold text-xs sm:text-sm leading-relaxed mb-6">
                Congratulations, grown-up! English Phonics Stories, Hindi Aksharas, and Brain Boost puzzles are fully scoped curriculum expansions being coded by our math Wizards next!
              </p>

              <div className="bg-amber-50 text-amber-900 rounded-2xl p-4 border border-amber-200/50 text-left mb-6">
                <div className="font-black text-[10px] uppercase text-amber-700 tracking-wider mb-1 flex items-center gap-1">
                  <BadgeInfo className="w-3.5 h-3.5 text-amber-600" /> Planned features:
                </div>
                <ul className="text-[10px] font-bold text-slate-600 list-disc list-inside space-y-1">
                  <li>Alphabet uppercase/lowercase drawing tool</li>
                  <li>Hindi Swar, Vyanjana audio clip pronunciation cards</li>
                  <li>Advanced math matrices with visual indicators</li>
                  <li>Multi-user progress synchronizer dashboard</li>
                </ul>
              </div>

              <div className="flex justify-center">
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { playSound('CLICK'); setPremiumModalOpen(false); }}
                  className="bg-amber-550 bg-amber-500 text-white font-display font-black text-xs uppercase tracking-widest px-8 py-3 rounded-2xl shadow-md border-b-4 border-amber-700"
                >
                  Awesome! Keep Playing!
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. BOTTOM ACTION NAVIGATION CONTAINER AREA (PARENT, STUDENT, CHAT) */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white/80 backdrop-blur-md border-t-4 border-slate-100 shadow-xl px-4 py-3 pb-4 flex justify-center selection:bg-none">
        <div className="max-w-3xl w-full flex justify-between items-center gap-3 sm:gap-6">
          
          {/* Mascot Talk */}
          <motion.button 
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { playSound('POP'); onOpenTalk?.(); }}
            className="flex-1 max-w-[13rem] bg-gradient-to-r from-amber-400 to-[#eab308] text-amber-955 p-3 rounded-2xl shadow-md border-2 border-white hover:shadow-lg transition-all font-display font-black text-xs uppercase flex items-center justify-center gap-1.5 animate-bounce select-none cursor-pointer"
            style={{ animationDuration: '3s' }}
            title="Open Talking with Mascot Mic"
          >
            <span className="text-base sm:text-lg">🎤</span> 
            <span className="hidden sm:inline">Talk mascot</span>
            <span className="inline sm:hidden">Talk</span>
          </motion.button>

          {/* Stats Dashboard */}
          <motion.button 
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { playSound('CLICK'); onOpenStudentDashboard?.(); }}
            className="flex-1 max-w-[13rem] bg-white text-[#3b82f6] hover:bg-slate-50 p-3 rounded-2xl shadow-sm border-2 border-slate-100/80 hover:shadow-md transition-all font-display font-black text-xs uppercase flex items-center justify-center gap-1.5 select-none cursor-pointer"
            title="Open Student dashboard"
          >
            <Award className="w-4 h-4 text-[#3b82f6]" /> 
            <span className="hidden sm:inline">Student Stats</span>
            <span className="inline sm:hidden">Stats</span>
          </motion.button>

          {/* Parent Zone */}
          <motion.button 
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { playSound('CLICK'); onOpenParentDashboard?.(); }}
            className="flex-1 max-w-[13rem] bg-white text-[#ec4899] hover:bg-slate-50 p-3 rounded-2xl shadow-sm border-2 border-slate-100/80 hover:shadow-md transition-all font-display font-black text-xs uppercase flex items-center justify-center gap-1.5 select-none cursor-pointer"
            title="Open Parent insights center"
          >
            <Heart className="w-4 h-4 text-[#ec4899] fill-current" /> 
            <span className="hidden sm:inline">Parent Zone</span>
            <span className="inline sm:hidden">Parent</span>
          </motion.button>

        </div>
      </div>

      {/* Badges Drawer Collection */}
      <BadgeCollection 
        badges={badges} 
        isOpen={isBadgesOpen} 
        onClose={() => setIsBadgesOpen(false)} 
      />

      {/* Outfit Mascot Customizer */}
      <AnimatePresence>
        {showCustomizer && (
          <MascotCustomizer
            customization={customization}
            onUpdate={onUpdateCustomization}
            onClose={() => setShowCustomizer(false)}
          />
        )}
      </AnimatePresence>

      {/* Audio & Music Settings Modal */}
      <AnimatePresence>
        {isSettingsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 select-none"
            onClick={() => setIsSettingsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="bg-white rounded-[2.5rem] border-8 border-purple-100 max-w-md w-full p-6 sm:p-8 shadow-2xl relative text-center overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Colorful decoration bubbles */}
              <div className="absolute -top-12 -left-12 w-28 h-28 bg-purple-100 rounded-full opacity-50 blur-xl pointer-events-none" />
              <div className="absolute -bottom-12 -right-12 w-28 h-28 bg-blue-100 rounded-full opacity-50 blur-xl pointer-events-none" />

              <div className="relative z-10">
                {/* Header Icon */}
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center text-white mx-auto shadow-md border-4 border-white ring-4 ring-purple-100/50 mb-4">
                  <Settings className="w-8 h-8 animate-[spin_12s_linear_infinite]" />
                </div>

                <h2 className="text-2xl font-display font-black text-slate-800 tracking-tight leading-none uppercase mb-1">
                  Volume Settings
                </h2>
                <p className="text-xs text-slate-400 font-display font-bold uppercase tracking-wider mb-6">
                  Customize your learning soundscape!
                </p>

                {/* Sfx Volume Control Section */}
                <div className="space-y-5 bg-slate-50/70 p-4 rounded-3xl border-2 border-slate-100/80 mb-6">
                  <div>
                    <div className="flex justify-between items-center mb-1.5 px-1">
                      <div className="flex items-center gap-2">
                        {isMuted ? (
                          <VolumeX className="w-5 h-5 text-rose-500" />
                        ) : (
                          <Volume2 className="w-5 h-5 text-purple-600" />
                        )}
                        <span className="font-display font-black text-slate-700 text-xs uppercase tracking-wider">
                          Effects Sound Volume
                        </span>
                      </div>
                      <span className="font-mono text-xs font-bold text-purple-600 bg-purple-50/80 px-2 py-0.5 rounded-md border border-purple-100">
                        {isMuted ? 'MUTED' : `${Math.round(masterVolume * 100)}%`}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <input 
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={isMuted ? 0 : masterVolume}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          setMasterVolume(val);
                          if (isMuted && val > 0) {
                            toggleMute();
                          }
                        }}
                        onMouseUp={() => playSound('POP')}
                        onTouchEnd={() => playSound('POP')}
                        className="w-full h-3 bg-purple-100 hover:bg-purple-200 rounded-full appearance-none cursor-pointer accent-purple-600 transition-all outline-none border border-purple-200"
                      />
                    </div>
                  </div>

                  {/* Music Volume Control Section */}
                  <div className="border-t border-slate-100/80 pt-4">
                    <div className="flex justify-between items-center mb-1.5 px-1">
                      <div className="flex items-center gap-2">
                        <Music className="w-5 h-5 text-indigo-500" />
                        <span className="font-display font-black text-slate-700 text-xs uppercase tracking-wider">
                          Background Music
                        </span>
                      </div>
                      <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50/80 px-2 py-0.5 rounded-md border border-indigo-100">
                        {!isMusicPlaying || isMuted ? 'OFF' : `${Math.round(musicVolume * 100)}%`}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <input 
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={!isMusicPlaying || isMuted ? 0 : musicVolume}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          setMusicVolume(val);
                          if (!isMusicPlaying && val > 0) {
                            toggleMusic();
                          }
                        }}
                        className="w-full h-3 bg-indigo-100 hover:bg-indigo-200 rounded-full appearance-none cursor-pointer accent-indigo-500 transition-all outline-none border border-indigo-200"
                      />
                    </div>
                  </div>
                </div>

                {/* Quick Toggle Buttons */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <button
                    onClick={() => {
                      playSound('CLICK');
                      toggleMute();
                    }}
                    className={`p-3.5 rounded-2xl font-display font-black text-xs uppercase border-2 transition-all flex items-center justify-center gap-2 ${
                      isMuted 
                        ? 'bg-rose-50 border-rose-300 text-rose-600 shadow-sm' 
                        : 'bg-white border-slate-200 hover:border-slate-300 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    {isMuted ? 'Unmute' : 'Mute All'}
                  </button>

                  <button
                    onClick={() => {
                      playSound('CLICK');
                      toggleMusic();
                    }}
                    className={`p-3.5 rounded-2xl font-display font-black text-xs uppercase border-2 transition-all flex items-center justify-center gap-2 ${
                      !isMusicPlaying 
                        ? 'bg-rose-50 border-rose-300 text-rose-600 shadow-sm' 
                        : 'bg-white border-slate-200 hover:border-slate-300 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Music className="w-4 h-4" />
                    {isMusicPlaying ? 'Music Off' : 'Music On'}
                  </button>
                </div>

                {/* Close Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    playSound('POP');
                    setIsSettingsOpen(false);
                  }}
                  className="w-full bg-[#10b981] hover:bg-[#059669] text-white p-4 rounded-2xl font-display font-black text-sm uppercase tracking-wider shadow-lg shadow-emerald-200/50 hover:shadow-xl transition-all border-b-4 border-emerald-700 cursor-pointer"
                >
                  Save & Return 🚀
                </motion.button>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Level Path Leaderboards */}
      <AnimatePresence>
        {leaderboardLevelId && (
          <Leaderboard 
            levelId={leaderboardLevelId}
            onClose={() => setLeaderboardLevelId(null)}
          />
        )}
      </AnimatePresence>

      {/* Personality Graduate Modal Overlay */}
      <AnimatePresence>
        {personalityRewardModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[250] bg-slate-955/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto select-none"
            onClick={() => setPersonalityRewardModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-gradient-to-b from-[#1e1b4b] via-[#0f172a] to-slate-950 text-white rounded-[3rem] border-8 border-amber-405 max-w-2xl w-full p-6 sm:p-10 shadow-[0_0_50px_rgba(251,191,36,0.3)] relative overflow-hidden my-8"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Celebration background sparkles */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-405/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

              <button 
                type="button"
                onClick={() => {
                  playSound('POP');
                  setPersonalityRewardModalOpen(false);
                }}
                className="absolute top-4 right-4 text-slate-400 hover:text-white bg-slate-900/60 p-2 rounded-full border border-slate-800 transition-all font-sans font-bold cursor-pointer"
              >
                ✕
              </button>

              <div className="text-center">
                <motion.div 
                  initial={{ rotate: -15, scale: 0.5 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ type: "spring", damping: 10 }}
                  className="inline-block bg-amber-400 text-amber-955 font-display font-black uppercase text-xs tracking-widest px-6 py-2 rounded-full shadow-lg mb-4"
                >
                  🏆 MINI GRADUATE UNIVERSE
                </motion.div>

                <h2 className="text-3xl sm:text-4xl font-display font-black uppercase tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 leading-tight">
                  Secret Personality Unleashed!
                </h2>
                <p className="text-xs text-slate-300 font-medium max-w-md mx-auto mt-2 leading-relaxed">
                  Congratulations! You cleared Mathematics, English Island, Hindi Island, and Fun Adventures. You are officially a master explorer!
                </p>

                {/* Dashboard stats layout */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-6">
                  <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 text-center shadow-lg">
                    <span className="text-2xl block mb-1">⚡</span>
                    <span className="text-lg font-black text-amber-400 block">{xp}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total XP</span>
                  </div>
                  <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 text-center shadow-lg">
                    <span className="text-2xl block mb-1">⭐</span>
                    <span className="text-lg font-black text-amber-400 block">{stars}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Stars Received</span>
                  </div>
                  <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 text-center shadow-lg">
                    <span className="text-2xl block mb-1">🏅</span>
                    <span className="text-lg font-black text-amber-400 block">{badges.length}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Badges</span>
                  </div>
                  <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 text-center shadow-lg">
                    <span className="text-2xl block mb-1">🛡️</span>
                    <span className="text-lg font-black text-amber-400 block">4/4</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Islands</span>
                  </div>
                </div>

                {/* Reward Previews Interactive Zone */}
                <div className="bg-slate-900/50 border border-slate-800/80 rounded-[2rem] p-6 text-left my-6 relative shadow-inner">
                  <h3 className="text-sm font-black uppercase text-amber-400 tracking-wider mb-4 border-b border-slate-800 pb-2 flex items-center justify-between">
                    <span>🎁 Your Unlocked Graduate Kit</span>
                    <span className="text-xs bg-purple-900/60 text-purple-300 border border-purple-800 px-2 rounded-full py-0.5 lowercase">4 rewards</span>
                  </h3>
                  
                  <div className="space-y-4">
                    {/* Feature 1: Learning Personality Profile */}
                    <div className="flex gap-4 items-start bg-slate-950/60 p-4 border border-slate-900 rounded-2xl">
                      <div className="text-3xl bg-slate-900 p-2.5 rounded-full border border-slate-800 shadow">✨</div>
                      <div>
                        <h4 className="text-xs font-black uppercase text-indigo-300">My Learning Personality</h4>
                        <p className="text-[11px] text-slate-300 leading-relaxed mt-1">
                          You are a <strong className="text-amber-400">Cosmic Explorer & Storyteller</strong>! You show high curious empathy, manners, and outstanding logical spatial classification scores in your games!
                        </p>
                      </div>
                    </div>

                    {/* Feature 2: Companion pet choice */}
                    <div className="flex gap-4 items-start bg-slate-950/60 p-4 border border-slate-900 rounded-2xl">
                      <div className="text-3xl bg-slate-900 p-2.5 rounded-full border border-slate-800 shadow">🦄</div>
                      <div>
                        <h4 className="text-xs font-black uppercase text-pink-300">Companion Animal: Aurora the Magic Star-Pegasus</h4>
                        <p className="text-[11px] text-slate-300 leading-relaxed mt-1">
                          Your final companion is formally unlocked! Aurora flies alongside your chosen explorer avatar in the story sandbox and awards bonus dice-roll points!
                        </p>
                      </div>
                    </div>

                    {/* Feature 3: Exclusive Badge */}
                    <div className="flex gap-4 items-start bg-slate-950/60 p-4 border border-slate-900 rounded-2xl">
                      <div className="text-3xl bg-slate-900 p-2.5 rounded-full border border-slate-800 shadow">🏅</div>
                      <div>
                        <h4 className="text-xs font-black uppercase text-yellow-300">Grand Master Quest Medal</h4>
                        <p className="text-[11px] text-slate-300 leading-relaxed mt-1">
                          Your profile has been credited with the ultra-rare <strong>Grand Master Quest</strong> badge, now viewable inside your digital Badge collection drawer!
                        </p>
                      </div>
                    </div>

                    {/* Feature 4: Graduation Certificate representation */}
                    <div className="bg-gradient-to-br from-amber-500/10 via-amber-200/5 to-purple-500/10 border-2 border-amber-400/30 rounded-2xl p-6 relative overflow-hidden text-center flex flex-col items-center">
                      <div className="absolute top-2 right-2 border-2 border-red-500/40 text-red-500/60 font-black text-[9px] uppercase tracking-widest p-1 border-dashed rotate-12 select-none rounded">
                        🏆 ACCREDITED
                      </div>
                      
                      <span className="text-4xl block mb-2">📜</span>
                      <h4 className="font-display font-black uppercase text-amber-300 text-sm tracking-widest leading-none">GRADUATION CERTIFICATE</h4>
                      <div className="w-16 h-0.5 bg-amber-400 my-2" />
                      <p className="text-[10px] text-slate-400 italic">This proudly certifies that our student is an official</p>
                      <p className="font-sans font-black text-amber-200 uppercase text-lg mt-0.5 tracking-wider">BRAIN ARENA GRADUATE</p>
                      <p className="text-[9px] text-slate-400 max-w-sm leading-relaxed mt-1.5 font-bold">
                        For demonstrating outstanding learning performance, logic completion, and manners across all modules in this learning universe.
                      </p>
                      <p className="text-[8px] text-slate-500 mt-3 font-mono">ID: {`BA-GP-SF83K9`} • DATE: {new Date().toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                {/* Return button */}
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    playSound('POP');
                    setPersonalityRewardModalOpen(false);
                    setShowCustomizer(true);
                  }}
                  className="w-full bg-gradient-to-r from-amber-400 to-amber-500 text-amber-955 p-4 rounded-2xl font-display font-black text-xs uppercase tracking-widest shadow-xl border-b-4 border-amber-600 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>🌈</span> Customize Mascot Outfit with Companion!
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
