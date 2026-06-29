/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import mascotImage from './assets/images/game_mascot_final_1779106508586.png';
import brainArenaLogo from './assets/images/brain_arena_logo_1782485266410.jpg';
import { Home } from './components/Home';
import { Summary } from './components/Summary';
import { DailyRewardModal } from './components/DailyRewardModal';
import { LandingPage } from './components/LandingPage';
import { CorrectAnswerBlast } from './components/PreschoolCelebrations';
import { DemoRequestModal } from './components/DemoRequestModal';
import { PreschoolOnboardingModal } from './components/PreschoolOnboardingModal';
import { StudentDashboard } from './components/dashboards/StudentDashboard';
import { ParentDashboard } from './components/dashboards/ParentDashboard';
import { Level1 } from './components/levels/Level1';
import { Level2 } from './components/levels/Level2';
import { Level3 } from './components/levels/Level3';
import { Level4 } from './components/levels/Level4';
import { Level5 } from './components/levels/Level5';
import { Level6 } from './components/levels/Level6';
import { Level7 } from './components/levels/Level7';
import { Level8 } from './components/levels/Level8';
import { GeometryLevelContainer } from './components/levels/geometry/GeometryLevelContainer';
import { ToySortingLevelContainer } from './components/levels/toy_sorting/ToySortingLevelContainer';
import { PatternPlayLevelContainer } from './components/levels/pattern_play/PatternPlayLevelContainer';
import { BigLittleLevelContainer } from './components/levels/big_little/BigLittleLevelContainer';
import { EnglishGameContainer } from './components/english/EnglishGameContainer';
import { HindiGameContainer } from './components/hindi/HindiGameContainer';
import { AdventuresGameContainer } from './components/adventures/AdventuresGameContainer';
import { AdvancedGameContainer } from './components/advanced/AdvancedGameContainer';
import { useSound } from './components/SoundManager';
import { useGameState } from './hooks/useGameState';
import { TalkWithMascot } from './components/TalkWithMascot';
import { ScratchProgrammingAcademy } from './components/ScratchProgrammingAcademy';
import { SoundProvider } from './components/SoundManager';
import { AmbientBackground } from './components/AmbientBackground';
import { GameState } from './types';
import { auth, submitScore } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { celebrateLevelComplete } from './lib/confetti';
import { Volume2, VolumeX } from 'lucide-react';

function GlobalMuteToggle() {
  const { isMuted, toggleMute, playSound } = useSound();

  const handleToggle = () => {
    toggleMute();
    // Play a satisfying click chime when unmuting so the user gets instant audio feedback
    if (isMuted) {
      setTimeout(() => {
        try {
          playSound('CLICK');
        } catch (err) {
          console.warn('Click audio feedback failed:', err);
        }
      }, 50);
    }
  };

  return (
    <motion.button
      id="global-mute-toggle"
      onClick={handleToggle}
      className="fixed top-4 right-16 md:top-5 md:right-20 z-[210] bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 shadow-md hover:shadow-lg border-2 border-purple-100 p-2.5 rounded-full transition-all flex items-center justify-center cursor-pointer group"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      aria-label={isMuted ? "Unmute sounds" : "Mute sounds"}
      title={isMuted ? "Unmute Sounds" : "Mute Sounds"}
    >
      {isMuted ? (
        <VolumeX className="w-5 h-5 text-rose-500 animate-pulse" />
      ) : (
        <Volume2 className="w-5 h-5 text-purple-600 transition-transform group-hover:scale-110" />
      )}
    </motion.button>
  );
}

