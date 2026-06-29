/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GameState = 'LANDING' | 'HOME' | 'MAP' | 'PLAYING' | 'SUMMARY' | 'STUDENT_DASHBOARD' | 'PARENT_DASHBOARD' | 'TEACHER_DASHBOARD' | 'ADMIN_PLATFORM' | 'EXPLORER';

export interface LevelProgress {
  id: number;
  unlocked: boolean;
  score: number;
  stars: number;
  completed: boolean;
}

export interface Badge {
  id: string;
  title: string;
  icon: string;
  unlockedAt: number;
}

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface MascotCustomization {
  mascotType: 'EXPLORER' | 'ROBOT' | 'LION' | 'ALIEN';
  bodyColor: string;
  accessory: string | null;
}

export const MASCOT_TYPES = [
  { id: 'EXPLORER', icon: '🎒', name: 'Adventurer' },
  { id: 'ROBOT', icon: '🤖', name: 'Number Bot' },
  { id: 'LION', icon: '🦁', name: 'Math Lion' },
  { id: 'ALIEN', icon: '👾', name: 'Zero Hero' },
] as const;

export interface SkillStats {
  counting: number;
  matching: number;
  sequencing: number;
  comparison: number;
  ordering: number;
  addition: number;
  decomposition: number;
  logic: number;
}

export interface UserProfile {
  xp: number;
  stars: number;
  playerLevel: number;
  currentLevel: number;
  unlockedLevels: number[];
  completedLevels: number[];
  levelStars: Record<number, number>;
  badges: Badge[];
  difficulty: Difficulty;
  streak: number;
  lastLogin: number;
  lastClaimedDate: string | null;
  shownTutorials: string[];
  customization: MascotCustomization;
  skills: SkillStats;
  consecutivePerfectLevels?: number;
  levelMasteryDates?: Record<number, number>;
  
  // Preschool Updates fields
  learningLevel?: 'Nursery' | 'LKG' | 'UKG' | 'Kindergarten' | 'Homeschool Preschool' | string;
  childName?: string;
  childAge?: number;
  childAvatar?: string;
  onboarded?: boolean;
  schoolType?: 'Preschool' | 'Kindergarten' | 'Early Learning Center' | 'Daycare' | 'Homeschool Group';
  schoolName?: string;
}

export const MASCOT_COLORS = [
  { id: 'blue', color: '#60a5fa', name: 'Blue Sky' },
  { id: 'pink', color: '#f472b6', name: 'Pink Berry' },
  { id: 'green', color: '#4ade80', name: 'Green Garden' },
  { id: 'yellow', color: '#fbbf24', name: 'Yellow Sunshine' },
  { id: 'purple', color: '#a855f7', name: 'Purple Magic' },
];

export const ACCESSORIES = [
  { id: 'crown', icon: '👑', name: 'Royal Crown' },
  { id: 'glasses', icon: '👓', name: 'Super Specs' },
  { id: 'hat', icon: '🎩', name: 'Magic Hat' },
  { id: 'star', icon: '⭐', name: 'Star Badge' },
  { id: 'medal', icon: '🏅', name: 'Hero Medal' },
];

export const XP_PER_LEVEL = 100;

export const DAILY_REWARDS = [
  { day: 1, reward: 20, type: 'XP', icon: '✨' },
  { day: 2, reward: 5, type: 'STARS', icon: '⭐' },
  { day: 3, reward: 50, type: 'XP', icon: '💎' },
  { day: 4, reward: 10, type: 'STARS', icon: '🌟' },
  { day: 5, reward: 100, type: 'XP', icon: '🏆' },
];

export interface LearningObjective {
  title: string;
  skills: string[];
}

export interface GameLevel {
  id: number;
  title: string;
  type: keyof SkillStats;
  theme: string;
  description: string;
  curriculum: LearningObjective;
}

export const LEVELS: GameLevel[] = [
  { 
    id: 1, 
    title: 'Jungle Counting', 
    type: 'counting', 
    theme: 'JUNGLE', 
    description: 'Count the happy animals!',
    curriculum: {
      title: 'Number Sense & Counting',
      skills: ['1-to-1 Correspondence', 'Cardinality', 'Numeral Recognition']
    }
  },
  { 
    id: 2, 
    title: 'Candy Matcher', 
    type: 'matching', 
    theme: 'CANDY', 
    description: 'Find the sweet pairs!',
    curriculum: {
      title: 'Visual Discrimination',
      skills: ['Set Matching', 'Attribute Recognition', 'Subitizing']
    }
  },
  { 
    id: 3, 
    title: 'Rainbow Bridge', 
    type: 'sequencing', 
    theme: 'RAINBOW', 
    description: 'Fix the color bridge!',
    curriculum: {
      title: 'Strategic Sequencing',
      skills: ['Forward Counting', 'Mental Number Line', 'Missing Numbers']
    }
  },
  { 
    id: 4, 
    title: 'Treasure Maze', 
    type: 'comparison', 
    theme: 'TREASURE', 
    description: 'Find the biggest loot!',
    curriculum: {
      title: 'Set Comparison',
      skills: ['More/Less Concepts', 'Magnitude Estimation', 'Inequality Basis']
    }
  },
  { 
    id: 5, 
    title: 'Magical Train', 
    type: 'ordering', 
    theme: 'FANTASY', 
    description: 'Build the track adventure!',
    curriculum: {
      title: 'Ordinal Relationships',
      skills: ['First/Last Positions', 'Relative Size', 'Step-by-step Planning']
    }
  },
  { 
    id: 6, 
    title: 'Space Sums', 
    type: 'addition', 
    theme: 'SPACE', 
    description: 'Combine the alien pets!',
    curriculum: {
      title: 'Early Arithmetic',
      skills: ['Composition of 10', 'Part-Part-Whole', 'Addition Readiness']
    }
  },
  { 
    id: 7, 
    title: 'Ocean Bonds', 
    type: 'decomposition', 
    theme: 'OCEAN', 
    description: 'Complete the bubble bridge!',
    curriculum: {
      title: 'Number Decomposition',
      skills: ['Breaking Numbers', 'Subtraction Basis', 'Flexible Grouping']
    }
  },
  { 
    id: 8, 
    title: 'Pattern Picnic', 
    type: 'logic', 
    theme: 'JUNGLE', 
    description: 'Decorate the explorer party!',
    curriculum: {
      title: 'Algebraic Logic',
      skills: ['Pattern Continuation', 'Predictive Analysis', 'Rule Identification']
    }
  },
];
