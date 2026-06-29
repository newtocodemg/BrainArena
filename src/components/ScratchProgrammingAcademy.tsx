import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  ArrowRight, 
  Award, 
  Check, 
  CheckCircle2, 
  Compass, 
  Lock, 
  Play, 
  RotateCcw, 
  Sparkles, 
  Star, 
  Flame, 
  X, 
  BookOpen, 
  Brain, 
  Hash, 
  UserCheck, 
  Users,
  Activity, 
  Volume2,
  VolumeX,
  Calendar,
  User,
  ShieldAlert,
  HelpCircle,
  TrendingUp,
  Trophy
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { generateAdaptiveSession } from '../lib/adaptiveDifficulty';
import { useSound } from './SoundManager';

// Sound synthesizer using Web Audio API for lightweight, offline sound effects
const playSynthSound = (type: 'success' | 'click' | 'pop' | 'jump' | 'drum' | 'levelUp') => {
  try {
    const isMutedSaved = localStorage.getItem('sound_muted');
    if (isMutedSaved && JSON.parse(isMutedSaved) === true) {
      return;
    }
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    if (type === 'click') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } else if (type === 'pop') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === 'jump') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(200, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(600, ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } else if (type === 'drum') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(120, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } else if (type === 'success' || type === 'levelUp') {
      const notes = [440, 554.37, 659.25, 880, 1109];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.35);
        osc.start(ctx.currentTime + idx * 0.08);
        osc.stop(ctx.currentTime + idx * 0.08 + 0.35);
      });
    }
  } catch (e) {
    console.warn('Web Audio error:', e);
  }
};

// Types
export interface ExplorerCategory {
  id: 'logic' | 'math' | 'english' | 'gk' | 'interpersonal';
  name: string;
  emoji: string;
  description: string;
  themeColor: string; // Tailwind bg classes
  badgeColors: string;
  icon: any;
}

export interface ActivityLevel {
  id: number;
  title: string;
  subtitle: string;
  instructions: string;
  type: string;
  data: any;
}

// Global Explorer Categories Definitions
export const EXPLORER_CATEGORIES: ExplorerCategory[] = [
  {
    id: 'logic',
    name: 'Logical Reasoning',
    emoji: '🧩',
    description: 'Solve sequence patterns, size sorting, odd items, and logic puzzles.',
    themeColor: 'from-blue-500 to-indigo-600 border-blue-200',
    badgeColors: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: Brain
  },
  {
    id: 'math',
    name: 'Quantitative Skills',
    emoji: '🔢',
    description: 'Count magical frogs, balloon addition, takeaway fruit subtraction, and shapes corners.',
    themeColor: 'from-pink-500 to-rose-600 border-pink-200',
    badgeColors: 'bg-pink-50 text-pink-700 border-pink-200',
    icon: Hash
  },
  {
    id: 'english',
    name: 'Vocabulary & English',
    emoji: '📚',
    description: 'Phonics letter sound matching, anagram word builders, and opposites pairings.',
    themeColor: 'from-emerald-500 to-teal-600 border-emerald-200',
    badgeColors: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: BookOpen
  },
  {
    id: 'gk',
    name: 'General Knowledge',
    emoji: '🌍',
    description: 'Healthy living habits, traffic safety rules, community helpers, and earth protection.',
    themeColor: 'from-cyan-500 to-teal-600 border-cyan-200',
    badgeColors: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    icon: Compass
  },
  {
    id: 'interpersonal',
    name: 'Interpersonal Skills',
    emoji: '🤝',
    description: 'Kindness, sharing candies, active listening, polite word spellings, and friendly teamwork.',
    themeColor: 'from-amber-500 to-orange-600 border-amber-200',
    badgeColors: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Users
  }
];

