import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, HelpCircle, Compass, Smile, Sparkles, Navigation } from 'lucide-react';
import { Mascot } from '../Mascot';
import { MascotCustomization } from '../../types';
import { useSound } from '../SoundManager';

interface StoryAdventureProps {
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  onComplete: (stars: number) => void;
  customization: MascotCustomization;
}

interface StoryStep {
  id: number;
  title: string;
  narrative: string;
  emojiScene: string;
  prompt: string;
  choices: {
    text: string;
    nextStepId: number;
    moralXpText: string;
    playSoundKey: 'CORRECT' | 'CLICK' | 'POP' | 'CELEBRATE';
    icon: string;
  }[];
}

const STORY_DATA: Record<number, StoryStep> = {
  1: {
    id: 1,
    title: 'An Unexpected Stardust Sparkle',
    narrative: 'Deep in the Dinosaur Valleys, Pip the Tiny Ankylosaurus is picking glowing berries when suddenly, crash! A tiny, crying Sparkle Star falls from the sky right onto a sweet bush. Starry has bruised its shiny tip!',
    emojiScene: '🦕🌳✨🍒🌠',
    prompt: 'What should sweet little Pip do next?',
    choices: [
      {
        text: 'Offer sweet berries & wipe its dust',
        nextStepId: 2,
        moralXpText: 'Kindness is your superpower! You comforted the fallen Star!',
        playSoundKey: 'CORRECT',
        icon: '🍓'
      },
      {
        text: 'Tickle the star to make it laugh!',
        nextStepId: 3,
        moralXpText: 'Curiosity & Playfulness unlocked! The star sparkles bright!',
        playSoundKey: 'POP',
        icon: '⚡'
      }
    ]
  },
  2: {
    id: 2,
    title: 'The Whispering Bridge Crossing',
    narrative: 'Starry sits happily on Pip\'s back but oh no! The path to the Star Peak is blocked by a roaring, fizzy Soda River! The bridges are missing their glowing matching stone blocks.',
    emojiScene: '🥤🦕🏞️💎🌉',
    prompt: 'How will you build the magical bridge across the soda flow?',
    choices: [
      {
        text: 'Arrange glowing amethyst gemstones',
        nextStepId: 4,
        moralXpText: 'Geometry & logical symmetry bridged the gap!',
        playSoundKey: 'CORRECT',
        icon: '💜'
      },
      {
        text: 'Call Terry the Flying Dino to fly us over',
        nextStepId: 5,
        moralXpText: 'Teamwork rocks! Working together solves tough hurdles!',
        playSoundKey: 'CLICK',
        icon: '🦖'
      }
    ]
  },
  3: {
    id: 3,
    title: 'Wiggle Sleep-River',
    narrative: 'Starry is laughing so hard it shoots yellow fireworks! But wait, we have arrived at the Sleepy Forest where the wise Giant tortoise, Torty, is sleeping soundly across the shortcut trail.',
    emojiScene: '🐢🌲💤⭐🦕',
    prompt: 'How should you proceed respectfully?',
    choices: [
      {
        text: 'Sing a beautiful soft lullaby',
        nextStepId: 5,
        moralXpText: 'Gentleness & Empathy! Torty slides aside smiling.',
        playSoundKey: 'CORRECT',
        icon: '🎶'
      },
      {
        text: 'Wake him up with sweet berries',
        nextStepId: 4,
        moralXpText: 'Sharing is caring! Torty wakes up and helps guide the map!',
        playSoundKey: 'POP',
        icon: '🍒'
      }
    ]
  },
  4: {
    id: 4,
    title: 'The Celestial Summit Ascension',
    narrative: 'You have finally climbed to Star Peak! The Sky Mother is calling Starry home, but Starry enjoys dinosaurs. Before flying back, Starry wants to leave a magical constellation outline.',
    emojiScene: '⛰️🌌✨🛰️🌠',
    prompt: 'Choose the constellation design Starry will paint in the cloud sky:',
    choices: [
      {
        text: 'A giant Heart of eternal friendship',
        nextStepId: 6,
        moralXpText: 'True friendship lasts forever! A stellar heart lights up the sky!',
        playSoundKey: 'CELEBRATE',
        icon: '💖'
      },
      {
        text: 'A roaring, shiny Dinosaur track',
        nextStepId: 6,
        moralXpText: 'Brilliant imagination! The roaring starpath is legendary!',
        playSoundKey: 'CELEBRATE',
        icon: '👣'
      }
    ]
  },
  5: {
    id: 5,
    title: 'Ascending on Cloud-Leaf Balloons',
    narrative: 'Riding high with help, you reach Starry\'s home launch pad! The wind is blowing hard. Starry needs a clean push of air-craft fuel to glide safely back into orbit.',
    emojiScene: '🎈🌬️⛰️⭐🚁',
    prompt: 'What dynamic launch mode should we use?',
    choices: [
      {
        text: 'Squeeze the fluffy float cloud bellows',
        nextStepId: 6,
        moralXpText: 'Great manual coordination! The clouds launch Starry perfectly!',
        playSoundKey: 'CELEBRATE',
        icon: '☁️'
      },
      {
        text: 'Blow on the windmill together!',
        nextStepId: 6,
        moralXpText: 'Aerodynamic exploration! You created beautiful floating wind patterns!',
        playSoundKey: 'CELEBRATE',
        icon: '🌀'
      }
    ]
  },
  6: {
    id: 6,
    title: 'Celebration of Starry Starlight',
    narrative: 'Whoosh! Starry flies back into the high dark sky and sprinkles cosmic magical rainbow glitter down on Pip and his dino friends! Every night now, the valley stars twinkle with joy.',
    emojiScene: '🌈💖🦕🦖⭐🌌',
    prompt: 'The End of the Pixar Adventure! You did amazing!',
    choices: []
  }
};

