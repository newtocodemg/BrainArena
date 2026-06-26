import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle2, School, User, Phone, Users, MessageSquare, ArrowRight, ShieldCheck, Heart } from 'lucide-react';
import { useSound } from './SoundManager';

interface DemoRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DemoRequestModal: React.FC<DemoRequestModalProps> = ({ isOpen, onClose }) => {
  const { playSound } = useSound();
  const [customQuery, setCustomQuery] = useState('');
  
  const handleOpenWhatsApp = (type: 'school' | 'parent' | 'support' | 'custom') => {
    playSound('LEVEL_UP');
    let message = '';
    
    if (type === 'school') {
      message = 'Hello BrainArena Team, I would like to schedule a school demo.';
    } else if (type === 'parent') {
      message = 'Hello BrainArena Team, I would like to know more about BrainArena.';
    } else if (type === 'support') {
      message = 'Hello BrainArena Support, I need help regarding the platform.';
    } else if (type === 'custom') {
      message = customQuery.trim() 
        ? `Hello BrainArena Team, ${customQuery}`
        : 'Hello BrainArena Team, I would like to know more about BrainArena.';
    }

    const url = `https://wa.me/917973886918?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
          />
          
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            className="relative bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden border border-purple-100 select-none"
          >
            <div className="p-6 sm:p-10">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="text-[10px] font-sans font-black text-indigo-600 bg-indigo-50 px-3 py-1 border border-indigo-100/50 rounded-full inline-block uppercase tracking-widest">
                    ⚡ Instant WhatsApp Demo Desk
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-sans font-black text-slate-900 tracking-tight leading-none mt-2">
                    Let's Connect on WhatsApp!
                  </h2>
                  <p className="text-slate-500 font-semibold text-xs mt-1 leading-relaxed">
                    Zero waiting times. Instantly chat with our educational advisors via click-to-chat.
                  </p>
                </div>
                <button 
                  onClick={onClose} 
                  className="p-2 hover:bg-slate-50 rounded-full text-slate-400 hover:text-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Two customized instant booking cards */}
              <div className="space-y-3.5 mb-6">
                
                {/* 1. Parent Inquiry Option */}
                <button
                  onClick={() => handleOpenWhatsApp('parent')}
                  className="w-full text-left p-4 rounded-[1.5rem] border-2 border-purple-100 hover:border-pink-500 hover:bg-pink-50/15 transition-all flex items-center justify-between group shadow-sm cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 bg-pink-50 text-pink-500 rounded-2xl flex items-center justify-center text-xl font-black shrink-0 group-hover:scale-105 transition-transform">
                      🧒
                    </div>
                    <div>
                      <span className="text-[11px] font-black text-pink-600 uppercase tracking-wider block leading-none">Category A</span>
                      <h4 className="text-sm font-sans font-black text-slate-800 uppercase mt-1 leading-none">Parent & Home Inquiry</h4>
                      <p className="text-[11px] text-slate-500 font-medium mt-1 leading-none">Premium play hubs, stars, rest limits</p>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-pink-50 text-pink-500 flex items-center justify-center group-hover:translate-x-1 transition-all shrink-0">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </button>

                {/* 2. Tech Support Option */}
                <button
                  onClick={() => handleOpenWhatsApp('support')}
                  className="w-full text-left p-4 rounded-[1.5rem] border-2 border-purple-100 hover:border-amber-500 hover:bg-amber-50/15 transition-all flex items-center justify-between group shadow-sm cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center text-xl font-black shrink-0 group-hover:scale-105 transition-transform">
                      🛠️
                    </div>
                    <div>
                      <span className="text-[11px] font-black text-amber-600 uppercase tracking-wider block leading-none">Category B</span>
                      <h4 className="text-sm font-sans font-black text-slate-800 uppercase mt-1 leading-none">Companion Support</h4>
                      <p className="text-[11px] text-slate-500 font-medium mt-1 leading-none">PWA install, admin login, device logs</p>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center group-hover:translate-x-1 transition-all shrink-0">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </button>

              </div>

              {/* Custom inquiry form input directly routed to WhatsApp */}
              <div className="bg-slate-50 p-5 rounded-3xl border border-purple-50">
                <span className="block text-[10px] font-sans font-black uppercase text-purple-600 tracking-wider mb-2">
                  Or Send a Customized Question
                </span>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={customQuery}
                    onChange={(e) => setCustomQuery(e.target.value)}
                    placeholder="Write your custom query here..."
                    className="flex-1 bg-white border border-purple-100 focus:border-purple-350 outline-none rounded-2xl px-4 py-3 text-xs font-semibold shadow-sm transition-all text-slate-800"
                  />
                  <button
                    onClick={() => handleOpenWhatsApp('custom')}
                    className="bg-green-600 hover:bg-green-700 text-white font-sans font-black text-xs uppercase tracking-wider px-6 py-3 rounded-2xl flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer shadow-md select-none shrink-0"
                  >
                    💬 Chat Now
                  </button>
                </div>
              </div>

              {/* Safety Footnote */}
              <div className="mt-5 flex justify-center items-center gap-5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                <span className="flex items-center gap-1">🛡️ Safe & Ad-Free</span>
                <span>•</span>
                <span className="flex items-center gap-1">📞 +91 7973886918</span>
              </div>

            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