// Global Question Banks Database (20 unique questions per category: 30% Easy, 40% Medium, 30% Hard)
export const QUESTION_BANKS: Record<string, any[]> = {
  logic: [
    // Easy (6)
    { id: 101, type: 'pattern', difficulty: 'easy', title: 'Fruit Pattern', subtitle: 'Pattern Sequence', instructions: 'Which yummy fruit comes next in this pattern?', data: { sequence: ['🍎', '🍌', '🍎', '🍌', '🍎'], options: ['🍌', '🍎', '🍇', '🍊'], correct: '🍌' } },
    { id: 102, type: 'pattern', difficulty: 'easy', title: 'Color Block Bridge', subtitle: 'Pattern Sequence', instructions: 'Which block color completes the bridge?', data: { sequence: ['🟥', '🟦', '🟥', '🟦', '🟥'], options: ['🟦', '🟥', '🟩', '🟨'], correct: '🟦' } },
    { id: 103, type: 'pattern', difficulty: 'easy', title: 'Animal Pattern', subtitle: 'Pattern Sequence', instructions: 'Which animal face comes next in this pattern?', data: { sequence: ['🐶', '🐱', '🐶', '🐱', '🐶'], options: ['🐱', '🐶', '🐹', '🐰'], correct: '🐱' } },
    { id: 104, type: 'size_sort', difficulty: 'easy', title: 'Small Safari', subtitle: 'Size Sorting', instructions: 'Click the animals in order from SMALLEST to LARGEST!', data: { items: [{ id: 'ant', emoji: '🐜', name: 'Little Ant', size: 1 }, { id: 'cat', emoji: '🐱', name: 'Fluffy Cat', size: 2 }, { id: 'elephant', emoji: '🐘', name: 'Huge Elephant', size: 3 }] } },
    { id: 105, type: 'odd_one', difficulty: 'easy', title: 'Odd Toy Box', subtitle: 'Odd One Out', instructions: 'Which item does NOT belong with playroom toys?', data: { items: [{ emoji: '🧸', name: 'Teddy', isOdd: false }, { emoji: '🤖', name: 'Robot', isOdd: false }, { emoji: '🥦', name: 'Broccoli', isOdd: true }, { emoji: '🚂', name: 'Toy Train', isOdd: false }] } },
    { id: 106, type: 'shape_match', difficulty: 'easy', title: 'Circle Match', subtitle: 'Shape Matching', instructions: 'Find and match the round circle!', data: { options: [{ label: 'Square 🟥', isCorrect: false }, { label: 'Circle 🔴', isCorrect: true }, { label: 'Triangle 🔺', isCorrect: false }] } },
    
    // Medium (8)
    { id: 107, type: 'pattern', difficulty: 'medium', title: 'Shape Party', subtitle: 'Pattern Sequence', instructions: 'Which shape comes next in this visual sequence?', data: { sequence: ['🔺', '🟡', '🔺', '🟡', '🔺'], options: ['🟡', '🔺', '🟩', '🟦'], correct: '🟡' } },
    { id: 108, type: 'pattern', difficulty: 'medium', title: 'Weather Cycle', subtitle: 'Pattern Sequence', instructions: 'Which weather symbol comes next?', data: { sequence: ['☀️', '🌧️', '☀️', '🌧️', '☀️'], options: ['🌧️', '☀️', '❄️', '⚡'], correct: '🌧️' } },
    { id: 109, type: 'size_sort', difficulty: 'medium', title: 'Height Challenge', subtitle: 'Height Sorting', instructions: 'Click the plants in order from SHORTEST to TALLEST!', data: { items: [{ id: 'ant', emoji: '☘️', name: 'Clover', size: 1 }, { id: 'cat', emoji: '🌻', name: 'Sunflower', size: 2 }, { id: 'elephant', emoji: '🌲', name: 'Giant Redwood', size: 3 }] } },
    { id: 110, type: 'odd_one', difficulty: 'medium', title: 'Odd Picnic Sorter', subtitle: 'Odd One Out', instructions: 'Which item does NOT belong with transportation vehicles?', data: { items: [{ emoji: '🚗', name: 'Car', isOdd: false }, { emoji: '✈️', name: 'Plane', isOdd: false }, { emoji: '⛵', name: 'Boat', isOdd: false }, { emoji: '🍕', name: 'Pizza', isOdd: true }] } },
    { id: 111, type: 'quiz', difficulty: 'medium', title: 'Maze escape direction', subtitle: 'Direction Quiz', instructions: 'To escape the maze and find the cheese, which way should the mouse 🐭 turn first?', data: { options: ['Left ⬅️', 'Right ➡️', 'Straight ⬆️', 'Spin around 🔄'], correct: 'Right ➡️' } },
    { id: 112, type: 'quiz', difficulty: 'medium', title: 'Shadow Puzzle', subtitle: 'Visual Shadow Logic', instructions: 'If you shine a flashlight on a round ball ⚽, what shape will its shadow be on the wall?', data: { options: ['Square 🟥', 'Circle 🔴', 'Triangle 🔺', 'Star ⭐'], correct: 'Circle 🔴' } },
    { id: 113, type: 'pattern', difficulty: 'medium', title: 'Dessert Sequence', subtitle: 'Pattern Sequence', instructions: 'Which yummy dessert comes next in this sequence?', data: { sequence: ['🍰', '🍦', '🍰', '🍦', '🍰'], options: ['🍦', '🍰', '🍪', '🍩'], correct: '🍦' } },
    { id: 114, type: 'odd_one', difficulty: 'medium', title: 'Odd Ocean Item', subtitle: 'Odd One Out', instructions: 'Which creature does NOT belong in the deep blue ocean?', data: { items: [{ emoji: '🐟', name: 'Fish', isOdd: false }, { emoji: '🐙', name: 'Octopus', isOdd: false }, { emoji: '🦁', name: 'Lion', isOdd: true }, { emoji: '🦀', name: 'Crab', isOdd: false }] } },
    
    // Hard (6)
    { id: 115, type: 'pattern', difficulty: 'hard', title: 'Three Block Loop', subtitle: 'Pattern Sequence', instructions: 'Think carefully! Which block color completes the three-color pattern?', data: { sequence: ['🟥', '🟦', '🟩', '🟥', '🟦'], options: ['🟩', '🟥', '🟦', '🟨'], correct: '🟩' } },
    { id: 116, type: 'size_sort', difficulty: 'hard', title: 'Weight Challenge', subtitle: 'Weight Sorting', instructions: 'Click the items in order from LIGHTEST to HEAVIEST!', data: { items: [{ id: 'ant', emoji: '🎈', name: 'Balloon', size: 1 }, { id: 'cat', emoji: '🧸', name: 'Teddy Bear', size: 2 }, { id: 'elephant', emoji: '🎳', name: 'Bowling Ball', size: 3 }] } },
    { id: 117, type: 'quiz', difficulty: 'hard', title: 'Towel Riddle', subtitle: 'Critical Thinking', instructions: 'I get wetter the more I dry. What am I?', data: { options: ['Soap 🧼', 'Shower 🚿', 'Towel 🧣', 'Water 💧'], correct: 'Towel 🧣' } },
    { id: 118, type: 'quiz', difficulty: 'hard', title: 'Mirror T-Shape', subtitle: 'Mirror Geometries', instructions: 'If you look at the uppercase letter "T" in a mirror, how does it look?', data: { options: ['Upside down 🤸', 'Exactly the same 🪞', 'Turned sideways ➡️', 'Flipped backwards 🔄'], correct: 'Exactly the same 🪞' } },
    { id: 119, type: 'odd_one', difficulty: 'hard', title: 'Odd Sky Out', subtitle: 'Odd One Out', instructions: 'Which animal does NOT belong with land-walking mammals?', data: { items: [{ emoji: '🦁', name: 'Lion', isOdd: false }, { emoji: '🐯', name: 'Tiger', isOdd: false }, { emoji: '🦅', name: 'Eagle', isOdd: true }, { emoji: '🐵', name: 'Monkey', isOdd: false }] } },
    { id: 120, type: 'quiz', difficulty: 'hard', title: 'Webbed Footprints', subtitle: 'Animal Logic', instructions: 'Which animal leaves webbed footprints like a paddle in the mud?', data: { options: ['Duck 🦆', 'Horse 🐴', 'Rabbit 🐰', 'Chicken 🐔'], correct: 'Duck 🦆' } }
  ],
  math: [
    // Easy (6)
    { id: 201, type: 'count', difficulty: 'easy', title: 'Frog Counting', subtitle: 'Counting Animals', instructions: 'Count the frogs on the lilypads and select the correct bubble!', data: { items: ['🐸', '🐸', '🐸', '🐸', '🐸', '🐸'], options: [4, 5, 6, 7], correct: 6 } },
    { id: 202, type: 'count', difficulty: 'easy', title: 'Alien Counting', subtitle: 'Space Math', instructions: 'Count the cute friendly space aliens 👾!', data: { items: ['👾', '👾', '👾', '👾', '👾', '👾', '👾', '👾'], options: [6, 7, 8, 9], correct: 8 } },
    { id: 203, type: 'quiz', difficulty: 'easy', title: 'Balloon Addition', subtitle: 'Addition Quest', instructions: '3 balloons 🎈 plus 4 balloons 🎈 makes how many in total?', data: { options: [5, 6, 7, 8], correct: 7 } },
    { id: 204, type: 'quiz', difficulty: 'easy', title: 'Apple Subtraction', subtitle: 'Subtraction Sprint', instructions: 'If you have 5 fresh apples 🍎 and eat 2 of them, how many are left?', data: { options: [2, 3, 4, 5], correct: 3 } },
    { id: 205, type: 'shape_match', difficulty: 'easy', title: 'Corner Counting', subtitle: 'Shapes Explorer', instructions: 'Which shape has exactly 3 sides and 3 sharp corners?', data: { options: [{ label: 'Square ⬜', isCorrect: false }, { label: 'Triangle 🔺', isCorrect: true }, { label: 'Circle 🟡', isCorrect: false }] } },
    { id: 206, type: 'count', difficulty: 'easy', title: 'Toy Cars', subtitle: 'Counting Toys', instructions: 'How many tiny red cars 🚗 do you see in the lane?', data: { items: ['🚗', '🚗', '🚗', '🚗'], options: [3, 4, 5, 6], correct: 4 } },
    
    // Medium (8)
    { id: 207, type: 'quiz', difficulty: 'medium', title: 'Dino Eggs Sums', subtitle: 'Addition Quest', instructions: '5 dino eggs 🥚 + 3 dino eggs 🥚 makes how many in total?', data: { options: [6, 7, 8, 9], correct: 8 } },
    { id: 208, type: 'quiz', difficulty: 'medium', title: 'Fish Subtraction', subtitle: 'Subtraction Sprint', instructions: '9 shiny fish swimming together, 4 swim away. How many are left?', data: { options: [3, 4, 5, 6], correct: 5 } },
    { id: 209, type: 'quiz', difficulty: 'medium', title: 'Golden Stars Sum', subtitle: 'Addition Quest', instructions: '6 golden stars ⭐ + 4 golden stars ⭐ makes how many stars?', data: { options: [8, 9, 10, 11], correct: 10 } },
    { id: 210, type: 'quiz', difficulty: 'medium', title: 'Cookie Takeaway', subtitle: 'Subtraction Sprint', instructions: 'You have 8 sweet cookies 🍪. You give 3 to a friend. How many left?', data: { options: [3, 4, 5, 6], correct: 5 } },
    { id: 211, type: 'shape_match', difficulty: 'medium', title: 'Corners Match', subtitle: 'Shapes Explorer', instructions: 'Which shape has exactly 4 equal sides and 4 square corners?', data: { options: [{ label: 'Triangle 🔺', isCorrect: false }, { label: 'Square ⬜', isCorrect: true }, { label: 'Circle 🟡', isCorrect: false }] } },
    { id: 212, type: 'quiz', difficulty: 'medium', title: 'Time Clock', subtitle: 'Time Challenge', instructions: 'If the short hour-hand points to 3 and the long minute-hand points to 12, what time is it?', data: { options: ["3 o'clock 🕒", "12 o'clock 🕛", "6 o'clock 🕕", "1 o'clock 🕐"], correct: "3 o'clock 🕒" } },
    { id: 213, type: 'count', difficulty: 'medium', title: 'Sweet Candies', subtitle: 'Counting Candies', instructions: 'Count the sweet candies 🍬 on the picnic sheet!', data: { items: ['🍬', '🍬', '🍬', '🍬', '🍬', '🍬', '🍬', '🍬', '🍬', '🍬'], options: [8, 9, 10, 11], correct: 10 } },
    { id: 214, type: 'quiz', difficulty: 'medium', title: 'Double Up', subtitle: 'Number Adventure', instructions: 'If you double the number 4 (4 + 4), what is the answer?', data: { options: [6, 7, 8, 10], correct: 8 } },
    
    // Hard (6)
    { id: 215, type: 'quiz', difficulty: 'hard', title: 'Gift Stars Multiplication', subtitle: 'Multiplication Basics', instructions: 'You have 2 gift boxes, each containing exactly 3 stars ⭐. How many stars in total?', data: { options: [4, 5, 6, 8], correct: 6 } },
    { id: 216, type: 'quiz', difficulty: 'hard', title: 'Sharing Candies equally', subtitle: 'Division Sharing', instructions: 'If you share 8 candies 🍬 equally with your friend, how many does each get?', data: { options: [2, 3, 4, 5], correct: 4 } },
    { id: 217, type: 'quiz', difficulty: 'hard', title: 'Time Future', subtitle: 'Time Challenge', instructions: 'What is exactly 1 hour AFTER 4 o\'clock?', data: { options: ["3 o'clock 🕒", "5 o'clock 🕔", "6 o'clock 🕕", "2 o'clock 2️⃣"], correct: "5 o'clock 🕔" } },
    { id: 218, type: 'quiz', difficulty: 'hard', title: 'Coin Sums Quest', subtitle: 'Money Master', instructions: 'You have a 5-rupee coin and a 2-rupee coin. How much money do you have?', data: { options: [6, 7, 8, 10], correct: 7 } },
    { id: 219, type: 'quiz', difficulty: 'hard', title: 'Balance scale subtraction', subtitle: 'Subtraction Sprint', instructions: 'If you take away 5 blocks from a tall tower of 12 blocks, how many remain?', data: { options: [5, 6, 7, 8], correct: 7 } },
    { id: 220, type: 'quiz', difficulty: 'hard', title: 'Sharing Pizza Slices', subtitle: 'Division Sharing', instructions: 'A pizza has 4 slices. If you and your sister eat 1 slice each, how many slices are left?', data: { options: [1, 2, 3, 4], correct: 2 } }
  ],
  english: [
    // Easy (6)
    { id: 301, type: 'quiz', difficulty: 'easy', title: 'Cat Phonics', subtitle: 'Sight Words', instructions: 'What letter does the word "Cat 🐱" start with?', data: { options: ['A', 'B', 'C', 'D'], correct: 'C' } },
    { id: 302, type: 'unscramble', difficulty: 'easy', title: 'Spell SUN', subtitle: 'Spell Builder', instructions: 'Click the letters in the correct order to spell SUN ☀️!', data: { word: 'SUN', letters: ['N', 'S', 'U'] } },
    { id: 303, type: 'quiz', difficulty: 'easy', title: 'Cold Opposites', subtitle: 'Opposite Match', instructions: 'What is the opposite of the word "HOT ☀️"?', data: { options: ['Warm 🔥', 'Sunny 🕶️', 'Cold ❄️', 'Big 🐘'], correct: 'Cold ❄️' } },
    { id: 304, type: 'quiz', difficulty: 'easy', title: 'Sight Friend Dog Spelling', subtitle: 'Sight Words', instructions: 'Which spelling is correct for the buddy that goes "Woof!"?', data: { options: ['Dgo', 'Dog 🐶', 'Dogg', 'Doog'], correct: 'Dog 🐶' } },
    { id: 305, type: 'unscramble', difficulty: 'easy', title: 'Spell CAT', subtitle: 'Spell Builder', instructions: 'Unscramble the letters to spell the word CAT 🐱!', data: { word: 'CAT', letters: ['A', 'C', 'T'] } },
    { id: 306, type: 'quiz', difficulty: 'easy', title: 'Apple Phonics', subtitle: 'Sight Words', instructions: 'What letter does the word "Apple 🍎" start with?', data: { options: ['A', 'E', 'I', 'O'], correct: 'A' } },
    
    // Medium (8)
    { id: 307, type: 'unscramble', difficulty: 'medium', title: 'Spell RAIN', subtitle: 'Spell Builder', instructions: 'Click the letters in order to spell RAIN 🌧️!', data: { word: 'RAIN', letters: ['I', 'A', 'R', 'N'] } },
    { id: 308, type: 'quiz', difficulty: 'medium', title: 'Happy Opposites', subtitle: 'Opposite Match', instructions: 'What is the opposite of the word "SAD 😢"?', data: { options: ['Angry 😡', 'Happy 😄', 'Sleepy 😴', 'Tired 🥱'], correct: 'Happy 😄' } },
    { id: 309, type: 'quiz', difficulty: 'medium', title: 'Synonym Hunt Big', subtitle: 'Synonym Hunt', instructions: 'Which of these words has the SAME meaning as "BIG"?', data: { options: ['Tiny 🐜', 'Huge 🐘', 'Cold ❄️', 'Fast 🚀'], correct: 'Huge 🐘' } },
    { id: 310, type: 'quiz', difficulty: 'medium', title: 'Missing Vowel PEN', subtitle: 'Spell Builder', instructions: 'Find the missing letter to spell P_N (a writing tool):', data: { options: ['A', 'E', 'I', 'O'], correct: 'E' } },
    { id: 311, type: 'unscramble', difficulty: 'medium', title: 'Spell PLAY', subtitle: 'Spell Builder', instructions: 'Click the letters in order to spell the word PLAY ⚽!', data: { word: 'PLAY', letters: ['L', 'P', 'Y', 'A'] } },
    { id: 312, type: 'quiz', difficulty: 'medium', title: 'Meow Sound Animal', subtitle: 'Sight Words', instructions: 'Which animal says "Meow, Meow!"?', data: { options: ['Dog 🐶', 'Cat 🐱', 'Cow 🐮', 'Bird 🐦'], correct: 'Cat 🐱' } },
    { id: 313, type: 'quiz', difficulty: 'medium', title: 'Opposite of Fast', subtitle: 'Opposite Match', instructions: 'What is the opposite of the word "FAST 🚀"?', data: { options: ['Slow 🐢', 'Quick 🐆', 'High 🎈', 'Low 👇'], correct: 'Slow 🐢' } },
    { id: 314, type: 'unscramble', difficulty: 'medium', title: 'Spell TREE', subtitle: 'Spell Builder', instructions: 'Unscramble the letters to spell the word TREE 🌳!', data: { word: 'TREE', letters: ['E', 'T', 'E', 'R'] } },
    
    // Hard (6)
    { id: 315, type: 'unscramble', difficulty: 'hard', title: 'Spell PLEASE', subtitle: 'Sentence Builder', instructions: 'Spell the polite magic word: PLEASE! 🙏', data: { word: 'PLEASE', letters: ['E', 'P', 'L', 'S', 'A', 'E'] } },
    { id: 316, type: 'unscramble', difficulty: 'hard', title: 'Spell THANK', subtitle: 'Sentence Builder', instructions: 'Spell the polite magic word: THANK! 🤝', data: { word: 'THANK', letters: ['H', 'T', 'K', 'N', 'A'] } },
    { id: 317, type: 'quiz', difficulty: 'hard', title: 'Grammar Birds Are', subtitle: 'Grammar Adventure', instructions: 'Which word completes this: "The blue birds ___ singing in the trees"?', data: { options: ['is', 'are', 'am', 'was'], correct: 'are' } },
    { id: 318, type: 'quiz', difficulty: 'hard', title: 'Plural of Child', subtitle: 'Grammar Adventure', instructions: 'What is the correct plural form of the word "Child"?', data: { options: ['Childs', 'Children', 'Childes', 'Childrens'], correct: 'Children' } },
    { id: 319, type: 'quiz', difficulty: 'hard', title: 'Verb Run Hunt', subtitle: 'Grammar Adventure', instructions: 'Which of these is an ACTION word (verb)?', data: { options: ['Run 🏃', 'Ball ⚽', 'Happy 😊', 'Soft 🧸'], correct: 'Run 🏃' } },
    { id: 320, type: 'quiz', difficulty: 'hard', title: 'Silent Knife Letter', subtitle: 'Sight Words', instructions: 'Which letter is silent in the word "KNIFE" 🔪?', data: { options: ['K', 'N', 'I', 'F'], correct: 'K' } }
  ],
  gk: [
    // Easy (6)
    { id: 401, type: 'quiz', difficulty: 'easy', title: 'Clean Hands Habit', subtitle: 'Science Lab', instructions: 'When should we wash our hands 🧼 to keep germs away?', data: { options: ['Before eating meals 🍔', 'Only when sleeping 😴', 'Never 🤫', 'Once a month 🗓️'], correct: 'Before eating meals 🍔' } },
    { id: 402, type: 'quiz', difficulty: 'easy', title: 'Red Light Safety', subtitle: 'Countries & Flags', instructions: 'What does the RED light 🔴 mean on the traffic signal?', data: { options: ['Go extremely fast 🚗', 'Stop completely 🛑', 'Sing a song 🎵', 'Turn left ⬅️'], correct: 'Stop completely 🛑' } },
    { id: 403, type: 'quiz', difficulty: 'easy', title: 'Community Firefighter', subtitle: 'Science Lab', instructions: 'Who drives the big fire truck 🚒 and puts out fires?', data: { options: ['Chef 🧑‍🍳', 'Teacher 🧑‍🏫', 'Firefighter 🧑‍🚒', 'Pilot 🧑‍✈️'], correct: 'Firefighter 🧑‍🚒' } },
    { id: 404, type: 'quiz', difficulty: 'easy', title: 'Save Planet Water', subtitle: 'Environment Mission', instructions: 'Which of these actions helps save water and protect our planet? 🌍', data: { options: ['Leaving the tap running 🚰', 'Turning off the tap while brushing teeth 🪥', 'Taking 3-hour showers 🚿', 'Pouring milk on plants 🥛'], correct: 'Turning off the tap while brushing teeth 🪥' } },
    { id: 405, type: 'quiz', difficulty: 'easy', title: 'Nocturnal Owl awake', subtitle: 'Animal Kingdom', instructions: 'Which animal is awake at night (nocturnal) and sleeps in the day?', data: { options: ['Squirrel 🐿️', 'Owl 🦉', 'Butterfly 🦋', 'Dog 🐶'], correct: 'Owl 🦉' } },
    { id: 406, type: 'quiz', difficulty: 'easy', title: 'Apple Tree Source', subtitle: 'Science Lab', instructions: 'Where do yummy apples 🍎 grow?', data: { options: ['In the ground', 'On trees 🌳', 'In the supermarket', 'Under water'], correct: 'On trees 🌳' } },
    
    // Medium (8)
    { id: 407, type: 'quiz', difficulty: 'medium', title: 'Blue Planet Earth', subtitle: 'Space Explorer', instructions: 'Which beautiful planet do we live on?', data: { options: ['Mars 🔴', 'Venus ☄️', 'Earth 🌍', 'Jupiter 🪐'], correct: 'Earth 🌍' } },
    { id: 408, type: 'quiz', difficulty: 'medium', title: 'Sight Eyes Senses', subtitle: 'Human Body', instructions: 'Which of our five senses do we use to see rainbows?', data: { options: ['Ears (Hearing) 👂', 'Nose (Smell) 👃', 'Eyes (Sight) 👀', 'Tongue (Taste) 👅'], correct: 'Eyes (Sight) 👀' } },
    { id: 409, type: 'quiz', difficulty: 'medium', title: 'Winter season wool', subtitle: 'Environment Mission', instructions: 'In which season do we wear heavy wool coats and play in snow?', data: { options: ['Summer ☀️', 'Monsoon 🌧️', 'Winter ❄️', 'Spring 🌸'], correct: 'Winter ❄️' } },
    { id: 410, type: 'quiz', difficulty: 'medium', title: 'Library Books quieter', subtitle: 'Science Lab', instructions: 'Where do we go to read quiet books and borrow them?', data: { options: ['Supermarket 🛒', 'Library 📚', 'Bakery 🍞', 'Zoo 🦁'], correct: 'Library 📚' } },
    { id: 411, type: 'quiz', difficulty: 'medium', title: 'Tongue taste Senses', subtitle: 'Human Body', instructions: 'Which part of our body do we use to taste sweet honey?', data: { options: ['Ears 👂', 'Tongue 👅', 'Nose 👃', 'Hands ✋'], correct: 'Tongue 👅' } },
    { id: 412, type: 'quiz', difficulty: 'medium', title: 'Plant Growth Needs', subtitle: 'Science Lab', instructions: 'What three things do plants need to grow big and healthy?', data: { options: ['Chocolate, candy, and soda 🍫', 'Soil, water, and sunlight 🌱☀️', 'Toys, books, and music 🧸', 'Sand, rain, and milk 🥛'], correct: 'Soil, water, and sunlight 🌱☀️' } },
    { id: 413, type: 'quiz', difficulty: 'medium', title: 'Hot Center Sun', subtitle: 'Space Explorer', instructions: 'Which huge, hot star is at the center of our solar system?', data: { options: ['Moon 🌙', 'Sun ☀️', 'Earth 🌍', 'Mars 🔴'], correct: 'Sun ☀️' } },
    { id: 414, type: 'quiz', difficulty: 'medium', title: 'Polar bear ice snow', subtitle: 'Animal Kingdom', instructions: 'Where does a furry polar bear 🐻‍❄️ live?', data: { options: ['Sandy Desert 🏜️', 'Cold Ice & Snow ❄️', 'Warm Rainforest 🌴', 'Deep Ocean 🌊'], correct: 'Cold Ice & Snow ❄️' } },
    
    // Hard (6)
    { id: 415, type: 'quiz', difficulty: 'hard', title: 'National Flag saffron', subtitle: 'Countries & Flags', instructions: 'What color is at the top of the Indian National Flag?', data: { options: ['Green 🟢', 'White ⚪', 'Saffron (Orange) 🟠', 'Blue 🔵'], correct: 'Saffron (Orange) 🟠' } },
    { id: 416, type: 'quiz', difficulty: 'hard', title: 'Mammal Whale breath', subtitle: 'Animal Kingdom', instructions: 'Which of these sea creatures is a MAMMAL that breathes air?', data: { options: ['Goldfish 🐟', 'Whale 🐋', 'Butterfly 🦋', 'Frog 🐸'], correct: 'Whale 🐋' } },
    { id: 417, type: 'quiz', difficulty: 'hard', title: 'Ice Solid Water', subtitle: 'Science Lab', instructions: 'What does water turn into when it gets extremely cold?', data: { options: ['Steam 💨', 'Ice ❄️', 'Juice 🧃', 'Rain 🌧️'], correct: 'Ice ❄️' } },
    { id: 418, type: 'quiz', difficulty: 'hard', title: 'Gravity pull drop', subtitle: 'Science Lab', instructions: 'Why do objects fall down to the ground when you drop them?', data: { options: ['Wind 💨', 'Gravity 🌌', 'Magnets 🧲', 'Magic 🪄'], correct: 'Gravity 🌌' } },
    { id: 419, type: 'quiz', difficulty: 'hard', title: 'Rain water Clouds', subtitle: 'Environment Mission', instructions: 'Where does rainwater come from?', data: { options: ['Clouds in the sky ☁️', 'Waterfalls 🌊', 'Under the sand 🏖️', 'Trees 🌳'], correct: 'Clouds in the sky ☁️' } },
    { id: 420, type: 'quiz', difficulty: 'hard', title: 'Insect Legs six', subtitle: 'Animal Kingdom', instructions: 'How many legs does a happy ant 🐜 or honeybee have?', data: { options: ['4 legs', '6 legs', '8 legs', '10 legs'], correct: '6 legs' } }
  ],
  interpersonal: [
    // Easy (6)
    { id: 501, type: 'quiz', difficulty: 'easy', title: 'Kindness Sharing candy', subtitle: 'Kindness', instructions: 'You have 2 candies and see a sad classmate. What is kindest?', data: { options: ['Keep both candies for yourself 🍬', 'Share 1 candy with your classmate to make them happy 🍬❤️', 'Eat both quickly in secret 🤫'], correct: 'Share 1 candy with your classmate to make them happy 🍬❤️' } },
    { id: 502, type: 'quiz', difficulty: 'easy', title: 'Listening Ears respect', subtitle: 'Respect', instructions: 'When your teacher or parents are talking, what is best?', data: { options: ['Look away and sing a song 🎤', 'Interrupt them with a loud voice 🗣️', 'Listen quietly and look at them with kindness 👀👂'], correct: 'Listen quietly and look at them with kindness 👀👂' } },
    { id: 503, type: 'quiz', difficulty: 'easy', title: 'Friendly Blocks clean', subtitle: 'Teamwork', instructions: 'Your classmate is struggling to clean blocks. What do you say?', data: { options: ['"Let me help you clean up, we are a team!" 🤝', '"Hurry up, you are too slow!" 🐢', '"Not my blocks, not my job!" 🤷'], correct: '"Let me help you clean up, we are a team!" 🤝' } },
    { id: 504, type: 'quiz', difficulty: 'easy', title: 'Greetings Smile new', subtitle: 'Communication', instructions: 'When you meet a new student at school, what is polite?', data: { options: ['Shout loudly 🗣️', 'Say "Hello, nice to meet you!" with a warm smile 😊👋', 'Walk away ignoring them 🙈'], correct: 'Say "Hello, nice to meet you!" with a warm smile 😊👋' } },
    { id: 505, type: 'quiz', difficulty: 'easy', title: 'Crayon share borrowing', subtitle: 'Kindness', instructions: 'If a friend asks nicely to borrow your green crayon, what do you say?', data: { options: ['Say "Yes, let\'s share!" 🖍️', 'Scream "No, it\'s mine!" 😡', 'Throw the crayon away 🗑️'], correct: 'Say "Yes, let\'s share!" 🖍️' } },
    { id: 506, type: 'quiz', difficulty: 'easy', title: 'Helping Home clean', subtitle: 'Good Habits', instructions: 'What is the best way to help your family keep the house tidy?', data: { options: ['Leave toys all over the floor', 'Put away your toys in their boxes after playing 🧸', 'Draw nice pictures on the wall'], correct: 'Put away your toys in their boxes after playing 🧸' } },
    
    // Medium (8)
    { id: 507, type: 'quiz', difficulty: 'medium', title: 'Good Habits Bedtime', subtitle: 'Good Habits', instructions: 'What should we do before going to sleep to keep our teeth healthy?', data: { options: ['Eat sweet chocolate 🍫', 'Brush our teeth with toothpaste 🪥', 'Drink sweet fizzy soda 🥤', 'Chew bubblegum 🫧'], correct: 'Brush our teeth with toothpaste 🪥' } },
    { id: 508, type: 'quiz', difficulty: 'medium', title: 'Conflict Toy Train', subtitle: 'Problem Solving', instructions: 'If you and your friend both want to play with the same toy train, what is best?', data: { options: ['Pull the toy away forcefully 😡', 'Take turns and play together nicely 🤝🚂', 'Throw the toy on the floor 🗑️'], correct: 'Take turns and play together nicely 🤝🚂' } },
    { id: 509, type: 'quiz', difficulty: 'medium', title: 'Empathy Alone sit', subtitle: 'Kindness', instructions: 'You see a new student sitting alone at lunch. What do you do?', data: { options: ['Whisper secrets with other friends 🤫', 'Go sit with them and ask if they want to be friends 😊🍱', 'Ignore them completely 🤐'], correct: 'Go sit with them and ask if they want to be friends 😊🍱' } },
    { id: 510, type: 'quiz', difficulty: 'medium', title: 'Mistakes Learning grow', subtitle: 'Confidence Builder', instructions: 'If you make a small mistake in painting, what should you say?', data: { options: ['"I am terrible at painting, I quit!" 😭', '"It is okay! Mistakes help me learn and improve! 🎨✨"', '"I will throw the canvas away 🗑️"'], correct: '"It is okay! Mistakes help me learn and improve! 🎨✨"' } },
    { id: 511, type: 'quiz', difficulty: 'medium', title: 'Sorry Drop books', subtitle: 'Kindness', instructions: 'You accidentally bump into a classmate and they drop books. What do you say?', data: { options: ['"Get out of my way!" 🗣️', '"Oh, I am so sorry! Let me help you pick them up! 📚❤️"', 'Run away quickly 🏃'], correct: '"Oh, I am so sorry! Let me help you pick them up! 📚❤️"' } },
    { id: 512, type: 'quiz', difficulty: 'medium', title: 'Library voice quiet', subtitle: 'Respect', instructions: 'What voice should we use inside a quiet library 📚?', data: { options: ['Loud screaming voice 🗣️', 'Soft whispering inside voice 🤫', 'No voice at all 🤐'], correct: 'Soft whispering inside voice 🤫' } },
    { id: 513, type: 'quiz', difficulty: 'medium', title: 'Congratulations Win play', subtitle: 'Communication', instructions: 'Your friend wins a race in the playground. What should you say?', data: { options: ['"I could beat you easily!"', '"Congratulations! You did an amazing job! 🏆👏"', 'Ignore them completely'], correct: '"Congratulations! You did an amazing job! 🏆👏"' } },
    { id: 514, type: 'quiz', difficulty: 'medium', title: 'Promises return book', subtitle: 'Good Habits', instructions: 'You promised to return your friend\'s book on Monday. What should you do?', data: { options: ['Keep the book forever', 'Bring it back on Monday as promised 📚👍', 'Lose the book on purpose'], correct: 'Bring it back on Monday as promised 📚👍' } },
    
    // Hard (6)
    { id: 515, type: 'quiz', difficulty: 'hard', title: 'Teamwork Poster divide', subtitle: 'Teamwork', instructions: 'Your team has to make a poster. How do you work together?', data: { options: ['Let 1 person do everything 🤫', 'Divide tasks so everyone helps paint 🎨🤝', 'Argue about colors and refuse to help 😡'], correct: 'Divide tasks so everyone helps paint 🎨🤝' } },
    { id: 516, type: 'quiz', difficulty: 'hard', title: 'Anger Deep breaths', subtitle: 'Decision Making', instructions: 'When you feel extremely angry 😡, what is the best way to calm down?', data: { options: ['Scream loudly and hit the table', 'Take 3 deep slow breaths and count to 10 🧘‍♂️💨', 'Throw a toys bucket on the floor 🗑️'], correct: 'Take 3 deep slow breaths and count to 10 🧘‍♂️💨' } },
    { id: 517, type: 'quiz', difficulty: 'hard', title: 'Table manners thank', subtitle: 'Respect', instructions: 'What is a polite table manner while eating dinner with family?', data: { options: ['Chew with your mouth wide open 🍔', 'Talk with food in your mouth 🗣️', 'Wait until everyone is served and say "Thank you for the meal" 🍽️❤️'], correct: 'Wait until everyone is served and say "Thank you for the meal" 🍽️❤️' } },
    { id: 518, type: 'quiz', difficulty: 'hard', title: 'Honest broken toy', subtitle: 'Decision Making', instructions: 'You accidentally broke a toy in the classroom. What should you do?', data: { options: ['Hide the broken toy under a desk 🙈', 'Tell the teacher the truth and say you are sorry honestly 🗣️❤️', 'Blame another classmate'], correct: 'Tell the teacher the truth and say you are sorry honestly 🗣️❤️' } },
    { id: 519, type: 'quiz', difficulty: 'hard', title: 'Nod active listening', subtitle: 'Communication', instructions: 'Your classmate is telling you about their pet rabbit 🐰. How do you listen?', data: { options: ['Look at your shoes and walk away', 'Nod, look at them, and ask "What is its name?" 👀👂', 'Interrupt and talk about your own dog'], correct: 'Nod, look at them, and ask "What is its name?" 👀👂' } },
    { id: 520, type: 'quiz', difficulty: 'hard', title: 'Inclusive ball playground', subtitle: 'Kindness', instructions: 'A student asks to join your playground ball game. What should you do?', data: { options: ['Say "No, we have enough players!"', 'Say "Sure, come join us! The more the merrier! ⚽😊"', 'Ignore them and walk away'], correct: 'Say "Sure, come join us! The more the merrier! ⚽😊"' } }
  ]
};

