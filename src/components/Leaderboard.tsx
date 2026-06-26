import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Clock, Star, X, Medal, User, LogIn } from 'lucide-react';
import { getLeaderboard, ScoreData, signInWithGoogle, auth } from '../lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { MascotCustomization, LEVELS } from '../types';
import { Mascot } from './Mascot';
import { useSound } from './SoundManager';

interface LeaderboardProps {
  levelId: number;
  onClose: () => void;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ levelId, onClose }) => {
  const [scores, setScores] = useState<(ScoreData & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<FirebaseUser | null>(auth.currentUser);
  const { playSound } = useSound();

  const levelTitle = LEVELS.find(l => l.id === levelId)?.title || `Level ${levelId}`;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchScores = async () => {
      setLoading(true);
      try {
        const data = await getLeaderboard(levelId, 5);
        if (data) setScores(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchScores();
  }, [levelId]);

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const milliseconds = ms % 1000;
    return `${seconds}.${Math.floor(milliseconds / 10)}s`;
  };

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
      playSound('CELEBRATE');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl border-x-8 border-b-8 border-brand-yellow overflow-hidden flex flex-col max-h-[85vh]"
      >
        <div className="flex justify-between items-center p-6 md:p-8 bg-brand-yellow/5 border-b border-brand-yellow/10">
           <h2 className="text-2xl md:text-3xl font-display font-black text-slate-800 flex items-center gap-3">
             <Trophy className="text-brand-yellow w-8 h-8 md:w-10 md:h-10" />
             TOP 5 LEADERBOARD
           </h2>
           <button 
             onClick={() => { playSound('CLICK'); onClose(); }}
             className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"
           >
             <X className="w-8 h-8" />
           </button>
        </div>

        <div className="p-6 md:p-8 bg-slate-50 flex items-center justify-between">
           <div className="flex flex-col">
              <span className="text-slate-400 text-xs font-black uppercase tracking-widest">Adventure</span>
              <span className="text-slate-800 font-display font-black text-xl md:text-2xl">{levelTitle}</span>
           </div>
           {!user && (
              <button 
                onClick={handleLogin}
                className="flex items-center gap-2 bg-brand-blue px-4 py-2 rounded-xl text-white font-display font-black text-sm shadow-md hover:scale-105 transition-transform"
              >
                <LogIn className="w-4 h-4" /> LOGIN TO COMPETE
              </button>
           )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 md:p-8">
           {loading ? (
             <div className="h-48 flex items-center justify-center">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-12 h-12 border-4 border-brand-yellow border-t-transparent rounded-full"
                />
             </div>
           ) : scores.length === 0 ? (
             <div className="text-center py-12">
                <span className="text-6xl mb-4 block">🏜️</span>
                <p className="text-slate-400 font-display font-bold">No records yet. Be the first!</p>
             </div>
           ) : (
             <div className="space-y-4">
               {scores.map((score, index) => (
                 <motion.div
                   key={`score-${score.id || index}-${index}`}
                   initial={{ x: -20, opacity: 0 }}
                   animate={{ x: 0, opacity: 1 }}
                   transition={{ delay: index * 0.05 }}
                   className={`flex items-center gap-4 p-4 rounded-3xl border-2 transition-all
                     ${score.userId === user?.uid 
                       ? 'bg-brand-blue/5 border-brand-blue shadow-sm' 
                       : 'bg-white border-slate-100'}`}
                 >
                   <div className="w-10 h-10 flex items-center justify-center font-display font-black text-xl">
                      {index === 0 ? <Medal className="text-brand-yellow w-8 h-8" /> : 
                       index === 1 ? <Medal className="text-slate-400 w-7 h-7" /> : 
                       index === 2 ? <Medal className="text-amber-600 w-6 h-6" /> : 
                       <span className="text-slate-300">#{index + 1}</span>}
                   </div>

                   <div className="flex flex-1 items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center overflow-hidden border-2 border-white shadow-inner">
                         <Mascot customization={{ mascotType: score.mascot as any, bodyColor: '#60a5fa', accessory: null }} size="sm" />
                      </div>
                      <div className="flex flex-col">
                         <span className="font-display font-black text-slate-800 text-lg leading-none mb-1">
                           {score.username} {score.userId === user?.uid && "(YOU)"}
                         </span>
                         <div className="flex items-center gap-3">
                           <div className="flex items-center gap-1 text-brand-yellow">
                              {[...Array(score.stars)].map((_, i) => <Star key={i} className="w-3 h-3 fill-current" />)}
                           </div>
                         </div>
                      </div>
                   </div>

                   <div className="flex flex-col items-end">
                      <div className="flex items-center gap-1.5 text-brand-blue font-display font-black text-xl md:text-2xl">
                         <Clock className="w-4 h-4 md:w-5 md:h-5" />
                         {formatTime(score.time)}
                      </div>
                   </div>
                 </motion.div>
               ))}
             </div>
           )}
        </div>
      </motion.div>
    </motion.div>
  );
};
