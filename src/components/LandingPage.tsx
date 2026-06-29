import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Menu,
  X,
  ArrowRight,
  BookOpen,
  Trophy,
  Gamepad2,
  Flame,
  TrendingUp,
  Target,
  Award,
  Users,
  Clock,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  Github,
  Mail,
  MessageCircle,
  HelpCircle
} from 'lucide-react';
import { useSound } from './SoundManager';
import { LegalCenter } from './LegalCenter';
import brainArenaLogo from '../assets/images/brain_arena_logo_1782485266410.jpg';

interface LandingPageProps {
  onStart: () => void;
  onViewDemo: () => void;
  onOpenDemoRequest: () => void;
  onOpenExplorer: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ 
  onStart, 
  onViewDemo, 
  onOpenDemoRequest,
  onOpenExplorer
}) => {
  const { playSound } = useSound();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLegalOpen, setIsLegalOpen] = useState(false);
  const [legalInitialTab, setLegalInitialTab] = useState('privacy');

  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<'home' | 'minis' | 'explorers' | 'about'>('home');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);

      // Section Spy logic
      const sections = ['home', 'minis', 'explorers', 'about'];
      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 160 && rect.bottom >= 160) {
            setActiveSection(sectionId as any);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const openWhatsApp = () => {
    playSound('LEVEL_UP');
    const message = "Hello BrainArena Team, I am excited to start playing and learning!";
    const url = `https://wa.me/917973886918?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const openLegal = (tab: string) => {
    playSound('CLICK');
    setLegalInitialTab(tab);
    setIsLegalOpen(true);
  };

  const scrollToSection = (id: string) => {
    playSound('CLICK');
    setMobileMenuOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Modern navigation item tab class
  const getNavItemClass = (section: 'home' | 'minis' | 'explorers' | 'about') => {
    const base = "px-4 py-1.5 rounded-full font-sans font-extrabold text-[14px] sm:text-[15px] transition-all duration-300 relative cursor-pointer outline-none select-none";
    if (activeSection === section) {
      return `${base} text-purple-600 bg-purple-50 border border-purple-150 shadow-sm scale-102`;
    }
    return `${base} text-slate-600 hover:text-purple-600 hover:bg-slate-50 border border-transparent`;
  };

  return (
    <div id="home" className="min-h-screen bg-white font-sans text-slate-800 relative overflow-x-hidden pt-[92px] sm:pt-[104px] lg:pt-[120px]">
      
      {/* Subtle Color Accent Background Blob Gradients */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-purple-200/20 to-indigo-100/30 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-[800px] right-0 w-[600px] h-[600px] bg-gradient-to-bl from-pink-200/20 to-purple-100/30 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-[1800px] left-[-200px] w-[600px] h-[600px] bg-gradient-to-r from-blue-200/20 to-cyan-100/35 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[700px] h-[700px] bg-gradient-to-tl from-purple-100/20 to-pink-50/20 rounded-full blur-[180px] pointer-events-none" />

      {/* --- FLOATING NAVBAR --- */}
      <nav id="navbar" className={`fixed top-0 left-0 right-0 z-[120] transition-all duration-300 border-b flex items-center px-4 sm:px-8 md:px-12 ${
        scrolled 
          ? 'bg-white/95 backdrop-blur-md border-purple-100/60 shadow-[0_4px_24px_rgba(124,58,237,0.06)] h-[76px] sm:h-[86px] lg:h-[96px]' 
          : 'bg-white/80 backdrop-blur-md border-purple-50/30 shadow-[0_2px_12px_rgba(124,58,237,0.02)] h-[88px] sm:h-[98px] lg:h-[112px]'
      }`}>
        <div className="max-w-7xl mx-auto flex justify-between items-center w-full h-full">
          
          {/* Logo on Left */}
          <motion.div 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              playSound('CLICK');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }} 
            className="flex items-center gap-2 cursor-pointer select-none group mr-4"
          >
            <img 
              src={brainArenaLogo} 
              alt="BrainArena Logo" 
              className="w-[50px] h-[50px] sm:w-[60px] sm:h-[60px] lg:w-[70px] lg:h-[70px] object-contain shrink-0 transition-transform group-hover:scale-105 duration-300 mix-blend-multiply"
              referrerPolicy="no-referrer"
            />
            <span className="font-display text-xl sm:text-2xl md:text-3xl font-black tracking-tight leading-none">
              <span className="text-[#2e1065] mr-0.5">Brain</span>
              <span className="bg-gradient-to-r from-[#7A4DFF] to-[#FF6FAF] bg-clip-text text-transparent">Arena</span>
            </span>
          </motion.div>

          {/* Center Navigation Links (Home, Minis, Explorers, About, Contact) */}
          <div className="hidden lg:flex items-center gap-2 font-sans h-full">
            <button 
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                playSound('CLICK');
              }} 
              className={getNavItemClass('home')}
            >
              Home
            </button>
            <button 
              onClick={() => scrollToSection('minis')} 
              className={getNavItemClass('minis')}
            >
              Minis
            </button>
            <button 
              onClick={() => { playSound('CLICK'); onOpenExplorer(); }} 
              className={getNavItemClass('explorers')}
            >
              Explorers
            </button>
            <button 
              onClick={() => scrollToSection('about')} 
              className={getNavItemClass('about')}
            >
              About
            </button>
            <button 
              onClick={openWhatsApp} 
              className="px-4 py-1.5 rounded-full font-sans font-extrabold text-[14px] sm:text-[15px] text-slate-600 hover:text-purple-600 hover:bg-slate-50 transition-all cursor-pointer"
            >
              Contact
            </button>
          </div>

          {/* Primary CTA Button: "Play Now" */}
          <div className="hidden lg:flex items-center gap-3">
            <motion.button 
              whileHover={{ scale: 1.04, boxShadow: '0 8px 16px rgba(124,58,237,0.2)' }}
              whileTap={{ scale: 0.96 }}
              onClick={() => { playSound('LEVEL_UP'); onStart(); }}
              className="bg-gradient-to-r from-[#9333ea] via-[#7c3aed] to-[#3b82f6] text-white px-6 py-2.5 rounded-full text-sm font-black shadow-md transition-all flex items-center gap-2 cursor-pointer transform-gpu"
            >
              <span>🎮</span> Play Now
            </motion.button>
          </div>

          {/* Mobile Menu Icon toggler */}
          <motion.button 
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              playSound('CLICK');
              setMobileMenuOpen(!mobileMenuOpen);
            }} 
            className="lg:hidden w-10.5 h-10.5 rounded-full border border-purple-100 bg-white text-slate-700 shadow-sm flex items-center justify-center cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </motion.button>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.45 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950 z-[130] lg:hidden backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />

            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 220 }}
              className="fixed right-0 top-0 bottom-0 w-76 max-w-[85vw] bg-white z-[140] shadow-2xl border-l border-purple-100 flex flex-col p-6 overflow-y-auto lg:hidden"
            >
              <div className="flex items-center justify-between pb-5 border-b border-purple-50 mb-5">
                <div className="flex items-center gap-2">
                  <img 
                    src={brainArenaLogo} 
                    alt="BrainArena Logo" 
                    className="w-8 h-8 object-contain shrink-0 mix-blend-multiply"
                    referrerPolicy="no-referrer"
                  />
                  <span className="font-display text-xl font-black tracking-tight leading-none text-[#2e1065]">
                    BrainArena
                  </span>
                </div>
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-full hover:bg-slate-100 border border-slate-150 cursor-pointer"
                >
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              </div>

              <div className="flex flex-col gap-3 font-semibold text-slate-700 flex-1">
                <button 
                  onClick={() => {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    setMobileMenuOpen(false);
                    playSound('CLICK');
                  }} 
                  className="py-3 px-4 rounded-xl hover:bg-purple-50 text-left font-bold"
                >
                  🏠 Home
                </button>
                <button 
                  onClick={() => scrollToSection('minis')} 
                  className="py-3 px-4 rounded-xl hover:bg-purple-50 text-left font-bold"
                >
                  🚀 Minis
                </button>
                <button 
                  onClick={() => { setMobileMenuOpen(false); playSound('CLICK'); onOpenExplorer(); }} 
                  className="py-3 px-4 rounded-xl hover:bg-purple-50 text-left font-bold"
                >
                  🧭 Explorers
                </button>
                <button 
                  onClick={() => scrollToSection('about')} 
                  className="py-3 px-4 rounded-xl hover:bg-purple-50 text-left font-bold"
                >
                  ℹ️ About
                </button>
                <button 
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openWhatsApp();
                  }} 
                  className="py-3 px-4 rounded-xl hover:bg-purple-50 text-left font-bold"
                >
                  📞 Contact
                </button>

                <div className="h-px bg-purple-50 my-4" />

                <button 
                  onClick={() => {
                    setMobileMenuOpen(false);
                    playSound('LEVEL_UP');
                    onStart();
                  }}
                  className="w-full py-4.5 rounded-full bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-600 text-white font-black text-center text-sm shadow-md cursor-pointer active:scale-97 transition-all flex items-center justify-center gap-2"
                >
                  <span>🎮</span> PLAY NOW
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* --- HERO SECTION --- (Aesthetic logo visual centerpiece) */}
      <section className="relative px-4 sm:px-8 md:px-12 pt-10 pb-20 md:py-28">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 lg:gap-14 items-center relative z-10">
          
          {/* Left Text Column - Balanced to ~45% (5 of 12 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 text-left"
          >
            {/* Soft Mini-tag */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-50 border border-purple-100 text-purple-700 font-sans font-bold text-xs mb-6 tracking-wide uppercase select-none">
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-purple-500" />
              Empowering Minds, One Game At A Time
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[46px] xl:text-[54px] font-display font-black text-[#1e1b4b] tracking-tight leading-[1.08] mb-6">
              Learn, Play & Grow <br />
              with <span className="bg-gradient-to-r from-[#7A4DFF] via-[#FF6FAF] to-[#3BB8FF] bg-clip-text text-transparent">BrainArena</span>
            </h1>
            
            <p className="text-base sm:text-lg text-slate-500 mb-8 leading-relaxed max-w-xl font-medium">
              Challenge your mind, improve problem-solving skills, and compete on the leaderboard through fun educational games designed for young learners.
            </p>

            {/* CTA action group */}
            <div className="flex flex-wrap gap-4 items-center">
              <button 
                onClick={() => { playSound('LEVEL_UP'); onStart(); }}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-[#a855f7] via-[#7c3aed] to-[#2563eb] hover:from-[#9333ea] hover:to-[#1d4ed8] text-white px-10 py-4.5 rounded-full font-display font-black text-lg shadow-[0_12px_28px_rgba(124,58,237,0.35)] hover:shadow-[0_16px_36px_rgba(124,58,237,0.5)] hover:scale-106 active:scale-[0.97] transition-all duration-300 cursor-pointer select-none"
              >
                🚀 Start Playing
              </button>

              <button 
                onClick={() => scrollToSection('minis')}
                className="flex items-center justify-center gap-2 border-2 border-slate-200 hover:border-purple-300 hover:bg-purple-50/30 text-slate-700 hover:text-purple-700 px-9 py-4 rounded-full font-display font-bold text-base shadow-sm hover:scale-104 active:scale-[0.97] transition-all duration-300 cursor-pointer select-none"
              >
                💡 Learn More
              </button>
            </div>

            {/* Kids features list (Trust Indicators) */}
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 font-sans font-extrabold text-[#1e1b4b] text-xs sm:text-sm">
              <div className="flex items-center gap-2 bg-green-50/60 border border-green-100 px-3.5 py-1.5 rounded-full shadow-xs">
                <span className="text-green-500 text-base">✅</span>
                <span>Kid-Safe Learning</span>
              </div>
              <div className="flex items-center gap-2 bg-purple-50/60 border border-purple-100 px-3.5 py-1.5 rounded-full shadow-xs">
                <span className="text-purple-500 text-base">🧠</span>
                <span>Age-Appropriate Challenges</span>
              </div>
              <div className="flex items-center gap-2 bg-rose-50/60 border border-rose-100 px-3.5 py-1.5 rounded-full shadow-xs">
                <span className="text-rose-500 text-base">🚫</span>
                <span>Ad-Free Experience</span>
              </div>
            </div>
          </motion.div>

          {/* Right Centerpiece Column - Balanced to ~55% (7 of 12 cols) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="lg:col-span-7 relative flex items-center justify-center min-h-[480px] sm:min-h-[580px] lg:min-h-[660px] w-full select-none"
          >
            {/* Subtle radial glows behind the logo using brand colors (very soft 10-12% opacity, massive blur) */}
            <div className="absolute w-[450px] h-[450px] sm:w-[580px] sm:h-[580px] lg:w-[680px] lg:h-[680px] bg-[#8B5CF6]/12 rounded-full blur-[110px] pointer-events-none animate-pulse" />
            <div className="absolute w-[380px] h-[380px] bg-[#EC4899]/9 rounded-full blur-[90px] pointer-events-none -top-16 -left-16" />
            <div className="absolute w-[380px] h-[380px] bg-[#60A5FA]/10 rounded-full blur-[100px] pointer-events-none -bottom-16 -right-16" />

            {/* Geometric Coordinate Playground Grid Backdrop */}
            <div 
              className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1.5px,transparent_1.5px)] [background-size:24px_24px] opacity-70 pointer-events-none"
              style={{
                maskImage: 'radial-gradient(circle, black, transparent 75%)',
                WebkitMaskImage: 'radial-gradient(circle, black, transparent 75%)'
              }}
            />

            {/* Glowing Celestial Orbit Rings */}
            <div className="absolute w-[280px] h-[280px] sm:w-[360px] sm:h-[360px] rounded-full border border-dashed border-purple-200/40 animate-[spin_50s_linear_infinite] pointer-events-none" />
            <div className="absolute w-[380px] h-[380px] sm:w-[480px] sm:h-[480px] rounded-full border border-purple-100/25 animate-[spin_70s_linear_infinite] pointer-events-none" style={{ animationDirection: 'reverse' }} />

            {/* Brain particles / glowing synapse dots */}
            <div className="absolute inset-0 pointer-events-none overflow-visible">
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={`brain-p-${i}`}
                  animate={{
                    x: [0, (i % 2 === 0 ? 20 : -20), 0],
                    y: [0, (i % 2 === 0 ? -30 : 30), 0],
                    opacity: [0.25, 0.65, 0.25],
                    scale: [0.85, 1.05, 0.85],
                  }}
                  transition={{
                    duration: 7 + i,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.4,
                  }}
                  className="absolute w-2 h-2 rounded-full bg-gradient-to-tr from-[#8B5CF6] via-[#EC4899] to-[#60A5FA] blur-[0.5px] shadow-[0_0_10px_rgba(168,85,247,0.4)]"
                  style={{
                    top: `${22 + i * 14}%`,
                    left: `${15 + i * 15}%`,
                  }}
                />
              ))}
            </div>

            {/* Decorative Sparkles, stars, dots with low opacity for high-fidelity playfulness */}
            <div className="absolute inset-0 pointer-events-none overflow-visible opacity-30">
              <motion.span 
                animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.1, 0.9] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-1/4 left-1/3 text-lg text-purple-400"
              >✨</motion.span>
              <motion.span 
                animate={{ opacity: [0.2, 0.8, 0.2], scale: [0.8, 1.2, 0.8] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                className="absolute bottom-1/3 right-1/4 text-sm text-pink-400"
              >✨</motion.span>
              <motion.span 
                animate={{ opacity: [0.4, 0.9, 0.4] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                className="absolute top-1/3 right-1/3 text-xs text-[#60A5FA]"
              >⭐</motion.span>
              <div className="absolute top-12 left-1/2 w-1.5 h-1.5 rounded-full bg-blue-400" />
              <div className="absolute bottom-20 left-1/4 w-2 h-2 rounded-full bg-pink-400" />
              <div className="absolute top-2/3 right-12 w-1.5 h-1.5 rounded-full bg-purple-400" />
              <span className="absolute top-1/2 left-8 text-xs text-slate-300">✏️</span>
              <span className="absolute bottom-1/4 right-8 text-xs text-slate-300">🧪</span>
              <span className="absolute top-10 right-24 text-xs text-slate-300">🎨</span>
            </div>

            {/* Hero Main Graphic: The original stunning floating brain logo centerpiece */}
            <motion.div 
              animate={{ 
                y: [0, -18, 0],
                rotate: [0, 1, 0, -1, 0]
              }}
              transition={{ 
                duration: 5, 
                repeat: Infinity, 
                ease: 'easeInOut' 
              }}
              className="relative select-none flex items-center justify-center z-10 w-[280px] sm:w-[360px] md:w-[420px] lg:w-[480px] py-12"
            >
              <div className="relative w-[180px] h-[180px] sm:w-[240px] sm:h-[240px] md:w-[280px] md:h-[280px] lg:w-[320px] lg:h-[320px] flex items-center justify-center rounded-full bg-gradient-to-tr from-purple-100/40 via-pink-100/30 to-blue-100/40 backdrop-blur-md shadow-2xl border border-white/60">
                {/* Outer spinning dash ring */}
                <svg className="absolute inset-0 w-full h-full animate-[spin_40s_linear_infinite]" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="46" fill="none" stroke="url(#gradient-centerpiece)" strokeWidth="1" strokeDasharray="6 3" opacity="0.6"/>
                  <defs>
                    <linearGradient id="gradient-centerpiece" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#8B5CF6" />
                      <stop offset="100%" stopColor="#EC4899" />
                    </linearGradient>
                  </defs>
                </svg>
                {/* Glowing aura */}
                <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-purple-500/10 to-pink-500/10 blur-xl animate-pulse" />
                
                {/* BrainArena Logo with blend and soft shadow */}
                <img 
                  src={brainArenaLogo} 
                  alt="BrainArena Logo Centerpiece" 
                  className="w-[82%] h-[82%] object-contain mix-blend-multiply"
                  style={{
                    filter: 'drop-shadow(0px 12px 40px rgba(139, 92, 246, 0.08))'
                  }}
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Left Premium Glassmorphism Floating Badge: Champ Stats */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ 
                  opacity: 0.90, 
                  x: 0,
                  y: [0, -10, 0],
                  scale: [1, 1.03, 1]
                }}
                transition={{ 
                  x: { delay: 0.6, duration: 0.5 },
                  opacity: { delay: 0.6, duration: 0.5 },
                  y: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' },
                  scale: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' }
                }}
                className="absolute left-0 sm:left-[2%] top-[12%] backdrop-blur-lg bg-white/85 border border-white/60 p-3 sm:p-3.5 rounded-2xl shadow-[0_16px_36px_rgba(31,41,55,0.08)] flex items-center gap-2.5 sm:gap-3 select-none pointer-events-none max-w-[150px] sm:max-w-[170px] z-20"
              >
                <div className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center text-lg shadow-inner shrink-0">
                  🧠
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Daily Mind</p>
                  <p className="text-xs text-[#1e1b4b] font-black leading-tight">Streaks: 5 Days 🔥</p>
                </div>
              </motion.div>

              {/* Right Premium Glassmorphism Floating Badge: Score Card */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ 
                  opacity: 0.90, 
                  x: 0,
                  y: [0, 10, 0],
                  scale: [1, 1.03, 1]
                }}
                transition={{ 
                  x: { delay: 0.8, duration: 0.5 },
                  opacity: { delay: 0.8, duration: 0.5 },
                  y: { duration: 5.2, repeat: Infinity, ease: 'easeInOut' },
                  scale: { duration: 5.2, repeat: Infinity, ease: 'easeInOut' }
                }}
                className="absolute right-0 sm:right-[2%] bottom-[12%] backdrop-blur-lg bg-white/85 border border-white/60 p-3 sm:p-3.5 rounded-2xl shadow-[0_16px_36px_rgba(31,41,55,0.08)] flex items-center gap-2.5 sm:gap-3 select-none pointer-events-none max-w-[150px] sm:max-w-[170px] z-20"
              >
                <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center text-lg shadow-inner shrink-0">
                  👑
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Arena Quest</p>
                  <p className="text-xs text-[#1e1b4b] font-black leading-tight">+150 XP Today! 🌟</p>
                </div>
              </motion.div>

              {/* Floating elements distributed around the logo with slower, more gentle ease-in-out animations */}
              
              {/* Star Badge - Top Left */}
              <motion.div
                animate={{ 
                  y: [0, -8, 0], 
                  scale: [1, 1.03, 1],
                  rotate: [0, 10, 0] 
                }}
                transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
                className="absolute -top-10 left-[25%] bg-gradient-to-tr from-amber-50 to-white border border-amber-200/60 p-3 rounded-2xl shadow-lg shadow-amber-500/5 text-amber-500 text-xl flex items-center justify-center select-none opacity-90 z-20"
              >
                ⭐
              </motion.div>

              {/* Puzzle Piece - Mid Left (Hidden on mobile) */}
              <motion.div
                animate={{ 
                  y: [0, 8, 0], 
                  scale: [1, 1.03, 1],
                  rotate: [0, -12, 0] 
                }}
                transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                className="absolute top-[45%] left-[4%] bg-gradient-to-tr from-purple-50 to-white border border-purple-200/60 p-3.5 rounded-2xl shadow-lg shadow-purple-500/5 text-purple-600 text-2xl items-center justify-center select-none opacity-90 hidden sm:flex z-20"
              >
                🧩
              </motion.div>

              {/* Gamepad - Bottom Left (Hidden on mobile) */}
              <motion.div
                animate={{ 
                  y: [0, -6, 0], 
                  scale: [1, 1.03, 1],
                  rotate: [0, -8, 0] 
                }}
                transition={{ duration: 5.0, repeat: Infinity, ease: 'easeInOut', delay: 1.7 }}
                className="absolute bottom-[4%] left-[12%] bg-gradient-to-tr from-indigo-50 to-white border border-indigo-200/60 p-3.5 rounded-2xl shadow-lg shadow-indigo-500/5 text-indigo-600 text-xl items-center justify-center select-none opacity-90 hidden sm:flex z-20"
              >
                🎮
              </motion.div>

              {/* Trophy - Top Right */}
              <motion.div
                animate={{ 
                  y: [0, -10, 0], 
                  scale: [1, 1.03, 1],
                  rotate: [0, 8, 0] 
                }}
                transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                className="absolute -top-12 right-[25%] bg-gradient-to-tr from-yellow-50 to-white border border-yellow-200/60 p-3.5 rounded-2xl shadow-lg shadow-yellow-500/5 text-yellow-500 text-2xl flex items-center justify-center select-none opacity-90 z-20"
              >
                🏆
              </motion.div>

              {/* Colorful Cube - Mid Right (Hidden on mobile) */}
              <motion.div
                animate={{ 
                  y: [0, 8, 0], 
                  scale: [1, 1.03, 1],
                  rotate: [0, 15, 0] 
                }}
                transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
                className="absolute top-[45%] right-[4%] bg-gradient-to-tr from-[#3BB8FF]/10 to-white border border-blue-200/60 p-3.5 rounded-2xl shadow-lg shadow-blue-500/5 text-blue-600 text-2xl items-center justify-center select-none opacity-90 hidden sm:flex z-20"
              >
                🧊
              </motion.div>

              {/* Quiz / Lightbulb - Bottom Right (Hidden on mobile) */}
              <motion.div
                animate={{ 
                  y: [0, -8, 0], 
                  scale: [1, 1.03, 1],
                  rotate: [0, 10, 0] 
                }}
                transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut', delay: 1.4 }}
                className="absolute bottom-[4%] right-[12%] bg-gradient-to-tr from-pink-50 to-white border border-pink-200/60 p-3 rounded-2xl shadow-lg shadow-pink-500/5 text-pink-600 text-xl items-center justify-center select-none opacity-90 hidden sm:flex z-20"
              >
                💡
              </motion.div>
            </motion.div>
          </motion.div>

        </div>
      </section>

      {/* --- WHY BRAINARENA? SECTION --- */}
      <section className="py-20 bg-gradient-to-b from-purple-50/40 via-indigo-50/20 to-white border-y border-purple-100/30 relative overflow-hidden">
        {/* Decorative subtle ambient glows */}
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[300px] h-[300px] bg-purple-200/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-1/2 right-0 -translate-y-1/2 w-[300px] h-[300px] bg-blue-200/20 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-8 md:px-12 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-[40px] font-display font-black text-[#1e1b4b] tracking-tight leading-tight mb-4">
              Why Choose <span className="bg-gradient-to-r from-[#7A4DFF] to-[#FF6FAF] bg-clip-text text-transparent">BrainArena</span>?
            </h2>
            <p className="text-base sm:text-lg text-slate-500 font-sans font-medium">
              We combine kid-friendly gaming with active cognitive development to build confident, curious learners.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            
            {/* Card 1: Fun Brain Games */}
            <motion.div 
              whileHover={{ y: -8, scale: 1.02, boxShadow: '0 20px 40px rgba(124, 58, 237, 0.08)' }}
              className="bg-white/80 backdrop-blur-md border border-purple-100/80 rounded-3xl p-6 md:p-8 shadow-[0_10px_30px_rgba(124,58,237,0.03)] flex flex-col items-center text-center transition-all duration-300"
            >
              <div className="w-16 h-16 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-inner border border-purple-100/30">
                🧩
              </div>
              <h3 className="text-xl font-display font-black text-[#1e1b4b] mb-3">Fun Brain Games</h3>
              <p className="text-sm text-slate-500 font-sans font-medium leading-relaxed">
                Interactive puzzles and challenges that make learning enjoyable.
              </p>
            </motion.div>

            {/* Card 2: Improve Focus */}
            <motion.div 
              whileHover={{ y: -8, scale: 1.02, boxShadow: '0 20px 40px rgba(124, 58, 237, 0.08)' }}
              className="bg-white/80 backdrop-blur-md border border-purple-100/80 rounded-3xl p-6 md:p-8 shadow-[0_10px_30px_rgba(124,58,237,0.03)] flex flex-col items-center text-center transition-all duration-300"
            >
              <div className="w-16 h-16 bg-pink-50 text-pink-600 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-inner border border-pink-100/30">
                🎯
              </div>
              <h3 className="text-xl font-display font-black text-[#1e1b4b] mb-3">Improve Focus</h3>
              <p className="text-sm text-slate-500 font-sans font-medium leading-relaxed">
                Activities designed to enhance concentration and memory.
              </p>
            </motion.div>

            {/* Card 3: Boost Problem Solving */}
            <motion.div 
              whileHover={{ y: -8, scale: 1.02, boxShadow: '0 20px 40px rgba(124, 58, 237, 0.08)' }}
              className="bg-white/80 backdrop-blur-md border border-purple-100/80 rounded-3xl p-6 md:p-8 shadow-[0_10px_30px_rgba(124, 58, 237, 0.03)] flex flex-col items-center text-center transition-all duration-300"
            >
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-inner border border-blue-100/30">
                💡
              </div>
              <h3 className="text-xl font-display font-black text-[#1e1b4b] mb-3">Boost Problem Solving</h3>
              <p className="text-sm text-slate-500 font-sans font-medium leading-relaxed">
                Logical thinking exercises that develop critical reasoning skills.
              </p>
            </motion.div>

            {/* Card 4: Learn Through Play */}
            <motion.div 
              whileHover={{ y: -8, scale: 1.02, boxShadow: '0 20px 40px rgba(124, 58, 237, 0.08)' }}
              className="bg-white/80 backdrop-blur-md border border-purple-100/80 rounded-3xl p-6 md:p-8 shadow-[0_10px_30px_rgba(124, 58, 237, 0.03)] flex flex-col items-center text-center transition-all duration-300"
            >
              <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-inner border border-amber-100/30">
                🏆
              </div>
              <h3 className="text-xl font-display font-black text-[#1e1b4b] mb-3">Learn Through Play</h3>
              <p className="text-sm text-slate-500 font-sans font-medium leading-relaxed">
                Educational gameplay that encourages continuous growth.
              </p>
            </motion.div>

          </div>
        </div>
      </section>

      {/* --- FEATURES SECTION (MINIS) --- */}
      <motion.section 
        id="minis" 
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
        className="py-24 px-4 sm:px-8 md:px-12 relative overflow-hidden bg-white"
      >
        {/* Subtle decorative elements */}
        <div className="absolute top-[30%] left-[-100px] w-[350px] h-[350px] bg-pink-100/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[20%] right-[-100px] w-[350px] h-[350px] bg-blue-100/20 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          
          <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
            <span className="text-xs font-black text-purple-600 uppercase tracking-widest bg-purple-50 border border-purple-100 px-4 py-1.5 rounded-full select-none">
              Program Details
            </span>
            <h2 id="minis-title" className="text-3xl sm:text-4xl md:text-[44px] font-display font-black text-[#1e1b4b] tracking-tight leading-none mt-5 mb-4">
              Minis
            </h2>
            <p className="text-sm font-black text-[#7A4DFF] uppercase tracking-widest mb-3 select-none">
              FOR AGES 3–4 • LEARN THROUGH PLAY, CREATIVITY & DISCOVERY
            </p>
            <p className="text-base sm:text-lg text-slate-500 font-sans font-medium">
              Carefully designed game modules that keep children engaged while building critical real-world skills.
            </p>
          </div>

          {/* Premium Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            
            {/* Feature 1: Puzzle Challenges */}
            <motion.div 
              whileHover={{ y: -10, scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="bg-gradient-to-br from-purple-50/40 via-white to-purple-50/10 border border-purple-100/70 rounded-[32px] p-8 shadow-[0_15px_35px_rgba(124,58,237,0.02)] hover:shadow-[0_25px_50px_rgba(124,58,237,0.07)] transition-all flex flex-col justify-between h-[340px] relative group overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-100/20 rounded-bl-full transition-all group-hover:scale-110" />
              <div>
                <div className="inline-flex w-14 h-14 bg-gradient-to-br from-purple-500 to-indigo-600 text-white rounded-2xl items-center justify-center text-3xl shadow-md mb-6">
                  🧩
                </div>
                <h3 className="text-2xl font-display font-black text-[#1e1b4b] mb-3">Puzzle Challenges</h3>
                <p className="text-sm text-slate-500 font-sans font-medium leading-relaxed">
                  Sharpen logical thinking through fun puzzles. Challenge your brain with matching shape grids, pattern sequences, and spatial games.
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-purple-600 mt-4 group-hover:translate-x-1.5 transition-transform duration-300">
                Play Puzzles <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </motion.div>

            {/* Feature 2: Memory Games */}
            <motion.div 
              whileHover={{ y: -10, scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="bg-gradient-to-br from-pink-50/40 via-white to-pink-50/10 border border-pink-100/70 rounded-[32px] p-8 shadow-[0_15px_35px_rgba(244,63,94,0.02)] hover:shadow-[0_25px_50px_rgba(244,63,94,0.07)] transition-all flex flex-col justify-between h-[340px] relative group overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-pink-100/20 rounded-bl-full transition-all group-hover:scale-110" />
              <div>
                <div className="inline-flex w-14 h-14 bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-2xl items-center justify-center text-3xl shadow-md mb-6">
                  🧠
                </div>
                <h3 className="text-2xl font-display font-black text-[#1e1b4b] mb-3">Memory Games</h3>
                <p className="text-sm text-slate-500 font-sans font-medium leading-relaxed">
                  Boost concentration and recall ability. Exercise your visual recall through card flips, hidden object patterns, and musical recall loops.
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-pink-600 mt-4 group-hover:translate-x-1.5 transition-transform duration-300">
                Train Memory <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </motion.div>

            {/* Feature 3: Quick Quizzes */}
            <motion.div 
              whileHover={{ y: -10, scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="bg-gradient-to-br from-blue-50/40 via-white to-blue-50/10 border border-blue-100/70 rounded-[32px] p-8 shadow-[0_15px_35px_rgba(59,130,246,0.02)] hover:shadow-[0_25px_50px_rgba(59,130,246,0.07)] transition-all flex flex-col justify-between h-[340px] relative group overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-100/20 rounded-bl-full transition-all group-hover:scale-110" />
              <div>
                <div className="inline-flex w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 text-white rounded-2xl items-center justify-center text-3xl shadow-md mb-6">
                  💡
                </div>
                <h3 className="text-2xl font-display font-black text-[#1e1b4b] mb-3">Quick Quizzes</h3>
                <p className="text-sm text-slate-500 font-sans font-medium leading-relaxed">
                  Learn while playing interactive quizzes. Test spelling, vocabulary, basic additions, and logical operations with mascot guidance.
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 mt-4 group-hover:translate-x-1.5 transition-transform duration-300">
                Start Quiz <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </motion.div>

            {/* Feature 4: Math & Word Quests */}
            <motion.div 
              whileHover={{ y: -10, scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="bg-gradient-to-br from-emerald-50/40 via-white to-emerald-50/10 border border-emerald-100/70 rounded-[32px] p-8 shadow-[0_15px_35px_rgba(16,185,129,0.02)] hover:shadow-[0_25px_50px_rgba(16,185,129,0.07)] transition-all flex flex-col justify-between h-[340px] relative group overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-100/20 rounded-bl-full transition-all group-hover:scale-110" />
              <div>
                <div className="inline-flex w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-500 text-white rounded-2xl items-center justify-center text-3xl shadow-md mb-6">
                  📚
                </div>
                <h3 className="text-2xl font-display font-black text-[#1e1b4b] mb-3">Math & Words</h3>
                <p className="text-sm text-slate-500 font-sans font-medium leading-relaxed">
                  Master mathematics, logic operations, spellings, and vocabulary. Dynamic learning loops beautifully adapt to each child's individual pace.
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 mt-4 group-hover:translate-x-1.5 transition-transform duration-300">
                Start Learning <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </motion.div>

          </div>

        </div>
      </motion.section>

      {/* --- EXPLORERS SECTION --- */}
      <motion.section 
        id="explorers" 
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
        className="py-24 px-4 sm:px-8 md:px-12 relative overflow-hidden bg-slate-50/30 border-t border-purple-100/20"
      >
        {/* Subtle decorative elements matching the theme */}
        <div className="absolute top-[20%] right-[-100px] w-[350px] h-[350px] bg-purple-100/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[30%] left-[-100px] w-[350px] h-[350px] bg-indigo-100/15 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          
          <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
            <span className="text-xs font-black text-purple-600 uppercase tracking-widest bg-purple-50 border border-purple-100 px-4 py-1.5 rounded-full select-none">
              Program Details
            </span>
            <h2 id="explorers-title" className="text-3xl sm:text-4xl md:text-[44px] font-display font-black text-[#1e1b4b] tracking-tight leading-none mt-5 mb-4">
              Explorers
            </h2>
            <p className="text-sm font-black text-[#7A4DFF] uppercase tracking-widest mb-3 select-none">
              FOR CLASSES 1–2 • LEARN THROUGH PLAY, LOGIC & DISCOVERY
            </p>
            <p className="text-base sm:text-lg text-slate-500 font-sans font-medium">
              The Explorer program helps children in Classes 1–2 strengthen logical reasoning, mathematics, vocabulary, interpersonal skills, and general knowledge through fun, interactive, game-based learning.
            </p>
          </div>

          {/* Explorers Learning Modules Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            
            {/* Logical Reasoning */}
            <motion.div 
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="bg-gradient-to-br from-blue-50/40 via-white to-blue-50/10 border border-blue-100/70 rounded-[32px] p-8 shadow-[0_15px_35px_rgba(59,130,246,0.02)] hover:shadow-[0_25px_50px_rgba(59,130,246,0.07)] transition-all flex flex-col justify-between h-[340px] relative group overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-100/20 rounded-bl-full transition-all group-hover:scale-110 pointer-events-none" />
              <div>
                <div className="inline-flex w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 text-white rounded-2xl items-center justify-center text-3xl shadow-md mb-6">
                  🧩
                </div>
                <h3 className="text-2xl font-display font-black text-[#1e1b4b] mb-4 text-left">Logical Reasoning</h3>
                <p className="text-sm text-slate-500 font-sans font-medium leading-relaxed text-left">
                  Strengthen critical thinking through engaging puzzles, patterns, and problem-solving adventures.
                </p>
              </div>
            </motion.div>

            {/* Quantitative Skills */}
            <motion.div 
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="bg-gradient-to-br from-pink-50/40 via-white to-pink-50/10 border border-pink-100/70 rounded-[32px] p-8 shadow-[0_15px_35px_rgba(244,63,94,0.02)] hover:shadow-[0_25px_50px_rgba(244,63,94,0.07)] transition-all flex flex-col justify-between h-[340px] relative group overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-pink-100/20 rounded-bl-full transition-all group-hover:scale-110 pointer-events-none" />
              <div>
                <div className="inline-flex w-14 h-14 bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-2xl items-center justify-center text-3xl shadow-md mb-6">
                  🔢
                </div>
                <h3 className="text-2xl font-display font-black text-[#1e1b4b] mb-4 text-left">Quantitative Skills</h3>
                <p className="text-sm text-slate-500 font-sans font-medium leading-relaxed text-left">
                  Build confidence in mathematics with fun number games and everyday calculations.
                </p>
              </div>
            </motion.div>

            {/* Vocabulary */}
            <motion.div 
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="bg-gradient-to-br from-emerald-50/40 via-white to-emerald-50/10 border border-emerald-100/70 rounded-[32px] p-8 shadow-[0_15px_35px_rgba(16,185,129,0.02)] hover:shadow-[0_25px_50px_rgba(16,185,129,0.07)] transition-all flex flex-col justify-between h-[340px] relative group overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-100/20 rounded-bl-full transition-all group-hover:scale-110 pointer-events-none" />
              <div>
                <div className="inline-flex w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-500 text-white rounded-2xl items-center justify-center text-3xl shadow-md mb-6">
                  📚
                </div>
                <h3 className="text-2xl font-display font-black text-[#1e1b4b] mb-4 text-left">Vocabulary</h3>
                <p className="text-sm text-slate-500 font-sans font-medium leading-relaxed text-left">
                  Expand vocabulary, improve reading, and develop strong communication skills through interactive activities.
                </p>
              </div>
            </motion.div>

            {/* Interpersonal Skills */}
            <motion.div 
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="bg-gradient-to-br from-amber-50/40 via-white to-amber-50/10 border border-amber-100/70 rounded-[32px] p-8 shadow-[0_15px_35px_rgba(245,158,11,0.02)] hover:shadow-[0_25px_50px_rgba(245,158,11,0.07)] transition-all flex flex-col justify-between h-[340px] relative group overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-100/20 rounded-bl-full transition-all group-hover:scale-110 pointer-events-none" />
              <div>
                <div className="inline-flex w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-2xl items-center justify-center text-3xl shadow-md mb-6">
                  🤝
                </div>
                <h3 className="text-2xl font-display font-black text-[#1e1b4b] mb-4 text-left">Interpersonal Skills</h3>
                <p className="text-sm text-slate-500 font-sans font-medium leading-relaxed text-left">
                  Develop teamwork, confidence, kindness, communication, and smart decision-making.
                </p>
              </div>
            </motion.div>

            {/* General Knowledge */}
            <motion.div 
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="bg-gradient-to-br from-cyan-50/40 via-white to-cyan-50/10 border border-cyan-100/70 rounded-[32px] p-8 shadow-[0_15px_35px_rgba(6,182,212,0.02)] hover:shadow-[0_25px_50px_rgba(6,182,212,0.07)] transition-all flex flex-col justify-between h-[340px] relative group overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-100/20 rounded-bl-full transition-all group-hover:scale-110 pointer-events-none" />
              <div>
                <div className="inline-flex w-14 h-14 bg-gradient-to-br from-cyan-500 to-teal-500 text-white rounded-2xl items-center justify-center text-3xl shadow-md mb-6">
                  🌍
                </div>
                <h3 className="text-2xl font-display font-black text-[#1e1b4b] mb-4 text-left">General Knowledge</h3>
                <p className="text-sm text-slate-500 font-sans font-medium leading-relaxed text-left">
                  Discover science, nature, geography, and fascinating facts through exciting learning experiences.
                </p>
              </div>
            </motion.div>

          </div>

          <div className="flex justify-center mt-12">
            <motion.button 
              whileHover={{ scale: 1.05, boxShadow: '0 12px 28px rgba(124,58,237,0.3)' }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { playSound('LEVEL_UP'); onOpenExplorer(); }}
              className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-12 py-5 rounded-[24px] font-display font-black text-xl shadow-lg flex items-center gap-3 cursor-pointer transition-all duration-300 transform-gpu"
            >
              🚀 Enter Explorer
            </motion.button>
          </div>

        </div>
      </motion.section>



      {/* --- ABOUT SECTION --- */}
      <section id="about" className="py-20 md:py-28 px-4 sm:px-8 md:px-12 relative bg-white border-t border-slate-100">
        <div className="max-w-4xl mx-auto text-center font-sans">
          <div className="inline-flex w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl items-center justify-center text-3xl mb-8 shadow-sm">
            🎯
          </div>
          
          <h2 className="text-3xl sm:text-4xl md:text-[44px] font-display font-black text-[#1e1b4b] tracking-tight leading-tight mb-6">
            Our Mission at BrainArena
          </h2>

          <p className="text-base sm:text-lg text-slate-500 font-medium leading-relaxed mb-6 font-sans">
            At BrainArena, our mission is to transform education by making high-stakes learning cognitive skills engaging, immersive, and wildly fun. We believe that when core educational values are fused together with creative gaming modules and delightful challenges, children naturally develop stronger learning habits, confidence, and cognitive speed.
          </p>

          <p className="text-sm sm:text-base text-slate-400 leading-relaxed font-sans max-w-2xl mx-auto">
            We work meticulously to keep our platform 100% kid-safe, distraction-free, and accessible globally, so families anywhere can trust their children to level up happily every day.
          </p>

          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 bg-slate-50 border border-slate-150 px-4 py-2 rounded-full">
              <ShieldCheck className="w-4 h-4 text-green-500" /> Kid-Friendly Learning
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 bg-slate-50 border border-slate-150 px-4 py-2 rounded-full">
              <Sparkles className="w-4 h-4 text-purple-500" /> Fun & Interactive Challenges
            </div>
          </div>
        </div>
      </section>

      {/* --- PRE-FOOTER CALL TO ACTION --- */}
      <section className="py-12 px-4 sm:px-8 md:px-12 relative z-10 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="bg-gradient-to-r from-pink-500/5 via-purple-500/10 to-[#38bdf8]/5 border border-purple-100 rounded-[40px] px-8 py-10 md:py-14 sm:px-12 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden shadow-xl">
            
            {/* Ambient ornament bubble */}
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-yellow-200/10 rounded-full blur-2xl pointer-events-none" />

            <div className="shrink-0 w-16 h-16 rounded-2xl bg-purple-100 flex items-center justify-center text-3xl hidden sm:flex select-none">
              📣
            </div>

            <div className="flex-1 text-center md:text-left z-10 font-sans max-w-xl">
              <h2 className="text-2xl sm:text-3xl md:text-[34px] font-display font-black text-[#1e1b4b] tracking-tight leading-tight">
                Ready to Start Your <span className="text-[#c026d3]">Learning Quest</span>?
              </h2>
              <p className="text-slate-500 font-sans text-sm mt-3 font-semibold">
                Explore the level map, complete daily booster goals, and win rare stickers.
              </p>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row items-center gap-4 relative z-10 w-full md:w-auto">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => { playSound('LEVEL_UP'); onStart(); }}
                className="w-full sm:w-auto bg-gradient-to-r from-[#9333ea] to-[#7c3aed] text-white font-display font-medium text-base py-3.5 px-8 rounded-full shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>🚀</span> Play Now
                <ArrowRight className="w-4 h-4 ml-1" />
              </motion.button>
            </div>

          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer id="footer-section" className="bg-white border-t border-purple-100 text-slate-600 pt-16 pb-8 px-4 sm:px-8 md:px-12 select-none">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
          
          {/* Footer Logo Block */}
          <div className="md:col-span-4 text-left">
            <div className="flex items-center gap-3 mb-4">
              <img 
                src={brainArenaLogo} 
                alt="BrainArena Logo" 
                className="w-12 h-12 sm:w-14 sm:h-14 object-contain shrink-0 mix-blend-multiply opacity-100"
                referrerPolicy="no-referrer"
              />
              <div className="flex flex-col justify-center">
                <span className="font-display font-black text-2xl sm:text-3xl tracking-tight leading-none">
                  <span className="text-[#2e1065]">Brain</span>
                  <span className="bg-gradient-to-r from-[#7A4DFF] to-[#FF6FAF] bg-clip-text text-transparent">Arena</span>
                </span>
                <span className="text-xs font-black text-[#7A4DFF] uppercase tracking-widest mt-1.5 select-none">
                  Play • Learn • Grow
                </span>
              </div>
            </div>
            <p className="text-sm text-slate-500 font-medium leading-relaxed mb-6 font-sans">
              BrainArena is a safe educational gaming platform where children play exciting logic challenges, level up their math, and trace spelling words happily every day.
            </p>
          </div>

          {/* Quick Links Column Structure */}
          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            
            {/* Quick Links */}
            <div className="text-left">
              <span className="text-xs font-bold uppercase text-slate-900 block mb-4 tracking-wider leading-none">Quick Links</span>
              <div className="flex flex-col gap-3 font-semibold text-xs text-slate-500">
                <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-[#7c3aed] transition-colors">Home</a>
                <a href="#minis" onClick={(e) => { e.preventDefault(); scrollToSection('minis'); }} className="hover:text-[#7c3aed] transition-colors">Minis</a>
                <a href="#explorers" onClick={(e) => { e.preventDefault(); scrollToSection('explorers'); }} className="hover:text-[#7c3aed] transition-colors">Explorers</a>
                <a href="#about" onClick={(e) => { e.preventDefault(); scrollToSection('about'); }} className="hover:text-[#7c3aed] transition-colors">About Us</a>
              </div>
            </div>

            {/* Legal */}
            <div className="text-left">
              <span className="text-xs font-bold uppercase text-slate-900 block mb-4 tracking-wider leading-none">Legal</span>
              <div className="flex flex-col gap-3 font-semibold text-xs text-slate-500">
                <button onClick={() => openLegal('privacy')} className="text-left hover:text-purple-600 transition-colors cursor-pointer outline-none">Privacy Policy</button>
                <button onClick={() => openLegal('terms')} className="text-left hover:text-purple-600 transition-colors cursor-pointer outline-none">Terms & Conditions</button>
                <button onClick={() => openLegal('children')} className="text-left hover:text-purple-600 transition-colors cursor-pointer outline-none">Children's Privacy</button>
                <button onClick={() => openLegal('cookies')} className="text-left hover:text-purple-600 transition-colors cursor-pointer outline-none">Cookie Policy</button>
                <button onClick={() => openLegal('refunds')} className="text-left hover:text-purple-600 transition-colors cursor-pointer outline-none">Refund Policy</button>
              </div>
            </div>

            {/* Support */}
            <div className="text-left">
              <span className="text-xs font-bold uppercase text-slate-900 block mb-4 tracking-wider leading-none">Support</span>
              <div className="flex flex-col gap-3 font-semibold text-xs text-slate-500">
                <button onClick={() => openLegal('support')} className="text-left hover:text-cyan-600 transition-colors cursor-pointer outline-none">Help Center</button>
                <button onClick={openWhatsApp} className="text-left hover:text-[#25D366] transition-colors cursor-pointer outline-none">Contact Us</button>
                <button onClick={openWhatsApp} className="text-left hover:text-cyan-600 transition-colors cursor-pointer outline-none">Parent Portal</button>
              </div>
            </div>

            {/* Social & Contact */}
            <div className="flex flex-col items-start gap-3 text-left">
              <span className="text-xs font-bold uppercase text-slate-900 block tracking-wider leading-none mb-1">Get in Touch</span>
              <button 
                onClick={() => { playSound('LEVEL_UP'); onStart(); }}
                className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-sans font-bold text-xs py-2.5 px-6 rounded-full shadow-md flex items-center justify-center gap-2 select-none cursor-pointer"
              >
                🎮 Play Now
              </button>
              <a 
                href="mailto:brainarenaapp@yahoo.com" 
                className="hover:text-[#7c3aed] transition-colors text-xs font-semibold text-slate-500 flex items-center gap-1.5 mt-1 select-all whitespace-nowrap"
              >
                <Mail className="w-3.5 h-3.5" /> brainarenaapp@yahoo.com
              </a>
            </div>

          </div>

        </div>

        {/* Bottom copyright segment */}
        <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-purple-100/50 flex flex-col items-center gap-6 text-xs text-slate-400 text-center">
          
          <div className="flex flex-col sm:flex-row justify-between items-center w-full gap-3 font-semibold text-slate-450 select-none pb-4 border-b border-purple-50/50">
            <span>
              © {new Date().getFullYear()} BrainArena. All rights reserved.
            </span>
            <span className="flex items-center gap-1">
              Made with <span className="text-pink-500">❤️</span> for worldwide little learners
            </span>
          </div>

          {/* Simple developer reference */}
          <div className="w-full flex justify-center items-center select-none pt-2">
            <div className="text-sm font-mono text-[#64748B] font-medium flex items-center gap-1.5">
              <span>Designed & Developed by</span>
              <motion.a 
                href="https://github.com/newtocode" 
                target="_blank" 
                rel="noopener noreferrer"
                className="font-bold text-[#00E676] cursor-pointer transition-all duration-300"
                whileHover={{ 
                  scale: 1.05,
                  textShadow: "0 0 8px rgba(0, 230, 118, 0.65)"
                }}
                whileTap={{ scale: 0.95 }}
              >
                &lt;/&gt;newtocode
              </motion.a>
            </div>
          </div>
        </div>
      </footer>

      {/* WhatsApp Help Floating Sticky Widget */}
      <div className="fixed bottom-6 right-6 z-[200]">
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={openWhatsApp}
          className="w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-2xl relative cursor-pointer group"
        >
          <span className="absolute inset-0 bg-[#25D366] rounded-full animate-ping opacity-25 group-hover:opacity-0 transition-opacity" />
          <svg className="w-8 h-8 fill-white relative z-10" viewBox="0 0 24 24">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.965C16.528 1.975 14.1 1.01 11.999 1.01 6.562 1.01 2.139 5.381 2.136 10.81c-.001 1.696.443 3.351 1.286 4.825L2.4 20h4.247zm11.235-5.833c-.3-.15-1.771-.875-2.04-.973-.27-.099-.467-.148-.662.15-.197.297-.76.96-.93 1.157-.171.197-.343.223-.642.073-.301-.15-1.267-.467-2.414-1.492-.892-.797-1.496-1.78-1.672-2.08-.175-.299-.019-.461.13-.61.135-.133.301-.351.452-.527.15-.176.2-.301.301-.502.1-.199.05-.376-.025-.526-.075-.15-.662-1.6-.906-2.189-.237-.573-.478-.496-.661-.505-.171-.007-.367-.008-.564-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.771-.725 2.022-1.424.252-.7 0-1.294-.074-1.422-.075-.127-.27-.203-.57-.354z" />
          </svg>
        </motion.button>
      </div>

      {/* Legal documents and modal trust center */}
      <LegalCenter 
        isOpen={isLegalOpen} 
        onClose={() => setIsLegalOpen(false)} 
        initialTab={legalInitialTab} 
      />

    </div>
  );
};
