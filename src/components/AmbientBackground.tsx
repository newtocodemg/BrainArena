import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { Cloud, Star } from 'lucide-react';

export const AmbientBackground: React.FC = () => {
  const clouds = useMemo(() => Array.from({ length: 6 }).map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 40,
    scale: 0.5 + Math.random() * 1,
    duration: 20 + Math.random() * 40,
    delay: Math.random() * -20
  })), []);

  const stars = useMemo(() => Array.from({ length: 12 }).map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: 20 + Math.random() * 80,
    scale: 0.2 + Math.random() * 0.5,
    duration: 2 + Math.random() * 3,
    delay: Math.random() * 2
  })), []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Floating Clouds */}
      {clouds.map((cloud) => (
        <motion.div
          key={`cloud-${cloud.id}`}
          initial={{ x: `${cloud.x}%`, y: `${cloud.y}%`, opacity: 0 }}
          animate={{ 
            x: [`${cloud.x}%`, `${cloud.x + 20}%`, `${cloud.x - 20}%`, `${cloud.x}%`],
            opacity: [0, 0.4, 0.4, 0]
          }}
          transition={{ 
            duration: cloud.duration, 
            repeat: Infinity, 
            ease: "linear",
            delay: cloud.delay
          }}
          className="absolute opacity-0 will-change-transform transform-gpu"
          style={{ x: `${cloud.x}%`, y: `${cloud.y}%`, scale: cloud.scale }}
        >
          <Cloud className="text-white fill-white/10 w-24 h-24 blur-[1px]" />
        </motion.div>
      ))}

      {/* Twinkling Stars */}
      {stars.map((star) => (
        <motion.div
          key={`star-${star.id}`}
          initial={{ x: `${star.x}%`, y: `${star.y}%`, scale: 0, opacity: 0 }}
          animate={{ 
            scale: [0, star.scale, 0],
            opacity: [0, 0.3, 0],
            rotate: [0, 180]
          }}
          transition={{ 
            duration: star.duration, 
            repeat: Infinity, 
            delay: star.delay,
            ease: "easeInOut"
          }}
          className="absolute opacity-0 will-change-transform transform-gpu"
          style={{ x: `${star.x}%`, y: `${star.y}%`, scale: 0 }}
        >
          <Star className="text-brand-yellow fill-brand-yellow/20 w-8 h-8" />
        </motion.div>
      ))}

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/10 to-brand-blue/5" />
    </div>
  );
};
