import { GameLevel } from '../../types';

export interface AdventuresSubmodule {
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

export const ADVENTURES_LEVELS: GameLevel[] = [
  {
    id: 71,
    title: 'Talking Cards',
    type: 'logic',
    theme: 'MAGIC',
    description: 'Tap magical card items and hear them speak, laugh, and animate!',
    curriculum: {
      title: 'Vocabulary & Pronunciation',
      skills: ['Animal mimicry', 'Phonic pronunciation', 'Self-confidence', 'Object recognition']
    }
  },
  {
    id: 72,
    title: 'Rhyme Rescue',
    type: 'matching',
    theme: 'MUSIC',
    description: 'Save musical creatures by finding the perfect rhyming words!',
    curriculum: {
      title: 'Rhythm & Sound Recognition',
      skills: ['Rhyme matching', 'Syllable awareness', 'Sound patterns', 'Auditory memory']
    }
  },
  {
    id: 73,
    title: 'Story Adventure',
    type: 'sequencing',
    theme: 'WOODS',
    description: 'Step into a whimsical animated book, make choices, and solve story puzzles!',
    curriculum: {
      title: 'Immersive Storytelling & Morals',
      skills: ['Narrative choice', 'Decision making', 'Social-emotional empathy', 'Sequencing']
    }
  },
  {
    id: 74,
    title: 'Magic Memory Forest',
    type: 'matching',
    theme: 'FOREST',
    description: 'Uncover paired glowing crystals and sleeping creatures in the Enchanted Grove!',
    curriculum: {
      title: 'Spatial Working Memory',
      skills: ['Grid pattern retention', 'Object mapping', 'Focused concentration', 'Observation']
    }
  },
  {
    id: 75,
    title: 'Hide & Seek World',
    type: 'comparison',
    theme: 'JUNGLE',
    description: 'Search dense, fully animated landscapes for hidden magical treasures!',
    curriculum: {
      title: 'Visual Focus & Attention',
      skills: ['Object scanning', 'Scale comparison', 'Clutter filtering', 'Curiosity discovery']
    }
  },
  {
    id: 76,
    title: 'Spot The Difference',
    type: 'comparison',
    theme: 'CANDY',
    description: 'Examine lively, side-by-side scenes to spot delightful differences!',
    curriculum: {
      title: 'Detail Orientation & Precision',
      skills: ['Visual tracking', 'Symmetry alignment', 'Patience & strategy', 'Shape anomalies']
    }
  },
  {
    id: 77,
    title: 'Mini City Planning',
    type: 'ordering',
    theme: 'CITY',
    description: 'Design, build, and color-match your own tiny, bustling playground city!',
    curriculum: {
      title: 'Spatial Arrangement & Creativity',
      skills: ['Strategic zoning', 'Resource placement', 'Color categorization', 'Creative design']
    }
  }
];

export const ADVENTURES_SUBMODULES: AdventuresSubmodule[] = [
  {
    id: 'TALKING_CARDS',
    emoji: '🃏',
    title: 'Talking Cards',
    subtitle: 'Magical Speaking Items',
    description: 'Bring items to life! Animals, shapes, alphabets, and fruits that animate, speak, and make funny mascot sound reactions when tapped.',
    badge: 'Adventure 1',
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
    color: 'from-fuchsia-100 via-pink-50 to-purple-100 border-fuchsia-200 text-fuchsia-950 shadow-purple-50',
    accentColor: 'text-purple-600 bg-purple-50',
    playColor: 'bg-purple-500 hover:bg-purple-600 shadow-purple-300'
  },
  {
    id: 'RHYME_RESCUE',
    emoji: '🎵',
    title: 'Rhyme Rescue',
    subtitle: 'Rhythm, Beat & Song',
    description: 'Save cute musical birds and creatures trapped on sound wave bubbles by matching playful rhymes and completing musical beats together.',
    badge: 'Adventure 2',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    color: 'from-cyan-100 via-sky-50 to-indigo-100 border-sky-200 text-indigo-950 shadow-sky-50',
    accentColor: 'text-indigo-600 bg-indigo-50',
    playColor: 'bg-indigo-500 hover:bg-indigo-600 shadow-indigo-300'
  },
  {
    id: 'STORY_ADVENTURE',
    emoji: '📚',
    title: 'Story Adventure',
    subtitle: 'Choose Your Story Path',
    description: 'Step into interactive fairy tales! Navigate dynamic choices, interact with characters, unlock scenes, and solve cute moral action puzzles.',
    badge: 'Adventure 3',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
    color: 'from-orange-100 via-rose-50 to-red-100 border-rose-200 text-rose-950 shadow-rose-50',
    accentColor: 'text-rose-600 bg-rose-50',
    playColor: 'bg-rose-500 hover:bg-rose-600 shadow-rose-300'
  },
  {
    id: 'MEMORY_FOREST',
    emoji: '🌲',
    title: 'Magic Forest Memory',
    subtitle: 'Enchanted Grid Match',
    description: 'Enter a deep glowing forest! Remember hiding light-bugs, match resting magical pets, and watch the forest light up beautifully with every pair found.',
    badge: 'Adventure 4',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    color: 'from-teal-100 via-emerald-50 to-green-100 border-emerald-250 text-emerald-950 shadow-emerald-50',
    accentColor: 'text-emerald-600 bg-emerald-50',
    playColor: 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-300'
  },
  {
    id: 'HIDE_SEEK',
    emoji: '🔎',
    title: 'Hide & Seek World',
    subtitle: 'Interactive Seek & Find',
    description: 'Explore massive toy rooms, deep blue oceans, and outer space. Seek list of hidden playful items, tap moving structures, and enjoy magical zooms!',
    badge: 'Adventure 5',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    color: 'from-yellow-100 via-amber-50 to-orange-100 border-amber-250 text-amber-950 shadow-amber-50',
    accentColor: 'text-orange-600 bg-orange-50',
    playColor: 'bg-amber-500 hover:bg-amber-600 shadow-amber-300'
  },
  {
    id: 'SPOT_DIFFERENCE',
    emoji: '⚖️',
    title: 'Spot The Difference',
    subtitle: 'Lively Animated Scenes',
    description: 'Find tiny hidden difference secrets between two dancing side-by-side scenes of a playground, a sweets wonderland, or an underwater kingdom.',
    badge: 'Adventure 6',
    badgeColor: 'bg-sky-100 text-sky-800 border-sky-200',
    color: 'from-sky-100 via-blue-50 to-sky-100 border-sky-250 text-sky-950 shadow-sky-50',
    accentColor: 'text-sky-600 bg-sky-50',
    playColor: 'bg-sky-500 hover:bg-sky-600 shadow-sky-300'
  },
  {
    id: 'CITY_PLANNING',
    emoji: '🏙️',
    title: 'Mini City Planner',
    subtitle: 'Build Your Tiny World',
    description: 'Construct a cozy children\'s wonderland! Drag-and-drop colorful houses, tree-parks, animated cars, ice cream shops. Paint paths and trigger weather!',
    badge: 'Adventure 7',
    badgeColor: 'bg-teal-100 text-teal-800 border-teal-200',
    color: 'from-emerald-100 via-teal-50 to-cyan-100 border-teal-250 text-teal-950 shadow-teal-50',
    accentColor: 'text-teal-600 bg-teal-50',
    playColor: 'bg-teal-500 hover:bg-teal-600 shadow-teal-300'
  }
];
