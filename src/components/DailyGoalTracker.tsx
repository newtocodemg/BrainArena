import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, Trophy, Sparkles, Flame, CheckCircle, ArrowRight, Settings, Info } from 'lucide-react';
import { useSound } from './SoundManager';

interface DailyGoalTrackerProps {
  currentStars: number;
  xp: number;
  onAwardReward?: (xp: number, stars: number) => void;
}

interface DailyGoalObj {
  date: string;
  starsEarned: number;
  targetStars: number;
  goalCelebrated: boolean;
}

export const DailyGoalTracker: React.FC<DailyGoalTrackerProps> = ({
  currentStars,
  xp,
  onAwardReward
}) => {
  const { playSound } = useSound();
  const [goal, setGoal] = useState<DailyGoalObj>(() => {
    const todayStr = new Date().toDateString();
    const saved = localStorage.getItem('brain_arena_daily_goal');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.date === todayStr) {
          return parsed;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return {
      date: todayStr,
      starsEarned: 0,
      targetStars: 10, // Default 10 stars goal
      goalCelebrated: false
    };
  });

  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false);
  const [confettiBurst, setConfettiBurst] = useState<Array<{ id: number; r: number; delay: number; angle: number; color: string }>>([]);
  const [showGoalSettings, setShowGoalSettings] = useState(false);

  // Monitor stars count difference to record today's earnings
  const prevStarsRef = useRef<number>(currentStars);
  const goalRef = useRef(goal);

  useEffect(() => {
    goalRef.current = goal;
  }, [goal]);

  useEffect(() => {
    const todayStr = new Date().toDateString();
    const diff = currentStars - prevStarsRef.current;

    if (diff > 0 && prevStarsRef.current > 0) {
      const prevGoal = goalRef.current;
      const updatedStars = prevGoal.date === todayStr ? prevGoal.starsEarned + diff : diff;
      const reachedGoal = updatedStars >= prevGoal.targetStars;
      const shouldCelebrate = reachedGoal && !prevGoal.goalCelebrated;

      const updatedGoal = {
        date: todayStr,
        starsEarned: updatedStars,
        targetStars: prevGoal.targetStars,
        goalCelebrated: prevGoal.goalCelebrated || shouldCelebrate
      };

      localStorage.setItem('brain_arena_daily_goal', JSON.stringify(updatedGoal));
      setGoal(updatedGoal);

      // Perform side effects cleanly inside useEffect instead of setState updater
      if (shouldCelebrate) {
        playSound('LEVEL_UP');
        setIsMilestoneModalOpen(true);
        triggerConfettiParticles();
        // Dispatch global custom event for Mascot expressions
        window.dispatchEvent(new CustomEvent('correct-answer'));
        // Award 50 bonus XP and 5 bonus stars
        if (onAwardReward) {
          onAwardReward(50, 5); 
        }
      } else {
        playSound('CORRECT');
      }
    } else if (prevStarsRef.current === 0 && currentStars > 0) {
      // Direct load safeguard
      prevStarsRef.current = currentStars;
    }
    prevStarsRef.current = currentStars;
  }, [currentStars, playSound, onAwardReward]);

  const triggerConfettiParticles = () => {
    const particles = Array.from({ length: 25 }).map((_, i) => ({
      id: `${i}-${Date.now()}-${Math.random()}`,
      r: Math.random() * 20 + 10,
      delay: Math.random() * 0.4,
      angle: Math.random() * 360,
      color: ['#ec4899', '#f43f5e', '#a855f7', '#3b82f6', '#10b981', '#fbbf24'][i % 6]
    }));
    setConfettiBurst(particles);
    setTimeout(() => {
      setConfettiBurst([]);
    }, 4000);
  };

  const changeTargetGoal = (newTarget: number) => {
    playSound('POP');
    const todayStr = new Date().toDateString();
    const prevGoal = goal;
    const reachedGoal = prevGoal.starsEarned >= newTarget;
    const shouldCelebrate = reachedGoal && !prevGoal.goalCelebrated;

    const updatedGoal = {
      ...prevGoal,
      date: todayStr,
      targetStars: newTarget,
      goalCelebrated: prevGoal.goalCelebrated || shouldCelebrate
    };

    localStorage.setItem('brain_arena_daily_goal', JSON.stringify(updatedGoal));
    setGoal(updatedGoal);

    if (shouldCelebrate) {
      playSound('LEVEL_UP');
      setIsMilestoneModalOpen(true);
      triggerConfettiParticles();
      if (onAwardReward) {
        onAwardReward(50, 5);
      }
    }
  };

  const percentComplete = Math.min(100, Math.round((goal.starsEarned / goal.targetStars) * 100));

  return (
    <div className="w-full max-w-lg bg-gradient-to-br from-indigo-950 via-purple-900 to-indigo-900 rounded-[2.5rem] border-6 border-white/25 p-5 md:p-6 shadow-2xl relative overflow-hidden select-none mb-10 group">
      
      {/* Background magical elements */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-pink-500 rounded-full blur-[40px] opacity-20 pointer-events-none" />
      <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-cyan-400 rounded-full blur-[35px] opacity-20 pointer-events-none" />
      
      {/* Confetti Spawner inside Container */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-30">
        {confettiBurst.map(p => (
          <motion.div
            key={p.id}
            initial={{ scale: 0, x: '50%', y: '50%', opacity: 1 }}
            animate={{
              x: `${50 + Math.cos(p.angle * Math.PI / 180) * p.r * 8}%`,
              y: `${50 + Math.sin(p.angle * Math.PI / 180) * p.r * 8}%`,
              opacity: [1, 1, 0],
              scale: [0.5, 1.5, 0],
              rotate: [0, 360]
            }}
            transition={{ duration: 1.8, delay: p.delay, ease: "easeOut" }}
            className="absolute left-0 top-0 w-4 h-4 rounded-full flex items-center justify-center font-bold text-lg"
            style={{ color: p.color }}
          >
            ⭐
          </motion.div>
        ))}
      </div>

      {/* Main Grid Header */}
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-400 rounded-2xl flex items-center justify-center text-white border-2 border-white/40 shadow-md transform -rotate-3 group-hover:rotate-6 transition-transform">
            <Trophy className="w-5 h-5 text-amber-950 fill-amber-950 animate-bounce" />
          </div>
          <div>
            <h3 className="font-display font-black text-white text-base tracking-tight uppercase leading-none flex items-center gap-1.5">
              Daily Star Goal
              {percentComplete >= 100 && (
                <span className="text-xs bg-emerald-500 text-white font-sans font-extrabold px-1.5 py-0.5 rounded-full inline-block animate-pulse">
                  DONE!
                </span>
              )}
            </h3>
            <p className="text-white/60 font-sans font-bold text-[10.5px] uppercase tracking-wider mt-1">
              Grow your brain muscles every day!
            </p>
          </div>
        </div>

        {/* Action icons button */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              playSound('POP');
              setShowGoalSettings(!showGoalSettings);
            }}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center transition-all cursor-pointer border border-white/10"
            title="Configure Target Goal"
          >
            <Settings className={`w-4 h-4 ${showGoalSettings ? 'rotate-95' : ''} transition-transform`} />
          </button>
        </div>
      </div>

      {/* Conditional settings panel with animated dropdown */}
      <AnimatePresence>
        {showGoalSettings && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mt-3.5 bg-white/5 border border-white/10 rounded-2xl p-3 relative z-10 text-left"
          >
            <p className="text-white/80 font-display font-bold text-[11px] mb-2 uppercase flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-indigo-400" /> Adjust Target Stars:
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[5, 10, 15].map(cnt => (
                <button
                  key={cnt}
                  onClick={() => changeTargetGoal(cnt)}
                  className={`py-2 rounded-xl text-xs font-display font-black transition-all cursor-pointer flex flex-col items-center justify-center ${
                    goal.targetStars === cnt
                      ? 'bg-amber-400 text-amber-950 shadow-md ring-2 ring-white/30 font-display'
                      : 'bg-white/5 text-white hover:bg-white/10'
                  }`}
                >
                  <span className="text-sm">🌟 {cnt}</span>
                  <span className="text-[8.5px] opacity-70 uppercase tracking-widest mt-0.5">
                    {cnt === 5 ? 'Easy' : cnt === 10 ? 'Medium' : 'Hard'}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress Section */}
      <div className="mt-5 relative z-10">
        <div className="flex items-center justify-between mb-2">
          {/* Progress fractional label */}
          <span className="text-white font-display font-black tracking-wide text-xs md:text-sm flex items-center gap-1.5">
            <span className="text-amber-300 flex items-center gap-0.5 font-display text-base">
              🌟 {goal.starsEarned}
            </span>
            <span className="text-white/40 font-sans font-black">/</span>
            <span className="text-white/75">{goal.targetStars} Stars won today</span>
          </span>

          {/* Progress Percentage */}
          <span className="text-pink-400 font-display font-black text-xs md:text-sm bg-pink-500/10 border border-pink-500/20 px-2.5 py-0.5 rounded-full select-none animate-pulse">
            🔥 {percentComplete}%
          </span>
        </div>

        {/* Progress Bar Container */}
        <div className="relative w-full h-4 sm:h-5 bg-white/10 rounded-full overflow-hidden border-2 border-white/10 shadow-inner flex items-center p-[2px]">
          {/* Sliding glow shine gradient progress bar */}
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percentComplete}%` }}
            transition={{ type: "spring", stiffness: 60, damping: 15 }}
            className={`h-full bg-gradient-to-r from-pink-500 via-purple-500 to-amber-400 rounded-full shadow-lg relative`}
          >
            <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.15)_50%,rgba(255,255,255,0.15)_75%,transparent_75%,transparent)] bg-[length:1.5rem_1.5rem] animate-[stripe_1.5s_linear_infinite] rounded-full pointer-events-none" />
            <div className="absolute right-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full animate-ping" />
          </motion.div>
        </div>
      </div>

      {/* Encouraging caption based on completion */}
      <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 relative z-10 text-left">
        <p className="text-white/50 font-sans font-bold text-[10px] md:text-[11px] leading-tight">
          {percentComplete === 0 ? "🏆 Complete any level to start earning stars!" :
           percentComplete < 50 ? "🚲 Solid start! Let's solve a few more games!" :
           percentComplete < 100 ? "⚡ Almost there! You are getting smarter!" :
           "🎉 Incredible! Today's brain training is complete!"}
        </p>

        {percentComplete >= 100 && (
          <button
            onClick={() => {
              playSound('LEVEL_UP');
              setIsMilestoneModalOpen(true);
            }}
            className="flex items-center gap-1 text-[10px] md:text-xs text-amber-300 hover:text-amber-200 transition-colors cursor-pointer border border-amber-400/30 rounded-full px-2.5 py-1 bg-amber-400/10 font-display font-black uppercase tracking-wider shrink-0"
          >
            <span>Celebrate</span>
            <Sparkles className="w-3 h-3 text-amber-400 animate-spin" />
          </button>
        )}
      </div>

      {/* Celebratory Milestone Overlay Modal */}
      <AnimatePresence>
        {isMilestoneModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] bg-slate-900/80 backdrop-blur-xl flex items-center justify-center p-4 select-none cursor-default"
            onClick={() => setIsMilestoneModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.85, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, y: 30 }}
              transition={{ type: 'spring', damping: 15, stiffness: 180 }}
              className="bg-white rounded-[3rem] border-[10px] border-amber-300 max-w-sm sm:max-w-md w-full p-8 text-center shadow-2xl relative overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Confetti particles */}
              <div className="absolute -top-12 -left-12 w-32 h-32 bg-pink-100 rounded-full opacity-65 blur-2xl flex items-center justify-center" />
              <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-indigo-100 rounded-full opacity-65 blur-2xl flex items-center justify-center" />

              {/* Magical Header Box */}
              <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-yellow-600 rounded-3xl flex items-center justify-center text-white border-4 border-white shadow-xl mx-auto mb-4 animate-bounce">
                <Trophy className="w-10 h-10 fill-amber-950 text-amber-950" />
              </div>

              {/* Headline */}
              <h2 className="text-2xl sm:text-3xl font-display font-black text-slate-800 uppercase tracking-tight leading-none">
                Goal Accomplished!
              </h2>
              <div className="mt-1 flex items-center justify-center gap-1 text-sm text-pink-500 font-display font-black uppercase tracking-wider">
                <Flame className="w-4 h-4 fill-pink-500 text-pink-500" />
                Daily Star Target Met!
              </div>

              {/* Central Trophy Graphics */}
              <div className="my-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-[2rem] flex flex-col items-center justify-center relative">
                <span className="text-5xl sm:text-6xl drop-shadow-md">🏆🌟🦁</span>
                <div className="flex items-center gap-1.5 mt-4">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-500 animate-pulse" />
                  <span className="font-display font-black text-slate-850 text-lg">
                    {goal.starsEarned} / {goal.targetStars} Stars Earned
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1.5 px-6 max-w-xs mx-auto leading-relaxed font-sans font-bold text-center">
                  Super Job! You reached your custom path target today! Grow smarter every single day.
                </p>
              </div>

              {/* Rewards Claim list */}
              <div className="flex justify-center items-center gap-4 mb-6">
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl px-4 py-2 text-center">
                  <span className="block font-sans font-black text-emerald-600 text-[10px] uppercase tracking-widest">Bonus Award</span>
                  <span className="font-display font-black text-emerald-500 text-base">+50 XP ⚡</span>
                </div>
                <div className="bg-amber-400/10 border border-amber-400/20 rounded-2xl px-4 py-2 text-center">
                  <span className="block font-sans font-black text-amber-600 text-[10px] uppercase tracking-widest">Bonus Gift</span>
                  <span className="font-display font-black text-amber-500 text-base">+5 Stars 🌟</span>
                </div>
              </div>

              {/* Close Reward trigger */}
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  playSound('CORRECT');
                  setIsMilestoneModalOpen(false);
                }}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-display font-black text-sm uppercase tracking-wider py-4 rounded-2xl shadow-lg border-b-6 border-emerald-700 hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                Let's Keep Learning!
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