export const StoryAdventure: React.FC<StoryAdventureProps> = ({ difficulty, onComplete, customization }) => {
  const { playSound } = useSound();
  const [currentStepId, setCurrentStepId] = useState<number>(1);
  const [choicesHistory, setChoicesHistory] = useState<string[]>([]);
  const [mascotBubble, setMascotBubble] = useState<string>('Welcome to story time! Click on your choice to shape the story path!');
  const [mascotAnim, setMascotAnim] = useState<'idle' | 'cheering' | 'proud' | 'nod' | 'encouraging'>('idle');

  const currentStep = STORY_DATA[currentStepId] || STORY_DATA[1];



  const handleChoiceSelect = (choice: typeof currentStep.choices[0]) => {
    playSound(choice.playSoundKey);
    setChoicesHistory(p => [...p, choice.text]);
    
    // Animate mascot based on selection
    setMascotAnim('encouraging');
    setMascotBubble(choice.moralXpText);

    setTimeout(() => {
      setCurrentStepId(choice.nextStepId);
      setMascotAnim('proud');
    }, 1800);
  };

  const handleFinish = () => {
    playSound('CELEBRATE');
    onComplete(3);
  };

  return (
    <div className="flex flex-col items-center w-full px-4 max-w-4xl mx-auto">
      {/* Header bar */}
      <div className="w-full flex justify-between items-center bg-white p-4 rounded-3xl border-2 border-rose-100 shadow-md select-none mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center animate-pulse">
            <BookOpen className="w-5 h-5 text-rose-500" />
          </div>
          <div>
            <h3 className="font-display font-black text-slate-800 text-lg uppercase leading-none">Story Adventure</h3>
            <span className="text-[10px] text-rose-500 font-bold uppercase tracking-wider block mt-1">Interactive Pixar Tale</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="bg-rose-50 text-rose-700 text-[10px] font-bold px-3 py-1 border border-rose-100 rounded-full uppercase tracking-wider">
            Page {choicesHistory.length + 1}
          </span>
        </div>
      </div>

      {/* Illustrated Story Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStepId}
          initial={{ opacity: 0, rotateY: 30, scale: 0.95 }}
          animate={{ opacity: 1, rotateY: 0, scale: 1 }}
          exit={{ opacity: 0, rotateY: -30, scale: 0.95 }}
          transition={{ duration: 0.4 }}
          className="w-full bg-gradient-to-br from-amber-50/70 via-rose-50/20 to-orange-100/50 rounded-[3rem] border-4 border-white shadow-xl p-8 flex flex-col md:flex-row items-center gap-8 select-none mb-6 relative overflow-hidden"
        >
          {/* Back Book binder line */}
          <div className="absolute top-0 bottom-0 left-12 w-1.5 bg-rose-100/30 blur-[1px] pointer-events-none" />

          {/* Left illustration */}
          <div className="w-full md:w-1/2 flex flex-col items-center justify-center bg-white/70 p-6 rounded-3xl border border-rose-100 shadow-inner relative flex-shrink-0">
            <div className="absolute -top-3 -right-3 text-3xl animate-pulse">✨</div>
            {/* Visual stage using animated text block emojis */}
            <div className="text-7xl tracking-wider select-none h-40 flex items-center justify-center bg-slate-50 w-full rounded-2xl border border-dashed border-rose-200">
              <motion.span
                animate={{ scale: [1, 1.1, 1], rotate: [0, 4, -4, 0] }}
                transition={{ duration: 6, repeat: Infinity }}
              >
                {currentStep.emojiScene}
              </motion.span>
            </div>
          </div>

          {/* Right story text */}
          <div className="w-full md:w-1/2 flex flex-col justify-between h-full">
            <div>
              <h4 className="text-xl font-display font-black text-rose-950 uppercase leading-snug tracking-tight">
                {currentStep.title}
              </h4>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-semibold mt-4 min-h-[7rem]">
                {currentStep.narrative}
              </p>
            </div>

            {/* Prompt text query */}
            {currentStep.choices.length > 0 && (
              <div className="mt-4 border-t border-rose-100/60 pt-4">
                <span className="text-[10px] uppercase font-sans font-black text-rose-600 tracking-widest block mb-2">DECISION TIME</span>
                <p className="text-xs font-black text-slate-800 uppercase italic">
                  ❓ {currentStep.prompt}
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Interactive Mascot panel */}
      <div className="w-full flex items-center justify-center gap-4 bg-rose-50/40 p-4 rounded-3xl border-2 border-rose-105/30 shadow-inner mb-6 relative z-10">
        <Mascot customization={customization} size="sm" animation={mascotAnim} />
        <div className="relative bg-white border-2 border-rose-200 p-4 rounded-2xl text-xs font-bold text-slate-750 max-w-sm shadow-sm relative z-10">
          <div className="absolute top-1/2 -left-2.5 w-0 h-0 border-y-[6px] border-y-transparent border-r-[8px] border-r-white filter drop-shadow-[-2px_0_0_#fecdd3]" />
          <p className="leading-relaxed">
            {mascotBubble}
          </p>
        </div>
      </div>

      {/* Choice Buttons or Finish Button */}
      <div className="w-full select-none pb-12">
        {currentStep.choices.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            {currentStep.choices.map((choice, i) => (
              <motion.button
                key={i}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleChoiceSelect(choice)}
                className="p-5 rounded-2xl bg-white hover:bg-rose-50 border-3 border-zinc-150 hover:border-rose-400 text-left transition-all shadow-md flex items-center gap-4 group cursor-pointer"
              >
                <div className="text-3xl bg-rose-50 border border-rose-100 p-2 rounded-full group-hover:scale-110 transition-transform shrink-0">
                  {choice.icon}
                </div>
                <div>
                  <span className="text-xs font-sans font-black text-slate-800 uppercase block">
                    {choice.text}
                  </span>
                  <span className="text-[9px] font-mono text-rose-500 block uppercase tracking-wide mt-1">
                    Select Path 👉
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        ) : (
          <div className="flex justify-center w-full">
            <motion.button
              whileHover={{ scale: 1.06, rotate: 1 }}
              whileTap={{ scale: 0.94 }}
              onClick={handleFinish}
              className="bg-gradient-to-r from-rose-500 to-orange-550 hover:from-rose-600 hover:to-orange-650 text-white font-sans font-black text-sm uppercase tracking-wider px-10 py-5 rounded-3xl shadow-xl shadow-rose-300 border-b-4 border-black/10 cursor-pointer flex items-center gap-2"
            >
              🎉 Perfect Adventure Ended! Complete Story 🌟
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
};
