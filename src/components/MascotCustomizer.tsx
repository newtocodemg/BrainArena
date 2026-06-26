import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, Paintbrush, ShoppingBag, User } from 'lucide-react';
import { MascotCustomization, MASCOT_TYPES, MASCOT_COLORS, ACCESSORIES } from '../types';
import { Mascot } from './Mascot';
import { useSound } from './SoundManager';

interface MascotCustomizerProps {
  customization: MascotCustomization;
  onUpdate: (updates: Partial<MascotCustomization>) => void;
  onClose: () => void;
}

export const MascotCustomizer: React.FC<MascotCustomizerProps> = ({ customization, onUpdate, onClose }) => {
  const { playSound } = useSound();
  const [activeTab, setActiveTab] = React.useState<'MASCOT' | 'COLOR' | 'ACCESSORY'>('MASCOT');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="relative bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl border-x-8 border-b-8 border-brand-blue overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="flex justify-between items-center p-6 md:p-8 bg-brand-blue/5 border-b border-brand-blue/10">
           <h2 className="text-2xl md:text-3xl font-display font-black text-slate-800 flex items-center gap-3">
             <Sparkles className="text-brand-yellow w-8 h-8" />
             MASCOT CLOSET
           </h2>
           <button 
             onClick={() => { playSound('CLICK'); onClose(); }}
             className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"
           >
             <X className="w-8 h-8" />
           </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 md:p-10">
           <div className="flex flex-col items-center mb-10">
              <div className="bg-slate-50 p-12 rounded-[3.5rem] border-4 border-slate-100 shadow-inner mb-6 relative group">
                <Mascot customization={customization} size="xl" />
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute -top-4 -right-4 bg-brand-yellow text-white p-3 rounded-full shadow-lg"
                >
                  <Sparkles className="w-6 h-6" />
                </motion.div>
              </div>
              <p className="text-slate-500 font-display font-bold text-lg uppercase tracking-widest">Your Legend</p>
           </div>

           {/* Tabs */}
           <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8 border border-slate-200">
              <button 
                onClick={() => { playSound('CLICK'); setActiveTab('MASCOT'); }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-display font-black text-sm transition-all
                  ${activeTab === 'MASCOT' ? 'bg-white text-brand-blue shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <User className="w-4 h-4" /> MASCOT
              </button>
              <button 
                onClick={() => { playSound('CLICK'); setActiveTab('COLOR'); }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-display font-black text-sm transition-all
                  ${activeTab === 'COLOR' ? 'bg-white text-brand-blue shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <Paintbrush className="w-4 h-4" /> COLOR
              </button>
              <button 
                onClick={() => { playSound('CLICK'); setActiveTab('ACCESSORY'); }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-display font-black text-sm transition-all
                  ${activeTab === 'ACCESSORY' ? 'bg-white text-brand-blue shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <ShoppingBag className="w-4 h-4" /> ACCS
              </button>
           </div>

           <AnimatePresence mode="wait">
              {activeTab === 'MASCOT' && (
                <motion.div 
                  key="mascot"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="grid grid-cols-2 md:grid-cols-4 gap-4"
                >
                   {MASCOT_TYPES.map((m) => (
                     <button
                       key={m.id}
                       onClick={() => { playSound('POP'); onUpdate({ mascotType: m.id as any }); }}
                       className={`flex flex-col items-center gap-2 p-4 rounded-3xl border-4 transition-all
                         ${customization.mascotType === m.id 
                           ? 'bg-brand-blue/10 border-brand-blue' 
                           : 'bg-white border-slate-100 hover:bg-slate-50'}`}
                     >
                        <span className="text-4xl">{m.icon}</span>
                        <span className={`text-xs font-black uppercase tracking-widest ${customization.mascotType === m.id ? 'text-brand-blue' : 'text-slate-400'}`}>
                          {m.name}
                        </span>
                     </button>
                   ))}
                </motion.div>
              )}

              {activeTab === 'COLOR' && (
                <motion.div 
                  key="color"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="grid grid-cols-3 md:grid-cols-5 gap-4"
                >
                   {MASCOT_COLORS.map((c) => (
                     <button
                       key={c.id}
                       onClick={() => { playSound('POP'); onUpdate({ bodyColor: c.color }); }}
                       className={`flex flex-col items-center gap-3 p-4 rounded-3xl border-4 transition-all
                         ${customization.bodyColor === c.color 
                           ? 'bg-slate-50 border-brand-blue shadow-md' 
                           : 'bg-white border-slate-100 hover:bg-slate-50'}`}
                     >
                        <div 
                          className="w-12 h-12 rounded-full shadow-inner border-2 border-white"
                          style={{ backgroundColor: c.color }}
                        />
                        <span className={`text-[10px] font-black uppercase tracking-widest ${customization.bodyColor === c.color ? 'text-brand-blue' : 'text-slate-400'}`}>
                          {c.name}
                        </span>
                     </button>
                   ))}
                </motion.div>
              )}

              {activeTab === 'ACCESSORY' && (
                <motion.div 
                  key="accessory"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="grid grid-cols-2 md:grid-cols-3 gap-4"
                >
                   <button
                     onClick={() => { playSound('CLICK'); onUpdate({ accessory: null }); }}
                     className={`flex flex-col items-center gap-2 p-4 rounded-3xl border-4 transition-all
                       ${customization.accessory === null 
                         ? 'bg-brand-blue/10 border-brand-blue' 
                         : 'bg-white border-slate-100 hover:bg-slate-50'}`}
                   >
                      <span className="text-4xl opacity-20">🚫</span>
                      <span className={`text-xs font-black uppercase tracking-widest ${customization.accessory === null ? 'text-brand-blue' : 'text-slate-400'}`}>
                        NONE
                      </span>
                   </button>
                   {ACCESSORIES.map((a) => (
                     <button
                       key={a.id}
                       onClick={() => { playSound('POP'); onUpdate({ accessory: a.icon }); }}
                       className={`flex flex-col items-center gap-2 p-4 rounded-3xl border-4 transition-all
                         ${customization.accessory === a.icon 
                           ? 'bg-brand-blue/10 border-brand-blue' 
                           : 'bg-white border-slate-100 hover:bg-slate-50'}`}
                     >
                        <span className="text-4xl animate-pulse">{a.icon}</span>
                        <span className={`text-xs font-black uppercase tracking-widest ${customization.accessory === a.icon ? 'text-brand-blue' : 'text-slate-400'}`}>
                          {a.name}
                        </span>
                     </button>
                   ))}
                </motion.div>
              )}
           </AnimatePresence>
        </div>

        <div className="p-6 md:p-10">
           <motion.button
             whileHover={{ scale: 1.02 }}
             whileTap={{ scale: 0.98 }}
             onClick={() => { playSound('CELEBRATE'); onClose(); }}
             className="w-full bg-brand-green py-5 rounded-2xl text-white font-display font-black text-xl shadow-xl shadow-brand-green/20 border-b-8 border-brand-green/60 active:border-b-0 transition-all uppercase tracking-widest"
           >
             READY TO ADVENTURE!
           </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};
