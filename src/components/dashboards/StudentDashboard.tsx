import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Trophy,
  Star,
  Zap,
  Award,
  Target,
  Flame,
  ArrowLeft,
  ChevronRight,
  TrendingUp,
  Map,
  Mic,
  Music,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell,
} from "recharts";
import { useSound } from "../SoundManager";
import { Mascot } from "../Mascot";
import { UserProfile, LEVELS, SkillStats } from "../../types";

// Custom Animated Flame that grows in intensity as the streak count increases
interface AnimatedFlameProps {
  streak: number;
  size?: number;
}

const AnimatedFlame: React.FC<AnimatedFlameProps> = ({ streak, size = 28 }) => {
  const baseIntensity = streak || 1;
  const scale = Math.min(1 + baseIntensity * 0.12, 2.2); // scales the flame container
  const speed = Math.max(0.4, 1.2 - baseIntensity * 0.08); // gets faster (shorter duration)
  const glowOpacity = Math.min(0.2 + baseIntensity * 0.08, 0.85);
  const particleCount = Math.min(2 + baseIntensity, 10);

  // Generate unique sparks
  const sparks = Array.from({ length: particleCount }).map((_, i) => ({
    id: i,
    delay: i * (speed / particleCount),
    xOffset: (i - particleCount / 2) * (4 + baseIntensity * 0.8),
  }));

  return (
    <div className="relative flex items-center justify-center shrink-0 select-none animate-pulse-slow" style={{ width: size, height: size }}>
      {/* Background radial fire glow, increases opacity & size with streak */}
      <motion.div
        className="absolute rounded-full bg-orange-500 blur-md pointer-events-none"
        style={{
          width: size * 1.1 + baseIntensity * 2,
          height: size * 1.1 + baseIntensity * 2,
          opacity: glowOpacity,
        }}
        animate={{
          scale: [1, 1.15, 0.95, 1],
        }}
        transition={{
          duration: speed * 1.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Outer Flame (Red-Orange) */}
      <motion.svg
        viewBox="0 0 24 24"
        style={{ width: size * 1.15, height: size * 1.15, originY: "100%", originX: "50%" }}
        className="absolute drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]"
        animate={{
          scaleY: [1, 1.15 * scale, 0.95 * scale, 1.1 * scale, 1],
          scaleX: [1, 0.9 * scale, 1.1 * scale, 0.95 * scale, 1],
          skewX: [0, 4, -4, 2, 0],
          rotate: [0, 3, -3, 1, 0],
        }}
        transition={{
          duration: speed,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <path
          d="M12 2C12 2 17 6.5 17 11.5C17 14.8333 14.8333 17.5 12 17.5C9.16667 17.5 7 14.8333 7 11.5C7 6.5 12 2 12 2Z"
          fill="url(#outerFireGlow)"
        />
        <defs>
          <radialGradient id="outerFireGlow" cx="50%" cy="80%" r="50%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0.8" />
          </radialGradient>
        </defs>
      </motion.svg>

      {/* Inner Flame (Orange-Yellow) */}
      <motion.svg
        viewBox="0 0 24 24"
        style={{ width: size * 0.85, height: size * 0.85, originY: "100%", originX: "50%" }}
        className="absolute drop-shadow-[0_0_6px_rgba(245,158,11,0.6)] pointer-events-none"
        animate={{
          scaleY: [1, 1.25, 0.85, 1.2, 1],
          scaleX: [1, 0.8, 1.1, 0.9, 1],
          rotate: [0, -5, 5, -2, 0],
          y: [0, -1, 1, 0],
        }}
        transition={{
          duration: speed * 0.8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <path
          d="M12 4C12 4 16 7.5 16 11.5C16 14.1667 14.1667 16.5 12 16.5C9.83333 16.5 8 14.1667 8 11.5C8 7.5 12 4 12 4Z"
          fill="url(#innerFireGlow)"
        />
        <defs>
          <radialGradient id="innerFireGlow" cx="50%" cy="80%" r="50%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#ea580c" />
          </radialGradient>
        </defs>
      </motion.svg>

      {/* Core (Yellow-White) */}
      <motion.svg
        viewBox="0 0 24 24"
        style={{ width: size * 0.55, height: size * 0.55, originY: "100%", originX: "50%" }}
        className="absolute pointer-events-none"
        animate={{
          scaleY: [1, 1.3, 0.8, 1.15, 1],
          scaleX: [1, 0.75, 1.15, 0.85, 1],
        }}
        transition={{
          duration: speed * 0.6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <path
          d="M12 6C12 6 15 9 15 11.5C15 13.5 13.5 15 12 15C10.5 15 9 13.5 9 11.5C9 9 12 6 12 6Z"
          fill="url(#coreFireGlow)"
        />
        <defs>
          <radialGradient id="coreFireGlow" cx="50%" cy="85%" r="45%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="60%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.5" />
          </radialGradient>
        </defs>
      </motion.svg>

      {/* Spark particles floating up */}
      {sparks.map((spark) => (
        <motion.div
          key={spark.id}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: size * 0.08 + Math.min(baseIntensity * 0.2, 2.5),
            height: size * 0.08 + Math.min(baseIntensity * 0.2, 2.5),
            backgroundColor: "#fef08a",
            boxShadow: `0 0 ${size * 0.2}px #f97316`,
            bottom: "10%",
          }}
          initial={{ opacity: 0, y: 0, x: spark.xOffset }}
          animate={{
            opacity: [0, 0.95, 0.95, 0],
            y: [-size * 0.5 - baseIntensity * 3, -size * 1.3 - baseIntensity * 6],
            x: [spark.xOffset, spark.xOffset + (Math.random() - 0.5) * (size * 0.5)],
          }}
          transition={{
            duration: speed * (1.1 + Math.random() * 0.5),
            repeat: Infinity,
            delay: spark.delay,
            ease: "easeOut",
          }}
        />
      ))}
    </div>
  );
};

interface SkillDetail {
  title: string;
  emoji: string;
  description: string;
  homeActivity: string;
  milestone: string;
  gradient: string;
  textBadgeColor: string;
  colorHex: string;
}

const SKILL_DETAILS_DATA: Record<keyof SkillStats, SkillDetail> = {
  counting: {
    title: "Counting & Number Sense",
    emoji: "🔢",
    description: "Learning to assign exactly one number name to exactly one object (one-to-one correspondence) and understanding the last number counted represents the total amount.",
    homeActivity: "Count footsteps up the stairs, count buttons on shirts, or sort and count pieces of dry pasta together!",
    milestone: "Expected by age 4-5: Count up to 10 or 20 objects and tell how many there are in total.",
    gradient: "from-amber-400 to-orange-400",
    textBadgeColor: "bg-amber-100 text-amber-800 border-amber-200",
    colorHex: "#fbbf24",
  },
  matching: {
    title: "Pattern & Shape Matching",
    emoji: "🧩",
    description: "Identifying properties like visual shape, color, or category to determine match pairing and likeness.",
    homeActivity: "Sort and match laundry socks by size/color, or match standard cups to their corresponding lids.",
    milestone: "Expected by age 3-4: Match identical objects, colors, and geometric shapes.",
    gradient: "from-blue-400 to-sky-450",
    textBadgeColor: "bg-blue-100 text-blue-800 border-blue-200",
    colorHex: "#60a5fa",
  },
  sequencing: {
    title: "Strategic Sequencing",
    emoji: "🌉",
    description: "Understanding numerical progress order, filling in gaps, and laying out chronological step series.",
    homeActivity: "While reading stories, discuss sequence: 'What happened first? What came next? What is the ending?'",
    milestone: "Expected by age 4-5: Identify the first, next, and last steps in a simple 3-part sequence.",
    gradient: "from-teal-400 to-emerald-450",
    textBadgeColor: "bg-teal-100 text-teal-800 border-teal-200",
    colorHex: "#0d9488",
  },
  comparison: {
    title: "Set Comparison",
    emoji: "⚖️",
    description: "Analyzing open sets of items to determine which contains 'more', which has 'less', or if they are equal.",
    homeActivity: "Ask which fruit bowl has more bananas, or compare who has fewer crayons on their side of the table.",
    milestone: "Expected by age 4-5: Correctly identify groups containing 'more' or 'fewer' objects without counting.",
    gradient: "from-pink-400 to-rose-450",
    textBadgeColor: "bg-pink-100 text-pink-800 border-pink-200",
    colorHex: "#ec4899",
  },
  ordering: {
    title: "Relative Ordering",
    emoji: "🚂",
    description: "Ordering multiple items in succession based on size, height, weight, or ordinal numbers (1st, 2nd, 3rd).",
    homeActivity: "Line up three teddy bears or toy cars from smallest to biggest and find which one is in the middle.",
    milestone: "Expected by age 4: Arrange three elements in a size sequence (e.g. small, medium, large).",
    gradient: "from-fuchsia-400 to-purple-450",
    textBadgeColor: "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200",
    colorHex: "#d946ef",
  },
  addition: {
    title: "Early Addition",
    emoji: "🚀",
    description: "The initial combining of separate quantities to form a single combined set (adding parts together to make a whole).",
    homeActivity: "Place 2 pretzels on a plate, add 2 more under a cloth, and ask how many there are altogether.",
    milestone: "Expected by age 5: Handle single digit additions within 5 using tangible counting helpers.",
    gradient: "from-indigo-400 to-blue-500",
    textBadgeColor: "bg-indigo-100 text-indigo-800 border-indigo-200",
    colorHex: "#6366f1",
  },
  decomposition: {
    title: "Number Decomposition",
    emoji: "🌊",
    description: "Splitting a single whole number into various sub-bonds (e.g., recognizing that 5 can be 3 and 2, or 4 and 1).",
    homeActivity: "Take 5 crackers and practice breaking them into two piles: 'Look, we have 4 here and 1 here! That's 5 together!'",
    milestone: "Expected by age 5-6: Comfortably partition numbers up to 5 into smaller pairs.",
    gradient: "from-cyan-400 to-teal-450",
    textBadgeColor: "bg-cyan-100 text-cyan-800 border-cyan-200",
    colorHex: "#06b6d4",
  },
  logic: {
    title: "Repeating Logic",
    emoji: "🎨",
    description: "Spotting core repeating structures (like red-blue-red-blue) and predicting successive progression layouts.",
    homeActivity: "Draw simple shape patterns (e.g. circle, triangle, circle, triangle) on paper and ask what comes next.",
    milestone: "Expected by age 4-5: Duplicate, continue, and create basic AB or ABC patterns.",
    gradient: "from-emerald-400 to-green-500",
    textBadgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
    colorHex: "#10b981",
  },
};

const SKILL_THEME_GROUPS = [
  {
    id: "arithmetic",
    title: "Arithmetic & Number Play",
    description: "Building strong foundations in numbers, counting, and mental addition.",
    emoji: "🧮",
    gradient: "from-amber-200/30 via-yellow-100/20 to-orange-100/30 border-amber-200/50 shadow-amber-200/10",
    headerTextColor: "text-amber-900",
    skills: ["counting", "addition", "decomposition"] as (keyof SkillStats)[],
  },
  {
    id: "logic",
    title: "Logic, Sequences & Shapes",
    description: "Developing spatial intuition, precise matching, and repetition patterns.",
    emoji: "🧩",
    gradient: "from-emerald-200/30 via-teal-100/20 to-green-100/30 border-emerald-200/50 shadow-emerald-200/10",
    headerTextColor: "text-emerald-900",
    skills: ["matching", "logic", "sequencing"] as (keyof SkillStats)[],
  },
  {
    id: "comparison",
    title: "Comparison & Ordinals",
    description: "Formulating size sequencing, height matching, and weight balance.",
    emoji: "⚖️",
    gradient: "from-pink-200/30 via-fuchsia-100/20 to-rose-100/30 border-pink-200/50 shadow-pink-200/10",
    headerTextColor: "text-pink-900",
    skills: ["comparison", "ordering"] as (keyof SkillStats)[],
  },
];

interface StudentDashboardProps {
  profile: UserProfile;
  onBack: () => void;
  onSelectLevel: (id: number) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  profile,
  onBack,
  onSelectLevel,
}) => {
  const { playSound, isMuted, toggleMute } = useSound();
  const [activeSkill, setActiveSkill] = useState<keyof SkillStats>('counting');

  const xpProgress = profile.xp % 100;
  const nextLevelXp = 100;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <button
            onClick={() => {
              playSound("CLICK");
              onBack();
            }}
            className="bg-white p-4 rounded-3xl shadow-sm border-2 border-slate-100 hover:scale-105 transition-all text-slate-500"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-3xl md:text-5xl font-display font-black text-slate-900 text-center flex-1">
            MY ADVENTURE
          </h1>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              toggleMute();
              if (isMuted) {
                setTimeout(() => {
                  try { playSound("CLICK"); } catch (e) {}
                }, 50);
              }
            }}
            className="bg-white p-4 rounded-3xl shadow-sm border-2 border-slate-100 text-slate-500 hover:text-slate-700 cursor-pointer flex items-center justify-center"
            title={isMuted ? "Unmute sounds" : "Mute sounds"}
            aria-label={isMuted ? "Unmute sounds" : "Mute sounds"}
          >
            {isMuted ? (
              <VolumeX className="w-6 h-6 text-rose-500 animate-pulse" />
            ) : (
              <Volume2 className="w-6 h-6 text-purple-600" />
            )}
          </motion.button>
        </div>

        {/* Hero Profile */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:col-span-2 bg-brand-blue rounded-[3rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-brand-blue/30"
          >
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
              <div className="w-32 h-32 md:w-48 md:h-48 bg-white/20 backdrop-blur-md rounded-[2.5rem] border-4 border-white/30 flex items-center justify-center p-4">
                <Mascot customization={profile.customization} size="lg" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-col md:flex-row items-center gap-4 mb-4">
                  <span className="bg-brand-yellow text-slate-900 px-4 py-1 rounded-full font-display font-black text-sm uppercase tracking-widest">
                    Level {profile.playerLevel} Explorer
                  </span>
                  <div className="flex items-center gap-2 bg-slate-900/45 backdrop-blur-md pl-1.5 pr-4 py-1.5 rounded-full border border-white/25 shadow-lg">
                    <AnimatedFlame streak={profile.streak} size={26} />
                    <span className="font-display font-black text-sm tracking-wide text-brand-yellow">
                      {profile.streak} DAY STREAK
                    </span>
                  </div>
                </div>
                <h2 className="text-4xl md:text-6xl font-display font-black mb-6">
                  Explorer #{profile.playerLevel * 123}
                </h2>

                {/* XP Bar */}
                <div className="w-full">
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-sm font-black uppercase tracking-widest opacity-80">
                      Next Level {profile.playerLevel + 1}
                    </span>
                    <span className="text-sm font-black uppercase tracking-widest">
                      {xpProgress} / {nextLevelXp} XP
                    </span>
                  </div>
                  <div className="h-6 bg-white/20 rounded-full border-2 border-white/40 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${(xpProgress / nextLevelXp) * 100}%`,
                      }}
                      className="h-full bg-brand-yellow shadow-[0_0_20px_rgba(251,191,36,0.5)]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative Background Icons */}
            <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none">
              <Trophy className="w-64 h-64 rotate-12" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-[3rem] p-8 border-2 border-slate-100 shadow-xl flex flex-col justify-between"
          >
            <div>
              <h3 className="text-slate-400 font-display font-black text-xs uppercase tracking-widest mb-6 flex items-center gap-2">
                <Star className="w-4 h-4 text-brand-yellow fill-current" />
                TOTAL COLLECTION
              </h3>
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-3xl border border-slate-100">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-brand-yellow/20 text-brand-yellow rounded-2xl flex items-center justify-center">
                      <Star className="w-6 h-6 fill-current" />
                    </div>
                    <span className="font-display font-black text-slate-800 text-lg uppercase">
                      Stars
                    </span>
                  </div>
                  <span className="text-3xl font-display font-black text-slate-900">
                    {profile.stars}
                  </span>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-3xl border border-slate-100">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-brand-blue/20 text-brand-blue rounded-2xl flex items-center justify-center">
                      <Zap className="w-6 h-6" />
                    </div>
                    <span className="font-display font-black text-slate-800 text-lg uppercase">
                      XP Points
                    </span>
                  </div>
                  <span className="text-3xl font-display font-black text-slate-900">
                    {profile.xp}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <div className="flex justify-between items-center mb-4">
                <span className="text-slate-400 font-display font-black text-xs uppercase tracking-widest">
                  Badges
                </span>
                <span className="text-slate-900 font-display font-black">
                  {profile.badges.length} / 12
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {profile.badges.slice(0, 5).map((badge, i) => (
                  <motion.div
                    key={`top-badge-${badge.id || i}-${i}`}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    className="w-10 h-10 rounded-xl bg-brand-pink/10 text-xl flex items-center justify-center"
                  >
                    {badge.icon}
                  </motion.div>
                ))}
                {profile.badges.length > 5 && (
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 font-black text-xs flex items-center justify-center">
                    +{profile.badges.length - 5}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Learning Trends (30-Day Line Chart) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white rounded-[3rem] p-8 md:p-10 border-2 border-slate-100 shadow-xl mb-8 relative overflow-hidden text-left animate-fade-in"
        >
          {/********** Gradient Background Glows **********/}
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-100/10 blur-3.5xl rounded-full translate-x-12 -translate-y-12" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-blue/5 blur-3xl rounded-full -translate-x-12 translate-y-12" />

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200/50 px-3.5 py-1.5 rounded-full mb-3 text-amber-800">
                <TrendingUp className="w-4 h-4 text-amber-500 animate-bounce" />
                <span className="text-[10px] font-black uppercase tracking-widest">A Month of Magical Learning</span>
              </div>
              <h3 className="text-3xl font-display font-black text-slate-800">Learning Speed & Trends</h3>
              <p className="text-sm text-slate-500 mt-1 font-semibold leading-relaxed">
                Watch your brain's gold power grow day by day! See how many shining star candies you captured over the last month.
              </p>
            </div>

            {/* Core Stats Overview */}
            <div className="flex gap-4 w-full md:w-auto self-stretch md:self-auto">
              {(() => {
                // Generate data
                const starData = (() => {
                  const data = [];
                  const currentDate = new Date(2026, 4, 24); // May 24, 2026
                  for (let i = 29; i >= 0; i--) {
                    const d = new Date(currentDate);
                    d.setDate(currentDate.getDate() - i);
                    const formattedDate = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
                    const dayVal = d.getDate();
                    const seed = (dayVal * 7 + d.getMonth() * 13) % 11;
                    let stars = 0;
                    if (seed === 1 || seed === 3) {
                      stars = 1;
                    } else if (seed === 5) {
                      stars = 2;
                    } else if (seed === 8) {
                      stars = 3;
                    } else if (seed === 0 && d.getDay() !== 0) {
                      stars = 2;
                    } else if (d.getDay() === 6 || d.getDay() === 0) {
                      stars = (dayVal % 2 === 0) ? 3 : 0;
                    }
                    data.push({ date: formattedDate, stars });
                  }
                  return data;
                })();

                const totalStarsThisMonth = starData.reduce((acc, curr) => acc + curr.stars, 0);
                const activeDays = starData.filter(d => d.stars > 0).length;

                return (
                  <>
                    <div className="flex-1 md:flex-none bg-amber-50/50 border border-amber-100 p-4 rounded-3xl text-center min-w-[100px]">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Stars Acquired</span>
                      <span className="text-2xl font-display font-black text-amber-600 flex items-center justify-center gap-1">
                        🌟 {totalStarsThisMonth}
                      </span>
                    </div>
                    <div className="flex-1 md:flex-none bg-brand-blue/10 border border-brand-blue/20 p-4 rounded-3xl text-center min-w-[100px]">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Active Days</span>
                      <span className="text-2xl font-display font-black text-brand-blue">
                        📅 {activeDays}
                      </span>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          {/* Recharts Line Chart Container */}
          <div className="w-full h-64 sm:h-72 select-none relative mb-6">
            <ResponsiveContainer width="100%" height="100%">
              {(() => {
                const starData = (() => {
                  const data = [];
                  const currentDate = new Date(2026, 4, 24); // May 24, 2026
                  for (let i = 29; i >= 0; i--) {
                    const d = new Date(currentDate);
                    d.setDate(currentDate.getDate() - i);
                    const formattedDate = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
                    const dayVal = d.getDate();
                    const seed = (dayVal * 7 + d.getMonth() * 13) % 11;
                    let stars = 0;
                    if (seed === 1 || seed === 3) {
                      stars = 1;
                    } else if (seed === 5) {
                      stars = 2;
                    } else if (seed === 8) {
                      stars = 3;
                    } else if (seed === 0 && d.getDay() !== 0) {
                      stars = 2;
                    } else if (d.getDay() === 6 || d.getDay() === 0) {
                      stars = (dayVal % 2 === 0) ? 3 : 0;
                    }
                    data.push({ date: formattedDate, stars });
                  }
                  return data;
                })();

                return (
                  <LineChart
                    data={starData}
                    margin={{ top: 15, right: 10, left: -25, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="6 6" stroke="#f1f5f9" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#94a3b8", fontSize: 9, fontWeight: "750" }}
                      interval={3}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#94a3b8", fontSize: 9, fontWeight: "750" }}
                      allowDecimals={false}
                      domain={[0, 4]}
                    />
                    <Tooltip
                      cursor={{ stroke: "#e2e8f0", strokeWidth: 1.5, strokeDasharray: "3 3" }}
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          const starsCount = Number(data.stars) || 0;
                          
                          // Motivational funny children quotes based on stars count
                          const encouragement = 
                            starsCount >= 3 
                              ? "Superstar Explosion! 💥" 
                              : starsCount >= 2 
                              ? "Super Smart Work! 🧠✨" 
                              : starsCount >= 1 
                              ? "Precious Progress! 🧸" 
                              : "Mascot says: You got this! 💪";

                          return (
                            <div className="bg-white p-4 rounded-2xl border-2 border-amber-200 shadow-xl text-left select-none max-w-[180px]">
                              <p className="font-display font-black text-slate-800 uppercase tracking-tight text-[11px] mb-1.5 flex items-center gap-1">
                                <span>🚀 {data.date}</span>
                              </p>
                              <div className="space-y-1.5 font-semibold text-slate-500 text-[10px] leading-relaxed">
                                <p className="flex justify-between gap-4 border-b border-slate-100 pb-1">
                                  <span>⭐ Star Candies:</span>
                                  <span className="font-black text-amber-500">+{starsCount} Stars</span>
                                </p>
                                <p className="text-[9px] text-[#b45309] font-black uppercase tracking-wider bg-amber-50 px-1.5 py-0.5 rounded-md inline-block mt-1">
                                  {encouragement}
                                </p>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="stars"
                      stroke="#f59e0b"
                      strokeWidth={4.5}
                      dot={{ r: 4, strokeWidth: 2.5, fill: "#fff", stroke: "#eab308" }}
                      activeDot={{ r: 8, strokeWidth: 0, fill: "#f59e0b" }}
                    />
                  </LineChart>
                );
              })()}
            </ResponsiveContainer>
          </div>

          {/* Inspirational mascot speech bubble */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 bg-gradient-to-r from-amber-50/20 to-orange-50/10 rounded-[2rem] border border-amber-100/60 text-left">
            <div className="w-12 h-12 bg-amber-100 text-amber-700 font-extrabold text-2xl rounded-2xl flex items-center justify-center shrink-0 shadow-inner select-none">
              👑
            </div>
            <div>
              <span className="text-amber-600 font-display font-black tracking-wider text-[9px] uppercase block">
                Mascot Motivation Advice:
              </span>
              <p className="text-slate-600 font-bold ml-0.5 text-xs leading-normal">
                "Wow! Look at those golden peaks and valleys rise! Every single top of the line is a special day you conquered difficult math puzzles. Let's make tomorrow's gold spark fly even higher! 🏰⚡"
              </p>
            </div>
          </div>
        </motion.div>

        {/* Virtual Mastery Sticker Album */}
        {(() => {
          const CARDS_DATA = [
            {
              id: "master_learner_numbers",
              title: "Numbers & Counting",
              icon: "🔢🌟",
              color: "bg-amber-50/75 border-amber-200 text-amber-600 shadow-amber-100/50",
              glow: "shadow-lg shadow-amber-400/25",
              textColor: "text-amber-800",
              completed: profile.completedLevels.filter(id => id <= 8).length,
            },
            {
              id: "master_learner_geometry",
              title: "Geometry & Shapes",
              icon: "📐🟢",
              color: "bg-emerald-50/75 border-emerald-200 text-emerald-600 shadow-emerald-100/50",
              glow: "shadow-lg shadow-emerald-400/25",
              textColor: "text-emerald-800",
              completed: profile.completedLevels.filter(id => id >= 11 && id <= 15).length,
            },
            {
              id: "master_learner_toy_sorting",
              title: "Toy Sorting & Colors",
              icon: "🧸🎨",
              color: "bg-pink-50/75 border-pink-200 text-pink-600 shadow-pink-100/50",
              glow: "shadow-lg shadow-pink-400/25",
              textColor: "text-pink-800",
              completed: profile.completedLevels.filter(id => id >= 21 && id <= 25).length,
            },
            {
              id: "master_learner_pattern_play",
              title: "Patterns & Sequences",
              icon: "🧩🌈",
              color: "bg-indigo-50/75 border-indigo-200 text-indigo-600 shadow-indigo-100/50",
              glow: "shadow-lg shadow-indigo-400/25",
              textColor: "text-indigo-800",
              completed: profile.completedLevels.filter(id => id >= 31 && id <= 35).length,
            },
            {
              id: "master_learner_big_little",
              title: "Set Comparisons & Size",
              icon: "🐘⚖️",
              color: "bg-sky-50/75 border-sky-300 text-sky-600 shadow-sky-100/50",
              glow: "shadow-lg shadow-sky-400/25",
              textColor: "text-sky-800",
              completed: profile.completedLevels.filter(id => id >= 41 && id <= 45).length,
            },
            {
              id: "master_learner_english",
              title: "English Letters & Phonics",
              icon: "🔤🍎",
              color: "bg-teal-50/75 border-teal-200 text-teal-600 shadow-teal-100/50",
              glow: "shadow-lg shadow-teal-400/25",
              textColor: "text-teal-800",
              completed: profile.completedLevels.filter(id => id >= 51 && id <= 56).length,
            },
            {
              id: "master_learner_hindi",
              title: "Hindi Letters & Vocab",
              icon: "🇮🇳🎼",
              color: "bg-rose-50/75 border-rose-200 text-rose-600 shadow-rose-100/50",
              glow: "shadow-lg shadow-rose-400/25",
              textColor: "text-rose-800",
              completed: profile.completedLevels.filter(id => id >= 61 && id <= 66).length,
            },
            {
              id: "master_learner_adventures",
              title: "Jungle & Space Quests",
              icon: "🚀☄️",
              color: "bg-purple-50/75 border-purple-200 text-purple-600 shadow-purple-100/50",
              glow: "shadow-lg shadow-purple-400/25",
              textColor: "text-purple-800",
              completed: profile.completedLevels.filter(id => id >= 71 && id <= 77).length,
            }
          ];

          const totalUnlockedCount = CARDS_DATA.filter(c => c.completed >= 5).length;

          return (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18 }}
              className="bg-white rounded-[3.5rem] p-8 md:p-10 border-2 border-slate-100 shadow-xl mb-12 relative overflow-hidden text-left"
            >
              {/* Confetti or sparks style graphics in background */}
              <div className="absolute top-0 left-0 w-full h-2.5 bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-500" />
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 relative z-10">
                <div>
                  <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200/50 px-4 py-2 rounded-full mb-3 text-emerald-800">
                    <Award className="w-4 h-4 text-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-widest leading-none">Mastery Sticker Album</span>
                  </div>
                  <h3 className="text-3xl font-display font-black text-slate-800">My Master Learner Stickers</h3>
                  <p className="text-sm text-slate-500 mt-1.5 font-semibold leading-relaxed max-w-xl">
                    Earn beautiful virtual <strong className="text-emerald-500 font-extrabold">"Master Learner"</strong> stickers by completing 5 levels in any training category below!
                  </p>
                </div>
                
                <div className="bg-emerald-50/50 border-2 border-emerald-100/60 px-5 py-3.5 rounded-[2rem] flex items-center gap-3 shadow-inner shrink-0 self-stretch md:self-auto justify-center">
                  <div className="text-3.5xl scale-110">🏅</div>
                  <div className="text-left">
                    <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest block leading-none mb-1">Stickers Collected</span>
                    <span className="text-xl font-display font-black text-slate-800 leading-none">
                      {totalUnlockedCount} / 8 Unlocked
                    </span>
                  </div>
                </div>
              </div>

              {/* Grid of stickers */}
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-6 relative z-10">
                {CARDS_DATA.map((card, idx) => {
                  const isUnlocked = card.completed >= 5;
                  const progressPct = Math.min((card.completed / 5) * 100, 100);
                  
                  return (
                    <motion.div
                      key={`sticker-${card.id || idx}-${idx}`}
                      whileHover={{ scale: isUnlocked ? 1.05 : 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        if (isUnlocked) {
                          playSound("WIN");
                        } else {
                          playSound("CLICK");
                        }
                      }}
                      className={`relative p-5 rounded-[2.5rem] border-2 flex flex-col items-center justify-between text-center select-none transition-all duration-300 ${
                        isUnlocked 
                          ? `${card.color} ${card.glow} border-dashed cursor-pointer hover:border-solid` 
                          : "bg-slate-50 border-slate-100/80 text-slate-400"
                      }`}
                    >
                      {/* Unlocked star ribbon */}
                      {isUnlocked && (
                        <div className="absolute top-2.5 right-2.5 bg-white rounded-full p-1 border border-amber-200 shadow-sm">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
                        </div>
                      )}

                      {/* Ribbon banner */}
                      {isUnlocked && (
                        <div className="absolute -bottom-2 focus:outline-none left-1/2 -translate-x-1/2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-display font-black text-[9px] uppercase tracking-wider px-4 py-1 rounded-full shadow-md z-10 whitespace-nowrap">
                          🎓 MASTER
                        </div>
                      )}

                      {/* Sticker emoji/logo circle */}
                      <div className="my-3 relative flex items-center justify-center">
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center text-4.5xl shadow-md border-2 transition-transform duration-500 ${
                          isUnlocked 
                            ? "bg-white rotate-6 border-white scale-110 drop-shadow-md" 
                            : "bg-slate-200/50 border-slate-200 grayscale opacity-45 scale-90"
                        }`}>
                          {card.icon}
                        </div>
                        
                        {!isUnlocked && (
                          <span className="absolute bottom-[-2px] right-[-2px] bg-slate-200 text-slate-600 border-2 border-white text-[10px] font-black rounded-full px-2 py-0.5 shadow-sm">
                            {card.completed}/5
                          </span>
                        )}
                      </div>

                      {/* Description / Name */}
                      <div className="mt-2.5 mb-4">
                        <h4 className={`text-base font-display font-black leading-tight ${
                          isUnlocked ? "text-slate-800" : "text-slate-400"
                        }`}>
                          {card.title}
                        </h4>
                        
                        {isUnlocked ? (
                          <span className="text-[10px] font-black uppercase text-emerald-500 mt-1 block tracking-wider">
                            Master Sticker Unlocked!
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-400 mt-1 block tracking-wide">
                            Need 5 completed
                          </span>
                        )}
                      </div>

                      {/* Mini custom progress bar */}
                      <div className="w-full mt-auto">
                        <div className="h-2 bg-slate-200 rounded-full overflow-hidden relative">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPct}%` }}
                            transition={{ duration: 0.8 }}
                            className={`h-full rounded-full ${
                              isUnlocked 
                                ? "bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-400" 
                                : "bg-slate-300"
                            }`}
                          />
                        </div>
                        <span className="text-[10px] font-mono font-extrabold mt-2 block opacity-75">
                          {card.completed} / 5 completed
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          );
        })()}

        {/* Recent Achievements & Progress */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Achievement Timeline & Vocal Exercises column */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-8"
          >
            {/* Recent Achievements Card */}
            <div className="space-y-6">
              <h3 className="text-xl font-display font-black text-slate-900 flex items-center gap-3">
                <Award className="text-brand-pink w-6 h-6" />
                RECENT ACHIEVEMENTS
              </h3>
              <div className="space-y-4">
                {profile.badges.length === 0 ? (
                  <div className="bg-white p-8 rounded-3xl border-2 border-dashed border-slate-200 text-center text-slate-400 font-bold">
                    Complete levels to earn badges!
                  </div>
                ) : (
                  profile.badges
                    .slice(-3)
                    .reverse()
                    .map((badge, i) => (
                      <div
                        key={`recent-badge-${badge.id || i}-${i}`}
                        className="bg-white p-4 rounded-3xl border-2 border-slate-50 shadow-sm flex items-center gap-4 hover:border-brand-pink/30 hover:shadow-md transition-all"
                      >
                        <div className="w-16 h-16 bg-brand-pink/10 rounded-2xl flex items-center justify-center text-3xl">
                          {badge.icon}
                        </div>
                        <div className="flex-1">
                          <h4 className="text-lg font-display font-black text-slate-800 leading-none mb-1">
                            {badge.title}
                          </h4>
                          <p className="text-xs text-slate-400 font-black uppercase tracking-widest">
                            Unlocked at Level {Math.floor(i / 2) + 1}
                          </p>
                        </div>
                        <div className="text-brand-pink">
                          <Star className="w-6 h-6 fill-current" />
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>

            {/* Premium Recharts Vocal Exercises Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.35 }}
              className="bg-white p-6 sm:p-8 rounded-[3rem] border-2 border-slate-100/80 shadow-xl shadow-slate-100/40"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-rose-50 border border-rose-100 text-rose-500 rounded-2xl flex items-center justify-center">
                    <Mic className="w-6 h-6 animate-pulse" />
                  </div>
                  <div className="text-left">
                    <h4 className="text-lg font-display font-black text-slate-800">
                      🎙️ Voice Power Club
                    </h4>
                    <p className="text-[10px] text-slate-400 font-semibold tracking-tight">
                      Successful vocal exercises over past 7 days
                    </p>
                  </div>
                </div>
                <div className="bg-rose-50 text-rose-600 px-3 py-1.5 rounded-full border border-rose-100 flex items-center gap-1 select-none">
                  <Sparkles className="w-3 h-3 fill-current text-rose-500" />
                  <span className="text-[9px] font-black uppercase tracking-widest">
                    Vocal Star
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-500 font-medium mb-6 leading-relaxed text-left">
                Keep the rhythm up! Tracks sound matching, animal call-and-response mimics, and voice patterns completed correctly inside your modules.
              </p>

              {/* Weekly Performance Stats Badges */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="bg-rose-50/30 border border-rose-100/50 p-3 rounded-2xl text-center">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Completed</span>
                  <span className="text-lg font-display font-black text-rose-600">28</span>
                </div>
                <div className="bg-amber-50/30 border border-amber-100/50 p-3 rounded-2xl text-center">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Daily Goal</span>
                  <span className="text-lg font-display font-black text-amber-600">3 ✨</span>
                </div>
                <div className="bg-emerald-50/30 border border-emerald-100/50 p-3 rounded-2xl flex flex-col items-center justify-center text-center">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Streak</span>
                  <div className="flex items-center justify-center gap-1.5">
                    <AnimatedFlame streak={profile.streak} size={20} />
                    <span className="text-base font-display font-black text-emerald-600">{profile.streak} Days</span>
                  </div>
                </div>
              </div>

              {/* Bar Chart Container */}
              <div className="w-full h-52 select-none relative mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { day: "Sun", completed: 2, goal: 3 },
                      { day: "Mon", completed: 4, goal: 3 },
                      { day: "Tue", completed: 2, goal: 3 },
                      { day: "Wed", completed: 5, goal: 3 },
                      { day: "Thu", completed: 3, goal: 3 },
                      { day: "Fri", completed: 7, goal: 3 },
                      { day: "Sat", completed: 5, goal: 3 },
                    ]}
                    margin={{ top: 10, right: 0, left: -32, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="4 4" stroke="#f1f5f9" vertical={false} />
                    <XAxis
                      dataKey="day"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#64748b", fontSize: 10, fontWeight: "800" }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#94a3b8", fontSize: 9, fontWeight: "700" }}
                      allowDecimals={false}
                      domain={[0, 8]}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(244, 114, 182, 0.04)" }}
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          const count = Number(data.completed) || 0;
                          const hit = count >= Number(data.goal);
                          return (
                            <div className="bg-white p-3 rounded-2xl border-2 border-slate-105/80 shadow-xl text-left select-none">
                              <p className="font-display font-black text-slate-800 uppercase tracking-tight text-[11px] mb-1.5 flex items-center gap-1">
                                <span>📅 {data.day}day Training</span>
                              </p>
                              <div className="space-y-1 font-semibold text-slate-500 text-[10px]">
                                <p className="flex justify-between gap-4">
                                  <span>🎙️ Exercises Worked:</span>
                                  <span className="font-black text-rose-500">{data.completed}</span>
                                </p>
                                <p className="flex justify-between gap-4">
                                  <span>🎯 Target Goal:</span>
                                  <span className="font-bold text-slate-400">{data.goal}</span>
                                </p>
                                <p className="flex justify-between gap-4 border-t border-slate-100/80 pt-1 mt-1 font-bold">
                                  <span>🚀 Status:</span>
                                  <span className={hit ? "text-emerald-500 font-extrabold" : "text-amber-500 font-extrabold"}>
                                    {hit ? "Goal Met! 🎉" : "Keep Singing! ✨"}
                                  </span>
                                </p>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar
                      dataKey="completed"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={28}
                    >
                      {[2, 4, 2, 5, 3, 7, 5].map((val, idx) => {
                        const isToday = idx === 6; // Saturday
                        const meetsGoal = val >= 3;
                        return (
                          <Cell
                            key={`vocal-cell-${idx}`}
                            fill={isToday ? "#f472b6" : meetsGoal ? "#fda4af" : "#fecdd3"}
                          />
                        );
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Voice practice action tip */}
              <div className="flex items-center gap-3 p-3.5 bg-rose-50/20 rounded-2xl border border-rose-150/40 text-left">
                <Music className="w-5 h-5 text-rose-450 shrink-0" />
                <div>
                  <span className="text-rose-500 font-display font-black tracking-wider text-[9px] uppercase block">
                    Parental Sound Play Idea:
                  </span>
                  <p className="text-slate-600 font-semibold text-[10px] leading-normal italic">
                    "Practice high vs. low animal growls during family storytelling to boost phonics muscle memory! 🦁"
                  </p>
                </div>
              </div>
            </motion.div>

          </motion.div>

          {/* World Statistics */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            <h3 className="text-xl font-display font-black text-slate-900 flex items-center gap-3">
              <Target className="text-brand-green w-6 h-6 animate-pulse" />
              SKILL MASTERY & GUIDES
            </h3>
            <div className="bg-white p-6 sm:p-8 rounded-[3rem] border-2 border-slate-50 shadow-xl shadow-slate-100/40">
              
              {/* Radar Chart Title / Description */}
              <div className="text-center md:text-left mb-6">
                <span className="text-[10px] font-bold text-brand-green uppercase tracking-widest block mb-1">
                  Math Growth Portfolio
                </span>
                <h4 className="text-xl font-display font-black text-slate-800">
                  🔮 Math Shape Explorer
                </h4>
                <p className="text-xs text-slate-400 font-semibold mt-1 leading-relaxed">
                  Visualize your child's brain growth across cognitive disciplines compared to the baseline goal 🎯. Tap on any skill below to see parenting insights and play ideas!
                </p>
              </div>

              {/* Recharts Radar Chart with Target Guide Baseline */}
              <div className="w-full h-80 flex justify-center items-center py-2 relative select-none">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart
                    cx="50%"
                    cy="50%"
                    outerRadius="75%"
                    data={Object.entries(profile.skills).map(([key, value]) => {
                      const skillNamesMap: Record<string, string> = {
                        counting: 'Counting 🔢',
                        matching: 'Matching 🧩',
                        sequencing: 'Sequencing 🌉',
                        comparison: 'Comparing ⚖️',
                        ordering: 'Ordering 🚂',
                        addition: 'Addition 🚀',
                        decomposition: 'Bonds 🌊',
                        logic: 'Logic 🎨',
                      };
                      return {
                        subject: skillNamesMap[key] || key.charAt(0).toUpperCase() + key.slice(1),
                        value: Math.min(100, (Number(value) || 0) * 5),
                        milestone: 60, // visual target goal for this grade
                      };
                    })}
                  >
                    <PolarGrid stroke="#e2e8f0" strokeWidth={1} />
                    <PolarAngleAxis
                      dataKey="subject"
                      tick={{ fill: '#475569', fontSize: 10, fontWeight: '800' }}
                    />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 100]}
                      tick={{ fill: '#94a3b8', fontSize: 8, fontWeight: '700' }}
                      axisLine={false}
                    />
                    <Radar
                      name="Milestone Goal 🎯"
                      dataKey="milestone"
                      stroke="#94a3b8"
                      fill="#94a3b8"
                      fillOpacity={0.05}
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                    />
                    <Radar
                      name="Child's Strength 🚀"
                      dataKey="value"
                      stroke="#3b82f6"
                      fill="#3b82f6"
                      fillOpacity={0.25}
                      strokeWidth={3}
                      activeDot={{ r: 8, fill: '#3b82f6', stroke: '#fff', strokeWidth: 3 }}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-white p-3 rounded-2xl border-2 border-slate-100 shadow-xl text-xs">
                              <p className="font-display font-black text-slate-800 uppercase tracking-tight text-[11px] mb-1">{data.subject}</p>
                              <div className="space-y-1 font-semibold text-slate-500 text-[10px]">
                                <p className="flex justify-between gap-4">
                                  <span>🚀 Strength Level:</span>
                                  <span className="font-extrabold text-[#3b82f6]">{data.value}%</span>
                                </p>
                                <p className="flex justify-between gap-4">
                                  <span>🎯 Milestone Target:</span>
                                  <span className="font-extrabold text-slate-400">{data.milestone}%</span>
                                </p>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* Legend Indicator */}
              <div className="flex justify-center gap-6 text-[10px] sm:text-xs font-bold text-slate-500 mb-6 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 bg-blue-500/30 border-2 border-blue-500 rounded-full inline-block" />
                  <span>My Explorer Progress 🚀</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 bg-slate-100 border border-slate-300 border-dashed rounded-full inline-block" />
                  <span>Developmental Target 🎯</span>
                </div>
              </div>

              {/* Detailed Progress Grid with Click To Select */}
              <div>
                <h5 className="text-[11px] font-display font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center justify-between">
                  <span>🏆 Tap a Topic to Explore Guides</span>
                  <span className="text-brand-green font-sans font-bold text-[10px]">Max level: 100%</span>
                </h5>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 text-left">
                  {SKILL_THEME_GROUPS.map((group) => (
                    <div
                      key={group.id}
                      className={`rounded-[2rem] p-5 border bg-gradient-to-br ${group.gradient} shadow-md transition-all flex flex-col`}
                    >
                      {/* Theme Group Header */}
                      <div className="flex items-start gap-3 mb-4 pb-3 border-b border-white/50">
                        <span className="text-2xl select-none leading-none pt-0.5">{group.emoji}</span>
                        <div>
                          <h6 className={`font-display font-black text-xs uppercase tracking-tight ${group.headerTextColor}`}>
                            {group.title}
                          </h6>
                          <p className="text-[10px] text-slate-500 font-semibold leading-normal mt-0.5">
                            {group.description}
                          </p>
                        </div>
                      </div>

                      {/* Skills List in Group */}
                      <div className="space-y-2.5 flex-1 flex flex-col justify-start">
                        {group.skills.map((skill) => {
                          const skillInfo = SKILL_DETAILS_DATA[skill];
                          if (!skillInfo) return null;
                          const percentValue = Math.min(100, (profile.skills[skill] || 0) * 5);
                          const isActive = activeSkill === skill;
                          return (
                            <motion.div
                              key={skill}
                              whileHover={{ y: -2, scale: 1.01 }}
                              whileTap={{ scale: 0.99 }}
                              onClick={() => {
                                playSound('CLICK');
                                setActiveSkill(skill);
                              }}
                              className={`p-3 rounded-2xl border transition-all cursor-pointer text-left relative flex flex-col justify-between ${
                                isActive
                                  ? 'bg-white border-blue-400 shadow-md ring-2 ring-blue-100'
                                  : 'bg-white/75 hover:bg-white border-slate-200/40 hover:border-slate-350 shadow-sm'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1.5">
                                <div className="flex items-center gap-1.5 overflow-hidden">
                                  <span className="text-sm select-none leading-none">{skillInfo.emoji}</span>
                                  <span className={`text-[10px] font-black uppercase tracking-wider truncate ${isActive ? 'text-blue-600' : 'text-slate-700'}`}>
                                    {skillInfo.title.split(' & ')[0]}
                                  </span>
                                </div>
                                <span className={`text-[10px] font-black ${isActive ? 'text-blue-600' : 'text-slate-500'}`}>
                                  {percentValue}%
                                </span>
                              </div>

                              {/* Simple Small Progress Bar */}
                              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1 relative">
                                <div
                                  className={`h-full rounded-full transition-all duration-500 bg-gradient-to-r ${skillInfo.gradient}`}
                                  style={{ width: `${percentValue || 5}%` }}
                                />
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Active Support Card */}
                {activeSkill && SKILL_DETAILS_DATA[activeSkill] && (
                  <motion.div
                    key={activeSkill}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-sky-50/40 rounded-3xl p-5 border border-sky-100"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-3xl select-none">{SKILL_DETAILS_DATA[activeSkill].emoji}</span>
                      <div className="text-left">
                        <h4 className="text-sm font-display font-black text-slate-800 uppercase tracking-tight">
                          {SKILL_DETAILS_DATA[activeSkill].title}
                        </h4>
                        <span className="text-[9px] font-black text-sky-650 uppercase tracking-widest bg-sky-100/60 border border-sky-200/50 px-2 py-0.5 rounded-full inline-block">
                          Primary Cognitive Skill
                        </span>
                      </div>
                    </div>
                    
                    <div className="space-y-3.5 text-left text-slate-600 font-semibold text-xs leading-relaxed">
                      <p>
                        <strong className="text-slate-800 block text-[10px] font-black uppercase tracking-wider">What it is:</strong>
                        {SKILL_DETAILS_DATA[activeSkill].description}
                      </p>
                      
                      <div className="p-3.5 bg-white rounded-2xl border border-sky-100/50 shadow-sm leading-relaxed">
                        <span className="text-emerald-500 font-black tracking-wider text-[9px] uppercase block mb-1">🏡 At-Home Play Idea:</span>
                        <p className="italic text-slate-705">"{SKILL_DETAILS_DATA[activeSkill].homeActivity}"</p>
                      </div>

                      <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                        <span className="text-slate-550 font-black tracking-wider text-[9px] uppercase block mb-1">🎯 Preschool Development Milestone Goal:</span>
                        <p className="text-slate-700 font-bold">{SKILL_DETAILS_DATA[activeSkill].milestone}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

            </div>
          </motion.div>
        </div>

        {/* Call to Action: Next Adventure */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-12 bg-white p-6 rounded-[3rem] border-2 border-slate-100 shadow-xl flex flex-col md:flex-row items-center gap-8 group cursor-pointer hover:border-brand-blue/30 transition-all"
          onClick={() => {
            playSound("POP");
            onBack();
          }}
        >
          <div className="w-24 h-24 bg-brand-blue/10 rounded-[2rem] flex items-center justify-center">
            <Map className="text-brand-blue w-10 h-10" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-2xl font-display font-black text-slate-800">
              Ready for the next world?
            </h3>
            <p className="text-slate-500 font-semibold tracking-tight">
              Level {Math.max(...profile.unlockedLevels)} awaits you in the
              Jungle!
            </p>
          </div>
          <div className="bg-brand-blue text-white px-8 py-4 rounded-2xl font-display font-black shadow-lg shadow-brand-blue/20 group-hover:scale-105 transition-all">
            GO TO MAP
            <ChevronRight className="inline-block ml-2 w-5 h-5" />
          </div>
        </motion.div>
      </div>
    </div>
  );
};
