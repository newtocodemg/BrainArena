import { GameLevel } from '../../types';

export const ENGLISH_LEVELS: GameLevel[] = [
  {
    id: 51,
    title: 'Voice Playground',
    type: 'logic',
    theme: 'VOICE',
    description: 'Repeat after your mascot and match fun spoken words!',
    curriculum: {
      title: 'Listening & Speaking',
      skills: ['Pronunciation', 'Auditory Association', 'Speaking Confidence']
    }
  },
  {
    id: 52,
    title: 'Alphabet Sky',
    type: 'matching',
    theme: 'PLAYGROUND',
    description: 'Pop floating alphabet balloons and match letters with cute toys!',
    curriculum: {
      title: 'Alphabets & Letter Recognition',
      skills: ['Uppercase/Lowercase', 'Letter Association', 'Visual Tracking']
    }
  },
  {
    id: 53,
    title: 'Phonics Express',
    type: 'matching',
    theme: 'TRAIN',
    description: 'Chug along the Phonics train and match starting sounds to items!',
    curriculum: {
      title: 'Phonics Awareness',
      skills: ['Beginning Sounds', 'Letter-Sound Association', 'Pronunciation Guide']
    }
  },
  {
    id: 54,
    title: 'Forest Tales',
    type: 'sequencing',
    theme: 'FOREST',
    description: 'Flip magical books and arrange cute story pieces in chronological order!',
    curriculum: {
      title: 'Pre-Reading & Sequencing',
      skills: ['Story Arrangement', 'Reading Progression', 'Visual Narration']
    }
  },
  {
    id: 55,
    title: 'Star Writing',
    type: 'ordering',
    theme: 'SPACE',
    description: 'Draw glowing trails in the night sky to connect stars and trace!',
    curriculum: {
      title: 'Pre-Writing Trails',
      skills: ['Line Tracing', 'Node Connection', 'Fingertip Accuracy']
    }
  },
  {
    id: 56,
    title: 'Sticker Meadow',
    type: 'comparison',
    theme: 'TOYBOX',
    description: 'Sort cute toys, place stickers, and drag items into matching bins!',
    curriculum: {
      title: 'Fine Motor Skills',
      skills: ['Touch Precision', 'Object Sorting', 'Drag-and-Drop Control']
    }
  }
];

export interface EnglishSubmodule {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  badgeColor: string;
  color: string;
  accentColor: string;
  playColor: string;
}

export const ENGLISH_SUBMODULES: EnglishSubmodule[] = [
  {
    id: 'LISTENING_SPEAKING',
    emoji: '🗣️',
    title: 'Listening & Speaking',
    subtitle: 'Pronunciation & Confidence',
    description: 'Interactive microphone check, repeat-after-mascot challenges, matching sounds, and voice wave visuals!',
    badge: 'QUEST 1',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    color: 'from-sky-200 via-indigo-50 to-indigo-150 border-indigo-200 text-indigo-950 shadow-indigo-100/50',
    accentColor: 'text-indigo-500 bg-indigo-50',
    playColor: 'bg-indigo-500 hover:bg-indigo-600 shadow-indigo-300'
  },
  {
    id: 'ALPHABET',
    emoji: '🎈',
    title: 'Alphabets & Letter Recognition',
    subtitle: 'Uppercase & Lowercase matching',
    description: 'Bouncing letters, popping floating alphabet balloons, matching cases, and visual treasure hunts!',
    badge: 'QUEST 2',
    badgeColor: 'bg-rose-100 text-rose-850 border-rose-200',
    color: 'from-rose-200 via-pink-50 to-pink-150 border-rose-250 text-rose-950 shadow-rose-100/50',
    accentColor: 'text-pink-500 bg-pink-50',
    playColor: 'bg-rose-500 hover:bg-rose-600 shadow-rose-300'
  },
  {
    id: 'PHONICS',
    emoji: '🚂',
    title: 'Phonics Module',
    subtitle: 'Sounds & Letters integration',
    description: 'Phonics railroad adventure, matching cute letters with their phonetic sounds, and vocal placement guides!',
    badge: 'QUEST 3',
    badgeColor: 'bg-amber-100 text-amber-850 border-amber-200',
    color: 'from-amber-200 via-yellow-50 to-amber-150 border-yellow-250 text-amber-950 shadow-amber-100/50',
    accentColor: 'text-amber-500 bg-amber-50',
    playColor: 'bg-amber-500 hover:bg-amber-600 shadow-amber-300'
  },
  {
    id: 'PRE_READING',
    emoji: '📖',
    title: 'Pre-Reading Module',
    subtitle: 'Stories & Word Association',
    description: 'Chronological picture sorting card game, page turns, interactive story summaries, and left-to-right tracking!',
    badge: 'QUEST 4',
    badgeColor: 'bg-emerald-100 text-emerald-850 border-emerald-200',
    color: 'from-teal-200 via-emerald-50 to-green-150 border-teal-250 text-emerald-950 shadow-teal-100/50',
    accentColor: 'text-emerald-500 bg-emerald-50',
    playColor: 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-300'
  },
  {
    id: 'PRE_WRITING',
    emoji: '✨',
    title: 'Pre-Writing Trails',
    subtitle: 'Finger pathways & tracing',
    description: 'Trace glittering curves, spiral loops, and constellations with sparkling tactile responses!',
    badge: 'QUEST 5',
    badgeColor: 'bg-purple-100 text-purple-850 border-purple-200',
    color: 'from-purple-200 via-fuchsia-50 to-purple-150 border-purple-250 text-purple-950 shadow-purple-100/50',
    accentColor: 'text-purple-500 bg-purple-50',
    playColor: 'bg-purple-500 hover:bg-purple-600 shadow-purple-300'
  },
  {
    id: 'MOTOR_SKILLS',
    emoji: '🧸',
    title: 'Fine Motor Skills',
    subtitle: 'Physics dragging & sort',
    description: 'Arrange lovely sticker pastures, sort mini items into jars, fit shapes, and balance wobbly play sets!',
    badge: 'QUEST 6',
    badgeColor: 'bg-blue-100 text-blue-850 border-blue-200',
    color: 'from-blue-200 via-sky-50 to-blue-150 border-blue-250 text-blue-950 shadow-blue-105/50',
    accentColor: 'text-blue-500 bg-blue-50',
    playColor: 'bg-blue-500 hover:bg-blue-600 shadow-blue-300'
  }
];
