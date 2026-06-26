import React from 'react';
import { motion } from 'motion/react';
import { 
  Heart, 
  Calendar, 
  Lightbulb, 
  Target, 
  TrendingUp, 
  CheckCircle2, 
  BarChart3, 
  BookOpen, 
  ArrowLeft, 
  Clock,
  Star
} from 'lucide-react';
import { useSound } from '../SoundManager';
import { UserProfile, LEVELS } from '../../types';
import { GEOMETRY_LEVELS } from '../levels/geometry/GeometryData';
import { TOY_SORTING_LEVELS } from '../levels/toy_sorting/ToySortingData';
import { PATTERN_PLAY_LEVELS } from '../levels/pattern_play/PatternPlayData';
import { BIG_LITTLE_LEVELS } from '../levels/big_little/BigLittleData';
import { ParentTrustWidget } from '../PreschoolCelebrations';

const ALL_MATH_LEVELS = [
  ...LEVELS,
  ...GEOMETRY_LEVELS,
  ...TOY_SORTING_LEVELS,
  ...PATTERN_PLAY_LEVELS,
  ...BIG_LITTLE_LEVELS
];

interface ParentDashboardProps {
  profile: UserProfile;
  onBack: () => void;
  onUpdateProfile?: (fields: Partial<UserProfile>) => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({ profile, onBack, onUpdateProfile }) => {
  const { playSound } = useSound();

  const [isEditingProfile, setIsEditingProfile] = React.useState(false);
  const [editName, setEditName] = React.useState(profile.childName || '');
  const [editAge, setEditAge] = React.useState(profile.childAge || 4);
  const [editAvatar, setEditAvatar] = React.useState(profile.childAvatar || '🧠');
  const [editLevel, setEditLevel] = React.useState(profile.learningLevel || 'Nursery');

  const handleSaveProfile = () => {
    playSound('LEVEL_UP');
    if (onUpdateProfile) {
      onUpdateProfile({
        childName: editName.trim() || 'Little Explorer',
        childAge: editAge,
        childAvatar: editAvatar,
        learningLevel: editLevel as any
      });
    }
    setIsEditingProfile(false);
  };

  const totalTimeMinutes = Math.floor(profile.xp * 0.5); // Mock time estimate
  const completedCount = profile.completedLevels.length;
  const accuracy = 94; // Mock accuracy

  return (
    <div className="min-h-screen bg-pink-50/30 p-4 md:p-10 font-sans selection:bg-brand-pink/20">
      <div className="max-w-6xl mx-auto">
        {/* Navigation */}
        <div className="flex justify-between items-center mb-12">
          <button 
            onClick={() => { playSound('CLICK'); onBack(); }}
            className="flex items-center gap-2 text-slate-400 hover:text-slate-800 font-bold transition-colors uppercase tracking-widest text-xs"
          >
            <ArrowLeft className="w-5 h-5" /> back to platform
          </button>
          
          <div className="flex flex-col items-end">
             <h1 className="text-2xl md:text-3xl font-display font-black text-slate-800">PARENT INSIGHTS</h1>
             <p className="text-slate-400 text-sm font-bold">
               Insights for {profile.childName || `Explorer #${profile.playerLevel * 321}`} • Age {profile.childAge || 4} • {profile.learningLevel || 'Nursery'}
             </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
           {/* Summary Cards */}
           <div className="lg:col-span-2 space-y-8">
              {/* Engagement Overview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                 <motion.div 
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/40"
                 >
                    <div className="flex items-center gap-4 mb-6">
                       <div className="w-12 h-12 bg-pink-100 text-brand-pink rounded-2xl flex items-center justify-center">
                          <Clock className="w-6 h-6" />
                       </div>
                       <span className="text-slate-400 text-xs font-black uppercase tracking-widest">Time Engaged</span>
                    </div>
                    <div className="text-4xl font-display font-black text-slate-800 mb-2">{totalTimeMinutes} Minutes</div>
                    <div className="flex items-center gap-2 text-green-500 font-bold text-sm">
                       <TrendingUp className="w-4 h-4" />
                       15% more than last week
                    </div>
                 </motion.div>

                 <motion.div 
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ delay: 0.1 }}
                   className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/40"
                 >
                    <div className="flex items-center gap-4 mb-6">
                       <div className="w-12 h-12 bg-brand-blue/10 text-brand-blue rounded-2xl flex items-center justify-center">
                          <CheckCircle2 className="w-6 h-6" />
                       </div>
                       <span className="text-slate-400 text-xs font-black uppercase tracking-widest">Mastery Rate</span>
                    </div>
                    <div className="text-4xl font-display font-black text-slate-800 mb-2">{accuracy}% Average</div>
                    <div className="text-slate-400 font-bold text-sm">Based on {profile.stars} stars collected</div>
                 </motion.div>
              </div>

              {/* Skill Meters */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-xl shadow-slate-200/40"
              >
                 <div className="flex justify-between items-center mb-10">
                    <h3 className="text-2xl font-display font-black text-slate-800">Learning Consistency</h3>
                    <div className="flex items-center gap-2 text-brand-blue font-bold px-4 py-2 bg-brand-blue/5 rounded-2xl">
                       <BarChart3 className="w-5 h-5" />
                       Detailed View
                    </div>
                 </div>

                 <div className="grid sm:grid-cols-2 gap-x-12 gap-y-10">
                    {[
                      { label: 'Number Sense', value: 85, color: 'bg-brand-blue' },
                      { label: 'Spatial Logic', value: profile.skills.logic > 0 ? 90 : 20, color: 'bg-brand-pink' },
                      { label: 'Problem Solving', value: profile.xp > 50 ? 75 : 10, color: 'bg-brand-green' },
                      { label: 'Focus & Dedication', value: profile.streak * 10 > 100 ? 100 : profile.streak * 10 + 10, color: 'bg-brand-yellow' }
                    ].map((skill, i) => (
                       <div key={i}>
                          <div className="flex justify-between items-center mb-3">
                             <span className="font-display font-bold text-slate-700">{skill.label}</span>
                             <span className="text-slate-400 font-black text-xs">{skill.value}%</span>
                          </div>
                          <div className="h-4 bg-slate-50 rounded-full overflow-hidden p-1 shadow-inner ring-1 ring-slate-100">
                             <motion.div 
                               initial={{ width: 0 }}
                               animate={{ width: `${skill.value}%` }}
                               className={`h-full ${skill.color} rounded-full`}
                             />
                          </div>
                       </div>
                    ))}
                 </div>
              </motion.div>
           </div>

           {/* Feedback Sidebar */}
            {/* Child Profile & Early Learning Setting */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white p-8 rounded-[3rem] border-2 border-pink-100 shadow-xl shadow-pink-200/20 relative overflow-hidden text-left"
            >
               <div className="flex items-center gap-4 mb-6">
                  <span className="text-4xl p-2 bg-pink-50 rounded-2xl select-none leading-none w-16 h-16 flex items-center justify-center shrink-0">
                    {profile.childAvatar ? (
                      profile.childAvatar.startsWith('http') || profile.childAvatar.startsWith('/') || profile.childAvatar.startsWith('data:') ? (
                        <img src={profile.childAvatar} alt="Avatar" className="w-12 h-12 object-contain rounded-xl select-none mix-blend-multiply" referrerPolicy="no-referrer" />
                      ) : (
                        profile.childAvatar
                      )
                    ) : '🧒'}
                  </span>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-pink-600 block leading-none">Active Child Profile</span>
                    <h3 className="text-sm font-sans font-black text-slate-805 uppercase mt-0.5">{profile.childName || 'Little Explorer'}</h3>
                    <p className="text-[11px] text-slate-400 font-bold tracking-tight mt-0.5">Age {profile.childAge || 4} • {profile.learningLevel || 'Nursery'}</p>
                  </div>
               </div>
               
               {isEditingProfile ? (
                  <div className="space-y-4 pt-2 border-t border-slate-100 text-left">
                     <div>
                        <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Child Name</label>
                        <input 
                          type="text" 
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 outline-none rounded-xl p-2.5 text-xs font-bold text-slate-800"
                        />
                     </div>
                     <div className="grid grid-cols-2 gap-2">
                        <div>
                           <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Age</label>
                           <select 
                             value={editAge}
                             onChange={(e) => setEditAge(Number(e.target.value))}
                             className="w-full bg-slate-50 border border-slate-200 outline-none rounded-xl p-2.5 text-xs font-bold text-slate-800"
                           >
                             {[2,3,4,5,6].map(a => <option key={a} value={a}>{a} years</option>)}
                           </select>
                        </div>
                        <div>
                           <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Avatar</label>
                           <select 
                             value={editAvatar}
                             onChange={(e) => setEditAvatar(e.target.value)}
                             className="w-full bg-slate-50 border border-slate-200 outline-none rounded-xl p-2.5 text-xs font-bold text-slate-800"
                           >
                             <option value="🧠">🧠 Brainy</option>
                             {['🦁','🐼','🦄','🦖','🐨','🦊','🧒','👶','⭐'].map(av => <option key={av} value={av}>{av}</option>)}
                           </select>
                        </div>
                     </div>
                     <div>
                        <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Learning Level</label>
                        <select 
                          value={editLevel}
                          onChange={(e) => setEditLevel(e.target.value as any)}
                          className="w-full bg-slate-50 border border-slate-200 outline-none rounded-xl p-2.5 text-xs font-bold text-slate-800"
                        >
                          {['Nursery', 'LKG', 'UKG', 'Kindergarten', 'Homeschool Preschool'].map(lvl => (
                            <option key={lvl} value={lvl}>{lvl}</option>
                          ))}
                        </select>
                     </div>
                     
                     <div className="flex gap-2 pt-2">
                        <button 
                          onClick={handleSaveProfile}
                          className="flex-1 bg-pink-500 hover:bg-pink-600 text-white text-[10px] font-black uppercase py-2.5 rounded-xl transition-all cursor-pointer"
                        >
                           Save
                        </button>
                        <button 
                          onClick={() => setIsEditingProfile(false)}
                          className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-black uppercase py-2.5 rounded-xl transition-all cursor-pointer"
                        >
                           Cancel
                        </button>
                     </div>
                  </div>
               ) : (
                  <button 
                    onClick={() => { playSound('POP'); setIsEditingProfile(true); }}
                    className="w-full py-2.5 bg-slate-50 border border-pink-100/50 hover:bg-pink-50/40 text-pink-700 font-black text-[10px] uppercase tracking-wider rounded-2xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    ✏️ Edit Child Profile
                  </button>
               )}
            </motion.div>
           <div className="space-y-8">
              {/* Daily Streak */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-brand-pink p-8 rounded-[3rem] text-white shadow-2xl shadow-brand-pink/30 relative overflow-hidden"
              >
                 <Calendar className="w-32 h-32 absolute -right-8 -top-8 opacity-20 rotate-12" />
                 <div className="relative z-10">
                    <div className="text-pink-100 text-xs font-black uppercase tracking-widest mb-4">Engagement Streak</div>
                    <div className="text-6xl font-display font-black mb-4">{profile.streak} Days</div>
                    <p className="font-medium opacity-90">Wonderful consistency! Your child is building a powerful daily habit.</p>
                 </div>
              </motion.div>

              {/* Encouragement */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/40"
              >
                 <div className="w-14 h-14 bg-brand-yellow/20 text-brand-yellow rounded-2xl flex items-center justify-center mb-6">
                    <Lightbulb className="w-8 h-8 fill-current" />
                 </div>
                 <h3 className="text-xl font-display font-black text-slate-800 mb-4">Personalized Advice</h3>
                 <p className="text-slate-500 font-medium leading-relaxed">
                    Great progress on counting! Next, try playing levels with <b>Number Bonds (Level 7)</b> to help with subtraction concepts at home.
                 </p>
              </motion.div>

              {/* Curriculum Map Tag */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-slate-900 p-8 rounded-[3rem] text-white"
              >
                 <div className="flex items-center gap-3 mb-4">
                    <BookOpen className="text-brand-blue w-6 h-6" />
                    <span className="font-display font-black text-lg">Curriculum Link</span>
                 </div>
                 <p className="text-slate-400 text-sm leading-relaxed mb-6">Currently focused on Early Years Goal: <b>Numbers 1-20 and Sequence Logic</b>.</p>
                 <button className="w-full bg-white/10 hover:bg-white/20 transition-all font-bold py-3 rounded-2xl text-xs uppercase tracking-widest">
                    View Edu-Framework
                 </button>
              </motion.div>
           </div>
        </div>

        {/* Learning Milestones & Achievements Summary Section */}
         <motion.div 
           initial={{ opacity: 0, y: 30 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.25 }}
           className="mt-16 bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 text-left"
         >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 pb-6 border-b border-slate-100">
               <div>
                  <h3 className="text-2xl md:text-3.5xl font-display font-black text-slate-800 flex items-center gap-2.5">
                     <span>🏆 Learning Milestones</span>
                  </h3>
                  <p className="text-slate-400 text-xs font-bold mt-1 uppercase tracking-wider">A human-friendly mapping of preschool math & cognitive achievements</p>
               </div>
               <span className="text-xs font-black shrink-0 px-4 py-2 bg-pink-50 text-brand-pink rounded-2xl border border-pink-100 uppercase select-none tracking-widest leading-none">
                 {completedCount} OF {LEVELS.length} Secured
               </span>
            </div>

            {completedCount > 0 ? (
              <div>
                <p className="text-sm text-slate-500 font-medium leading-relaxed mb-6">
                   Congratulations! Your child has completed the following core early learning milestones. Each level verifies specific skill proficiencies aligned with premium nursery/preschool educational frameworks.
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {profile.completedLevels.map((id, idx) => {
                    const level = ALL_MATH_LEVELS.find(l => l.id === id);
                    if (!level) return null;

                    // Map custom theme indicators and characters
                    const getMilestoneMeta = (lvlId: number) => {
                      switch (lvlId) {
                        case 1: return { icon: '🦁', title: 'Animal Explorer', color: 'bg-emerald-50 text-emerald-700 border-emerald-100' };
                        case 2: return { icon: '🍭', title: 'Sugar Master', color: 'bg-pink-50 text-brand-pink border-pink-100' };
                        case 3: return { icon: '🌈', title: 'Rainbow Architect', color: 'bg-violet-50 text-violet-700 border-violet-100' };
                        case 4: return { icon: '🏴‍☠️', title: 'Gold Seeker', color: 'bg-amber-50 text-amber-700 border-amber-100' };
                        case 5: return { icon: '🚂', title: 'Conductor Pro', color: 'bg-indigo-50 text-indigo-700 border-indigo-100' };
                        case 6: return { icon: '🚀', title: 'Cosmic Cadet', color: 'bg-sky-50 text-sky-700 border-sky-100' };
                        case 7: return { icon: '🐡', title: 'Deep Ocean Diver', color: 'bg-cyan-50 text-cyan-700 border-cyan-100' };
                        case 8: return { icon: '🧺', title: 'Logic Designer', color: 'bg-orange-50 text-orange-700 border-orange-100' };
                        default: return { icon: '⭐', title: 'Super Kid', color: 'bg-slate-50 text-slate-755 border-slate-100' };
                      }
                    };

                    const meta = getMilestoneMeta(id);

                    return (
                       <motion.div 
                        key={`milestone-${id}-${idx}`}
                        whileHover={{ y: -4 }}
                        className="p-6 bg-slate-50/40 border border-slate-100 rounded-[2rem] flex flex-col justify-between hover:border-pink-200 transition-all text-left relative overflow-hidden"
                      >
                         <div>
                            <div className="flex justify-between items-start">
                               <div className={`w-12 h-12 ${meta.color} border rounded-2xl flex items-center justify-center text-2xl shadow-xs`}>
                                 {meta.icon}
                               </div>
                               <span className="text-[9px] bg-[#10b981] text-white font-extrabold px-2.5 py-1 rounded-xl uppercase tracking-wider leading-none">
                                 Mastered
                               </span>
                            </div>

                            <div className="mt-5">
                               <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest">Level {id} Milestone</span>
                               <h4 className="text-md font-display font-black text-slate-800 leading-tight mt-1">{level.title}</h4>
                               <p className="text-[11px] text-brand-pink font-bold mt-1.5 uppercase tracking-wide leading-none">{level.curriculum.title}</p>
                            </div>

                            <p className="text-xs text-slate-500 font-medium leading-relaxed mt-4 bg-white/70 border border-slate-100 rounded-2xl p-3 shadow-2xs">
                               "{level.description}"
                            </p>

                            <div className="mt-5 border-t border-slate-100 pt-4">
                               <span className="text-[9px] font-black text-[#A69B8F] uppercase tracking-widest block mb-2">Mastered Core Skills:</span>
                               <div className="flex flex-col gap-1.5">
                                 {level.curriculum.skills.map((skill, skIdx) => (
                                   <div key={skIdx} className="flex items-center gap-1.5 text-xs text-slate-600 font-bold">
                                     <span className="text-emerald-500 text-sm">✓</span>
                                     <span>{skill}</span>
                                   </div>
                                 ))}
                               </div>
                            </div>
                         </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center bg-slate-50/30 border border-dashed rounded-[2.5rem] p-8">
                 <span className="text-5xl text-slate-300 animate-pulse block mb-4">🌱</span>
                 <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest">Awaiting Milestones</h4>
                 <p className="text-xs text-slate-400 mt-2 max-w-sm mx-auto leading-relaxed">No math achievements have been registered yet. Once your preschooler plays game paths on the map, structured cognitive milestones will display here!</p>
              </div>
            )}
         </motion.div>

         {/* Recent Activity Mini-Feed */}
        <div className="mt-16">
           <div className="flex justify-between items-center mb-10">
              <h3 className="text-2xl font-display font-black text-slate-800">Recent Completed Activities</h3>
              <div className="text-slate-400 font-bold text-sm">Last 7 Days</div>
           </div>
           
           <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {profile.completedLevels.slice(-4).reverse().map((id, i) => {
                 const level = ALL_MATH_LEVELS.find(l => l.id === id);
                 return (
                    <motion.div 
                      key={`recent-${id}-${i}`} 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className="bg-white p-6 rounded-3xl border border-slate-50 shadow-lg shadow-slate-200/30 flex flex-col gap-4"
                    >
                       <div className="flex justify-between items-start">
                          <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-2xl">
                             {id === 1 ? '🦁' : id === 2 ? '🍭' : id === 3 ? '🌈' : id === 4 ? '🏴‍☠️' : id === 5 ? '🚂' : id === 6 ? '🚀' : id === 7 ? '🐡' : id === 8 ? '🧺' : '⭐'}
                          </div>
                          <div className="flex gap-0.5">
                             {[...Array(3)].map((_, starIdx) => (
                                <Star key={`recent-star-${id}-${i}-${starIdx}`} className="w-3 h-3 text-brand-yellow fill-current" />
                             ))}
                          </div>
                       </div>
                       <div>
                          <div className="text-slate-800 font-display font-black">{level?.title || `Level ${id}`}</div>
                          <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Mastered Level {id}</div>
                       </div>
                    </motion.div>
                 );
              })}
              {profile.completedLevels.length === 0 && (
                <p className="text-slate-400 font-bold col-span-full py-12 text-center border-2 border-dashed border-slate-100 rounded-[3rem]">No activities recorded yet!</p>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};
