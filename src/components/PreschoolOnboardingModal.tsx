import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Heart, ArrowRight, Check, Smile, ArrowLeft, Award } from 'lucide-react';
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

const CLASSES_DATABASE = {
  Minis: [
    { id: 'Play Group', icon: '🧸', desc: 'Age 3', sub: 'Early play & interaction' },
    { id: 'Nursery', icon: '🌸', desc: 'Ages 2.5 - 3.5 years', sub: 'Early sensory & tracing' },
    { id: 'LKG', icon: '🎨', desc: 'Lower Kindergarten', sub: 'Numbers 1-10 & shapes' },
    { id: 'UKG', icon: '🚀', desc: 'Upper Kindergarten', sub: 'Number patterns & words' }
  ],
  Explorer: [
    { id: 'Class 1', icon: '📚', desc: 'Grade 1 Explorer', sub: 'Logical reasoning, spelling & addition' },
    { id: 'Class 2', icon: '🧠', desc: 'Grade 2 Explorer', sub: 'Math sprints, vocabulary & science' }
  ]
};

export const PreschoolOnboardingModal: React.FC<PreschoolOnboardingModalProps> = ({
  isOpen,
  onClose,
  profile,
  onSaveProfile
}) => {
  const { playSound } = useSound();

  // Determine initial program based on existing level
  const getInitialProgram = (): 'Minis' | 'Explorer' => {
    if (profile.learningLevel === 'Class 1' || profile.learningLevel === 'Class 2') {
      return 'Explorer';
    }
    return 'Minis';
  };

  const initialProgram = getInitialProgram();

  // Form states (Parent)
  const [childName, setChildName] = useState(profile.childName || '');
  const [childAge, setChildAge] = useState<number>(profile.childAge || 4);
  const [selectedProgram, setSelectedProgram] = useState<'Minis' | 'Explorer'>(initialProgram);
  const [selectedLevel, setSelectedLevel] = useState<string>(
    profile.learningLevel || (initialProgram === 'Explorer' ? 'Class 1' : 'Play Group')
  );
  const [selectedAvatar, setSelectedAvatar] = useState<string>(profile.childAvatar || '🧠');
  
  // Track success screen state
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmitRegistration = () => {
    playSound('LEVEL_UP');
    setIsSuccess(true);
  };

  const handleSaveParentOnboarding = () => {
    playSound('LEVEL_UP');
    onSaveProfile({
      childName: childName.trim() || 'Little Explorer',
      childAge,
      learningLevel: selectedLevel,
      childAvatar: selectedAvatar,
      onboarded: true
    });
    onClose();
  };

  // Get current class options based on selected program
  const currentClassOptions = CLASSES_DATABASE[selectedProgram];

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
        className="relative bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden border-4 border-purple-100/65 select-none animate-fadeIn"
      >
        <div className="p-6 md:p-10 max-h-[85vh] overflow-y-auto w-full">
          
          <AnimatePresence mode="wait">
            {!isSuccess ? (
              /* REGISTRATION FORM VIEW */
              <motion.div
                key="registration-form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
                className="text-left"
              >
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <span className="text-[10px] font-black uppercase text-pink-600 bg-pink-50 border border-pink-100 px-3 py-1 rounded-full">
                      Onboarding: Profile Space
                    </span>
                    <h3 className="text-2xl font-sans font-black text-slate-900 uppercase tracking-tight mt-1">
                      Configure Child Profile
                    </h3>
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
                        className="w-full bg-slate-50 border-2 border-slate-100 focus:border-pink-300 outline-none rounded-2xl px-4 py-3.5 font-bold text-slate-800 transition-colors shadow-sm text-sm sm:text-base"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black uppercase text-slate-600 mb-2">Age</label>
                      <div className="flex flex-wrap items-center gap-2">
                        {[3, 4, 5, 6, 7, 8].map((ageVal) => (
                          <button
                            key={ageVal}
                            type="button"
                            onClick={() => { playSound('POP'); setChildAge(ageVal); }}
                            className={`flex-1 min-w-[55px] py-3 text-center rounded-2xl font-black text-xs sm:text-sm select-none transition-all border-2 border-slate-100 cursor-pointer ${
                              childAge === ageVal 
                                ? 'bg-pink-500 border-pink-500 text-white shadow-sm' 
                                : 'bg-slate-50 text-slate-700 hover:bg-slate-100/70'
                            }`}
                          >
                            {ageVal} Yrs
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Program Selection */}
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-600 mb-2">Program Selection</label>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          playSound('POP');
                          setSelectedProgram('Minis');
                          setSelectedLevel('Play Group');
                        }}
                        className={`p-4 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                          selectedProgram === 'Minis'
                            ? 'border-pink-500 bg-pink-50/30'
                            : 'border-slate-100 bg-slate-50 hover:bg-slate-100/50'
                        }`}
                      >
                        <span className="text-xl block select-none">🧸</span>
                        <span className="font-sans font-black text-sm text-slate-800 uppercase block mt-1">Minis</span>
                        <span className="text-[10px] text-slate-400 font-bold block mt-0.5">Ages 3–4</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          playSound('POP');
                          setSelectedProgram('Explorer');
                          setSelectedLevel('Class 1');
                        }}
                        className={`p-4 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                          selectedProgram === 'Explorer'
                            ? 'border-pink-500 bg-pink-50/30'
                            : 'border-slate-100 bg-slate-50 hover:bg-slate-100/50'
                        }`}
                      >
                        <span className="text-xl block select-none">🧭</span>
                        <span className="font-sans font-black text-sm text-slate-800 uppercase block mt-1">Explorer</span>
                        <span className="text-[10px] text-slate-400 font-bold block mt-0.5">Classes 1–2</span>
                      </button>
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
                            type="button"
                            onClick={() => { playSound('POP'); setSelectedAvatar(value); }}
                            className={`p-3 text-center rounded-[1.5rem] border-2 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${selectedAvatar === value ? 'border-pink-400 bg-pink-50/50 scale-105 shadow-sm' : 'border-slate-100 bg-slate-50 hover:bg-slate-100/50'}`}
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
                    <label className="block text-xs font-black uppercase text-slate-600 mb-2">Class Selection</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {currentClassOptions.map((pl) => (
                        <button
                          key={pl.id}
                          type="button"
                          onClick={() => { playSound('POP'); setSelectedLevel(pl.id); }}
                          className={`p-3.5 rounded-2xl border-2 text-left flex items-center justify-between cursor-pointer transition-all ${selectedLevel === pl.id ? 'border-pink-500 bg-pink-50/30' : 'border-slate-100 bg-white hover:bg-slate-50/70'}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-2xl shrink-0 p-1 bg-slate-50 border border-slate-100/60 rounded-xl leading-none">{pl.icon}</span>
                            <div>
                              <h4 className="font-sans font-black text-xs text-slate-800 uppercase leading-none">{pl.id}</h4>
                              <p className="text-[10px] text-slate-400 font-bold mt-1 leading-none">{pl.desc} • <span className="text-slate-500 italic font-medium">{pl.sub}</span></p>
                            </div>
                          </div>
                          {selectedLevel === pl.id && (
                            <span className="w-6 h-6 bg-pink-500 text-white rounded-full flex items-center justify-center shrink-0 shadow-sm">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Registration Summary */}
                  <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-4 text-left">
                    <span className="block text-[10px] font-sans font-black uppercase text-pink-600 tracking-wider mb-2">
                      📋 Registration Summary
                    </span>
                    <div className="grid grid-cols-3 gap-2 text-xs font-bold text-slate-700">
                      <div>
                        <span className="text-[10px] font-sans text-slate-400 block uppercase leading-none mb-1">Program</span>
                        <span className="text-slate-800 font-black">{selectedProgram}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-sans text-slate-400 block uppercase leading-none mb-1">Class</span>
                        <span className="text-slate-800 font-black">{selectedLevel}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-sans text-slate-400 block uppercase leading-none mb-1">Age</span>
                        <span className="text-slate-800 font-black">{childAge} Years</span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Confirm Button */}
                <button
                  type="button"
                  onClick={handleSubmitRegistration}
                  className="w-full mt-8 bg-pink-505 hover:bg-pink-600 text-white font-sans font-black text-sm uppercase tracking-wider py-4 rounded-2xl flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer shadow-lg shadow-pink-100 select-none bg-pink-500"
                >
                  <Smile className="w-4 h-4" /> Register & Start Early Adventure!
                </button>
              </motion.div>
            ) : (
              /* REGISTRATION SUCCESS VIEW */
              <motion.div
                key="registration-success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="text-center py-6 sm:py-10 space-y-6"
              >
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-50 border-4 border-emerald-300 text-4xl select-none animate-bounce">
                  🎉
                </div>
                
                <div className="space-y-3">
                  <span className="text-[10px] font-black uppercase text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
                    Registration Confirmed
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-sans font-black text-slate-900 uppercase tracking-tight">
                    Welcome to Brain Arena!
                  </h3>
                </div>

                <div className="max-w-md mx-auto p-5 bg-gradient-to-br from-indigo-50/50 via-white to-purple-50/50 border border-purple-100 rounded-3xl shadow-sm text-center leading-relaxed">
                  <p className="text-sm font-sans font-semibold text-slate-600">
                    Your registration for the <strong className="text-purple-600">{selectedProgram}</strong> program has been received successfully. Get ready for an exciting learning adventure!
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 max-w-sm mx-auto p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-600">
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase leading-none mb-1">Student</span>
                    <span className="text-slate-800 font-black">{childName || 'Little Explorer'}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase leading-none mb-1">Class</span>
                    <span className="text-slate-800 font-black">{selectedLevel}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase leading-none mb-1">Age</span>
                    <span className="text-slate-800 font-black">{childAge} Years</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSaveParentOnboarding}
                  className="w-full max-w-sm mx-auto bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-sans font-black text-sm uppercase tracking-wider py-4 rounded-2xl flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer shadow-lg shadow-indigo-100"
                >
                  Enter Academy & Play! <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </motion.div>
    </div>
  );
};
