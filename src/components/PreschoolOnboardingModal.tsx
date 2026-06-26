import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Heart, ArrowRight, Check, Smile } from 'lucide-react';
import { useSound } from './SoundManager';
import { UserProfile } from '../types';

interface PreschoolOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSaveProfile: (fields: Partial<UserProfile>) => void;
}

const AVATARS = [
  { emoji: '🧠', name: 'Brainy' },
  { emoji: '🦁', name: 'Leo' },
  { emoji: '🐼', name: 'Penny' },
  { emoji: '🦄', name: 'Sparkle' },
  { emoji: '🦖', name: 'Dino' },
  { emoji: '🦊', name: 'Felix' }
];

const PRE_LEVELS = [
  { id: 'Nursery', icon: '🌸', desc: 'Ages 2.5 - 3.5 years', sub: 'Early sensory & tracing' },
  { id: 'LKG', icon: '🎨', desc: 'Lower Kindergarten', sub: 'Numbers 1-10 & shapes' },
  { id: 'UKG', icon: '🚀', desc: 'Upper Kindergarten', sub: 'Number patterns & words' },
  { id: 'Kindergarten', icon: '🌟', desc: 'Ages 5 - 6 years', sub: 'Creative puzzle logic' },
  { id: 'Homeschool Preschool', icon: '🏡', desc: 'Flexible play path', sub: 'Child-directed learning' }
];

export const PreschoolOnboardingModal: React.FC<PreschoolOnboardingModalProps> = ({
  isOpen,
  onClose,
  profile,
  onSaveProfile
}) => {
  const { playSound } = useSound();

  // Form states (Parent)
  const [childName, setChildName] = useState(profile.childName || '');
  const [childAge, setChildAge] = useState<number>(profile.childAge || 4);
  const [selectedLevel, setSelectedLevel] = useState<string>(profile.learningLevel || 'Nursery');
  const [selectedAvatar, setSelectedAvatar] = useState<string>(profile.childAvatar || '🧠');

  if (!isOpen) return null;

  const handleSaveParentOnboarding = () => {
    playSound('LEVEL_UP');
    onSaveProfile({
      childName: childName.trim() || 'Little Explorer',
      childAge,
      learningLevel: selectedLevel as any,
      childAvatar: selectedAvatar,
      onboarded: true
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-[#4e3966]/65 backdrop-blur-md"
      />

      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 15 }}
        className="relative bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden border-4 border-purple-100/65 select-none"
      >
        <div className="p-6 md:p-10 max-h-[85vh] overflow-y-auto w-full">
          
          <div className="text-left">
            <div className="flex justify-between items-center mb-6">
              <div>
                <span className="text-[10px] font-black uppercase text-pink-600 bg-pink-50 border border-pink-100 px-3 py-1 rounded-full">Onboarding: Profile Space</span>
                <h3 className="text-2xl font-sans font-black text-slate-900 uppercase tracking-tight mt-1">Configure Child Profile</h3>
              </div>
            </div>

            {/* Form fields */}
            <div className="space-y-6">
              
              {/* Child name / Age */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black uppercase text-slate-600 mb-2">Child Name</label>
                  <input
                    type="text"
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    placeholder="e.g. Leo / Penny"
                    className="w-full bg-slate-50 border-2 border-slate-100 focus:border-pink-300 outline-none rounded-2xl px-4 py-3.5 font-bold text-slate-800 transition-colors shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black uppercase text-slate-600 mb-2">Age</label>
                  <div className="flex items-center gap-3">
                    {[2, 3, 4, 5, 6].map((ageVal) => (
                      <button
                        key={ageVal}
                        onClick={() => { playSound('POP'); setChildAge(ageVal); }}
                        className={`flex-1 py-3 text-center rounded-2xl font-black text-sm select-none transition-all border-2 border-slate-100 cursor-pointer ${childAge === ageVal ? 'bg-pink-500 border-pink-500 text-white' : 'bg-slate-50 text-slate-700 hover:bg-slate-100/70'}`}
                      >
                        {ageVal}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Avatar Picker */}
              <div>
                <label className="block text-xs font-black uppercase text-slate-600 mb-2.5">Choose Child Mascot Buddy</label>
                <div className="grid grid-cols-6 gap-3">
                  {AVATARS.map((av) => {
                    const value = av.emoji;
                    return (
                      <button
                        key={av.emoji}
                        onClick={() => { playSound('POP'); setSelectedAvatar(value); }}
                        className={`p-3 text-center rounded-[1.5rem] border-2 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${selectedAvatar === value ? 'border-pink-400 bg-pink-50/50 scale-105' : 'border-slate-100 bg-slate-50 hover:bg-slate-100/50'}`}
                      >
                        <span className="text-3xl select-none leading-none">{av.emoji}</span>
                        <span className="text-[9px] uppercase font-black text-slate-500 mt-1 leading-none">{av.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Learning Level selection */}
              <div>
                <label className="block text-xs font-black uppercase text-slate-600 mb-2">Learning Level</label>
                <div className="grid grid-cols-1 gap-2.5">
                  {PRE_LEVELS.map((pl) => (
                    <button
                      key={pl.id}
                      onClick={() => { playSound('POP'); setSelectedLevel(pl.id); }}
                      className={`p-3.5 rounded-2xl border-2 text-left flex items-center justify-between cursor-pointer transition-all ${selectedLevel === pl.id ? 'border-pink-500 bg-pink-50/30' : 'border-slate-100 bg-white hover:bg-slate-50/70'}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl shrink-0 p-1 bg-slate-50 border border-slate-100/60 rounded-xl leading-none">{pl.icon}</span>
                        <div>
                          <h4 className="font-sans font-black text-xs text-slate-805 uppercase leading-none">{pl.id}</h4>
                          <p className="text-[10px] text-[#A69B8F] font-bold mt-1 leading-none">{pl.desc} • <span className="text-slate-400 italic">{pl.sub}</span></p>
                        </div>
                      </div>
                      {selectedLevel === pl.id && (
                        <span className="w-6 h-6 bg-pink-500 text-white rounded-full flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Confirm Button */}
            <button
              onClick={handleSaveParentOnboarding}
              className="w-full mt-8 bg-pink-505 hover:bg-pink-600 text-white font-sans font-black text-sm uppercase tracking-wider py-4 rounded-2xl flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer shadow-lg shadow-pink-100 select-none bg-pink-500"
            >
              <Smile className="w-4 h-4" /> Start Early Adventure!
            </button>
          </div>

        </div>
      </motion.div>
    </div>
  );
};