// Interactive levels configuration database (10 standard levels per Cognitive World)
const LEVEL_ACTIVITIES: Record<'logic' | 'math' | 'english' | 'gk' | 'interpersonal', ActivityLevel[]> = {
  logic: [
    { id: 1, title: 'Step 1: Pattern Detective', subtitle: 'Identify visual patterns', instructions: 'Which yummy fruit comes next in this visual pattern?', type: 'pattern', data: {} },
    { id: 2, title: 'Step 2: Sequence Builder', subtitle: 'Shape pattern sequence', instructions: 'Which colored block completes the sequence?', type: 'pattern', data: {} },
    { id: 3, title: 'Step 3: Animal Face Party', subtitle: 'Animal sequence loops', instructions: 'Which animal face comes next in this visual pattern?', type: 'pattern', data: {} },
    { id: 4, title: 'Step 4: Mini Size Safari', subtitle: 'Order from Smallest to Largest', instructions: 'Click the safari animals in order from SMALLEST to LARGEST!', type: 'size_sort', data: {} },
    { id: 5, title: 'Step 5: Plant Height Sort', subtitle: 'Shortest to Tallest', instructions: 'Click the plants in order from SHORTEST to TALLEST!', type: 'size_sort', data: {} },
    { id: 6, title: 'Step 6: Toy Weight Balance', subtitle: 'Lightest to Heaviest', instructions: 'Click the toys in order from LIGHTEST to HEAVIEST!', type: 'size_sort', data: {} },
    { id: 7, title: 'Step 7: Maze Escape Route', subtitle: 'Direction orientation pathways', instructions: 'To escape the maze and reach the cheese, which way should the mouse 🐭 turn first?', type: 'quiz', data: {} },
    { id: 8, title: 'Step 8: Odd Vehicle Out', subtitle: 'Spot the mismatched transportation', instructions: 'Which of these items does NOT belong with the vehicles?', type: 'odd_one', data: {} },
    { id: 9, title: 'Step 9: Odd Toy Box Out', subtitle: 'Spot the mismatched playroom item', instructions: 'Which item does NOT belong with playroom toys?', type: 'odd_one', data: {} },
    { id: 10, title: 'Step 10: Logic Shadow Match', subtitle: 'Identify the shadow geometry', instructions: 'If you shine a flashlight on a round ball ⚽, what shape will its shadow be?', type: 'quiz', data: {} }
  ],
  math: [
    { id: 1, title: 'Step 1: Frog Counting', subtitle: 'Count the cute frogs', instructions: 'Count the frogs on the lilypads and select the correct bubble!', type: 'count', data: {} },
    { id: 2, title: 'Step 2: Alien Space Counting', subtitle: 'Space counting quest', instructions: 'Count the cute friendly space aliens 👾!', type: 'count', data: {} },
    { id: 3, title: 'Step 3: Balloon Addition', subtitle: 'Addition math story', instructions: '3 balloons 🎈 plus 4 balloons 🎈 makes how many in total?', type: 'quiz', data: {} },
    { id: 4, title: 'Step 4: Apple Subtraction', subtitle: 'Subtraction math story', instructions: 'If you have 5 fresh apples 🍎 and eat 2 of them, how many are left?', type: 'quiz', data: {} },
    { id: 5, title: 'Step 5: Shapes Corners Match', subtitle: 'Identify shape by corners', instructions: 'Which shape has exactly 3 sides and 3 sharp corners?', type: 'shape_match', data: {} },
    { id: 6, title: 'Step 6: Toy Cars Counting', subtitle: 'Toy room count', instructions: 'How many tiny red cars 🚗 do you see in the lane?', type: 'count', data: {} },
    { id: 7, title: 'Step 7: Dino Eggs Sums', subtitle: 'Addition egg puzzle', instructions: '5 dino eggs 🥚 + 3 dino eggs 🥚 makes how many in total?', type: 'quiz', data: {} },
    { id: 8, title: 'Step 8: Subsea Fish Takeaway', subtitle: 'Takeaway fish subtraction', instructions: '9 shiny fish swimming together, 4 swim away. How many are left?', type: 'quiz', data: {} },
    { id: 9, title: 'Step 9: Shapes Corners Match 2', subtitle: 'Four equal sides match', instructions: 'Which shape has exactly 4 equal sides and 4 square corners?', type: 'shape_match', data: {} },
    { id: 10, title: 'Step 10: Time Clock Challenge', subtitle: 'Read hour hands on the clock', instructions: 'If the short hour-hand points to 3 and the long minute-hand points to 12, what time is it?', type: 'quiz', data: {} }
  ],
  english: [
    { id: 1, title: 'Step 1: Cat Phonics Sound', subtitle: 'Beginning letter sounds', instructions: 'What letter does the word "Cat 🐱" start with?', type: 'quiz', data: {} },
    { id: 2, title: 'Step 2: Spell SUN', subtitle: 'Unscramble spell builder', instructions: 'Click the letters in the correct order to spell SUN ☀️!', type: 'unscramble', data: {} },
    { id: 3, title: 'Step 3: Cold Opposites Match', subtitle: 'Opposites pairings', instructions: 'What is the opposite of the word "HOT ☀️"?', type: 'quiz', data: {} },
    { id: 4, title: 'Step 4: Sight Friend Dog Spelling', subtitle: 'Sight word matching', instructions: 'Which spelling is correct for the buddy that goes "Woof!"?', type: 'quiz', data: {} },
    { id: 5, title: 'Step 5: Spell CAT', subtitle: 'Unscramble spell builder', instructions: 'Unscramble the letters to spell the word CAT 🐱!', type: 'unscramble', data: {} },
    { id: 6, title: 'Step 6: Apple Phonics Sound', subtitle: 'Beginning letter sounds', instructions: 'What letter does the word "Apple 🍎" start with?', type: 'quiz', data: {} },
    { id: 7, title: 'Step 7: Spell RAIN', subtitle: 'Unscramble spell builder', instructions: 'Click the letters in order to spell RAIN 🌧️!', type: 'unscramble', data: {} },
    { id: 8, title: 'Step 8: Happy Opposites Match', subtitle: 'Opposites pairings', instructions: 'What is the opposite of the word "SAD 😢"?', type: 'quiz', data: {} },
    { id: 9, title: 'Step 9: Synonym Hunt Big Finder', subtitle: 'Same meaning synonyms', instructions: 'Which of these words has the SAME meaning as "BIG"?', type: 'quiz', data: {} },
    { id: 10, title: 'Step 10: Grammar Birds Are Singular', subtitle: 'Completing simple sentences', instructions: 'Which word completes this: "The blue birds ___ singing in the trees"?', type: 'quiz', data: {} }
  ],
  gk: [
    { id: 1, title: 'Step 1: Clean Hands Habit', subtitle: 'Healthy living guidelines', instructions: 'When should we wash our hands 🧼 to keep germs away?', type: 'quiz', data: {} },
    { id: 2, title: 'Step 2: Red Light Safety Rules', subtitle: 'Road safety guidelines', instructions: 'What does the RED light 🔴 mean on the traffic signal?', type: 'quiz', data: {} },
    { id: 3, title: 'Step 3: Community Firefighter Helper', subtitle: 'Helpers in our neighborhood', instructions: 'Who drives the big fire truck 🚒 and puts out fires?', type: 'quiz', data: {} },
    { id: 4, title: 'Step 4: Save Planet Water Rules', subtitle: 'Earth protection missions', instructions: 'Which of these actions helps save water and protect our planet? 🌍', type: 'quiz', data: {} },
    { id: 5, title: 'Step 5: Nocturnal Owl Awake Night', subtitle: 'Habitats of creatures', instructions: 'Which animal is awake at night (nocturnal) and sleeps in the day?', type: 'quiz', data: {} },
    { id: 6, title: 'Step 6: Apple Tree Source Science', subtitle: 'Where our foods grow', instructions: 'Where do yummy apples 🍎 grow?', type: 'quiz', data: {} },
    { id: 7, title: 'Step 7: Blue Planet Earth Science', subtitle: 'Planets of solar system', instructions: 'Which beautiful planet do we live on?', type: 'quiz', data: {} },
    { id: 8, title: 'Step 8: Sight Eyes Senses Anatomy', subtitle: 'Our amazing five senses', instructions: 'Which of our five senses do we use to see rainbows?', type: 'quiz', data: {} },
    { id: 9, title: 'Step 9: Winter Season Wool Weather', subtitle: 'Weather and clothing', instructions: 'In which season do we wear heavy wool coats and play in snow?', type: 'quiz', data: {} },
    { id: 10, title: 'Step 10: Community Library Books', subtitle: 'Neighborhood knowledge centers', instructions: 'Where do we go to read quiet books and borrow them?', type: 'quiz', data: {} }
  ],
  interpersonal: [
    { id: 1, title: 'Step 1: Kindness Sharing Candies', subtitle: 'Empathy and sharing', instructions: 'You have 2 candies and see a sad classmate. What is kindest? 🍬', type: 'quiz', data: {} },
    { id: 2, title: 'Step 2: Listening Ears Respect', subtitle: 'Respectful conversations', instructions: 'When your teacher or parents are talking, what is best?', type: 'quiz', data: {} },
    { id: 3, title: 'Step 3: Friendly Blocks Team Clean', subtitle: 'Cooperation and teamwork', instructions: 'Your classmate is struggling to clean blocks. What do you say? 🤝', type: 'quiz', data: {} },
    { id: 4, title: 'Step 4: Greetings Smile New Friend', subtitle: 'Polite introductory manners', instructions: 'When you meet a new student at school, what is polite?', type: 'quiz', data: {} },
    { id: 5, title: 'Step 5: Spell PLEASE Magic Words', subtitle: 'Polite vocabulary', instructions: 'Unscramble the letters to build the magic polite word: PLEASE! 🙏', type: 'unscramble', data: {} },
    { id: 6, title: 'Step 6: Crayon Share Borrowing', subtitle: 'Generosity and sharing', instructions: 'If a friend asks nicely to borrow your green crayon, what do you say?', type: 'quiz', data: {} },
    { id: 7, title: 'Step 7: Helping Home Clean Tasks', subtitle: 'Helping family members', instructions: 'What is the best way to help your family keep the house tidy?', type: 'quiz', data: {} },
    { id: 8, title: 'Step 8: Good Habits Bedtime Brush', subtitle: 'Healthy teeth habits', instructions: 'What should we do before going to sleep to keep our teeth healthy?', type: 'quiz', data: {} },
    { id: 9, title: 'Step 9: Conflict Toy Train Share', subtitle: 'Friendly conflict solutions', instructions: 'If you and your friend both want to play with the same toy train, what is best?', type: 'quiz', data: {} },
    { id: 10, title: 'Step 10: Empathy Alone Sit Lunch', subtitle: 'Inclusion and empathy', instructions: 'You see a new student sitting alone at lunch. What do you do?', type: 'quiz', data: {} }
  ]
};

interface ScratchProgrammingAcademyProps {
  forceOpen?: boolean;
  onBack?: () => void;
}

