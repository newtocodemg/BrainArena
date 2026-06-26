import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Sparkles, Heart, Brain, Smile, Trophy, Star, CheckCircle, Info } from 'lucide-react';
import { useSound } from './SoundManager';

interface Particle {
  id: string;
  x: number;
  y: number;
  emoji: string;
  size: number;
  rotation: number;
  delay: number;
}

/**
 * CorrectAnswerBlast - Listens for 'correct-answer' events and displays 
 * full-bodied interactive floating star burst celebrations, magical emojis, 
 * and floating XP markers!
 */
export const CorrectAnswerBlast: React.FC = () => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const { playSound } = useSound();

  useEffect(() => {
    let idCounter = 0;

    const handleCorrect = (e: Event) => {
      // Trigger a secondary micro-celebration sound layer if desired
      try {
        playSound('STAR');
      } catch {}

      const emojiPool = ['⭐', '✨', '🎈', '🦖', '🍎', '🍓', '🦁', '🦉', '🎨', '🌟', '🍭', '🧸', '🍪', '🌈'];
      const newParticles: Particle[] = [];

      // Generate 12-16 celebratory particles exploding outwards
      const count = 12 + Math.floor(Math.random() * 6);
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * 2 * Math.PI + (Math.random() * 0.4 - 0.2);
        const distance = 80 + Math.random() * 150;
        
        // Target coordinates relative to viewport center
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance - 40; // upward bias

        newParticles.push({
          id: `${idCounter++}-${Date.now()}-${Math.random()}`,
          x,
          y,
          emoji: emojiPool[Math.floor(Math.random() * emojiPool.length)],
          size: 24 + Math.floor(Math.random() * 28),
          rotation: Math.random() * 360 - 180,
          delay: Math.random() * 0.15,
        });
      }

      setParticles((prev) => [...prev, ...newParticles]);

      // Prune after animation completes
      setTimeout(() => {
        setParticles((prev) => prev.filter(p => !newParticles.find(n => n.id === p.id)));
      }, 1500);
    };

    window.addEventListener('correct-answer', handleCorrect);
    return () => window.removeEventListener('correct-answer', handleCorrect);
  }, [playSound]);

  // Badge Unlock state subscription for sticker milestones
  const [activeBadge, setActiveBadge] = useState<{ id: string; title: string; icon: string } | null>(null);

  useEffect(() => {
    const handleBadgeUnlocked = (e: Event) => {
      const b = (e as CustomEvent).detail;
      if (b) {
        setActiveBadge(b);
        try {
          playSound('UNLOCK');
        } catch {}
      }
    };
    window.addEventListener('badge-unlocked', handleBadgeUnlocked);
    return () => {
      window.removeEventListener('badge-unlocked', handleBadgeUnlocked);
    };
  }, [playSound]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[99] flex items-center justify-center overflow-hidden">
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ scale: 0, x: 0, y: 100, rotate: 0, opacity: 1 }}
            animate={{ 
              scale: [0, 1.2, 1, 0.8], 
              x: p.x, 
              y: p.y - 120, // drift up extra
              rotate: p.rotation,
              opacity: [1, 1, 0.9, 0]
            }}
            exit={{ opacity: 0 }}
            transition={{ 
              duration: 1.2, 
              ease: "easeOut",
              delay: p.delay
            }}
            className="absolute drop-shadow-lg select-none"
            style={{ fontSize: `${p.size}px` }}
          >
            {p.emoji}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Floating Sparkly XP Tag in the center */}
      <AnimatePresence>
        {particles.length > 0 && (
          <motion.div
            initial={{ scale: 0.5, y: 40, opacity: 0 }}
            animate={{ 
              scale: [0.5, 1.2, 1, 1], 
              y: [-10, -80, -110], 
              opacity: [0, 1, 1, 0] 
            }}
            transition={{ duration: 1.4, ease: "easeOut" }}
            className="absolute bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-500 text-white font-display font-black text-xl md:text-2xl py-2.5 px-5 rounded-full shadow-2xl border-4 border-white flex items-center gap-1.5 z-[100] tracking-wide"
          >
            <Sparkles className="w-5 h-5 text-white animate-spin" />
            <span>+10 EXTRA XP!</span>
            <Star className="w-5 h-5 fill-white text-white animate-pulse" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Badge Unlock Celebration Popup */}
      <AnimatePresence>
        {activeBadge && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md pointer-events-auto"
              onClick={() => {
                playSound('CLICK');
                setActiveBadge(null);
              }}
            />
            <motion.div
              initial={{ scale: 0.3, y: 120, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.4, y: 100, opacity: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
              className="relative bg-white w-full max-w-sm rounded-[3.5rem] shadow-2xl border-t-8 border-brand-yellow p-8 flex flex-col items-center text-center overflow-hidden pointer-events-auto"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-teal-400 via-amber-400 to-rose-400" />
              
              {/* Dynamic Sparkle Halo Behind Badge */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                className="absolute w-48 h-48 bg-amber-400/15 blur-[50px] -z-10"
              />

              {/* Magical Header Badge */}
              <div className="flex gap-1.5 mb-2 bg-amber-100/70 border border-amber-200/50 py-1.5 px-4 rounded-full">
                <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
                <span className="text-[10px] text-amber-700 font-display font-black tracking-widest uppercase">STICKER REWARD!</span>
                <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
              </div>

              {/* Glowing Interactive Sticker Sphere */}
              <motion.div
                animate={{ 
                  scale: [1, 1.08, 1],
                  rotate: [-3, 3, -3]
                }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="w-36 h-36 bg-gradient-to-tr from-amber-200 via-yellow-100 to-amber-300 rounded-full flex items-center justify-center border-4 border-white shadow-2xl relative mb-6 cursor-pointer"
                title={activeBadge.title}
              >
                <div className="absolute inset-1.5 rounded-full border-2 border-dashed border-amber-400/50 flex items-center justify-center">
                  <span className="text-7xl filter drop-shadow-[0_8px_8px_rgba(0,0,0,0.15)] select-none">
                    {activeBadge.icon}
                  </span>
                </div>
                
                {/* Floating miniature stars around badge */}
                <span className="absolute -top-1 -right-1 text-2xl animate-bounce">✨</span>
                <span className="absolute -bottom-2 -left-2 text-2xl animate-pulse">🌟</span>
              </motion.div>

              <h3 className="text-3xl font-display font-black text-slate-800 uppercase tracking-tight leading-none mb-1">
                NEW STICKER!
              </h3>
              <p className="text-sm font-display font-bold text-indigo-600 bg-indigo-50/50 border border-indigo-100 py-1.5 px-4 rounded-full mb-6 max-w-xs uppercase tracking-wider">
                {activeBadge.title}
              </p>

              <blockquote className="text-xs text-slate-500 font-medium font-sans mb-8 leading-relaxed italic">
                “Fabulous, clever developer! You scored a real milestone badge. Keep playing and collecting stickers!”
              </blockquote>

              {/* Reward trigger action button */}
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  playSound('POP');
                  setActiveBadge(null);
                }}
                className="w-full bg-[#10b981] hover:bg-[#059669] text-white py-4 px-6 rounded-2xl font-display font-black text-sm uppercase tracking-wider shadow-lg hover:shadow-xl border-b-4 border-emerald-700 cursor-pointer"
              >
                WEAR STICKER! 🏆
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

/**
 * ParentTrustWidget - Educational insights and trust messages for parents.
 * Perfectly calibrated with pedagogical benefits and clean, calming margins.
 */
export const ParentTrustWidget: React.FC = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-indigo-50/70 via-purple-50/50 to-pink-50/70 border-2 border-purple-100 p-6 rounded-[2.5rem] shadow-sm flex flex-col gap-6"
    >
      <div className="flex items-center gap-3">
        <div className="bg-gradient-to-br from-purple-500 to-indigo-500 p-2.5 rounded-2xl text-white shadow-md">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <h4 className="text-base sm:text-lg font-display font-black text-slate-800 uppercase tracking-tight">Parent-Trusted Learning</h4>
          <p className="text-xs text-slate-400 font-display font-bold uppercase tracking-wider">Designed with Pedagogical Integrity</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white/80 backdrop-blur-sm p-4 rounded-3xl border border-purple-50/50 flex flex-col gap-2 shadow-sm">
          <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle className="w-4 h-4" />
          </div>
          <span className="font-display font-bold text-slate-800 text-sm">Child-Centric Design</span>
          <p className="text-[11px] text-slate-500 leading-snug">Calibrated sound levels, high-contrast text, and simple gestures ideal for young preschool fingers.</p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm p-4 rounded-3xl border border-purple-50/50 flex flex-col gap-2 shadow-sm">
          <div className="w-8 h-8 rounded-full bg-pink-50 text-pink-600 flex items-center justify-center">
            <Heart className="w-4 h-4" />
          </div>
          <span className="font-display font-bold text-slate-800 text-sm">Confidence Builder</span>
          <p className="text-[11px] text-slate-500 leading-snug">Mistakes are positive triggers. We never discourage, allowing repeating without penalties or fear of failures.</p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm p-4 rounded-3xl border border-purple-50/50 flex flex-col gap-2 shadow-sm">
          <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Brain className="w-4 h-4" />
          </div>
          <span className="font-display font-bold text-slate-800 text-sm">Cognitive Growth</span>
          <p className="text-[11px] text-slate-500 leading-snug">Exercises trigger spatial arrangement, pattern completion, counting sequencing, and logical sorting abilities.</p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm p-4 rounded-3xl border border-purple-50/50 flex flex-col gap-2 shadow-sm">
          <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
            <Smile className="w-4 h-4" />
          </div>
          <span className="font-display font-bold text-slate-800 text-sm">Safe Screen Time</span>
          <p className="text-[11px] text-slate-500 leading-snug">Totally ad-free with offline capability and encouraging play routines that nourish toddler curiosity daily.</p>
        </div>
      </div>

      <div className="bg-white/50 backdrop-blur-sm p-4 rounded-3xl border border-purple-100 flex items-center gap-3">
        <Info className="w-5 h-5 text-indigo-500 shrink-0" />
        <p className="text-[11px] text-slate-500 leading-normal font-medium font-sans">
          <strong>Tip for Parents:</strong> Try celebrating completion milestones together! Talking about toy sorting categories or shape colors in real life extends this abstract learning into practical tactile cognitive skills!
        </p>
      </div>
    </motion.div>
  );
};
