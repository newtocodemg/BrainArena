/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Star, Trophy, Home, Volume2, VolumeX, ArrowLeft } from 'lucide-react';
import { useSound } from './SoundManager';

interface ButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'danger';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const GameButton: React.FC<ButtonProps> = ({ onClick, children, variant = 'primary', className = '', size = 'md' }) => {
  let playSound = (type: any) => {};
  try {
    const soundCtx = useSound();
    if (soundCtx) playSound = soundCtx.playSound;
  } catch {}

  const handlePress = () => {
    try {
       playSound('CLICK');
    } catch {}
    onClick();
  };

  const themes = {
    primary: 'bg-brand-blue text-white hover:bg-brand-blue/90',
    secondary: 'bg-brand-yellow text-slate-800 hover:bg-brand-yellow/90',
    success: 'bg-brand-green text-white hover:bg-brand-green/90',
    danger: 'bg-brand-pink text-white hover:bg-brand-pink/90',
  };

  const sizes = {
    sm: 'px-4 py-2 text-base md:text-lg',
    md: 'px-6 py-3 md:px-8 md:py-4 text-xl md:text-2xl',
    lg: 'px-8 py-4 md:px-12 md:py-6 text-2xl md:text-4xl',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={handlePress}
      className={`${themes[variant]} ${sizes[size]} font-display font-bold rounded-3xl bubble-shadow active-bubble transition-colors cursor-pointer ${className}`}
    >
      {children}
    </motion.button>
  );
};

export const ProgressBar: React.FC<{ value: number; max: number; label?: string }> = ({ value, max, label }) => {
  const percentage = Math.min(100, (value / max) * 100);
  return (
    <div className="w-full">
      {label && <div className="flex justify-between mb-2 font-display font-medium text-slate-600"><span>{label}</span><span>{value}/{max}</span></div>}
      <div className="h-8 bg-slate-200/50 rounded-full overflow-hidden border-4 border-white shadow-inner">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          className="h-full bg-brand-green rounded-full"
        />
      </div>
    </div>
  );
};

export const Badge: React.FC<{ icon: React.ReactNode; count: number | string; color: string }> = ({ icon, count, color }) => (
  <div className={`flex items-center gap-2 px-4 py-2 ${color} rounded-full text-white font-display font-bold shadow-lg border-2 border-white/30`}>
    <div className="p-1 bg-white/20 rounded-full">{icon}</div>
    <span className="text-xl">{count}</span>
  </div>
);

export const FloatingObject: React.FC<{ children: React.ReactNode; delay?: number; duration?: number; size?: number }> = ({ children, delay = 0, duration = 4, size = 40 }) => (
  <motion.div
    animate={{
      y: [0, -20, 0],
      rotate: [0, 5, -5, 0],
    }}
    transition={{
      duration,
      repeat: Infinity,
      delay,
      ease: "easeInOut"
    }}
    style={{ fontSize: size }}
    className="will-change-transform transform-gpu"
  >
    {children}
  </motion.div>
);