export default function App() {
  const { profile, addReward, completeLevel, setDifficulty, checkDailyReward, claimDailyReward, markTutorialAsShown, updateCustomization, updateProfileFields } = useGameState();
  const [view, setView] = useState<GameState>('LANDING'); // Start at Landing for demo feel
  const [activeLevel, setActiveLevel] = useState<number | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [showTalk, setShowTalk] = useState(false);
  const [lastStars, setLastStars] = useState(0);
  const [showDailyReward, setShowDailyReward] = useState(false);
  const [levelStartTime, setLevelStartTime] = useState(0);
  const [user, setUser] = useState(auth.currentUser);

  const [isLoading, setIsLoading] = useState(true);

  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  // Auto onboarding trigger
  useEffect(() => {
    if (!isLoading && view === 'HOME' && !profile.onboarded) {
      setIsOnboardingOpen(true);
    }
  }, [isLoading, view, profile.onboarded]);

  // Sync state view of routing
  useEffect(() => {
    if (view === 'HOME') {
      if (window.location.pathname !== '/exploregames') {
        window.history.pushState({}, '', '/exploregames');
      }
    } else if (view === 'LANDING') {
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', '/');
      }
    } else if (view === 'STUDENT_DASHBOARD') {
      if (window.location.pathname !== '/student') {
        window.history.pushState({}, '', '/student');
      }
    } else if (view === 'PARENT_DASHBOARD') {
      if (window.location.pathname !== '/parent') {
        window.history.pushState({}, '', '/parent');
      }
    } else if (view === 'EXPLORER') {
      if (window.location.pathname !== '/explorer') {
        window.history.pushState({}, '', '/explorer');
      }
    }
  }, [view]);

  // Handle URL updates and browser history back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path === '/exploregames') {
        setView('HOME');
      } else if (path === '/student') {
        setView('STUDENT_DASHBOARD');
      } else if (path === '/parent') {
        setView('PARENT_DASHBOARD');
      } else if (path === '/explorer') {
        setView('EXPLORER');
      } else {
        setView('LANDING');
      }
    };
    handlePopState();
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Handle cross-component custom change-view events (e.g., from landing promo card)
  useEffect(() => {
    const handleViewChange = (e: Event) => {
      const customEvent = e as CustomEvent<GameState>;
      if (customEvent.detail) {
        setView(customEvent.detail);
      }
    };
    window.addEventListener('change-view', handleViewChange as any);
    return () => window.removeEventListener('change-view', handleViewChange as any);
  }, []);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  // Asset preloading
  useEffect(() => {
    const images = [mascotImage];
    let loadedCount = 0;
    images.forEach(src => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        loadedCount++;
        if (loadedCount === images.length) setTimeout(() => setIsLoading(false), 800);
      };
      img.onerror = () => {
        loadedCount++;
        if (loadedCount === images.length) setIsLoading(false);
      };
    });
    setTimeout(() => setIsLoading(false), 3000);
  }, []);

  // Daily Reward Check
  useEffect(() => {
    if (!isLoading && view === 'HOME' && checkDailyReward()) {
      setTimeout(() => setShowDailyReward(true), 1500);
    }
  }, [isLoading, view]);

  const startLevel = (id: number) => {
    setActiveLevel(id);
    setView('PLAYING');
    setLevelStartTime(Date.now());
  };

  const handleLevelComplete = (stars: number) => {
    if (activeLevel) {
      const duration = Date.now() - levelStartTime;
      completeLevel(activeLevel, stars);
      setLastStars(stars);
      setShowSummary(true);
      celebrateLevelComplete(stars);

      // Submit to leaderboard if signed in
      if (auth.currentUser) {
        submitScore({
          levelId: activeLevel,
          username: auth.currentUser.displayName || auth.currentUser.email?.split('@')[0] || 'Explorer',
          time: duration,
          stars: stars,
          mascot: profile.customization.mascotType
        }).catch(err => console.error("Leaderboard error:", err));
      }
    }
  };

  const handleNext = () => {
    setShowSummary(false);
    setView('HOME');
    setActiveLevel(null);
  };

  const currentLevelComponent = () => {
    if (!activeLevel) return null;
    const commonProps = {
      onComplete: handleLevelComplete,
      onExit: () => setView('HOME'),
      difficulty: profile.difficulty,
      shownTutorials: profile.shownTutorials,
      onMarkTutorialShown: markTutorialAsShown,
      customization: profile.customization
    };
    if (activeLevel >= 11 && activeLevel <= 15) {
      return (
        <GeometryLevelContainer
          activeLevel={activeLevel}
          onComplete={handleLevelComplete}
          onExit={() => setView('HOME')}
          difficulty={profile.difficulty}
          shownTutorials={profile.shownTutorials}
          onMarkTutorialShown={markTutorialAsShown}
          customization={profile.customization}
        />
      );
    }

    if (activeLevel >= 21 && activeLevel <= 25) {
      return (
        <ToySortingLevelContainer
          activeLevel={activeLevel}
          onComplete={handleLevelComplete}
          onExit={() => setView('HOME')}
          difficulty={profile.difficulty}
          shownTutorials={profile.shownTutorials}
          onMarkTutorialShown={markTutorialAsShown}
          customization={profile.customization}
        />
      );
    }

    if (activeLevel >= 31 && activeLevel <= 35) {
      return (
        <PatternPlayLevelContainer
          activeLevel={activeLevel}
          onComplete={handleLevelComplete}
          onExit={() => setView('HOME')}
          shownTutorials={profile.shownTutorials}
          onMarkTutorialShown={markTutorialAsShown}
          customization={profile.customization}
        />
      );
    }

    if (activeLevel >= 41 && activeLevel <= 45) {
      return (
        <BigLittleLevelContainer
          activeLevel={activeLevel}
          onComplete={handleLevelComplete}
          onExit={() => setView('HOME')}
          shownTutorials={profile.shownTutorials}
          onMarkTutorialShown={markTutorialAsShown}
          customization={profile.customization}
        />
      );
    }

    if (activeLevel >= 51 && activeLevel <= 56) {
      const getSubId = (id: number) => {
        switch (id) {
          case 51: return 'LISTENING_SPEAKING';
          case 52: return 'ALPHABET';
          case 53: return 'PHONICS';
          case 54: return 'PRE_READING';
          case 55: return 'PRE_WRITING';
          case 56: return 'MOTOR_SKILLS';
          default: return 'LISTENING_SPEAKING';
        }
      };

      return (
        <EnglishGameContainer
          submoduleId={getSubId(activeLevel)}
          difficulty={profile.difficulty}
          onExit={() => setView('HOME')}
          onComplete={handleLevelComplete}
          customization={profile.customization}
        />
      );
    }

    if (activeLevel >= 61 && activeLevel <= 66) {
      const getHindiSubId = (id: number) => {
        switch (id) {
          case 61: return 'LISTENING_SPEAKING';
          case 62: return 'VARNAMALA';
          case 63: return 'PHONICS';
          case 64: return 'PRE_READING';
          case 65: return 'PRE_WRITING';
          case 66: return 'MOTOR_SKILLS';
          default: return 'LISTENING_SPEAKING';
        }
      };

      return (
        <HindiGameContainer
          submoduleId={getHindiSubId(activeLevel)}
          difficulty={profile.difficulty}
          onExit={() => setView('HOME')}
          onComplete={handleLevelComplete}
          customization={profile.customization}
        />
      );
    }

    if (activeLevel >= 71 && activeLevel <= 77) {
      return (
        <AdventuresGameContainer
          activeLevel={activeLevel}
          difficulty={profile.difficulty}
          onExit={() => setView('HOME')}
          onComplete={handleLevelComplete}
          customization={profile.customization}
        />
      );
    }

    if (activeLevel >= 91 && activeLevel <= 105) {
      return (
        <AdvancedGameContainer
          activeLevel={activeLevel}
          difficulty={profile.difficulty}
          onExit={() => setView('HOME')}
          onComplete={handleLevelComplete}
          customization={profile.customization}
        />
      );
    }

    switch (activeLevel) {
      case 1: return <Level1 {...commonProps} />;
      case 2: return <Level2 {...commonProps} />;
      case 3: return <Level3 {...commonProps} />;
      case 4: return <Level4 {...commonProps} />;
      case 5: return <Level5 {...commonProps} />;
      case 6: return <Level6 {...commonProps} />;
      case 7: return <Level7 {...commonProps} />;
      case 8: return <Level8 {...commonProps} />;
      default: return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-brand-purple/20">
          <h2 className="text-4xl font-display font-bold text-slate-800">Level {activeLevel} Coming Soon!</h2>
          <button onClick={() => setView('HOME')} className="mt-8 px-8 py-4 bg-white rounded-full font-bold shadow-lg">Back Home</button>
        </div>
      );
    }
  };

  return (
    <SoundProvider>
      <main className="relative min-h-screen w-full font-sans bg-white selection:bg-brand-blue/20 overflow-x-hidden">
        {view === 'PLAYING' && <GlobalMuteToggle />}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              key="loader"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.5, ease: "easeOut" } }}
              className="fixed inset-0 z-[200] bg-gradient-to-br from-[#faf9fe] via-white to-[#f5f3ff] flex flex-col items-center justify-center overflow-hidden"
            >
              {/* Soft Ambient glowing effect blobs in background */}
              <div className="absolute top-1/4 left-1/4 w-[320px] h-[320px] bg-purple-200/20 rounded-full blur-[100px] pointer-events-none animate-pulse" />
              <div className="absolute bottom-1/4 right-1/4 w-[320px] h-[320px] bg-pink-200/15 rounded-full blur-[100px] pointer-events-none" style={{ animationDuration: '4s' }} />

              {/* Sparkles and stars floating/fading around the logo area */}
              <div className="absolute w-[280px] h-[280px] pointer-events-none">
                {/* Gold Star */}
                <motion.div
                  animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.2, 0.8], y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-4 left-6 text-2xl select-none"
                >
                  ⭐
                </motion.div>
                {/* Purple Sparkle */}
                <motion.div
                  animate={{ opacity: [0.1, 0.9, 0.1], scale: [0.7, 1.1, 0.7], x: [0, 6, 0] }}
                  transition={{ duration: 2.7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                  className="absolute top-12 right-4 text-xl select-none"
                >
                  ✨
                </motion.div>
                {/* Blue Sparkle */}
                <motion.div
                  animate={{ opacity: [0.2, 0.8, 0.2], scale: [0.6, 1, 0.6], y: [0, 8, 0] }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute bottom-16 left-2 text-lg select-none"
                >
                  🌟
                </motion.div>
                {/* Pink Flower/Star */}
                <motion.div
                  animate={{ opacity: [0.15, 0.85, 0.15], scale: [0.8, 1.2, 0.8], rotate: [0, 15, 0] }}
                  transition={{ duration: 3.1, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
                  className="absolute bottom-12 right-6 text-xl select-none"
                >
                  💫
                </motion.div>
                {/* Tiny Sparkle Top Center */}
                <motion.div
                  animate={{ opacity: [0, 1, 0], scale: [0.5, 0.9, 0.5] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
                  className="absolute top-0 left-1/2 -translate-x-1/2 text-sm select-none"
                >
                  ✨
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: [0.95, 1, 0.95], y: [0, -6, 0] }}
                transition={{ 
                  opacity: { duration: 0.6 },
                  scale: { duration: 3, repeat: Infinity, ease: "easeInOut" },
                  y: { duration: 3, repeat: Infinity, ease: "easeInOut" }
                }}
                className="mb-8 select-none relative flex items-center justify-center"
              >
                <div className="absolute w-36 h-36 bg-purple-400/25 rounded-full blur-3xl pointer-events-none animate-pulse" />

                <div className="w-[140px] h-[140px] sm:w-[170px] sm:h-[170px] bg-white/70 backdrop-blur-md border border-purple-200/50 rounded-full flex items-center justify-center shadow-xl relative z-10 animate-bounce overflow-hidden p-2">
                  <img 
                    src={brainArenaLogo} 
                    alt="BrainArena Logo" 
                    className="w-full h-full object-contain mix-blend-multiply"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </motion.div>

              <div className="w-48 sm:w-64 h-3 bg-purple-100/60 rounded-full overflow-hidden border border-purple-200/40 shadow-inner relative">
                <motion.div
                  animate={{ x: [-200, 200] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                  className="h-full w-40 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                />
              </div>

              <p className="mt-5 text-[#2e1065]/80 font-display font-black text-lg sm:text-xl tracking-widest uppercase animate-pulse">
                Loading Adventure...
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <AmbientBackground />
        
        <AnimatePresence mode="wait">
          {view === 'LANDING' && (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-10 w-full"
            >
              <LandingPage 
                onStart={() => setView('HOME')} 
                onViewDemo={() => setView('HOME')}
                onOpenDemoRequest={() => setIsDemoModalOpen(true)}
                onOpenExplorer={() => setView('EXPLORER')}
              />
            </motion.div>
          )}



          {view === 'STUDENT_DASHBOARD' && (
            <motion.div
              key="student_dash"
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-10 w-full"
            >
              <StudentDashboard 
                profile={profile} 
                onBack={() => setView('HOME')} 
                onSelectLevel={(id) => startLevel(id)}
              />
            </motion.div>
          )}

          {view === 'PARENT_DASHBOARD' && (
            <motion.div
              key="parent_dash"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="relative z-10 w-full"
            >
              <ParentDashboard 
                profile={profile} 
                onBack={() => setView('HOME')} 
                onUpdateProfile={updateProfileFields}
              />
            </motion.div>
          )}

          {view === 'HOME' && (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full"
            >
              <Home 
                onStart={startLevel} 
                xp={profile.xp} 
                stars={profile.stars} 
                playerLevel={profile.playerLevel}
                badges={profile.badges}
                unlockedLevels={profile.unlockedLevels}
                completedLevels={profile.completedLevels}
                levelStars={profile.levelStars || {}}
                streak={profile.streak}
                difficulty={profile.difficulty}
                onSetDifficulty={setDifficulty}
                customization={profile.customization}
                onUpdateCustomization={updateCustomization}
                onOpenTalk={() => setShowTalk(true)}
                onOpenStudentDashboard={() => setView('STUDENT_DASHBOARD')}
                onOpenParentDashboard={() => setView('PARENT_DASHBOARD')}
                onAwardReward={addReward}
                onUpdateProfileFields={updateProfileFields}
              />
            </motion.div>
          )}

          {view === 'PLAYING' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className="relative z-20 w-full min-h-screen flex flex-col"
            >
              {currentLevelComponent()}
            </motion.div>
          )}

          {view === 'EXPLORER' && (
            <motion.div
              key="explorer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-10 w-full min-h-screen"
            >
              <ScratchProgrammingAcademy forceOpen={true} onBack={() => setView('LANDING')} />
            </motion.div>
          )}
        </AnimatePresence>

        <DemoRequestModal 
          isOpen={isDemoModalOpen} 
          onClose={() => setIsDemoModalOpen(false)} 
        />

        <PreschoolOnboardingModal
          isOpen={isOnboardingOpen}
          onClose={() => setIsOnboardingOpen(false)}
          profile={profile}
          onSaveProfile={updateProfileFields}
        />

        <AnimatePresence>
          {showSummary && activeLevel && (
            <div className="z-[100] fixed inset-0">
              <Summary
                levelId={activeLevel}
                stars={lastStars}
                onNext={handleNext}
                onRetry={() => {
                  setShowSummary(false);
                  startLevel(activeLevel);
                }}
              />
            </div>
          )}
        </AnimatePresence>

        <DailyRewardModal 
          isOpen={showDailyReward}
          streak={profile.streak}
          onClaim={claimDailyReward}
          onClose={() => setShowDailyReward(false)}
        />

        {/* Global preschool star bursts and animated emojis */}
        <CorrectAnswerBlast />

        <AnimatePresence>
          {showTalk && (
            <TalkWithMascot
              customization={profile.customization}
              onClose={() => setShowTalk(false)}
              onAwardXP={(amt) => addReward(amt, 0)}
              onAwardStars={(amt) => addReward(0, amt)}
            />
          )}
        </AnimatePresence>
      </main>
    </SoundProvider>
  );
}