export const ScratchProgrammingAcademy: React.FC<ScratchProgrammingAcademyProps> = ({ 
  forceOpen, 
  onBack 
}) => {
  const { isMuted, toggleMute } = useSound();
  const [academyOpen, setAcademyOpen] = useState(forceOpen || false);
  const [activeCategory, setActiveCategory] = useState<ExplorerCategory | null>(null);
  const [activeLevel, setActiveLevel] = useState<ActivityLevel | null>(null);
  const [levelCompleted, setLevelCompleted] = useState(false);
  const [starsAwarded, setStarsAwarded] = useState(0);

  // Temporary Toggle for Explorer Diplomas & Certificates
  const showCertificates = false;

  // Student Profile customizations
  const [userName, setUserName] = useState<string>(() => {
    return localStorage.getItem('brain_arena_student_name') || 'Champion';
  });
  const [selectedMascot, setSelectedMascot] = useState<string>(() => {
    return localStorage.getItem('brain_arena_student_mascot') || '🦖 Tiny Rex';
  });
  const [studentTitle, setStudentTitle] = useState<string>('Star Explorer Cadet');

  // Daily Challenge status
  const [dailySolved, setDailySolved] = useState<boolean>(() => {
    return localStorage.getItem('brain_arena_daily_solved') === 'true';
  });
  const [selectedDailyOption, setSelectedDailyOption] = useState<number | null>(null);
  const [dailyFeedback, setDailyFeedback] = useState<string>('');

  // Local game states
  const [sizeSortedList, setSizeSortedList] = useState<string[]>([]);
  const [unscrambleList, setUnscrambleList] = useState<string[]>([]);
  const [sessionQuestions, setSessionQuestions] = useState<Record<number, any>>({});
  
  // Completed levels tracking (persistent!)
  const [completedLevels, setCompletedLevels] = useState<Record<string, number[]>>(() => {
    try {
      const saved = localStorage.getItem('brain_arena_explorer_progress');
      return saved ? JSON.parse(saved) : { logic: [], math: [], english: [], gk: [], interpersonal: [] };
    } catch {
      return { logic: [], math: [], english: [], gk: [], interpersonal: [] };
    }
  });

  // Keep progress synchronized with Local Storage
  useEffect(() => {
    localStorage.setItem('brain_arena_explorer_progress', JSON.stringify(completedLevels));
  }, [completedLevels]);

  const [selectedDifficulty, setSelectedDifficulty] = useState<'easy' | 'medium' | 'hard'>(() => {
    return (localStorage.getItem('brain_arena_selected_difficulty') as 'easy' | 'medium' | 'hard') || 'easy';
  });

  useEffect(() => {
    localStorage.setItem('brain_arena_selected_difficulty', selectedDifficulty);
  }, [selectedDifficulty]);

  // Gamification States
  const [spentCoins, setSpentCoins] = useState<number>(() => {
    return Number(localStorage.getItem('brain_arena_spent_coins')) || 0;
  });
  const [streakDays, setStreakDays] = useState<number>(() => {
    return Number(localStorage.getItem('brain_arena_streak_days')) || 5;
  });
  const [checkedInToday, setCheckedInToday] = useState<boolean>(() => {
    return localStorage.getItem('brain_arena_checked_in') === 'true';
  });
  const [unlockedAccessories, setUnlockedAccessories] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('brain_arena_unlocked_accessories');
      return saved ? JSON.parse(saved) : ['none'];
    } catch {
      return ['none'];
    }
  });
  const [equippedAccessory, setEquippedAccessory] = useState<string>(() => {
    return localStorage.getItem('brain_arena_equipped_accessory') || 'none';
  });
  const [claimedMissions, setClaimedMissions] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('brain_arena_claimed_missions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [completedBosses, setCompletedBosses] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('brain_arena_completed_bosses');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [openedChests, setOpenedChests] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('brain_arena_opened_chests');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modal State for Opening Chest / Boss Battle / Certificate view
  const [chestModal, setChestModal] = useState<{ isOpen: boolean; id: 'wooden' | 'silver' | 'golden' | null; rewards: string }>({ isOpen: false, id: null, rewards: '' });
  const [activeBoss, setActiveBoss] = useState<{ isOpen: boolean; categoryId: string; bossName: string; bossEmoji: string; question: string; options: string[]; correct: string; dialog: string } | null>(null);
  const [selectedBossOption, setSelectedBossOption] = useState<string | null>(null);
  const [bossFeedback, setBossFeedback] = useState<string>('');
  const [activeCertificate, setActiveCertificate] = useState<{ isOpen: boolean; title: string; subtitle: string; levelText: string } | null>(null);

  useEffect(() => {
    localStorage.setItem('brain_arena_spent_coins', String(spentCoins));
  }, [spentCoins]);
  useEffect(() => {
    localStorage.setItem('brain_arena_streak_days', String(streakDays));
  }, [streakDays]);
  useEffect(() => {
    localStorage.setItem('brain_arena_checked_in', String(checkedInToday));
  }, [checkedInToday]);
  useEffect(() => {
    localStorage.setItem('brain_arena_unlocked_accessories', JSON.stringify(unlockedAccessories));
  }, [unlockedAccessories]);
  useEffect(() => {
    localStorage.setItem('brain_arena_equipped_accessory', equippedAccessory);
  }, [equippedAccessory]);
  useEffect(() => {
    localStorage.setItem('brain_arena_claimed_missions', JSON.stringify(claimedMissions));
  }, [claimedMissions]);
  useEffect(() => {
    localStorage.setItem('brain_arena_completed_bosses', JSON.stringify(completedBosses));
  }, [completedBosses]);
  useEffect(() => {
    localStorage.setItem('brain_arena_opened_chests', JSON.stringify(openedChests));
  }, [openedChests]);

  const handleStartLearning = (category: ExplorerCategory) => {
    playSynthSound('click');
    setActiveCategory(category);
    setActiveLevel(null);
    setLevelCompleted(false);

    // Generate fresh session questions using our adaptive difficulty utility
    const catId = category.id;
    const bank = QUESTION_BANKS[catId];
    if (bank) {
      const adaptiveQuestions = generateAdaptiveSession(bank, {
        easyPercent: 30,
        mediumPercent: 40,
        hardPercent: 30,
        totalQuestions: 10
      });

      const generated: Record<number, any> = {};
      adaptiveQuestions.forEach((q, index) => {
        generated[index + 1] = q;
      });

      setSessionQuestions(generated);
    }
  };

  const handleBackToMain = () => {
    playSynthSound('click');
    setActiveCategory(null);
    setActiveLevel(null);
  };

  const handleSelectLevel = (level: ActivityLevel) => {
    playSynthSound('jump');
    setLevelCompleted(false);
    setSizeSortedList([]);
    setUnscrambleList([]);

    const q = sessionQuestions[level.id];
    if (q) {
      setActiveLevel({
        ...level,
        title: q.title || level.title,
        subtitle: q.subtitle || level.subtitle,
        instructions: q.instructions || level.instructions,
        type: q.type || level.type,
        data: q.data || level.data
      });
    } else {
      setActiveLevel(level);
    }
  };

  const checkAnswer = (selectedOption: any) => {
    if (!activeLevel) return;
    
    let isCorrect = false;
    if (activeLevel.type === 'shape_match') {
      isCorrect = selectedOption.isCorrect === true;
    } else if (activeLevel.type === 'quiz' || activeLevel.type === 'pattern' || activeLevel.type === 'count') {
      isCorrect = selectedOption === activeLevel.data.correct;
    }

    if (isCorrect) {
      handleSuccess();
    } else {
      playSynthSound('drum');
    }
  };

  const handleOddItemClick = (item: any) => {
    if (item.isOdd) {
      handleSuccess();
    } else {
      playSynthSound('drum');
    }
  };

  const handleSizeItemClick = (id: string) => {
    if (!activeLevel) return;
    playSynthSound('pop');
    
    const newList = [...sizeSortedList, id];
    setSizeSortedList(newList);

    if (newList.length === 3) {
      const isCorrectOrder = 
        newList[0] === 'ant' && 
        newList[1] === 'cat' && 
        newList[2] === 'elephant';
        
      if (isCorrectOrder) {
        handleSuccess();
      } else {
        playSynthSound('drum');
        setSizeSortedList([]); // Reset
      }
    }
  };

  const handleLetterClick = (letter: string, index: number) => {
    if (!activeLevel) return;
    playSynthSound('pop');

    const newList = [...unscrambleList, letter];
    setUnscrambleList(newList);

    if (newList.length === activeLevel.data.word.length) {
      const builtWord = newList.join('');
      if (builtWord === activeLevel.data.word) {
        handleSuccess();
      } else {
        playSynthSound('drum');
        setUnscrambleList([]); // Reset
      }
    }
  };

  const handleSuccess = () => {
    if (!activeLevel || !activeCategory) return;
    const catId = activeCategory.id;
    
    playSynthSound('success');
    setStarsAwarded(3);
    setLevelCompleted(true);

    const currentCompleted = completedLevels[catId] || [];
    if (!currentCompleted.includes(activeLevel.id)) {
      setCompletedLevels(prev => ({
        ...prev,
        [catId]: [...currentCompleted, activeLevel.id]
      }));
    }

    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 }
    });
  };

  const handleNextLevel = () => {
    if (!activeCategory || !activeLevel) return;
    const catId = activeCategory.id;
    const levels = LEVEL_ACTIVITIES[catId];
    const nextIdx = levels.findIndex(l => l.id === activeLevel.id) + 1;

    if (nextIdx < levels.length) {
      handleSelectLevel(levels[nextIdx]);
    } else {
      playSynthSound('levelUp');
      setActiveLevel(null);
    }
  };

  const handleSolveDaily = (idx: number) => {
    if (dailySolved) return;
    setSelectedDailyOption(idx);
    if (idx === 1) { // option 2 is correct
      playSynthSound('success');
      setDailySolved(true);
      localStorage.setItem('brain_arena_daily_solved', 'true');
      setDailyFeedback('⭐ Brilliant! Sharing Toys with Friends earns you +50 Explorer XP!');
      confetti({
        particleCount: 40,
        spread: 40,
        origin: { y: 0.8 }
      });
    } else {
      playSynthSound('drum');
      setDailyFeedback('❌ Try again! Think about what action makes everyone feel happy and friendly.');
    }
  };

  const handleUpdateName = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setUserName(name);
    localStorage.setItem('brain_arena_student_name', name);
  };

  const handleSelectMascot = (m: string) => {
    playSynthSound('click');
    setSelectedMascot(m);
    localStorage.setItem('brain_arena_student_mascot', m);
  };

  // Gamification Handlers
  const handleClaimMission = (missionId: string) => {
    if (claimedMissions.includes(missionId)) return;
    playSynthSound('success');
    setClaimedMissions(prev => [...prev, missionId]);
    confetti({ particleCount: 50, spread: 40 });
  };

  const handleCheckIn = () => {
    if (checkedInToday) return;
    playSynthSound('levelUp');
    setCheckedInToday(true);
    setStreakDays(prev => prev + 1);
    confetti({ particleCount: 60, spread: 50 });
  };

  const handleBuyAccessory = (accessoryId: string, price: number) => {
    if (unlockedAccessories.includes(accessoryId)) {
      setEquippedAccessory(accessoryId);
      playSynthSound('pop');
      return;
    }
    if (totalCoins < price) {
      playSynthSound('drum');
      return;
    }
    playSynthSound('success');
    setSpentCoins(prev => prev + price);
    setUnlockedAccessories(prev => [...prev, accessoryId]);
    setEquippedAccessory(accessoryId);
    confetti({ particleCount: 40, spread: 30 });
  };

  const handleOpenChest = (chestId: 'wooden' | 'silver' | 'golden') => {
    if (openedChests.includes(chestId)) return;
    
    let requiredLevels = 3;
    let coinsGift = 30;
    let xpGift = 20;
    if (chestId === 'silver') {
      requiredLevels = 8;
      coinsGift = 75;
      xpGift = 50;
    } else if (chestId === 'golden') {
      requiredLevels = 15;
      coinsGift = 150;
      xpGift = 100;
    }

    if (totalCompleted < requiredLevels) {
      playSynthSound('drum');
      return;
    }

    playSynthSound('levelUp');
    setOpenedChests(prev => [...prev, chestId]);
    setChestModal({
      isOpen: true,
      id: chestId,
      rewards: `✨ YOU FOUND: +${coinsGift} Coins & +${xpGift} XP! ✨`
    });
    confetti({ particleCount: 100, spread: 80 });
  };

  const handleStartBoss = (catId: string) => {
    playSynthSound('jump');
    const bosses: Record<string, any> = {
      logic: {
        bossName: "Pattern Golem 👾",
        bossEmoji: "👾",
        dialog: "Halt, tiny explorer! To complete Logic Island, solve my ultimate visual sequence pattern!",
        question: "What sequence pattern completes '🍎 🍌 🍎 🍌'?",
        options: ["🍎", "🍌", "🍇", "🍊"],
        correct: "🍎"
      },
      math: {
        bossName: "Number Dragon 🐉",
        bossEmoji: "🐉",
        dialog: "ROAR! I am the keeper of Math Mountain! Can you count the corners of a triangle?",
        question: "How many corners does a glowing magic triangle have?",
        options: ["2 Corners", "3 Corners", "4 Corners", "5 Corners"],
        correct: "3 Corners"
      },
      english: {
        bossName: "Spell Spider 🕷️",
        bossEmoji: "🕷️",
        dialog: "Hiss! Let's weave some antonym magic! What is the exact opposite of the word UP?",
        question: "What is the opposite word of UP?",
        options: ["HIGH 🎈", "LEFT ⬅️", "DOWN ⬇️", "RIGHT ➡️"],
        correct: "DOWN ⬇️"
      },
      gk: {
        bossName: "Trivia Titan 🗿",
        bossEmoji: "🗿",
        dialog: "I am as solid as the ancient Earth. Prove your worldly wisdom with this question!",
        question: "Which of the following community helpers puts out fires?",
        options: ["Doctor 🩺", "Firefighter 🧑‍🚒", "Chef 🧑‍🍳", "Teacher 🧑‍🏫"],
        correct: "Firefighter 🧑‍🚒"
      },
      interpersonal: {
        bossName: "Empathy King 👑",
        bossEmoji: "👑",
        dialog: "Welcome to Friendship Village! Show your kind heart: If your classmate drops their pencils, what is the best thing to do?",
        question: "What do you do if your classmate drops their pencils?",
        options: ["Laugh out loud 😂", "Point and yell 👈", "Help them pick them up together! 🤝❤️", "Step on the pencils 👢"],
        correct: "Help them pick them up together! 🤝❤️"
      }
    };

    const boss = bosses[catId];
    if (boss) {
      setActiveBoss({
        isOpen: true,
        categoryId: catId,
        ...boss
      });
      setSelectedBossOption(null);
      setBossFeedback('');
    }
  };

  const handleSolveBoss = (option: string) => {
    if (!activeBoss) return;
    setSelectedBossOption(option);
    if (option === activeBoss.correct) {
      playSynthSound('success');
      setBossFeedback(`⭐ Incredible victory! You defeated ${activeBoss.bossName}! You earned +100 XP and +50 Coins!`);
      if (!completedBosses.includes(activeBoss.categoryId)) {
        setCompletedBosses(prev => [...prev, activeBoss.categoryId]);
      }
      confetti({ particleCount: 120, spread: 90 });
    } else {
      playSynthSound('drum');
      setBossFeedback(`❌ Oops! That's not correct. Try again, the boss is waiting!`);
    }
  };

  // Stats calculators
  const completedLists = Object.values(completedLevels) as number[][];
  const totalCompleted: number = completedLists.reduce((acc: number, curr: number[]) => acc + (curr ? curr.length : 0), 0);
  
  const easyLevelsCompleted: number = completedLists.reduce((acc: number, curr: number[]) => {
    return acc + (curr ? curr.filter(id => id === 1 || id === 2).length : 0);
  }, 0);

  const mediumLevelsCompleted: number = completedLists.reduce((acc: number, curr: number[]) => {
    return acc + (curr ? curr.filter(id => id === 3).length : 0);
  }, 0);

  const hardLevelsCompleted: number = completedLists.reduce((acc: number, curr: number[]) => {
    return acc + (curr ? curr.filter(id => id === 4).length : 0);
  }, 0);

  const dailyBonusXP = dailySolved ? 50 : 0;
  
  // Dynamic progression XP: Easy +10 XP, Medium +20 XP, Hard +40 XP, Boss +100 XP, claimed weekly missions +50 XP, opened chest +50 XP
  const totalXP = (easyLevelsCompleted * 10) + (mediumLevelsCompleted * 20) + (hardLevelsCompleted * 40) + (completedBosses.length * 100) + dailyBonusXP + (claimedMissions.length * 50) + (openedChests.length * 50);
  const totalStars = totalCompleted * 3;

  const baseCoins = 100;
  const chestCoinsEarned = (openedChests.includes('wooden') ? 30 : 0) + 
                          (openedChests.includes('silver') ? 75 : 0) + 
                          (openedChests.includes('golden') ? 150 : 0);
  
  const totalCoins = baseCoins + (easyLevelsCompleted * 15) + (mediumLevelsCompleted * 25) + (hardLevelsCompleted * 45) + (completedBosses.length * 50) + (dailySolved ? 30 : 0) + (claimedMissions.length * 25) + chestCoinsEarned - spentCoins;

  const overallCompletedPct = Math.min(100, Math.round((totalCompleted / 20) * 100));

  const badgesCount = [
    (completedLevels['logic']?.length || 0) >= 2,
    (completedLevels['math']?.length || 0) >= 2,
    (completedLevels['english']?.length || 0) >= 2,
    (completedLevels['gk']?.length || 0) >= 2,
    (completedLevels['interpersonal']?.length || 0) >= 2,
    hardLevelsCompleted >= 3,
    completedBosses.length >= 1,
    streakDays >= 7
  ].filter(Boolean).length;
  
  // Calculate level progress
  const currentLevelNum = Math.floor(totalXP / 300) + 1;
  const nextLevelXPThreshold = currentLevelNum * 300;
  const prevLevelXPThreshold = (currentLevelNum - 1) * 300;
  const xpInCurrentLevel = totalXP - prevLevelXPThreshold;
  const levelProgressPct = Math.min(100, Math.round((xpInCurrentLevel / 300) * 100));

  // Auto update title based on achievements
  useEffect(() => {
    if (totalCompleted >= 15) {
      setStudentTitle('Legendary Mind Champion 👑');
    } else if (totalCompleted >= 8) {
      setStudentTitle('Super Brain Cadet 🌟');
    } else if (totalCompleted >= 3) {
      setStudentTitle('Active Learner 🧭');
    } else {
      setStudentTitle('Star Explorer Cadet 🚀');
    }
  }, [totalCompleted]);

  // Find dynamic category recommendation
  const getContinueCategory = () => {
    for (const cat of EXPLORER_CATEGORIES) {
      const completed = completedLevels[cat.id]?.length || 0;
      if (completed < 4) {
        return cat;
      }
    }
    return EXPLORER_CATEGORIES[0];
  };

  const recommendedCat = getContinueCategory();

  return (
    <div className="bg-[#f8fafc] min-h-screen text-slate-800 flex flex-col font-sans select-none antialiased">
      
      {/* 1. Header HUD */}
      <header className="bg-gradient-to-r from-purple-800 via-indigo-850 to-indigo-950 text-white px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg select-none border-b border-purple-500/25 sticky top-0 z-[100] backdrop-blur-md">
        <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
          <button 
            onClick={() => { playSynthSound('click'); onBack ? onBack() : setAcademyOpen(false); }}
            className="flex items-center justify-center w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 transition-all cursor-pointer outline-none border border-white/15"
            title="Go back to landing page"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.5px]" />
          </button>
          
          <div className="text-left flex-1 sm:flex-none">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase text-purple-200 bg-purple-900/40 px-2.5 py-0.5 rounded-full border border-purple-400/30">
                Explorer Studio
              </span>
              <span className="text-[10px] font-black uppercase text-amber-300 bg-amber-950/40 px-2.5 py-0.5 rounded-full border border-amber-300/30">
                Primary Classes 1–2
              </span>
            </div>
            <h1 className="text-lg sm:text-2xl font-display font-black text-white mt-1 tracking-tight">
              Brain Arena Explorer
            </h1>
          </div>
        </div>

        {/* Global Progress Indicators */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2 bg-white/10 border border-white/10 px-3.5 py-1.5 rounded-2xl shadow-inner">
            <span className="text-lg select-none">👑</span>
            <div className="text-left">
              <span className="text-[9px] font-sans font-extrabold text-purple-200 block -mb-0.5 uppercase">LEVEL</span>
              <span className="text-xs sm:text-sm font-sans font-black text-white">Lvl {currentLevelNum}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-white/10 border border-white/10 px-3.5 py-1.5 rounded-2xl shadow-inner animate-pulse">
            <span className="text-lg select-none">🏆</span>
            <div className="text-left">
              <span className="text-[9px] font-sans font-extrabold text-purple-200 block -mb-0.5 uppercase">EXPLORER XP</span>
              <span className="text-xs sm:text-sm font-sans font-black text-purple-100">{totalXP} XP</span>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-white/10 border border-white/10 px-3.5 py-1.5 rounded-2xl shadow-inner">
            <span className="text-lg select-none">🪙</span>
            <div className="text-left">
              <span className="text-[9px] font-sans font-extrabold text-purple-200 block -mb-0.5 uppercase">COINS</span>
              <span className="text-xs sm:text-sm font-sans font-black text-yellow-300 font-mono">{totalCoins}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-white/10 border border-white/10 px-3.5 py-1.5 rounded-2xl shadow-inner">
            <span className="text-lg select-none">⭐</span>
            <div className="text-left">
              <span className="text-[9px] font-sans font-extrabold text-purple-200 block -mb-0.5 uppercase">STARS WON</span>
              <span className="text-xs sm:text-sm font-sans font-black text-amber-300">{totalStars}/60</span>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              toggleMute();
              if (isMuted) {
                setTimeout(() => {
                  try { playSynthSound('click'); } catch (e) {}
                }, 50);
              }
            }}
            className="flex items-center justify-center bg-white/15 hover:bg-white/25 border border-white/15 px-3.5 py-2.5 rounded-2xl shadow-inner transition-all cursor-pointer text-white"
            title={isMuted ? "Unmute sounds" : "Mute sounds"}
            aria-label={isMuted ? "Unmute sounds" : "Mute sounds"}
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5 text-rose-300 animate-pulse" />
            ) : (
              <Volume2 className="w-5 h-5 text-purple-200" />
            )}
          </motion.button>
        </div>
      </header>

      {/* 2. Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <AnimatePresence mode="wait">
          {!activeCategory ? (
            
            /* ========================================================== */
            /* VIEW 1: COMPLETE EXPLORER PLATFORM DASHBOARD */
            /* ========================================================== */
            <motion.div
              key="explorer-dashboard"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
            >
              
              {/* Left Column: Explorer Hero, Continue Learning & Categories Grid */}
              <div className="lg:col-span-8 space-y-6 lg:space-y-8 text-left">
                
                {/* Immersive Hero Banner with floating visuals */}
                <div className="bg-gradient-to-r from-purple-800 via-indigo-900 to-[#1e1b4b] text-white rounded-[32px] p-6 sm:p-8 relative overflow-hidden shadow-xl border border-white/10">
                  {/* Glowing background circles */}
                  <div className="absolute top-[-40px] right-[-40px] w-64 h-64 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute bottom-[-50px] left-[10%] w-60 h-60 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
                  
                  {/* Floating elements matching Brain Arena theme */}
                  <div className="absolute top-4 left-[35%] text-2xl animate-bounce" style={{ animationDuration: '3s' }}>⭐</div>
                  <div className="absolute bottom-6 right-[25%] text-2xl animate-pulse">✨</div>
                  <div className="absolute top-10 right-10 text-4xl select-none opacity-40">🧭</div>

                  <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 bg-white/15 backdrop-blur-md rounded-[24px] flex items-center justify-center text-4xl sm:text-5xl shrink-0 border border-white/20 select-none shadow-lg">
                      🧗‍♂️
                    </div>
                    <div>
                      <h2 className="text-xl sm:text-3xl font-display font-black tracking-tight leading-none mb-2">
                        Welcome, {userName}! 🌟
                      </h2>
                      <p className="text-xs sm:text-sm text-purple-100/90 font-sans font-semibold leading-relaxed max-w-xl">
                        Ready to level up your cognitive muscles? Complete interactive game levels on our 5 learning islands to earn Explorer XP, badges, and gold stars!
                      </p>
                    </div>
                  </div>
                </div>

                {/* Continue Learning Hub Box */}
                <div className="bg-indigo-50/50 border-2 border-dashed border-indigo-200 rounded-[28px] p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4 text-left">
                    <span className="text-3xl sm:text-4xl bg-white p-3 rounded-2xl shadow-sm border border-indigo-100 select-none">
                      {recommendedCat.emoji}
                    </span>
                    <div>
                      <span className="text-[10px] font-black uppercase text-indigo-500 bg-indigo-100/50 px-2.5 py-0.5 rounded-full">
                        Recommended Category
                      </span>
                      <h3 className="text-base sm:text-lg font-display font-black text-indigo-950 mt-1">
                        Resume: {recommendedCat.name}
                      </h3>
                      <p className="text-xs text-slate-500 font-bold leading-none mt-0.5">
                        Keep playing to unlock your category completion badge!
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleStartLearning(recommendedCat)}
                    className="bg-indigo-600 hover:bg-indigo-700 active:scale-97 text-white font-display font-black text-xs uppercase tracking-wider px-6 py-3.5 rounded-xl shadow-md cursor-pointer transition-all shrink-0"
                  >
                    Resume Quest ⚡
                  </button>
                </div>

                {/* ========================================================== */}
                {/* EXPLORER DIFFICULTY LEVELS SECTION */}
                {/* ========================================================== */}
                <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-[#0f0c1b] border border-indigo-500/30 rounded-[32px] p-6 sm:p-8 shadow-xl text-left relative overflow-hidden space-y-6">
                  {/* Glowing background highlights */}
                  <div className="absolute top-[-50px] left-[20%] w-72 h-72 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute bottom-[-50px] right-[10%] w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
                    <div>
                      <span className="text-[10px] font-black uppercase text-purple-300 bg-purple-950/60 px-2.5 py-1 rounded-full border border-purple-500/30">
                        Progression System
                      </span>
                      <h3 className="text-2xl font-display font-black text-white mt-2 tracking-tight">
                        ⚔️ Explorer Levels Path
                      </h3>
                      <p className="text-xs text-slate-300 font-bold leading-normal mt-1 max-w-xl">
                        Unlock new difficulty realms sequentially! Easy opens Medium, and Medium unlocks Hard to claim your legendary Master Badge.
                      </p>
                    </div>

                    {/* Progress indicators above the cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:w-auto w-full">
                      {/* Current Level */}
                      <div className="bg-white/5 border border-white/10 p-3 rounded-2xl text-left">
                        <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider">Current Level</span>
                        <span className="text-sm font-black text-amber-300 block mt-0.5">Lvl {currentLevelNum}</span>
                        <span className="text-[8px] font-bold text-slate-300 truncate block mt-0.5">{studentTitle}</span>
                      </div>

                      {/* XP Earned */}
                      <div className="bg-white/5 border border-white/10 p-3 rounded-2xl text-left">
                        <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider">XP Earned</span>
                        <span className="text-sm font-black text-purple-300 block mt-0.5">{totalXP} XP</span>
                        <span className="text-[8px] font-bold text-slate-300 block mt-0.5">+{dailyBonusXP} XP Daily</span>
                      </div>

                      {/* Badges Collected */}
                      <div className="bg-white/5 border border-white/10 p-3 rounded-2xl text-left">
                        <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider">Badges Won</span>
                        <span className="text-sm font-black text-emerald-300 block mt-0.5">{badgesCount} Badges</span>
                        <span className="text-[8px] font-bold text-slate-300 block mt-0.5">Island Quests</span>
                      </div>

                      {/* Overall Completion Percentage */}
                      <div className="bg-white/5 border border-white/10 p-3 rounded-2xl text-left">
                        <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider">Completion</span>
                        <span className="text-sm font-black text-[#60a5fa] block mt-0.5">{overallCompletedPct}%</span>
                        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mt-1.5">
                          <div className="h-full bg-blue-400" style={{ width: `${overallCompletedPct}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Three Interactive Cards grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 relative z-10">
                    
                    {/* EASY LEVEL CARD */}
                    <motion.div
                      whileHover={{ y: -8, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        playSynthSound('click');
                        setSelectedDifficulty('easy');
                      }}
                      className={`relative rounded-3xl p-5 border-2 flex flex-col justify-between text-left transition-all duration-300 cursor-pointer ${
                        selectedDifficulty === 'easy'
                          ? 'bg-emerald-950/60 border-emerald-500/80 shadow-[0_0_20px_rgba(16,185,129,0.15)] ring-2 ring-emerald-500/30'
                          : 'bg-white/5 border-white/10 hover:border-emerald-500/40 hover:bg-white/10'
                      }`}
                    >
                      {/* Active indicator bar glow */}
                      {selectedDifficulty === 'easy' && (
                        <span className="absolute -top-3 left-6 text-[9px] font-black uppercase tracking-wider bg-emerald-500 text-white px-3 py-1 rounded-full shadow-md animate-pulse">
                          Active Target 🎯
                        </span>
                      )}

                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl p-2.5 bg-emerald-500/15 rounded-xl border border-emerald-500/20">🟢</span>
                          <span className="text-[9px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-500/20">
                            Easy Level
                          </span>
                        </div>

                        <div>
                          <h4 className="text-lg font-display font-black text-white leading-tight">Easy Path</h4>
                          <span className="text-[10px] font-bold text-emerald-400">Recommended for beginners</span>
                        </div>

                        <p className="text-xs text-slate-300 font-bold leading-normal">
                          Start your learning journey with simple and fun activities that build confidence.
                        </p>

                        <div className="space-y-1.5 pt-3.5 border-t border-white/10">
                          <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">Includes:</span>
                          <ul className="space-y-1 text-xs text-slate-300 font-semibold">
                            <li className="flex items-center gap-1.5">
                              <span className="text-emerald-400">✔</span> Basic Logical Reasoning
                            </li>
                            <li className="flex items-center gap-1.5">
                              <span className="text-emerald-400">✔</span> Simple Math
                            </li>
                            <li className="flex items-center gap-1.5">
                              <span className="text-emerald-400">✔</span> Beginner Vocabulary
                            </li>
                            <li className="flex items-center gap-1.5">
                              <span className="text-emerald-400">✔</span> Basic General Knowledge
                            </li>
                            <li className="flex items-center gap-1.5">
                              <span className="text-emerald-400">✔</span> Introductory Interpersonal Skills
                            </li>
                          </ul>
                        </div>
                      </div>

                      <div className="pt-5 space-y-3">
                        <div className="flex items-center justify-between text-[9px] font-black uppercase text-slate-400">
                          <span>Easy Progress</span>
                          <span>{easyLevelsCompleted} / 10 Complete</span>
                        </div>
                        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (easyLevelsCompleted / 10) * 100)}%` }} />
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            playSynthSound('click');
                            setSelectedDifficulty('easy');
                          }}
                          className={`w-full py-3 rounded-xl font-display font-black text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer ${
                            selectedDifficulty === 'easy'
                              ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                              : 'bg-white/10 hover:bg-emerald-500 hover:text-white text-slate-200'
                          }`}
                        >
                          Start Easy
                        </button>
                      </div>
                    </motion.div>

                    {/* MEDIUM LEVEL CARD */}
                    <motion.div
                      whileHover={easyLevelsCompleted >= 5 ? { y: -8, scale: 1.02 } : {}}
                      whileTap={easyLevelsCompleted >= 5 ? { scale: 0.98 } : {}}
                      onClick={() => {
                        if (easyLevelsCompleted >= 5) {
                          playSynthSound('click');
                          setSelectedDifficulty('medium');
                        } else {
                          playSynthSound('drum');
                        }
                      }}
                      className={`relative rounded-3xl p-5 border-2 flex flex-col justify-between text-left transition-all duration-300 cursor-pointer ${
                        easyLevelsCompleted < 5
                          ? 'bg-[#121021]/60 border-white/5 opacity-55'
                          : selectedDifficulty === 'medium'
                            ? 'bg-amber-950/60 border-amber-500/85 shadow-[0_0_20px_rgba(245,158,11,0.15)] ring-2 ring-amber-500/30'
                            : 'bg-white/5 border-white/10 hover:border-amber-500/40 hover:bg-white/10'
                      }`}
                    >
                      {/* Status indicator / Lock Badge */}
                      {easyLevelsCompleted < 5 ? (
                        <div className="absolute top-4 right-4 bg-slate-800/80 text-slate-300 px-3 py-1 rounded-full border border-slate-700 text-[9px] font-black uppercase flex items-center gap-1 z-10">
                          <Lock className="w-3 h-3" /> Locked
                        </div>
                      ) : selectedDifficulty === 'medium' ? (
                        <span className="absolute -top-3 left-6 text-[9px] font-black uppercase tracking-wider bg-amber-500 text-white px-3 py-1 rounded-full shadow-md animate-pulse">
                          Active Target 🎯
                        </span>
                      ) : null}

                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl p-2.5 bg-amber-500/15 rounded-xl border border-amber-500/20">🟡</span>
                          <span className="text-[9px] font-black uppercase tracking-wider text-amber-400 bg-amber-950/40 px-2.5 py-1 rounded-full border border-amber-500/20">
                            Medium Level
                          </span>
                        </div>

                        <div>
                          <h4 className="text-lg font-display font-black text-white leading-tight">Medium Path</h4>
                          <span className="text-[10px] font-bold text-amber-400">Recommended after completing Easy</span>
                        </div>

                        <p className="text-xs text-slate-300 font-bold leading-normal">
                          Challenge yourself with more advanced activities and improve your problem-solving skills.
                        </p>

                        <div className="space-y-1.5 pt-3.5 border-t border-white/10">
                          <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">Includes:</span>
                          <ul className="space-y-1 text-xs text-slate-300 font-semibold">
                            <li className="flex items-center gap-1.5">
                              <span className="text-amber-400">✔</span> Intermediate Reasoning
                            </li>
                            <li className="flex items-center gap-1.5">
                              <span className="text-amber-400">✔</span> Arithmetic Challenges
                            </li>
                            <li className="flex items-center gap-1.5">
                              <span className="text-amber-400">✔</span> Vocabulary Builder
                            </li>
                            <li className="flex items-center gap-1.5">
                              <span className="text-amber-400">✔</span> World Knowledge
                            </li>
                            <li className="flex items-center gap-1.5">
                              <span className="text-amber-400">✔</span> Communication Skills
                            </li>
                          </ul>
                        </div>
                      </div>

                      <div className="pt-5 space-y-3">
                        <div className="flex items-center justify-between text-[9px] font-black uppercase text-slate-400">
                          <span>Medium Progress</span>
                          <span>{mediumLevelsCompleted} / 5 Complete</span>
                        </div>
                        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-500 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (mediumLevelsCompleted / 5) * 100)}%` }} />
                        </div>

                        <button
                          disabled={easyLevelsCompleted < 5}
                          onClick={(e) => {
                            e.stopPropagation();
                            playSynthSound('click');
                            setSelectedDifficulty('medium');
                          }}
                          className={`w-full py-3 rounded-xl font-display font-black text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                            easyLevelsCompleted < 5
                              ? 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/5'
                              : selectedDifficulty === 'medium'
                                ? 'bg-amber-500 hover:bg-amber-600 text-white'
                                : 'bg-white/10 hover:bg-amber-500 hover:text-white text-slate-200'
                          }`}
                        >
                          {easyLevelsCompleted < 5 ? (
                            <>
                              <Lock className="w-3.5 h-3.5" /> Start Medium
                            </>
                          ) : 'Start Medium'}
                        </button>
                        
                        {easyLevelsCompleted < 5 ? (
                          <span className="text-[10px] text-slate-400 font-black block text-center leading-normal">
                            Initially Locked: Unlock only after completing the Easy level.
                          </span>
                        ) : null}
                      </div>
                    </motion.div>

                    {/* HARD LEVEL CARD */}
                    <motion.div
                      whileHover={mediumLevelsCompleted >= 3 ? { y: -8, scale: 1.02 } : {}}
                      whileTap={mediumLevelsCompleted >= 3 ? { scale: 0.98 } : {}}
                      onClick={() => {
                        if (mediumLevelsCompleted >= 3) {
                          playSynthSound('click');
                          setSelectedDifficulty('hard');
                        } else {
                          playSynthSound('drum');
                        }
                      }}
                      className={`relative rounded-3xl p-5 border-2 flex flex-col justify-between text-left transition-all duration-300 cursor-pointer ${
                        mediumLevelsCompleted < 3
                          ? 'bg-[#121021]/60 border-white/5 opacity-55'
                          : selectedDifficulty === 'hard'
                            ? 'bg-rose-950/60 border-rose-500/85 shadow-[0_0_20px_rgba(239,68,68,0.15)] ring-2 ring-rose-500/30'
                            : 'bg-white/5 border-white/10 hover:border-rose-500/40 hover:bg-white/10'
                      }`}
                    >
                      {/* Status indicator / Lock Badge */}
                      {mediumLevelsCompleted < 3 ? (
                        <div className="absolute top-4 right-4 bg-slate-800/80 text-slate-300 px-3 py-1 rounded-full border border-slate-700 text-[9px] font-black uppercase flex items-center gap-1 z-10">
                          <Lock className="w-3 h-3" /> Locked
                        </div>
                      ) : selectedDifficulty === 'hard' ? (
                        <span className="absolute -top-3 left-6 text-[9px] font-black uppercase tracking-wider bg-rose-500 text-white px-3 py-1 rounded-full shadow-md animate-pulse">
                          Active Target 🎯
                        </span>
                      ) : null}

                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl p-2.5 bg-rose-500/15 rounded-xl border border-rose-500/20">🔴</span>
                          <span className="text-[9px] font-black uppercase tracking-wider text-rose-400 bg-rose-950/40 px-2.5 py-1 rounded-full border border-rose-500/20">
                            Hard Level
                          </span>
                        </div>

                        <div>
                          <h4 className="text-lg font-display font-black text-white leading-tight">Hard Path</h4>
                          <span className="text-[10px] font-bold text-rose-400">Recommended for advanced learners</span>
                        </div>

                        <p className="text-xs text-slate-300 font-bold leading-normal">
                          Master all your skills with challenging games, puzzles, and quizzes.
                        </p>

                        <div className="space-y-1.5 pt-3.5 border-t border-white/10">
                          <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">Includes:</span>
                          <ul className="space-y-1 text-xs text-slate-300 font-semibold">
                            <li className="flex items-center gap-1.5">
                              <span className="text-rose-400">✔</span> Advanced Reasoning
                            </li>
                            <li className="flex items-center gap-1.5">
                              <span className="text-rose-400">✔</span> Complex Math Challenges
                            </li>
                            <li className="flex items-center gap-1.5">
                              <span className="text-rose-400">✔</span> Advanced Vocabulary
                            </li>
                            <li className="flex items-center gap-1.5">
                              <span className="text-rose-400">✔</span> Comprehensive GK
                            </li>
                            <li className="flex items-center gap-1.5">
                              <span className="text-rose-400">✔</span> Leadership & Decision Making
                            </li>
                          </ul>
                        </div>
                      </div>

                      <div className="pt-5 space-y-3">
                        <div className="flex items-center justify-between text-[9px] font-black uppercase text-slate-400">
                          <span>Hard Progress</span>
                          <span>{hardLevelsCompleted} / 5 Complete</span>
                        </div>
                        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-rose-500 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (hardLevelsCompleted / 5) * 100)}%` }} />
                        </div>

                        <button
                          disabled={mediumLevelsCompleted < 3}
                          onClick={(e) => {
                            e.stopPropagation();
                            playSynthSound('click');
                            setSelectedDifficulty('hard');
                          }}
                          className={`w-full py-3 rounded-xl font-display font-black text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                            mediumLevelsCompleted < 3
                              ? 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/5'
                              : selectedDifficulty === 'hard'
                                ? 'bg-rose-500 hover:bg-rose-600 text-white'
                                : 'bg-white/10 hover:bg-rose-500 hover:text-white text-slate-200'
                          }`}
                        >
                          {mediumLevelsCompleted < 3 ? (
                            <>
                              <Lock className="w-3.5 h-3.5" /> Start Hard
                            </>
                          ) : 'Start Hard'}
                        </button>
                        
                        {mediumLevelsCompleted < 3 ? (
                          <span className="text-[10px] text-slate-400 font-black block text-center leading-normal">
                            Initially Locked: Unlock only after completing the Medium level.
                          </span>
                        ) : null}
                      </div>
                    </motion.div>

                  </div>
                </div>

                {/* Adventure World Map Section */}
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                    <div>
                      <h3 className="text-xl font-display font-black text-slate-900 tracking-tight flex items-center gap-2">
                        🗺️ Adventure World Map
                      </h3>
                      <p className="text-xs text-slate-500 font-bold leading-normal">
                        Journey through our 5 cognitive worlds! Defeat bosses to unlock new lands.
                      </p>
                    </div>
                    <span className="text-xs font-black uppercase tracking-wider text-[#4f46e5] bg-[#e0e7ff] px-3 py-1 rounded-full border border-indigo-200 self-start sm:self-auto">
                      Focus Mode: {selectedDifficulty}
                    </span>
                  </div>

                  {/* World Trail Layout */}
                  <div className="relative space-y-8">
                    {EXPLORER_CATEGORIES.map((cat, idx) => {
                      const completedCount = completedLevels[cat.id]?.length || 0;
                      const progressPct = Math.min(100, Math.round((completedCount / 4) * 100));
                      
                      const worldMeta = {
                        logic: { name: 'Logic Island 🏝️', emoji: '🏝️', desc: 'Solve logical sequence patterns, size sorting, and riddles!', color: 'from-blue-500 to-indigo-600 border-blue-200 text-blue-700 bg-blue-50' },
                        math: { name: 'Math Mountain 🏔️', emoji: '🏔️', desc: 'Balloon additions, frog counting, and magic shapes!', color: 'from-pink-500 to-rose-600 border-pink-200 text-pink-700 bg-pink-50' },
                        english: { name: 'Word Forest 📚', emoji: '📚', desc: 'Anagram letter sounds, builders, and word opposites!', color: 'from-emerald-500 to-teal-600 border-emerald-200 text-emerald-700 bg-emerald-50' },
                        gk: { name: 'Discovery Planet 🌍', emoji: '🌍', desc: 'Explore healthy living, community heroes, and earth!', color: 'from-cyan-500 to-teal-600 border-cyan-200 text-cyan-700 bg-cyan-50' },
                        interpersonal: { name: 'Friendship Village 🤝', emoji: '🤝', desc: 'Cooperation, active listening, sharing, and teamwork!', color: 'from-amber-500 to-orange-600 border-amber-200 text-amber-700 bg-amber-50' },
                      }[cat.id] || { name: cat.name, emoji: cat.emoji, desc: cat.description, color: 'from-indigo-500 to-purple-600 border-indigo-200 text-indigo-700 bg-indigo-50' };

                      // Sequential unlock rules: Logic is unlocked by default. Subsequent islands require at least 1 completed level of the previous island.
                      const isUnlocked = idx === 0 || (() => {
                        const prevCatId = EXPLORER_CATEGORIES[idx - 1].id;
                        return (completedLevels[prevCatId]?.length || 0) >= 1 || completedBosses.includes(prevCatId);
                      })();

                      const isBossBeaten = completedBosses.includes(cat.id);
                      const isBossReady = completedCount >= 2 && !isBossBeaten;

                      // Category XP = completed levels * difficulty reward + boss reward
                      const easyCount = completedLevels[cat.id]?.filter(id => id <= 2).length || 0;
                      const medCount = completedLevels[cat.id]?.filter(id => id === 3).length || 0;
                      const hardCount = completedLevels[cat.id]?.filter(id => id === 4).length || 0;
                      const worldXpEarned = (easyCount * 10) + (medCount * 20) + (hardCount * 40) + (isBossBeaten ? 100 : 0);

                      return (
                        <div key={cat.id} className="relative">
                          {/* Visual Connecter Line to next node */}
                          {idx < EXPLORER_CATEGORIES.length - 1 && (
                            <div className="absolute left-[32px] top-full h-10 w-1 border-l-4 border-dashed border-indigo-200 -z-0 -mt-2 -mb-2" />
                          )}

                          <motion.div
                            whileHover={isUnlocked ? { scale: 1.01, y: -2 } : {}}
                            className={`relative bg-white border rounded-[28px] p-5 shadow-sm transition-all duration-300 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 z-10 ${
                              isUnlocked 
                                ? 'border-slate-200 hover:border-indigo-400' 
                                : 'border-slate-100 opacity-60 bg-slate-50/50'
                            }`}
                          >
                            <div className="flex items-start sm:items-center gap-4 text-left flex-1">
                              {/* Glowing Avatar Node */}
                              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-md border ${
                                isUnlocked ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-indigo-400' : 'bg-slate-200 text-slate-400 border-slate-300'
                              } shrink-0 select-none`}>
                                {isUnlocked ? worldMeta.emoji : '🔒'}
                              </div>

                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="text-lg font-display font-black text-slate-900 leading-none">
                                    {worldMeta.name}
                                  </h4>
                                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${
                                    isBossBeaten 
                                      ? 'bg-amber-100 text-amber-700 border-amber-300' 
                                      : completedCount === 4
                                        ? 'bg-emerald-100 text-emerald-700 border-emerald-300'
                                        : isUnlocked 
                                          ? 'bg-indigo-50 text-indigo-700 border-indigo-200' 
                                          : 'bg-slate-100 text-slate-400 border-slate-200'
                                  }`}>
                                    {isBossBeaten ? '👑 World Cleared!' : completedCount === 4 ? '✨ Perfect!' : isUnlocked ? '⚔️ Active' : '🔒 Locked'}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-500 font-bold leading-normal">
                                  {worldMeta.desc}
                                </p>
                                <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400">
                                  <span>{completedCount} / 4 Games Solved</span>
                                  <span>•</span>
                                  <span className="text-purple-600 font-extrabold">{worldXpEarned} XP Earned</span>
                                </div>
                              </div>
                            </div>

                            {/* Progression & Actions */}
                            <div className="w-full md:w-auto flex flex-row md:flex-col items-center md:items-end justify-between gap-4 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                              <div className="text-left md:text-right w-1/2 md:w-auto">
                                <span className="text-[9px] font-black uppercase text-slate-400 block mb-1">World Completion</span>
                                <div className="flex items-center gap-2">
                                  <div className="w-24 bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-150">
                                    <div 
                                      className="h-full bg-indigo-500 rounded-full transition-all duration-500" 
                                      style={{ width: `${progressPct}%` }}
                                    />
                                  </div>
                                  <span className="text-xs font-black text-slate-800 font-mono">{progressPct}%</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                {/* Boss Portal Button */}
                                {isUnlocked && (
                                  <div className="flex items-center gap-1.5">
                                    {isBossBeaten ? (
                                      <span className="text-xs font-black text-amber-600 flex items-center gap-1 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
                                        🎖️ Boss Slain
                                      </span>
                                    ) : isBossReady ? (
                                      <button
                                        onClick={() => handleStartBoss(cat.id)}
                                        className="bg-gradient-to-r from-purple-600 to-rose-600 hover:scale-103 active:scale-97 text-white font-display font-black text-[10px] uppercase tracking-wider px-4 py-2 rounded-xl shadow-lg cursor-pointer transition-all border border-rose-400/30 animate-pulse"
                                      >
                                        😈 FIGHT BOSS!
                                      </button>
                                    ) : (
                                      <span className="text-[9px] text-slate-400 font-black uppercase bg-slate-50 border border-slate-200/60 px-2 py-1 rounded-lg">
                                        🔒 Boss at 2 Games ({completedCount}/2)
                                      </span>
                                    )}
                                  </div>
                                )}

                                {/* Start Activity */}
                                <button
                                  disabled={!isUnlocked}
                                  onClick={() => handleStartLearning(cat)}
                                  className={`font-display font-black text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl cursor-pointer transition-all shadow-sm ${
                                    isUnlocked 
                                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-md' 
                                      : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                                  }`}
                                >
                                  Enter 🚪
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Weekly Missions Panel */}
                <div className="bg-gradient-to-br from-indigo-900 to-slate-900 border border-indigo-500/30 rounded-[32px] p-6 shadow-xl text-left relative overflow-hidden space-y-4">
                  <div>
                    <span className="text-[10px] font-black uppercase text-purple-300 bg-purple-950/60 px-2.5 py-1 rounded-full border border-purple-500/30">
                      Explorer Missions
                    </span>
                    <h3 className="text-xl font-display font-black text-white mt-2 tracking-tight">
                      ⚔️ Weekly Missions & Tasks
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {[
                      { id: 'm1', text: 'Solve 6 Learning Games', val: totalCompleted, target: 6, rewards: '+50 XP, +25 Coins 🪙' },
                      { id: 'm2', text: 'Reach 300 Explorer XP', val: totalXP, target: 300, rewards: '+50 XP, +25 Coins 🪙' },
                      { id: 'm3', text: 'Defeat 1 World Boss', val: completedBosses.length, target: 1, rewards: '+50 XP, +25 Coins 🪙' },
                      { id: 'm4', text: 'Maintain 7-Day Streak', val: streakDays, target: 7, rewards: '+50 XP, +25 Coins 🪙' },
                    ].map((m) => {
                      const completed = m.val >= m.target;
                      const isClaimed = claimedMissions.includes(m.id);
                      const pct = Math.min(100, Math.round((m.val / m.target) * 100));

                      return (
                        <div key={m.id} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between gap-3 text-left">
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-black text-white">{m.text}</span>
                              <span className="text-[9px] font-bold text-indigo-300">{m.rewards}</span>
                            </div>
                            <div className="flex items-center justify-between text-[10px] font-bold text-slate-300 mt-2">
                              <span>Progress</span>
                              <span>{m.val} / {m.target} ({pct}%)</span>
                            </div>
                            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mt-1">
                              <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                            </div>
                          </div>

                          <button
                            disabled={!completed || isClaimed}
                            onClick={() => handleClaimMission(m.id)}
                            className={`w-full py-2 rounded-xl font-display font-black text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                              isClaimed
                                ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/30'
                                : completed
                                  ? 'bg-amber-500 hover:bg-amber-600 text-white animate-bounce'
                                  : 'bg-white/5 text-slate-400 cursor-not-allowed border border-white/5'
                            }`}
                          >
                            {isClaimed ? 'Claimed ✅' : completed ? 'Claim Reward! 🎁' : 'Locked'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Treasure Chest Rewards */}
                <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-sm text-left space-y-4">
                  <div>
                    <h3 className="text-xl font-display font-black text-slate-900 tracking-tight flex items-center gap-1.5">
                      📦 Milestone Treasure Chests
                    </h3>
                    <p className="text-xs text-slate-500 font-bold leading-none mt-1">
                      Complete learning activities to unlock magical treasures!
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'wooden', name: 'Wooden Chest', emoji: '🪵', req: 3, desc: 'Complete 3 levels' },
                      { id: 'silver', name: 'Silver Chest', emoji: '🪙', req: 8, desc: 'Complete 8 levels' },
                      { id: 'golden', name: 'Golden Chest', emoji: '👑', req: 15, desc: 'Complete 15 levels' },
                    ].map((chest) => {
                      const isOpened = openedChests.includes(chest.id);
                      const isClaimable = totalCompleted >= chest.req;

                      return (
                        <motion.div
                          key={chest.id}
                          whileHover={isClaimable && !isOpened ? { y: -5, scale: 1.03 } : {}}
                          onClick={() => handleOpenChest(chest.id as any)}
                          className={`border rounded-2xl p-4 flex flex-col items-center text-center justify-between gap-2 cursor-pointer transition-all ${
                            isOpened
                              ? 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
                              : isClaimable
                                ? 'bg-amber-50 border-amber-300 text-amber-900 shadow-sm shadow-amber-100 animate-pulse'
                                : 'bg-slate-50/50 border-slate-100 text-slate-400 opacity-70'
                          }`}
                        >
                          <span className="text-4xl select-none block transform hover:scale-115 transition-transform duration-200">
                            {isOpened ? '🔓' : chest.emoji}
                          </span>
                          <div>
                            <h4 className="text-xs font-black leading-tight text-slate-800">{chest.name}</h4>
                            <span className="text-[9px] font-bold text-slate-400 block mt-0.5">{chest.desc}</span>
                          </div>

                          <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${
                            isOpened
                              ? 'bg-slate-200 text-slate-500'
                              : isClaimable
                                ? 'bg-amber-500 text-white'
                                : 'bg-slate-100 text-slate-400'
                          }`}>
                            {isOpened ? 'Opened' : isClaimable ? 'Unlock! 🔑' : `${totalCompleted}/${chest.req}`}
                          </span>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* Certificates Section */}
                {showCertificates && (
                  <div className="bg-gradient-to-br from-[#faf5ff] to-[#f3e8ff] border border-purple-200 rounded-[32px] p-6 shadow-sm text-left space-y-4">
                    <div>
                      <h3 className="text-xl font-display font-black text-slate-900 tracking-tight flex items-center gap-1.5">
                        📜 Explorer Diplomas & Certificates
                      </h3>
                      <p className="text-xs text-slate-500 font-bold leading-none mt-1">
                        Download and celebrate your milestones of wisdom!
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        { title: 'Easy Level Diploma 🏅', req: 5, score: easyLevelsCompleted, reqText: 'Solve at least 5 Easy Games', subtitle: 'Awarded for masterly logic and quick reflexes in introductory challenges.' },
                        { title: 'Medium Level Diploma 🥈', req: 3, score: mediumLevelsCompleted, reqText: 'Solve at least 3 Medium Games', subtitle: 'Awarded for exceptional skill matching and vocabulary puzzle unscrambling.' },
                        { title: 'Hard Path Certificate 🥇', req: 3, score: hardLevelsCompleted, reqText: 'Solve at least 3 Hard Games', subtitle: 'Awarded for outstanding problem solving, reasoning, and advanced logic.' },
                        { title: 'Master Explorer Diploma 🏆', req: 15, score: totalCompleted, reqText: 'Solve at least 15 games overall', subtitle: 'The highest honor! Conquering the Brain Arena Explorer map with pristine excellence.' },
                      ].map((cert, idx) => {
                        const isUnlocked = cert.score >= cert.req;

                        return (
                          <div key={idx} className={`bg-white border rounded-2xl p-4 flex flex-col justify-between gap-3 text-left transition-all ${
                            isUnlocked ? 'border-purple-200 shadow-sm' : 'border-slate-100 opacity-60'
                          }`}>
                            <div>
                              <span className="text-xl select-none">{isUnlocked ? '📜' : '🔒'}</span>
                              <h4 className="text-sm font-black text-slate-900 mt-1 leading-tight">{cert.title}</h4>
                              <p className="text-[10px] text-slate-500 font-medium leading-normal mt-1">{cert.subtitle}</p>
                            </div>

                            <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                              <span className="text-[9px] font-bold text-slate-400">{cert.reqText} ({cert.score}/{cert.req})</span>
                              <button
                                disabled={!isUnlocked}
                                onClick={() => {
                                  playSynthSound('success');
                                  setActiveCertificate({
                                    isOpen: true,
                                    title: cert.title,
                                    subtitle: cert.subtitle,
                                    levelText: `Unlocking Criteria Met: Solved ${cert.score} required challenges!`
                                  });
                                }}
                                className={`px-3 py-1.5 rounded-lg font-display font-black text-[9px] uppercase tracking-wider transition-all cursor-pointer ${
                                  isUnlocked
                                    ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-sm'
                                    : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                                }`}
                              >
                                View & Download
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              </div>

              {/* Right Column: User Profile, Daily Challenge & Achievements */}
              <div className="lg:col-span-4 space-y-6 lg:space-y-8 text-left">
                
                {/* 1. Dynamic User Profile Box */}
                <div className="bg-white border border-slate-200 rounded-[28px] p-6 shadow-sm space-y-5">
                  <h3 className="text-lg font-display font-black text-slate-900 flex items-center gap-2">
                    <User className="w-5 h-5 text-indigo-500" /> Student Explorer Profile
                  </h3>

                  <div className="space-y-4">
                    {/* Character/Avatar Display based on Mascot & Accessory */}
                    <div className="flex items-center gap-4 bg-slate-50 border border-slate-150 p-4 rounded-2xl relative">
                      <div className="relative w-14 h-14 bg-indigo-100 rounded-full flex items-center justify-center text-3xl shadow-inner select-none">
                        {selectedMascot.split(' ')[0]}
                        {equippedAccessory && (
                          <div className="absolute -top-2.5 -right-1 text-base select-none animate-bounce" title="Equipped accessory!">
                            {{
                              crown: '👑',
                              wizard: '🧙‍♂️',
                              glasses: '🕶️',
                              shield: '🛡️',
                              puppy: '🐶'
                            }[equippedAccessory]}
                          </div>
                        )}
                      </div>
                      <div className="text-left">
                        <span className="text-[9px] font-sans font-extrabold text-[#7c3aed] block uppercase">EXPLORER LEVEL {currentLevelNum}</span>
                        <input 
                          type="text" 
                          value={userName}
                          onChange={handleUpdateName}
                          className="font-display font-black text-slate-800 text-lg bg-transparent border-b border-transparent hover:border-slate-300 focus:border-indigo-500 focus:outline-none py-0.5 w-full uppercase"
                          placeholder="Your Name"
                          title="Click to edit name!"
                        />
                        <span className="text-[10px] text-slate-400 font-bold block -mt-0.5">{studentTitle}</span>
                      </div>
                    </div>

                    {/* Level Progress Visualizer */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-black uppercase text-slate-400">
                        <span>XP Progress to Level {currentLevelNum + 1}</span>
                        <span>{levelProgressPct}%</span>
                      </div>
                      <div className="h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-150">
                        <div 
                          className="h-full bg-gradient-to-r from-[#9333ea] to-[#3b82f6] rounded-full transition-all duration-500"
                          style={{ width: `${levelProgressPct}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 font-bold block text-right">
                        {totalXP} / {nextLevelXPThreshold} XP
                      </span>
                    </div>

                    {/* Choose Mascot bubble selectors */}
                    <div className="pt-2 border-t border-slate-100">
                      <span className="text-[10px] font-sans font-extrabold text-slate-400 block uppercase mb-2">Select Your Mascot Buddy</span>
                      <div className="flex flex-wrap gap-2">
                        {['🦖 Rex', '🦁 Lion', '🦄 Uni', '🦕 Dino', '🦉 Owl'].map((m) => (
                          <button
                            key={m}
                            onClick={() => handleSelectMascot(m)}
                            className={`px-3 py-1.5 text-xs font-black rounded-full border transition-all cursor-pointer ${
                              selectedMascot.includes(m)
                                ? 'bg-[#7c3aed] text-white border-purple-600 scale-102'
                                : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-200'
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Mascot Shop / Customizer Options */}
                    <div className="pt-3 border-t border-slate-100 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-sans font-extrabold text-slate-400 block uppercase">Mascot Accessories Shop</span>
                        <span className="text-xs font-black text-yellow-600 flex items-center gap-0.5 bg-yellow-50 px-2 py-0.5 rounded-full border border-yellow-200 font-mono">
                          🪙 {totalCoins}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-2">
                        {[
                          { id: 'crown', name: 'Golden Crown 👑', price: 50, emoji: '👑' },
                          { id: 'wizard', name: 'Wizard Hat 🧙‍♂️', price: 40, emoji: '🧙‍♂️' },
                          { id: 'glasses', name: 'Cool Glasses 🕶️', price: 30, emoji: '🕶️' },
                          { id: 'shield', name: 'Hero Shield 🛡️', price: 45, emoji: '🛡️' },
                          { id: 'puppy', name: 'Companion Pup 🐶', price: 60, emoji: '🐶' }
                        ].map((acc) => {
                          const isUnlocked = unlockedAccessories.includes(acc.id);
                          const isEquipped = equippedAccessory === acc.id;

                          return (
                            <div key={acc.id} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-150 text-xs font-bold text-slate-700">
                              <span className="flex items-center gap-2">
                                <span className="text-base select-none">{acc.emoji}</span>
                                {acc.name.split(' ')[0]} {acc.name.split(' ')[1] || ''}
                              </span>

                              <div className="flex items-center gap-1.5">
                                {isEquipped ? (
                                  <span className="text-[9px] bg-indigo-100 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-full uppercase font-black">
                                    Equipped
                                  </span>
                                ) : isUnlocked ? (
                                  <button
                                    onClick={() => handleBuyAccessory(acc.id, acc.price)}
                                    className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 px-2.5 py-1 rounded-full text-[9px] uppercase font-black transition-all cursor-pointer"
                                  >
                                    Equip 👕
                                  </button>
                                ) : (
                                  <button
                                    disabled={totalCoins < acc.price}
                                    onClick={() => handleBuyAccessory(acc.id, acc.price)}
                                    className={`px-2.5 py-1 rounded-full text-[9px] uppercase font-black transition-all cursor-pointer flex items-center gap-1 ${
                                      totalCoins >= acc.price
                                        ? 'bg-yellow-500 hover:bg-yellow-600 text-white shadow-sm'
                                        : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
                                    }`}
                                  >
                                    Buy 🪙 {acc.price}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                </div>

                {/* 2. Daily Streak Widget & Calendar */}
                <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200 rounded-[28px] p-6 shadow-sm space-y-4 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-purple-700 bg-purple-100 border border-purple-200 px-3 py-1 rounded-full flex items-center gap-1">
                      🔥 Daily Streak Progress
                    </span>
                    <span className="text-sm font-sans font-black text-purple-700 font-mono">
                      🔥 {streakDays} Days
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 font-bold leading-normal">
                    Check-in daily to grow your learning flame! Complete your check-in for dynamic bonuses.
                  </p>

                  {/* 7-Day calendar visual list */}
                  <div className="grid grid-cols-7 gap-1">
                    {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, dIdx) => {
                      // Simulating days active
                      const active = dIdx < (streakDays % 7 || 7) || checkedInToday;
                      return (
                        <div key={dIdx} className="flex flex-col items-center gap-1">
                          <span className="text-[10px] font-black text-slate-400 uppercase">{day}</span>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black shadow-inner border transition-all duration-300 ${
                            active 
                              ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white border-orange-400 animate-pulse'
                              : 'bg-slate-100 text-slate-300 border-slate-200'
                          }`}>
                            {active ? '🔥' : '•'}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Check-In Action Button */}
                  {!checkedInToday ? (
                    <button
                      onClick={handleCheckIn}
                      className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white py-3 rounded-2xl font-display font-black text-xs uppercase tracking-wider shadow-lg hover:shadow-xl hover:scale-102 active:scale-98 transition-all cursor-pointer animate-bounce"
                    >
                      👉 Click to Check-In Today! (+15 XP)
                    </button>
                  ) : (
                    <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-center rounded-2xl py-3 text-xs font-black flex items-center justify-center gap-1.5 shadow-inner">
                      ✅ Claimed Today! flame is roaring! 🔥
                    </div>
                  )}
                </div>

                {/* 3. Daily Interactive Challenge */}
                <div className="bg-gradient-to-br from-amber-50 to-orange-50/50 border border-amber-200 rounded-[28px] p-5 sm:p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-black uppercase tracking-wider text-amber-700 bg-amber-100 border border-amber-200 px-3 py-1 rounded-full flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Daily Challenge
                    </span>
                    <span className="text-xs font-black text-amber-600">+50 XP</span>
                  </div>

                  <h4 className="text-base font-display font-black text-slate-900 leading-tight mb-3">
                    Friendly Actions! 🤝
                  </h4>
                  <p className="text-xs text-slate-600 font-bold leading-normal mb-4">
                    You see a new friend standing alone in the school park. What is the best action to make a friendly connection?
                  </p>

                  <div className="space-y-2">
                    {[
                      { label: "Run away and ignore them 🫣", correct: false },
                      { label: "Smile, say Hello, and invite them to play games with you! 👋❤️", correct: true },
                      { label: "Throw leaves at them 🍂", correct: false }
                    ].map((opt, idx) => (
                      <button
                        key={idx}
                        disabled={dailySolved}
                        onClick={() => handleSolveDaily(idx)}
                        className={`w-full p-3 text-left text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                          dailySolved 
                            ? idx === 1 
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300' 
                              : 'bg-slate-50 text-slate-400 border-slate-200 opacity-60'
                            : selectedDailyOption === idx
                              ? idx === 1 
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300' 
                                : 'bg-rose-50 text-rose-800 border-rose-300'
                              : 'bg-white hover:bg-amber-100/40 text-slate-700 border-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {dailyFeedback && (
                    <motion.div 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`mt-3 p-3 text-xs font-bold rounded-xl border text-left leading-normal ${
                        dailySolved ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}
                    >
                      {dailyFeedback}
                    </motion.div>
                  )}
                </div>

                {/* 4. Achievements / Badges Showcase */}
                <div className="bg-white border border-slate-200 rounded-[28px] p-6 shadow-sm space-y-4">
                  <h3 className="text-lg font-display font-black text-slate-900 flex items-center gap-2">
                    <Award className="w-5 h-5 text-indigo-500" /> Explorer Achievements
                  </h3>

                  <div className="grid grid-cols-1 gap-2.5">
                    {[
                      { title: "First Victory ⚔️", unlocked: totalCompleted >= 1, desc: "Successfully completed 1 learning game." },
                      { title: "Logical Thinker 🧩", unlocked: (completedLevels['logic']?.length || 0) >= 2, desc: "Complete 2 Logical Reasoning levels." },
                      { title: "Number Wizard 🔢", unlocked: (completedLevels['math']?.length || 0) >= 2, desc: "Complete 2 Quantitative Skill levels." },
                      { title: "Letter Detective 🔍", unlocked: (completedLevels['english']?.length || 0) >= 2, desc: "Complete 2 English spelling levels." },
                      { title: "Global Citizen 🌍", unlocked: (completedLevels['gk']?.length || 0) >= 2, desc: "Complete 2 General Knowledge levels." },
                      { title: "Super Kind Friend 🤝", unlocked: (completedLevels['interpersonal']?.length || 0) >= 2, desc: "Complete 2 Interpersonal Skill levels." },
                      { title: "Boss Slayer 👾", unlocked: completedBosses.length >= 1, desc: "Defeat at least 1 World Boss Challenge." },
                      { title: "Explorer Master 👑", unlocked: hardLevelsCompleted >= 3, desc: "Complete at least 3 Hard Levels." },
                      { title: "Bronze Streak 🥉", unlocked: streakDays >= 7, desc: "Keep a 7-day learning streak roaring." },
                      { title: "Silver Streak 🥈", unlocked: streakDays >= 15, desc: "Keep a 15-day learning streak roaring." },
                      { title: "Gold Streak 🥇", unlocked: streakDays >= 30, desc: "Keep a 30-day learning streak roaring." },
                      { title: "Explorer Legend 🌟", unlocked: streakDays >= 100, desc: "Achieve a 100-day learning streak." }
                    ].map((ach, idx) => {
                      return (
                        <div 
                          key={idx} 
                          className={`p-3 rounded-2xl border flex items-center gap-3 transition-all ${
                            ach.unlocked 
                              ? 'bg-[#faf5ff] border-purple-200 shadow-sm' 
                              : 'bg-slate-50 border-slate-100 opacity-60'
                          }`}
                        >
                          <span className="text-2xl select-none">{ach.unlocked ? '🎖️' : '🔒'}</span>
                          <div className="text-left flex-1">
                            <h4 className="text-xs font-black text-slate-900">{ach.title}</h4>
                            <p className="text-[10px] text-slate-500 font-bold leading-normal mt-0.5">{ach.desc}</p>
                          </div>
                          <span className="text-[10px] font-black shrink-0">
                            {ach.unlocked ? '⭐' : ''}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

            </motion.div>
          ) : !activeLevel ? (
            
            /* ========================================================== */
            /* VIEW 2: CATEGORY LEVEL PATH MAP */
            /* ========================================================== */
            <motion.div
              key="category-dashboard"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="space-y-6 md:space-y-8"
            >
              {/* Header Category details card */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 rounded-[28px] p-6 shadow-sm text-left">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={handleBackToMain}
                    className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer border border-slate-200"
                    title="Back to Dashboard"
                  >
                    <ArrowLeft className="w-5 h-5 stroke-[2.5px]" />
                  </button>
                  <div>
                    <span className={`text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full border ${activeCategory.badgeColors}`}>
                      Category Academy
                    </span>
                    <h2 className="text-xl sm:text-2xl font-display font-black text-slate-900 mt-1">
                      {activeCategory.emoji} {activeCategory.name}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="bg-slate-50 border border-slate-200 px-4 py-2 rounded-2xl flex items-center gap-2">
                    <span className="text-lg">🔥</span>
                    <span className="text-xs font-bold font-sans text-slate-600">
                      Progress: {(completedLevels[activeCategory.id]?.length || 0)} / 4 Levels
                    </span>
                  </div>
                </div>
              </div>

              {/* Progressive road map panel */}
              <div className="bg-white border border-slate-200 rounded-[32px] p-6 sm:p-8 shadow-sm text-left relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-50/40 rounded-full blur-2xl pointer-events-none" />
                
                <h3 className="text-lg sm:text-xl font-display font-black text-slate-900 mb-2 flex items-center gap-2">
                  🧭 Quest Level Road Map
                </h3>
                <p className="text-xs text-slate-500 font-sans font-bold mb-8">
                  Click on an unlocked step below to start the game challenge! Complete them sequentially to level up.
                </p>

                {/* Sequential nodes grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 relative z-10">
                  {LEVEL_ACTIVITIES[activeCategory.id].map((level) => {
                    const isCompleted = completedLevels[activeCategory.id]?.includes(level.id);
                    const isUnlocked = level.id === 1 || completedLevels[activeCategory.id]?.includes(level.id - 1);

                    return (
                      <motion.div
                        key={level.id}
                        whileHover={isUnlocked ? { scale: 1.03 } : {}}
                        className={`p-5 rounded-2xl border flex flex-col justify-between h-[210px] relative transition-all ${
                          isCompleted 
                            ? 'bg-emerald-50/60 border-emerald-200 shadow-sm' 
                            : isUnlocked 
                              ? 'bg-white border-slate-200 shadow-sm hover:shadow-md cursor-pointer' 
                              : 'bg-slate-50 border-slate-150 opacity-60'
                        }`}
                        onClick={() => isUnlocked && handleSelectLevel(level)}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex flex-col text-left">
                              <span className="text-[9px] font-black uppercase text-slate-400">Step {level.id}</span>
                              <span className={`text-[8px] font-black uppercase tracking-wider ${
                                level.id <= 3 ? 'text-emerald-500' : level.id <= 7 ? 'text-amber-500' : 'text-rose-500'
                              }`}>
                                {level.id <= 3 ? 'Easy' : level.id <= 7 ? 'Medium' : 'Hard'}
                              </span>
                            </div>
                            {isCompleted ? (
                              <span className="text-xs font-bold text-emerald-600 flex items-center gap-0.5">✅ Win!</span>
                            ) : !isUnlocked ? (
                              <Lock className="w-4 h-4 text-slate-300" />
                            ) : (
                              <span className="text-xs font-bold text-blue-500">Play!</span>
                            )}
                          </div>

                          <h4 className="text-base font-display font-black text-slate-900 leading-tight">
                            {level.title}
                          </h4>
                          <p className="text-[11px] text-slate-500 font-bold mt-1.5 leading-normal">
                            {level.subtitle}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-[10px] font-mono font-bold text-slate-400">
                            {isCompleted ? '⭐ 3/3 Stars' : '⭐ 3 Stars Reward'}
                          </span>
                          {isUnlocked && !isCompleted && (
                            <div className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors">
                              <Play className="w-3.5 h-3.5 fill-slate-600 text-slate-600 translate-x-0.5" />
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Badges showcase for active category */}
              <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-sm text-left">
                <h3 className="text-lg font-display font-black text-slate-900 mb-6 flex items-center gap-2">
                  🏅 Category Badges Unlocked
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Badge 1 */}
                  <div className={`p-4 rounded-2xl border flex items-center gap-4 transition-all ${
                    (completedLevels[activeCategory.id]?.length || 0) >= 2 
                      ? 'bg-amber-50/50 border-amber-200' 
                      : 'bg-slate-50 border-slate-100 opacity-60'
                  }`}>
                    <span className="text-3xl select-none">
                      {(completedLevels[activeCategory.id]?.length || 0) >= 2 ? '🎖️' : '🔒'}
                    </span>
                    <div>
                      <h4 className="text-sm font-black text-slate-900">
                        {activeCategory.id === 'logic' ? 'Pattern Master 🧩' :
                         activeCategory.id === 'math' ? 'Counting Star ⭐' :
                         activeCategory.id === 'english' ? 'Letter Detective 🔍' :
                         activeCategory.id === 'gk' ? 'Green Citizen 🌍' :
                         'Kindness Leader 🤝'}
                      </h4>
                      <p className="text-[11px] text-slate-500 font-bold leading-none mt-1">
                        Complete any 2 levels in this category to unlock.
                      </p>
                    </div>
                  </div>

                  {/* Badge 2 */}
                  <div className={`p-4 rounded-2xl border flex items-center gap-4 transition-all ${
                    (completedLevels[activeCategory.id]?.length || 0) >= 4 
                      ? 'bg-amber-50/50 border-amber-200' 
                      : 'bg-slate-50 border-slate-100 opacity-60'
                  }`}>
                    <span className="text-3xl select-none">
                      {(completedLevels[activeCategory.id]?.length || 0) >= 4 ? '👑' : '🔒'}
                    </span>
                    <div>
                      <h4 className="text-sm font-black text-slate-900">
                        {activeCategory.id === 'logic' ? 'Logic Champion 🧠' :
                         activeCategory.id === 'math' ? 'Number Wizard 🔢' :
                         activeCategory.id === 'english' ? 'Word Smith 📚' :
                         activeCategory.id === 'gk' ? 'Wise Explorer 🌍' :
                         'Interpersonal Star 🤝'}
                      </h4>
                      <p className="text-[11px] text-slate-500 font-bold leading-none mt-1">
                        Complete all 4 levels in this category to unlock.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

            </motion.div>
          ) : (
            
            /* ========================================================== */
            /* VIEW 3: PLAYING SELECTED GAME SCREEN */
            /* ========================================================== */
            <motion.div
              key="playing-game"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-4xl mx-auto space-y-6"
            >
              {/* Top back actions bar */}
              <div className="flex items-center justify-between bg-white border border-slate-200 rounded-2xl p-4 text-left">
                <button
                  onClick={() => { playSynthSound('click'); setActiveLevel(null); }}
                  className="inline-flex items-center gap-2 text-xs font-black uppercase text-slate-500 hover:text-slate-800 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" /> Exit Game Screen
                </button>
                <div className="text-right">
                  <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase">Playing Level</span>
                  <span className="text-sm font-display font-black text-slate-900">{activeLevel.title}</span>
                </div>
              </div>

              {/* Interactive Sandbox Game Board */}
              <div className="bg-white border-2 border-indigo-200 rounded-[32px] p-6 sm:p-8 shadow-md text-center space-y-8 min-h-[420px] flex flex-col justify-between relative overflow-hidden">
                
                {/* Level Success Overlay */}
                <AnimatePresence>
                  {levelCompleted && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="absolute inset-0 bg-emerald-600/95 flex flex-col items-center justify-center p-6 text-white z-50 select-none"
                    >
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 0.5 }}
                        className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-5xl mb-4"
                      >
                        🎉
                      </motion.div>
                      <h3 className="text-3xl font-display font-black mb-2">Spectacular Job!</h3>
                      <p className="text-sm text-emerald-100 max-w-sm font-semibold mb-6">
                        You solved the challenge flawlessly and earned 3 Gold Stars! (+150 XP rewarded!)
                      </p>

                      <div className="flex items-center gap-1 mb-8">
                        {[1, 2, 3].map((s) => (
                          <Star key={s} className="w-8 h-8 fill-amber-300 text-amber-300 stroke-amber-400 animate-bounce" style={{ animationDelay: `${s * 0.1}s` }} />
                        ))}
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            playSynthSound('click');
                            setActiveLevel(null);
                          }}
                          className="bg-white hover:bg-slate-100 text-emerald-800 font-display font-black text-xs uppercase px-5 py-3 rounded-xl tracking-wider border-b-4 border-slate-200 active:translate-y-0.5 cursor-pointer"
                        >
                          Category Map
                        </button>
                        <button
                          onClick={handleNextLevel}
                          className="bg-gradient-to-r from-orange-400 to-amber-500 hover:from-orange-500 hover:to-amber-600 text-white font-display font-black text-xs uppercase px-5 py-3 rounded-xl tracking-wider border-b-4 border-orange-700 active:translate-y-0.5 cursor-pointer flex items-center gap-1"
                        >
                          Next Level <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Subtitle instructions details */}
                <div className="space-y-2 select-none">
                  <span className="text-xs font-black uppercase tracking-wider text-purple-600 block bg-purple-50 px-3 py-1 rounded-full w-max mx-auto border border-purple-100">
                    {activeLevel.subtitle}
                  </span>
                  <h3 className="text-lg sm:text-2xl font-display font-black text-slate-900 leading-tight max-w-lg mx-auto">
                    {activeLevel.instructions}
                  </h3>
                </div>

                {/* Interactive Dynamic Games Switcher */}
                <div className="flex-1 flex items-center justify-center py-6 min-h-[180px]">
                  
                  {/* GAME 1: PATTERN SEQUENCE */}
                  {activeLevel.type === 'pattern' && (
                    <div className="space-y-8 w-full">
                      <div className="flex items-center justify-center gap-3">
                        {activeLevel.data.sequence.map((emoji: string, idx: number) => (
                          <div 
                            key={idx} 
                            className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center text-2xl sm:text-4xl shadow-sm border border-slate-200 bg-slate-50"
                          >
                            {emoji}
                          </div>
                        ))}
                        <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center text-2xl sm:text-4xl bg-indigo-50 border-2 border-dashed border-indigo-400 text-indigo-500 font-bold animate-pulse">
                          ?
                        </div>
                      </div>

                      <div className="space-y-2">
                        <span className="text-[10px] font-sans font-extrabold text-slate-400 block uppercase">Choose the Next Item</span>
                        <div className="flex justify-center gap-3">
                          {activeLevel.data.options.map((opt: string, idx: number) => (
                            <button
                              key={idx}
                              onClick={() => { playSynthSound('click'); checkAnswer(opt); }}
                              className="w-14 h-14 sm:w-16 sm:h-16 bg-white hover:bg-indigo-50 border-2 border-slate-200 hover:border-indigo-300 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl shadow-sm cursor-pointer select-none active:scale-95 transition-all"
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* GAME 2: SIZE SORTING */}
                  {activeLevel.type === 'size_sort' && (
                    <div className="space-y-8 w-full">
                      <div className="flex justify-center gap-6 sm:gap-10">
                        {activeLevel.data.items.map((item: any) => {
                          const isClicked = sizeSortedList.includes(item.id);
                          return (
                            <button
                              key={item.id}
                              disabled={isClicked}
                              onClick={() => handleSizeItemClick(item.id)}
                              className={`rounded-3xl border-2 p-4 flex flex-col items-center justify-center shadow-sm select-none transition-all ${
                                isClicked 
                                  ? 'bg-slate-50 border-slate-100 opacity-35 scale-90' 
                                  : 'bg-white hover:bg-slate-50 border-slate-200 cursor-pointer hover:border-indigo-300 active:scale-95'
                              }`}
                              style={{ 
                                width: item.size === 1 ? '100px' : item.size === 2 ? '130px' : '160px',
                                height: item.size === 1 ? '100px' : item.size === 2 ? '130px' : '160px'
                              }}
                            >
                              <span className="text-3xl sm:text-5xl">{item.emoji}</span>
                              <span className="text-[10px] sm:text-xs font-bold text-slate-500 mt-2 block leading-none">{item.name}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="text-xs font-bold text-indigo-500 bg-indigo-50/50 border border-indigo-100 rounded-xl p-3 inline-block">
                        {sizeSortedList.length === 0 ? (
                          <span>Click bubbles in sequence: Smallest → Middle → Largest!</span>
                        ) : (
                          <div className="flex items-center gap-2 font-black uppercase">
                            <span>You Clicked:</span>
                            {sizeSortedList.map((id, idx) => (
                              <span key={idx} className="bg-indigo-100 px-2 py-0.5 rounded-md text-[#5046e5]">
                                {activeLevel.data.items.find((i: any) => i.id === id)?.emoji}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* GAME 3: ODD ONE OUT */}
                  {activeLevel.type === 'odd_one' && (
                    <div className="space-y-6 w-full">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-lg mx-auto">
                        {activeLevel.data.items.map((item: any, idx: number) => (
                          <button
                            key={idx}
                            onClick={() => { playSynthSound('click'); handleOddItemClick(item); }}
                            className="p-6 bg-white hover:bg-slate-50 border-2 border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer shadow-sm select-none active:scale-95 transition-all"
                          >
                            <span className="text-4xl sm:text-5xl">{item.emoji}</span>
                            <span className="text-xs text-slate-500 font-bold">{item.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* GAME 4: COUNT ANIMALS */}
                  {activeLevel.type === 'count' && (
                    <div className="space-y-8 w-full select-none">
                      <div className="bg-emerald-50/35 border border-emerald-100 rounded-3xl p-6 flex flex-wrap gap-4 items-center justify-center max-w-md mx-auto min-h-[100px]">
                        {activeLevel.data.items.map((emoji: string, idx: number) => (
                          <motion.div 
                            key={idx} 
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ repeat: Infinity, duration: 2, delay: idx * 0.15 }}
                            className="text-4xl select-none"
                          >
                            {emoji}
                          </motion.div>
                        ))}
                      </div>

                      <div className="space-y-2">
                        <span className="text-[10px] font-sans font-extrabold text-slate-400 block uppercase">Select the Count Bubble</span>
                        <div className="flex justify-center gap-3">
                          {activeLevel.data.options.map((opt: number, idx: number) => (
                            <button
                              key={idx}
                              onClick={() => { playSynthSound('click'); checkAnswer(opt); }}
                              className="w-14 h-14 sm:w-16 sm:h-16 bg-white hover:bg-slate-50 border-2 border-slate-200 rounded-2xl flex items-center justify-center text-xl sm:text-2xl font-black text-slate-800 shadow-sm cursor-pointer select-none active:scale-95 transition-all"
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* GAME 5: WORD BUILDER ANAGRAMS */}
                  {activeLevel.type === 'unscramble' && (
                    <div className="space-y-8 w-full select-none">
                      <div className="flex items-center justify-center gap-3">
                        {activeLevel.data.letters.map((letter: string, idx: number) => {
                          const isSelectedCount = unscrambleList.filter(l => l === letter).length;
                          const totalLetterCount = activeLevel.data.letters.filter((l: string) => l === letter).length;
                          const isFullyUsed = isSelectedCount >= totalLetterCount;

                          return (
                            <button
                              key={idx}
                              disabled={isFullyUsed}
                              onClick={() => handleLetterClick(letter, idx)}
                              className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 flex items-center justify-center text-xl sm:text-2xl font-black text-indigo-900 transition-all select-none ${
                                isFullyUsed 
                                  ? 'bg-slate-50 border-slate-100 text-slate-300 scale-90' 
                                  : 'bg-white hover:bg-indigo-50 border-indigo-200 text-indigo-950 cursor-pointer shadow-sm hover:shadow-md active:scale-95'
                              }`}
                            >
                              {letter}
                            </button>
                          );
                        })}
                      </div>

                      <div className="text-xs font-bold text-slate-400 select-none">
                        {unscrambleList.length === 0 ? (
                          <span>Click the bubbles in order to spell the word correctly!</span>
                        ) : (
                          <div className="flex items-center justify-center gap-3">
                            <span className="uppercase text-indigo-500 font-black">Spelled:</span>
                            {unscrambleList.map((letter, idx) => (
                              <span key={idx} className="text-2xl font-mono font-black border-b-4 border-indigo-600 px-3 py-1 text-slate-800">
                                {letter}
                              </span>
                            ))}
                            <button
                              onClick={() => { playSynthSound('pop'); setUnscrambleList([]); }}
                              className="text-[10px] font-sans font-black uppercase text-red-500 bg-red-50 px-2.5 py-1 rounded-md border border-red-200 cursor-pointer hover:bg-red-100"
                            >
                              Reset
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* GAME 6: SHAPES MATCHING */}
                  {activeLevel.type === 'shape_match' && (
                    <div className="space-y-6 w-full select-none">
                      <div className="flex flex-col gap-3 max-w-sm mx-auto">
                        {activeLevel.data.options.map((opt: any, idx: number) => (
                          <button
                            key={idx}
                            onClick={() => { playSynthSound('click'); checkAnswer(opt); }}
                            className="p-4 bg-white hover:bg-indigo-50 border-2 border-slate-200 hover:border-indigo-350 rounded-2xl flex items-center justify-between cursor-pointer shadow-sm select-none active:scale-98 transition-all"
                          >
                            <span className="text-sm font-black text-slate-800">{opt.label}</span>
                            <span className="text-xs text-indigo-500 font-bold uppercase">Select & Match</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* GAME 7: MULTIPLE CHOICE QUIZZES */}
                  {activeLevel.type === 'quiz' && (
                    <div className="space-y-6 w-full select-none">
                      <div className="flex flex-col gap-3 max-w-md mx-auto">
                        {activeLevel.data.options.map((opt: any, idx: number) => (
                          <button
                            key={idx}
                            onClick={() => { playSynthSound('click'); checkAnswer(opt); }}
                            className="p-5 bg-white hover:bg-slate-50 border-2 border-slate-200 hover:border-indigo-400 rounded-2xl text-left font-black text-slate-800 cursor-pointer shadow-sm active:scale-95 transition-all text-sm sm:text-base"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                </div>

                {/* Game board footer advice */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between select-none">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">💡</span>
                    <span className="text-[11px] text-slate-500 font-sans font-bold leading-normal text-left max-w-xs sm:max-w-md">
                      Think carefully! Click your answer bubble to win 3 stars and +150 XP!
                    </span>
                  </div>
                  
                  <button
                    onClick={() => { playSynthSound('click'); setActiveLevel(null); }}
                    className="text-[10px] font-sans font-black uppercase text-slate-400 hover:text-slate-600 bg-slate-100 px-3 py-2 rounded-xl border border-slate-200 cursor-pointer"
                  >
                    Go Back Map
                  </button>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 1. Milestone Chest Modal */}
        {chestModal.isOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-[9999] select-none animate-fadeIn">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white border-2 border-amber-400 rounded-[32px] p-8 max-w-sm w-full text-center shadow-2xl space-y-5"
            >
              <span className="text-6xl select-none block animate-bounce">🎁</span>
              <h3 className="text-2xl font-display font-black text-slate-900 uppercase">Chest Unlocked!</h3>
              <p className="text-sm text-slate-500 font-bold leading-normal">
                Congratulations! Your learning achievements have opened a magical chest!
              </p>
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-sm font-black text-amber-800 animate-pulse">
                {chestModal.rewards}
              </div>
              <button
                onClick={() => {
                  playSynthSound('success');
                  setChestModal({ isOpen: false, id: '', rewards: '' });
                }}
                className="w-full bg-amber-500 hover:bg-amber-600 text-white font-display font-black text-sm uppercase py-3 rounded-xl shadow-md cursor-pointer transition-all"
              >
                Awesome! Let's Go 🚀
              </button>
            </motion.div>
          </div>
        )}

        {/* 2. Boss Battle Portal Modal */}
        {activeBoss && activeBoss.isOpen && (
          <div className="fixed inset-0 bg-[#0f0b1e]/90 backdrop-blur-md flex items-center justify-center p-4 z-[9999] select-none overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-[#1b1535] border-2 border-purple-500 rounded-[36px] p-6 sm:p-8 max-w-md w-full text-center shadow-2xl shadow-purple-950/40 space-y-6 my-8"
            >
              <div className="relative inline-block">
                <span className="text-7xl select-none block animate-bounce">{activeBoss.bossEmoji}</span>
                <span className="absolute -bottom-1 -right-1 bg-rose-500 text-white font-sans text-[10px] font-black uppercase px-2 py-0.5 rounded-md border border-rose-300">
                  BOSS
                </span>
              </div>

              <div>
                <h3 className="text-2xl font-display font-black text-white">{activeBoss.bossName}</h3>
                <p className="text-xs text-purple-300 font-black uppercase tracking-wider mt-1">World Boss Encounter</p>
              </div>

              <div className="p-4 bg-black/40 border border-purple-900 rounded-2xl text-xs font-bold text-slate-200 italic leading-relaxed text-left relative">
                <span className="absolute -top-3 left-4 bg-[#1b1535] px-2 text-[9px] font-black text-purple-400 uppercase">Dialogue</span>
                "{activeBoss.dialog}"
              </div>

              {/* Question Container */}
              <div className="space-y-3.5 pt-4 border-t border-purple-900 text-left">
                <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest block">Riddle Challenge:</span>
                <h4 className="text-sm sm:text-base font-bold text-white leading-snug">{activeBoss.question}</h4>

                <div className="grid grid-cols-1 gap-2.5 pt-2">
                  {activeBoss.options?.map((opt: string) => {
                    const isSelected = selectedBossOption === opt;
                    const isCorrect = opt === activeBoss.correct;
                    return (
                      <button
                        key={opt}
                        disabled={!!bossFeedback && isCorrect}
                        onClick={() => handleSolveBoss(opt)}
                        className={`w-full p-3.5 text-left text-xs font-black rounded-xl border transition-all cursor-pointer ${
                          selectedBossOption === opt
                            ? isCorrect
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-500'
                              : 'bg-rose-950 text-rose-300 border-rose-500'
                            : 'bg-white/5 hover:bg-white/10 text-white border-purple-900/50'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Boss Feedback Block */}
              {bossFeedback && (
                <div className={`p-4 rounded-xl text-xs font-black leading-normal text-center border ${
                  bossFeedback.includes('Incredible') 
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/30' 
                    : 'bg-rose-950/80 text-rose-300 border-rose-500/30'
                }`}>
                  {bossFeedback}
                </div>
              )}

              <div className="flex items-center gap-3 pt-4 border-t border-purple-900">
                <button
                  onClick={() => {
                    playSynthSound('click');
                    setActiveBoss({ isOpen: false, categoryId: '', bossName: '', bossEmoji: '', dialog: '', question: '', options: [], correct: '' });
                  }}
                  className="flex-1 py-3 bg-purple-900 hover:bg-purple-800 text-white font-display font-black text-xs uppercase rounded-xl transition-colors cursor-pointer"
                >
                  Close Portal 🚪
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* 3. Certificate View & Download Diploma Modal */}
        {activeCertificate && activeCertificate.isOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-[9999] select-none overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-[#fdfbf7] border-8 border-double border-amber-600 rounded-[32px] p-6 sm:p-10 max-w-xl w-full text-center shadow-2xl text-slate-800 space-y-6 relative overflow-hidden my-8"
            >
              {/* Visual Seal Overlay */}
              <div className="absolute right-6 top-6 w-20 h-20 bg-amber-500 text-white rounded-full flex items-center justify-center font-display font-black text-[9px] uppercase tracking-wider text-center border-4 border-dashed border-amber-300 transform rotate-12 select-none shadow-md">
                👑 SEAL OF EXCELLENCE
              </div>

              {/* Scroll Borders */}
              <div className="space-y-4">
                <span className="text-4xl select-none">🏆</span>
                <span className="text-[10px] font-sans font-extrabold text-amber-600 block uppercase tracking-widest">Brain Arena Explorer Diploma</span>
                <h2 className="text-3xl font-serif font-black tracking-tight text-slate-900">CERTIFICATE OF WISDOM</h2>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase italic">This is proudly presented to:</span>
                <h3 className="text-2xl font-serif font-black underline decoration-amber-600 decoration-wavy decoration-2 underline-offset-8 text-[#9333ea] uppercase tracking-wide">
                  {userName || 'VALUED EXPLORER'}
                </h3>
              </div>

              <p className="text-sm text-slate-600 font-serif leading-relaxed italic max-w-md mx-auto">
                For completing standard cognitive skill testing games in mathematics, vocabulary builder scrambles, logical pattern sequencing, and community general knowledge challenges with flying stars!
              </p>

              <div className="pt-4 border-t border-slate-200/60 max-w-md mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
                <div>
                  <span className="text-[9px] font-sans font-extrabold text-slate-400 block uppercase">Student Rank</span>
                  <span className="text-xs font-black text-[#7c3aed]">{studentTitle}</span>
                </div>
                <div>
                  <span className="text-[9px] font-sans font-extrabold text-slate-400 block uppercase">Academy Verification</span>
                  <span className="text-xs font-serif font-black text-slate-800 italic flex items-center gap-1">
                    🎓 Brain Arena Principal
                  </span>
                </div>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-center text-[10px] font-bold text-amber-800">
                {activeCertificate.title} • Completed Games Score Threshold Met
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-slate-200/60">
                <button
                  onClick={() => {
                    playSynthSound('success');
                    window.print();
                  }}
                  className="flex-1 py-3 bg-amber-600 hover:bg-amber-700 text-white font-display font-black text-xs uppercase rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  🖨️ Print Diploma
                </button>
                <button
                  onClick={() => {
                    playSynthSound('click');
                    setActiveCertificate({ isOpen: false, title: '', subtitle: '', levelText: '' });
                  }}
                  className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-display font-black text-xs uppercase rounded-xl transition-all border border-slate-300 cursor-pointer"
                >
                  Close 🚪
                </button>
              </div>
            </motion.div>
          </div>
        )}

      </main>
    </div>
  );
};
