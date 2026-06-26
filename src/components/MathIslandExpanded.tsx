/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, BookOpen, Star, Trophy, Sparkles, AlertCircle, Play, Eye, RotateCcw } from 'lucide-react';
import { UserProfile, Badge } from '../types';
import { useSound } from './SoundManager';
import { triggerSideCannons } from '../lib/confetti';

interface MathIslandExpandedProps {
  onExit: () => void;
  profile: UserProfile;
  xp: number;
  stars: number;
  playerLevel: number;
  completedLevels: number[];
  levelStars: Record<number, number>;
  onUpdateProfileFields?: (fields: Partial<UserProfile>) => void;
}

type ModuleType = 'COUNTING_ADVENTURE' | 'NUMBER_RECOGNITION' | 'MISSING_NUMBERS' | 'BIGGER_SMALLER' | 'SORTING_FUN';

interface ModuleConfig {
  id: ModuleType;
  title: string;
  emoji: string;
  description: string;
  badgeCode: string;
  badgeEmoji: string;
  colorGrad: string;
  badgeColor: string;
}

const MODULES_DATA: ModuleConfig[] = [
  {
    id: 'COUNTING_ADVENTURE',
    title: 'Counting Adventure',
    emoji: '🐒',
    description: 'Count adorable jungle helpers, tap correct number keys & excel in hand-to-eye counting!',
    badgeCode: 'MATH_COUNTING_HERO',
    badgeEmoji: '🎖️',
    colorGrad: 'from-amber-400 via-orange-400 to-yellow-500',
    badgeColor: 'border-orange-300 text-orange-800 bg-orange-50',
  },
  {
    id: 'NUMBER_RECOGNITION',
    title: 'Number Recognition',
    emoji: '🍓',
    description: 'Interact with numbers 1-20, match cute sets of dot berries & establish digital associations!',
    badgeCode: 'MATH_NUMBER_DETECTIVE',
    badgeEmoji: '🏆',
    colorGrad: 'from-pink-400 via-rose-400 to-red-500',
    badgeColor: 'border-rose-300 text-rose-800 bg-rose-50',
  },
  {
    id: 'MISSING_NUMBERS',
    title: 'Missing Numbers',
    emoji: '🚂',
    description: 'Construct gap bridge planks & repair the magical sequence math train pathways!',
    badgeCode: 'MATH_BRIDGE_REPAIRER',
    badgeEmoji: '🌈',
    colorGrad: 'from-cyan-400 via-blue-500 to-indigo-600',
    badgeColor: 'border-blue-300 text-blue-800 bg-blue-50',
  },
  {
    id: 'BIGGER_SMALLER',
    title: 'Bigger or Smaller',
    emoji: '🐘',
    description: 'Compare weights, sort heights, and balance scales with small kittens and GIANT dinosaurs!',
    badgeCode: 'MATH_SIZE_CHAMPION',
    badgeEmoji: '⚖️',
    colorGrad: 'from-violet-400 via-purple-500 to-fuchsia-600',
    badgeColor: 'border-purple-300 text-purple-800 bg-purple-50',
  },
  {
    id: 'SORTING_FUN',
    title: 'Sorting Fun',
    emoji: '🧸',
    description: 'Group items, classify objects by color & manage chaotic small and giant toy chests!',
    badgeCode: 'MATH_CLASSIFICATION_WIZ',
    badgeEmoji: '👑',
    colorGrad: 'from-emerald-400 via-teal-500 to-green-600',
    badgeColor: 'border-teal-300 text-teal-800 bg-teal-50',
  }
];

export const MathIslandExpanded: React.FC<MathIslandExpandedProps> = ({
  onExit,
  profile,
  xp,
  stars,
  playerLevel,
  completedLevels,
  levelStars,
  onUpdateProfileFields
}) => {
  const { playSound } = useSound();
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'LEARN' | 'PLAY' | 'QUIZ'>('OVERVIEW');
  const [selectedModule, setSelectedModule] = useState<ModuleConfig | null>(null);

  // States for interactive components
  const [lessonSlide, setLessonSlide] = useState(0);
  const [progressTracker, setProgressTracker] = useState<Record<string, { lessonDone: boolean; playDone: boolean; quizDone: boolean }>>(() => {
    // Attempt local storage recall, with sensible defaults
    try {
      const stored = localStorage.getItem('MATH_EXPANDED_PROGRESS');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return {
      COUNTING_ADVENTURE: { lessonDone: false, playDone: false, quizDone: false },
      NUMBER_RECOGNITION: { lessonDone: false, playDone: false, quizDone: false },
      MISSING_NUMBERS: { lessonDone: false, playDone: false, quizDone: false },
      BIGGER_SMALLER: { lessonDone: false, playDone: false, quizDone: false },
      SORTING_FUN: { lessonDone: false, playDone: false, quizDone: false }
    };
  });

  const saveTrackers = (newTrackers: typeof progressTracker) => {
    setProgressTracker(newTrackers);
    try {
      localStorage.setItem('MATH_EXPANDED_PROGRESS', JSON.stringify(newTrackers));
    } catch (e) {}
  };

  // Activity States
  // 1. Counting Adventure Activity State
  const [countCount, setCountCount] = useState<number>(0);
  const [countItems, setCountItems] = useState<{ id: number; left: number; top: number; size: number }[]>([]);
  const [countOptions, setCountOptions] = useState<number[]>([]);
  const [countingStage, setCountingStage] = useState(1);
  const [countAnswered, setCountAnswered] = useState<boolean | null>(null);

  // 2. Number Recognition Activity State (Memory matching game)
  const [matchCards, setMatchCards] = useState<{ id: number; value: any; type: 'number' | 'dots'; open: boolean; matched: boolean }[]>([]);
  const [selectedMatchIndices, setSelectedMatchIndices] = useState<number[]>([]);
  const [matchDone, setMatchDone] = useState(false);

  // 3. Missing Numbers Sequence Bridge Plank
  const [sequenceNumbers, setSequenceNumbers] = useState<(number | '?')[]>([]);
  const [sequenceAnswer, setSequenceAnswer] = useState<number>(0);
  const [sequenceOptions, setSequenceOptions] = useState<number[]>([]);
  const [sequenceStage, setSequenceStage] = useState(1);
  const [sequenceSuccess, setSequenceSuccess] = useState<boolean | null>(null);

  // 4. Bigger or Smaller Activity State
  const [compSide, setCompSide] = useState<{ left: { emoji: string; count: number; value: number }; right: { emoji: string; count: number; value: number }; questionType: 'LARGER' | 'HEAVIER' | 'MORE' } | null>(null);
  const [compStage, setCompStage] = useState(1);
  const [compSuccess, setCompSuccess] = useState<boolean | null>(null);

  // 5. Sorting Fun State
  const [sortItems, setSortItems] = useState<{ id: number; emoji: string; category: 'SMALL' | 'LARGE'; sorted: boolean; isDragging?: boolean }[]>([]);
  const [sortedCount, setSortedCount] = useState(0);

  // Quiz State
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Helper to get module progress percentage
  const getModuleProgress = (modId: ModuleType) => {
    const tracking = progressTracker[modId];
    if (!tracking) return 0;
    let parts = 0;
    if (tracking.lessonDone) parts += 33;
    if (tracking.playDone) parts += 33;
    if (tracking.quizDone) parts += 34;
    return parts;
  };

  // Helper to trigger confetti and badges
  const handleMilestone = (title: string, xpReward: number, starsReward: number, badgeId?: string, badgeEmoji?: string) => {
    playSound('CELEBRATE');
    triggerSideCannons();
    
    let updatedBadges = [...profile.badges];
    if (badgeId && !profile.badges.some(b => b.id === badgeId)) {
      const newBadge: Badge = {
        id: badgeId,
        title: title,
        icon: badgeEmoji || '🏅',
        unlockedAt: Date.now()
      };
      updatedBadges.push(newBadge);
    }

    if (onUpdateProfileFields) {
      onUpdateProfileFields({
        xp: xp + xpReward,
        stars: stars + starsReward,
        badges: updatedBadges
      });
    }
  };

  // Lesson actions
  const handleStartLesson = (mod: ModuleConfig) => {
    playSound('POP');
    setSelectedModule(mod);
    setLessonSlide(0);
    setActiveTab('LEARN');
  };

  const handleNextLessonSlide = (totalSlides: number) => {
    playSound('CLICK');
    if (lessonSlide < totalSlides - 1) {
      setLessonSlide(prev => prev + 1);
    } else {
      // Completed lesson
      if (selectedModule) {
        const modId = selectedModule.id;
        const tracking = progressTracker[modId];
        if (!tracking.lessonDone) {
          const updated = {
            ...progressTracker,
            [modId]: { ...tracking, lessonDone: true }
          };
          saveTrackers(updated);
          handleMilestone(`${selectedModule.title} Scholar`, 50, 2);
        }
      }
      setActiveTab('OVERVIEW');
    }
  };

  // Setup Activities
  const startCountingActivity = () => {
    playSound('LEVEL_UP');
    setCountingStage(1);
    setCountAnswered(null);
    setupCountingStage(1);
    setActiveTab('PLAY');
  };

  const setupCountingStage = (stage: number) => {
    const targetCount = Math.floor(Math.random() * 8) + 2; // 2 - 9
    setCountCount(targetCount);
    
    // Generate lovely visual items
    const elements: typeof countItems = [];
    const emojis = ['🎈', '🌸', '🦋', '🐥', '🐸', '🐢', '🍎', '⭐'];
    const activeEmojiIndex = Math.floor(Math.random() * emojis.length);
    
    for (let i = 0; i < targetCount; i++) {
      elements.push({
        id: i,
        left: 10 + Math.random() * 80, // % width
        top: 10 + Math.random() * 65,  // % height
        size: 32 + Math.random() * 24  // px size
      });
    }
    setCountItems(elements);

    // Set interactive options (one correct, two incorrect)
    const options = [targetCount];
    while (options.length < 3) {
      const alt = Math.max(1, targetCount + (Math.random() > 0.5 ? 1 : -1) * (Math.floor(Math.random() * 3) + 1));
      if (!options.includes(alt)) {
        options.push(alt);
      }
    }
    setCountOptions(options.sort(() => Math.random() - 0.5));
  };

  const submitCountingSelection = (chosen: number) => {
    if (chosen === countCount) {
      playSound('CORRECT');
      setCountAnswered(true);
      setTimeout(() => {
        if (countingStage < 3) {
          const nextS = countingStage + 1;
          setCountingStage(nextS);
          setCountAnswered(null);
          setupCountingStage(nextS);
        } else {
          // Completed activity
          if (selectedModule) {
            const modId = selectedModule.id;
            const tracking = progressTracker[modId];
            if (!tracking.playDone) {
              const updated = {
                ...progressTracker,
                [modId]: { ...tracking, playDone: true }
              };
              saveTrackers(updated);
              handleMilestone(`${selectedModule.title} Player`, 100, 3);
            }
          }
          setActiveTab('OVERVIEW');
        }
      }, 1500);
    } else {
      playSound('WRONG');
      setCountAnswered(false);
      setTimeout(() => setCountAnswered(null), 1200);
    }
  };

  // Match Game Setup
  const startMatchActivity = () => {
    playSound('LEVEL_UP');
    setMatchDone(false);
    setSelectedMatchIndices([]);
    
    const itemsList = [
      { id: 1, val: 3, dotsNum: 3 },
      { id: 2, val: 5, dotsNum: 5 },
      { id: 3, val: 7, dotsNum: 7 },
      { id: 4, val: 4, dotsNum: 4 }
    ];

    const cardsSetup: typeof matchCards = [];
    itemsList.forEach((it, idx) => {
      // Digit Card
      cardsSetup.push({
        id: idx * 2,
        value: it.val,
        type: 'number',
        open: false,
        matched: false
      });
      // Dot Count Card
      cardsSetup.push({
        id: idx * 2 + 1,
        value: it.dotsNum,
        type: 'dots',
        open: false,
        matched: false
      });
    });

    setMatchCards(cardsSetup.sort(() => Math.random() - 0.5));
    setActiveTab('PLAY');
  };

  const handleFlipCard = (index: number) => {
    if (matchCards[index].matched || matchCards[index].open || selectedMatchIndices.length >= 2) return;
    playSound('DRAG');
    
    const nextCards = [...matchCards];
    nextCards[index].open = true;
    setMatchCards(nextCards);

    const nextSelected = [...selectedMatchIndices, index];
    setSelectedMatchIndices(nextSelected);

    if (nextSelected.length === 2) {
      const [firstIdx, secondIdx] = nextSelected;
      const firstCard = matchCards[firstIdx];
      const secondCard = matchCards[secondIdx];

      if (firstCard.value === secondCard.value && firstCard.type !== secondCard.type) {
        // MATCH found
        setTimeout(() => {
          playSound('CORRECT');
          const matchedCards = nextCards.map((c, i) => {
            if (i === firstIdx || i === secondIdx) {
              return { ...c, matched: true, open: true };
            }
            return c;
          });
          setMatchCards(matchedCards);
          setSelectedMatchIndices([]);

          // Checked completed matching
          if (matchedCards.every(c => c.matched)) {
            setMatchDone(true);
            setTimeout(() => {
              if (selectedModule) {
                const modId = selectedModule.id;
                const tracking = progressTracker[modId];
                if (!tracking.playDone) {
                  const updated = {
                    ...progressTracker,
                    [modId]: { ...tracking, playDone: true }
                  };
                  saveTrackers(updated);
                  handleMilestone(`${selectedModule.title} Master`, 100, 3);
                }
              }
              setActiveTab('OVERVIEW');
            }, 1800);
          }
        }, 800);
      } else {
        // NO match
        setTimeout(() => {
          playSound('WRONG');
          const closedCards = nextCards.map((c, i) => {
            if (i === firstIdx || i === secondIdx) {
              return { ...c, open: false };
            }
            return c;
          });
          setMatchCards(closedCards);
          setSelectedMatchIndices([]);
        }, 1200);
      }
    }
  };

  // Sequencer Setup
  const startMissingNumbersActivity = () => {
    playSound('LEVEL_UP');
    setSequenceStage(1);
    setSequenceSuccess(null);
    setupSequenceStage(1);
    setActiveTab('PLAY');
  };

  const setupSequenceStage = (stage: number) => {
    const start = Math.floor(Math.random() * 10) + 1; // 1-10
    const sequence: (number | '?')[] = [start, start + 1, start + 2, start + 3];
    const missingIndex = Math.floor(Math.random() * 3) + 1; // index 1 to 3
    const correctVal = sequence[missingIndex];
    sequence[missingIndex] = '?';

    setSequenceNumbers(sequence);
    setSequenceAnswer(correctVal);

    // Create selection planks
    const choices = [correctVal];
    while (choices.length < 3) {
      const badVal = start + Math.floor(Math.random() * 6);
      if (!choices.includes(badVal) && badVal !== correctVal && badVal > 0) {
        choices.push(badVal);
      }
    }
    setSequenceOptions(choices.sort(() => Math.random() - 0.5));
  };

  const submitSequencePlank = (chosen: number) => {
    if (chosen === sequenceAnswer) {
      playSound('CORRECT');
      setSequenceSuccess(true);
      setTimeout(() => {
        if (sequenceStage < 3) {
          const nextS = sequenceStage + 1;
          setSequenceStage(nextS);
          setSequenceSuccess(null);
          setupSequenceStage(nextS);
        } else {
          if (selectedModule) {
            const modId = selectedModule.id;
            const tracking = progressTracker[modId];
            if (!tracking.playDone) {
              const updated = {
                ...progressTracker,
                [modId]: { ...tracking, playDone: true }
              };
              saveTrackers(updated);
              handleMilestone(`${selectedModule.title} Master`, 100, 3);
            }
          }
          setActiveTab('OVERVIEW');
        }
      }, 1500);
    } else {
      playSound('WRONG');
      setSequenceSuccess(false);
      setTimeout(() => setSequenceSuccess(null), 1200);
    }
  };

  // Comparer Setup
  const startBiggerSmallerActivity = () => {
    playSound('LEVEL_UP');
    setCompStage(1);
    setCompSuccess(null);
    setupCompStage(1);
    setActiveTab('PLAY');
  };

  const setupCompStage = (stage: number) => {
    const questions: ('LARGER' | 'HEAVIER' | 'MORE')[] = ['LARGER', 'HEAVIER', 'MORE'];
    const activeQuestion = questions[Math.floor(Math.random() * questions.length)];

    let leftItem: typeof compSide.left;
    let rightItem: typeof compSide.right;

    if (activeQuestion === 'LARGER') {
      const sizes = [
        { emoji: '🐘', value: 10, name: 'Elephant' },
        { emoji: '🦕', value: 12, name: 'Dinosaur' },
        { emoji: '🐭', value: 2, name: 'Mouse' },
        { emoji: '🐞', value: 1, name: 'Ladybug' },
        { emoji: '🐱', value: 3, name: 'Kitten' }
      ];
      sizes.sort(() => Math.random() - 0.5);
      leftItem = { emoji: sizes[0].emoji, count: 1, value: sizes[0].value };
      rightItem = { emoji: sizes[1].emoji, count: 1, value: sizes[1].value };
    } else if (activeQuestion === 'HEAVIER') {
      const weights = [
        { emoji: '🧱', value: 9, name: 'Stone Brick' },
        { emoji: '🪶', value: 1, name: 'Soft Feather' },
        { emoji: '🎁', value: 5, name: 'Toy Box' },
        { emoji: '🎈', value: 2, name: 'Baloon' }
      ];
      weights.sort(() => Math.random() - 0.5);
      leftItem = { emoji: weights[0].emoji, count: 1, value: weights[0].value };
      rightItem = { emoji: weights[1].emoji, count: 1, value: weights[1].value };
    } else {
      // MORE count
      const leftCount = Math.floor(Math.random() * 5) + 1;
      let rightCount = Math.floor(Math.random() * 5) + 1;
      while (rightCount === leftCount) {
        rightCount = Math.floor(Math.random() * 5) + 1;
      }
      const emoji = Math.random() > 0.5 ? '⭐' : '🍓';
      leftItem = { emoji, count: leftCount, value: leftCount };
      rightItem = { emoji, count: rightCount, value: rightCount };
    }

    setCompSide({
      left: leftItem,
      right: rightItem,
      questionType: activeQuestion
    });
  };

  const submitCompSide = (side: 'LEFT' | 'RIGHT') => {
    if (!compSide) return;
    const isLeftWinner = compSide.left.value > compSide.right.value;
    const isCorrect = (side === 'LEFT' && isLeftWinner) || (side === 'RIGHT' && !isLeftWinner);

    if (isCorrect) {
      playSound('CORRECT');
      setCompSuccess(true);
      setTimeout(() => {
        if (compStage < 3) {
          const nextS = compStage + 1;
          setCompStage(nextS);
          setCompSuccess(null);
          setupCompStage(nextS);
        } else {
          if (selectedModule) {
            const modId = selectedModule.id;
            const tracking = progressTracker[modId];
            if (!tracking.playDone) {
              const updated = {
                ...progressTracker,
                [modId]: { ...tracking, playDone: true }
              };
              saveTrackers(updated);
              handleMilestone(`${selectedModule.title} Master`, 100, 3);
            }
          }
          setActiveTab('OVERVIEW');
        }
      }, 1500);
    } else {
      playSound('WRONG');
      setCompSuccess(false);
      setTimeout(() => setCompSuccess(null), 1200);
    }
  };

  // Sorting Activity Setup
  const startSortingActivity = () => {
    playSound('LEVEL_UP');
    setSortedCount(0);
    
    // Create random tiny and giant goods
    const initialItems = [
      { id: 1, emoji: '🍪', category: 'SMALL' as const, sorted: false },
      { id: 2, emoji: '🦕', category: 'LARGE' as const, sorted: false },
      { id: 3, emoji: '🧁', category: 'SMALL' as const, sorted: false },
      { id: 4, emoji: '🏠', category: 'LARGE' as const, sorted: false },
      { id: 5, emoji: '🍓', category: 'SMALL' as const, sorted: false },
      { id: 6, emoji: '✈️', category: 'LARGE' as const, sorted: false }
    ].sort(() => Math.random() - 0.5);

    setSortItems(initialItems);
    setActiveTab('PLAY');
  };

  const handleSortItem = (itemId: number, targetBox: 'SMALL' | 'LARGE') => {
    const matchedItem = sortItems.find(item => item.id === itemId);
    if (!matchedItem || matchedItem.sorted) return;

    if (matchedItem.category === targetBox) {
      playSound('CORRECT');
      const updated = sortItems.map(item => {
        if (item.id === itemId) return { ...item, sorted: true };
        return item;
      });
      setSortItems(updated);
      
      const newCount = sortedCount + 1;
      setSortedCount(newCount);

      if (newCount === updated.length) {
        setTimeout(() => {
          if (selectedModule) {
            const modId = selectedModule.id;
            const tracking = progressTracker[modId];
            if (!tracking.playDone) {
              const updatedTP = {
                ...progressTracker,
                [modId]: { ...tracking, playDone: true }
              };
              saveTrackers(updatedTP);
              handleMilestone(`${selectedModule.title} Organizer`, 100, 3);
            }
          }
          setActiveTab('OVERVIEW');
        }, 1200);
      }
    } else {
      playSound('WRONG');
    }
  };

  // Launch Play Router
  const handleLaunchActivity = (mod: ModuleConfig) => {
    setSelectedModule(mod);
    if (mod.id === 'COUNTING_ADVENTURE') startCountingActivity();
    else if (mod.id === 'NUMBER_RECOGNITION') startMatchActivity();
    else if (mod.id === 'MISSING_NUMBERS') startMissingNumbersActivity();
    else if (mod.id === 'BIGGER_SMALLER') startBiggerSmallerActivity();
    else if (mod.id === 'SORTING_FUN') startSortingActivity();
  };

  // Quiz Setup
  const [quizzesList] = useState<Record<ModuleType, { question: string; options: string[]; answerIndex: number }[]>>({
    COUNTING_ADVENTURE: [
      { question: 'If you have 3 juicy watermelons and find 1 more, how many do you have total?', options: ['3', '4', '5'], answerIndex: 1 },
      { question: 'Which picture shows exactly 5 items?', options: ['🍉🍉🍉🍉', '🍉🍉🍉🍉🍉', '🍉🍉🍉'], answerIndex: 1 },
      { question: 'Tap the correct number of stars on a standard hand thumb count!', options: ['5', '3', '8'], answerIndex: 0 }
    ],
    NUMBER_RECOGNITION: [
      { question: 'What is the numeric symbol for the word TEN?', options: ['01', '10', '100'], answerIndex: 1 },
      { question: 'Find which number is larger in value:', options: ['12', '19', '8'], answerIndex: 1 },
      { question: 'How do we write thirteen in numerals?', options: ['13', '31', '3'], answerIndex: 0 }
    ],
    MISSING_NUMBERS: [
      { question: 'Complete the number chain: 4, 5, 6, [ ? ]', options: ['7', '5', '8'], answerIndex: 0 },
      { question: 'What number logic comes directly before 12?', options: ['10', '13', '11'], answerIndex: 2 },
      { question: 'Patch this track sequence: L, [?], N, O', options: ['A', 'M', 'P'], answerIndex: 1 }
    ],
    BIGGER_SMALLER: [
      { question: 'Which cute animal fits in your tiny cup?', options: ['🐱 Kitten', '🐘 Elephant', '🦒 Giraffe'], answerIndex: 0 },
      { question: 'Compare these weight logs: Which is balloon-light?', options: ['🏠 Wooden House', '🎈 Giant Balloon', '🧱 Rock Block'], answerIndex: 1 },
      { question: 'If Box A has 9 apples and Box B has 3, which box is smaller in quantity?', options: ['Box A', 'Box B', 'Both are equal'], answerIndex: 1 }
    ],
    SORTING_FUN: [
      { question: 'If we group items by color: Where does a bright Red Cherry go?', options: ['Blue Sandbox Bucket', 'Yellow Sandbox Bucket', 'Red Sandbox Bucket'], answerIndex: 2 },
      { question: 'Classify this animal: Where does a playful Octopus live?', options: ['🌳 Forest Jungle', '🌊 Deep Ocean', '🏔️ Cold Mountain'], answerIndex: 1 },
      { question: 'Would you put a Giant Ship in the small or large toy chest?', options: ['Small Box', 'Large Chest', 'Hand Pack'], answerIndex: 1 }
    ]
  });

  const handleLaunchQuiz = (mod: ModuleConfig) => {
    playSound('LEVEL_UP');
    setSelectedModule(mod);
    setQuizIndex(0);
    setSelectedQuizOption(null);
    setQuizScore(0);
    setQuizFinished(false);
    setActiveTab('QUIZ');
  };

  const handleSelectQuizOption = (optIdx: number) => {
    if (selectedQuizOption !== null) return;
    setSelectedQuizOption(optIdx);
    const modQuizzes = quizzesList[selectedModule!.id];
    const isCorrect = optIdx === modQuizzes[quizIndex].answerIndex;

    if (isCorrect) {
      playSound('CORRECT');
      setQuizScore(prev => prev + 1);
    } else {
      playSound('WRONG');
    }

    setTimeout(() => {
      if (quizIndex < modQuizzes.length - 1) {
        setQuizIndex(prev => prev + 1);
        setSelectedQuizOption(null);
      } else {
        setQuizFinished(true);
        // Completed Quiz
        const modId = selectedModule!.id;
        const tracking = progressTracker[modId];
        const isPerfect = quizScore + (isCorrect ? 1 : 0) === modQuizzes.length;
        
        if (!tracking.quizDone) {
          const updated = {
            ...progressTracker,
            [modId]: { ...tracking, quizDone: true }
          };
          saveTrackers(updated);
          handleMilestone(
            selectedModule!.title + ' Graduate',
            150,
            5,
            selectedModule!.badgeCode,
            selectedModule!.badgeEmoji
          );
        } else if (isPerfect) {
          // Re-won perfect score
          playSound('CELEBRATE');
          triggerSideCannons();
        }
      }
    }, 1500);
  };

  return (
    <div className="flex flex-col items-center w-full px-4 max-w-5xl mx-auto mt-4 z-10 relative">
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Slow drifting stars and clouds behind maths component */}
        <div className="absolute top-10 left-10 text-yellow-300 opacity-20 text-4xl animate-bounce" style={{ animationDuration: '6s' }}>⭐</div>
        <div className="absolute bottom-20 right-16 text-yellow-400 opacity-25 text-3xl animate-bounce" style={{ animationDuration: '8s' }}>⭐</div>
        <div className="absolute top-1/3 right-1/4 text-pink-400 opacity-15 text-5xl animate-pulse">☁️</div>
        <div className="absolute bottom-1/3 left-1/4 text-violet-300 opacity-20 text-6xl">🦋</div>
      </div>

      {activeTab === 'OVERVIEW' && (
        <>
          {/* Header row with Back to subjects path */}
          <div className="w-full flex flex-col md:flex-row items-center justify-between gap-4 mb-6 select-none relative z-10">
            <motion.button
              whileHover={{ scale: 1.05, x: -4 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { playSound('CLICK'); onExit(); }}
              className="flex items-center gap-2 bg-white px-5 py-2.5 rounded-2xl shadow-md border-2 border-slate-100 text-slate-700 hover:text-slate-900 cursor-pointer text-xs sm:text-sm font-sans font-black uppercase tracking-wider"
            >
              <ArrowLeft className="w-4 h-4 text-slate-500" />
              🏡 Map Board
            </motion.button>

            <div className="flex flex-col items-center md:items-end text-center md:text-right">
              <h2 className="text-2xl md:text-3xl font-display font-black text-slate-800 tracking-tight leading-none uppercase flex items-center gap-2">
                <span>📐</span> Mathematics Island
              </h2>
              <p className="text-slate-400 font-display font-bold text-[9px] sm:text-xs uppercase tracking-widest mt-1">
                Explore five newly upgraded interactive pathways
              </p>
            </div>
          </div>

          {/* Interactive progress master header */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full bg-gradient-to-br from-yellow-300/30 via-amber-200/20 to-orange-200/30 p-5 rounded-[2.5rem] border-4 border-amber-300/40 shadow-xl shadow-yellow-101/5 mb-8 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4"
          >
            <div className="absolute -top-6 -left-6 text-yellow-400 text-6xl opacity-30 select-none">✨</div>
            <div className="absolute -bottom-6 -right-6 text-orange-400 text-6xl opacity-30 select-none">👑</div>

            <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
              <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-[#eab308] text-white rounded-2xl flex items-center justify-center text-3xl shadow-sm border-2 border-white ring-4 ring-amber-300/30">
                👑
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-display font-black text-slate-800 uppercase leading-none">Mathematics Master</h3>
                <div className="mt-2 flex items-center justify-center md:justify-start gap-1.5 flex-wrap">
                  <span className="bg-white/85 border border-amber-200 text-amber-800 text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full">
                    Level {playerLevel}
                  </span>
                  <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full">
                    Badge progress: {(Object.values(progressTracker) as any[]).filter(t => t.quizDone).length}/5
                  </span>
                  <span className="bg-pink-50 border border-pink-100 text-pink-700 text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full">
                    {xp} XP Earned
                  </span>
                </div>
              </div>
            </div>

            {/* Total progress calculation bar */}
            <div className="w-full md:max-w-xs shrink-0 self-stretch flex flex-col justify-center">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider">Island Completion</span>
                <span className="font-mono text-[10px] font-black text-amber-700 bg-white/80 px-2 py-0.5 rounded-md border border-amber-200 shadow-inner">
                  {Math.round(MODULES_DATA.reduce((acc, current) => acc + getModuleProgress(current.id), 0) / MODULES_DATA.length)}%
                </span>
              </div>
              <div className="h-4.5 bg-white border border-amber-200/55 rounded-full p-0.5 overflow-hidden shadow-inner flex items-center w-full">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(4, Math.round(MODULES_DATA.reduce((acc, current) => acc + getModuleProgress(current.id), 0) / MODULES_DATA.length))}%` }}
                  className="h-full bg-gradient-to-r from-amber-400 to-orange-400 rounded-full shadow-[0_1px_2px_rgba(234,179,8,0.2)] transition-all"
                />
              </div>
            </div>
          </motion.div>

          {/* Module pathway cards list */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full mb-12 relative z-10">
            {MODULES_DATA.map((mod) => {
              const prog = getModuleProgress(mod.id);
              const tracking = progressTracker[mod.id];
              const isBadgeUnlocked = profile.badges.some(b => b.id === mod.badgeCode);

              return (
                <motion.div
                  key={mod.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.99 }}
                  className={`rounded-3xl border-4 border-white p-5 flex flex-col justify-between shadow-md relative overflow-hidden transition-all duration-300 bg-gradient-to-br from-white/95 to-slate-50/90 hover:shadow-xl hover:border-amber-300/20`}
                >
                  <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 bg-gradient-to-br from-slate-100 to-slate-200/30 rounded-full blur-xl pointer-events-none z-0" />
                  
                  <div className="flex justify-between items-start w-full gap-2 relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="text-4xl filter drop-shadow-sm p-2 bg-slate-50 rounded-2xl border-2 border-slate-100">{mod.emoji}</div>
                      <div>
                        <h4 className="text-md sm:text-lg font-display font-black text-slate-800 leading-tight uppercase tracking-tight">{mod.title}</h4>
                        <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5 block">Mathematics Pathway</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end shrink-0 select-none">
                      <span className={`text-[9px] font-black border uppercase px-2 py-0.5 rounded-full ${mod.badgeColor}`}>
                        {prog}% Done
                      </span>
                    </div>
                  </div>

                  <p className="text-[11.5px] text-slate-600 font-sans mt-3.5 leading-relaxed font-semibold relative z-10">
                    {mod.description}
                  </p>

                  <div className="border-t border-slate-100 mt-4 pt-3 flex flex-col gap-3 relative z-10">
                    {/* Completion status mini bar */}
                    <div className="flex items-center gap-4 text-[10px] font-sans font-black uppercase text-slate-500 justify-between select-none">
                      <div className="flex items-center gap-1">
                        <span className={tracking.lessonDone ? 'text-emerald-500' : 'text-slate-350'}>📖 Lesson</span>
                        <span className="text-slate-200">•</span>
                        <span className={tracking.playDone ? 'text-emerald-500' : 'text-slate-350'}>🎮 Play</span>
                        <span className="text-slate-200">•</span>
                        <span className={tracking.quizDone ? 'text-emerald-500' : 'text-slate-350'}>🌟 Quiz</span>
                      </div>
                      
                      {isBadgeUnlocked && (
                        <div className="flex items-center gap-1 text-amber-600 font-black">
                          <span>{mod.badgeEmoji} Unlocked</span>
                        </div>
                      )}
                    </div>

                    {/* Progress slider bar */}
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-300" style={{ width: `${prog}%` }} />
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col sm:flex-row gap-2 mt-1">
                      <button
                        onClick={() => handleStartLesson(mod)}
                        className="flex-1 bg-white hover:bg-slate-50 text-slate-700 border-2 border-slate-100 hover:border-slate-200 py-1.5 px-3 rounded-xl font-sans text-[11px] font-black uppercase flex items-center justify-center gap-1 shadow-sm transition-all cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" /> Start Lesson
                      </button>

                      <button
                        onClick={() => handleLaunchActivity(mod)}
                        className="flex-1 bg-amber-400 hover:bg-amber-500 text-amber-955 border-b-4 border-amber-600/30 hover:border-amber-600/10 py-1.5 px-3 rounded-xl font-sans text-[11px] font-black uppercase flex items-center justify-center gap-1 shadow-sm transition-all cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" /> Fun Play
                      </button>

                      <button
                        onClick={() => handleLaunchQuiz(mod)}
                        className="flex-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 py-1.5 px-3 rounded-xl font-sans text-[11px] font-black uppercase flex items-center justify-center gap-1 shadow-sm transition-all cursor-pointer"
                      >
                        <Trophy className="w-3.5 h-3.5" /> Take Quiz
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </>
      )}

      {/* VIEW: LESSON SECTION */}
      {activeTab === 'LEARN' && selectedModule && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full bg-white p-6 sm:p-8 rounded-[2.5rem] border-4 border-amber-200/50 shadow-xl max-w-2xl select-none relative z-10"
        >
          <div className="flex justify-between items-center mb-6">
            <span className="text-[10px] font-black uppercase text-amber-600 tracking-wider bg-amber-50 border border-amber-200 px-3 py-1 rounded-full flex items-center gap-1">
              📖 Module Lesson
            </span>
            <span className="text-[11px] font-mono font-black text-slate-400">
              Slide {lessonSlide + 1} of 3
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-display font-black text-slate-800 uppercase text-center mb-6">{selectedModule.title} Academy</h3>

          <AnimatePresence mode="wait">
            {lessonSlide === 0 && (
              <motion.div
                key="slide0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col items-center text-center py-6"
              >
                <div className="text-7xl mb-6 filter drop-shadow animate-bounce" style={{ animationDuration: '3s' }}>
                  {selectedModule.id === 'COUNTING_ADVENTURE' && '🍎'}
                  {selectedModule.id === 'NUMBER_RECOGNITION' && '🔢'}
                  {selectedModule.id === 'MISSING_NUMBERS' && '🧙‍♂️'}
                  {selectedModule.id === 'BIGGER_SMALLER' && '⚖️'}
                  {selectedModule.id === 'SORTING_FUN' && '🧺'}
                </div>
                <h4 className="text-lg font-display font-black text-slate-800 uppercase px-2 mb-3">Welcome to the Adventure!</h4>
                <p className="text-slate-600 text-[13px] font-semibold leading-relaxed max-w-md px-2">
                  {selectedModule.id === 'COUNTING_ADVENTURE' && "Counting is super fun! It tells us exactly HOW MANY lovely objects or tasty items we have in total! Let's count them one by one!"}
                  {selectedModule.id === 'NUMBER_RECOGNITION' && "Every number has a special name and visual symbol! Today we are introducing numbers 1 to 20. Tap cards to discover what they look like!"}
                  {selectedModule.id === 'MISSING_NUMBERS' && "Oh no! Gaps inside tracks break our paths! In this lesson, we will scan sequences and repair numeric patterns by choosing the perfect missing value!"}
                  {selectedModule.id === 'BIGGER_SMALLER' && "Size shapes our world! Learn how heavy balance weights tip scales down, and identify the differences between TINY ladybugs and GIGANTIC elephants!"}
                  {selectedModule.id === 'SORTING_FUN' && "Sorting keeps our magic playroom neat and beautiful! We group things by colors (red, blue) or sizes (small, large) so we can always find our favorites!"}
                </p>
              </motion.div>
            )}

            {lessonSlide === 1 && (
              <motion.div
                key="slide1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col items-center text-center py-4"
              >
                {selectedModule.id === 'COUNTING_ADVENTURE' && (
                  <div className="w-full flex flex-col items-center">
                    <h4 className="text-[14px] font-black uppercase text-amber-700 tracking-wider mb-4">Tap to Count:</h4>
                    <div className="flex gap-4 justify-center items-center py-4 bg-amber-50/50 rounded-2xl w-full border border-amber-100 max-w-sm">
                      {['⭐', '⭐', '⭐'].map((st, i) => (
                        <motion.button
                          key={i}
                          whileTap={{ scale: 1.2 }}
                          onClick={() => playSound('POP')}
                          className="text-4xl hover:scale-110 active:scale-95 transition-transform p-3 bg-white rounded-xl border border-slate-200 shadow-sm cursor-pointer"
                        >
                          {st}
                          <span className="block text-xs font-black text-slate-400 mt-1">Tap {i + 1}</span>
                        </motion.button>
                      ))}
                    </div>
                    <p className="text-slate-500 text-[12px] font-semibold mt-4 text-center max-w-xs leading-relaxed">
                      Counting matches 1 star with the number 1, 2 stars with 2, and 3 stars with 3! Point & count!
                    </p>
                  </div>
                )}

                {selectedModule.id === 'NUMBER_RECOGNITION' && (
                  <div className="w-full flex flex-col items-center">
                    <h4 className="text-[14px] font-black uppercase text-pink-700 tracking-wider mb-3">Interactive Number cards:</h4>
                    <div className="grid grid-cols-4 gap-3 py-3 px-4 bg-pink-50/50 rounded-2xl w-full border border-pink-100 max-w-sm">
                      {[1, 5, 10, 20].map((num) => (
                        <motion.button
                          key={num}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => playSound('CORRECT')}
                          className="flex flex-col items-center justify-center p-3.5 bg-white border border-pink-200 hover:border-pink-400 text-pink-700 rounded-xl cursor-pointer shadow-sm transition-all"
                        >
                          <span className="text-xl font-display font-black block">{num}</span>
                        </motion.button>
                      ))}
                    </div>
                    <p className="text-xs text-slate-500 mt-3 font-semibold text-center leading-relaxed max-w-xs">
                      Tap each card to read. See how 10 is 'Ten' and 20 is 'Twenty'! Match digit symbols to their value sets.
                    </p>
                  </div>
                )}

                {selectedModule.id === 'MISSING_NUMBERS' && (
                  <div className="w-full flex flex-col items-center">
                    <h4 className="text-[14px] font-black uppercase text-blue-700 tracking-wider mb-4">Complete the sequence train:</h4>
                    <div className="flex gap-2 justify-center py-4 px-6 bg-cyan-50/50 rounded-3xl w-full border border-cyan-100 max-w-md items-center">
                      <div className="bg-white border-2 border-cyan-200 rounded-xl p-3 text-lg font-black text-slate-700 shadow-sm w-12 text-center select-none">1</div>
                      <div className="text-cyan-400">➔</div>
                      <div className="bg-white border-2 border-cyan-200 rounded-xl p-3 text-lg font-black text-slate-700 shadow-sm w-12 text-center select-none">2</div>
                      <div className="text-cyan-400">➔</div>
                      <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="bg-amber-400 border-2 border-amber-500 rounded-xl p-3 text-lg font-black text-slate-800 shadow-md w-12 text-center select-none"
                      >
                        ?
                      </motion.div>
                      <div className="text-cyan-400">➔</div>
                      <div className="bg-white border-2 border-cyan-200 rounded-xl p-3 text-lg font-black text-slate-700 shadow-sm w-12 text-center select-none">4</div>
                    </div>
                    <p className="text-slate-500 text-[12.5px] mt-4 font-semibold text-center max-w-xs leading-relaxed">
                      Look closely: 1, 2, ... and then comes 4! The missing number log must be <strong className="text-slate-800">3</strong>!
                    </p>
                  </div>
                )}

                {selectedModule.id === 'BIGGER_SMALLER' && (
                  <div className="w-full flex flex-col items-center">
                    <h4 className="text-[14px] font-black uppercase text-purple-700 tracking-wider mb-1">Tap objects to see differences:</h4>
                    <div className="flex gap-10 items-center justify-center p-6 bg-purple-50/50 rounded-3xl w-full max-w-sm border border-purple-100">
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => playSound('POP')}
                        className="flex flex-col items-center bg-white p-3 rounded-2xl border cursor-pointer border-slate-200/80 shadow-sm"
                      >
                        <span className="text-2xl">🐱</span>
                        <span className="text-[10px] font-black text-slate-400 mt-1 uppercase">Tiny Cat</span>
                      </motion.button>

                      <motion.button
                        whileTap={{ scale: 1.05 }}
                        onClick={() => playSound('POP')}
                        className="flex flex-col items-center bg-white p-4 rounded-2xl border cursor-pointer border-slate-200/80 shadow-sm"
                      >
                        <span className="text-5xl animate-pulse">🐘</span>
                        <span className="text-[10px] font-black text-slate-400 mt-1 uppercase">BIG ELEPHANT</span>
                      </motion.button>
                    </div>
                    <p className="text-xs text-slate-500 mt-4 leading-relaxed font-semibold text-center max-w-xs">
                      Some items are HUGE, some are microscopic! Balance weights weigh objects relative to their densities!
                    </p>
                  </div>
                )}

                {selectedModule.id === 'SORTING_FUN' && (
                  <div className="w-full flex flex-col items-center">
                    <h4 className="text-[14px] font-black uppercase text-teal-700 tracking-wider mb-4">Group toys by category:</h4>
                    <div className="flex gap-6 justify-center p-5 bg-teal-50/30 rounded-3xl w-full max-w-sm border border-teal-150">
                      <div className="bg-white/90 p-4 border-2 border-emerald-300 rounded-2xl text-center shadow-sm w-32 flex flex-col items-center">
                        <span className="text-xs font-black text-slate-500 block uppercase mb-2">🍎 Fruits</span>
                        <div className="flex gap-1.5 text-2xl"><span>🍉</span><span>🍒</span></div>
                      </div>

                      <div className="bg-white/90 p-4 border-2 border-orange-300 rounded-2xl text-center shadow-sm w-32 flex flex-col items-center">
                        <span className="text-xs font-black text-slate-500 block uppercase mb-2">🧸 Toys</span>
                        <div className="flex gap-1.5 text-2xl"><span>🚗</span><span>🦖</span></div>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 mt-4 leading-relaxed font-semibold text-center max-w-xs">
                      Group things that look alike or do the same job! Keep cookies separate from toy block dinosaurs!
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {lessonSlide === 2 && (
              <motion.div
                key="slide2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col items-center text-center py-6"
              >
                <div className="text-7xl mb-6">🏆</div>
                <h4 className="text-lg font-display font-black text-slate-800 uppercase px-2 mb-3">You've finished the lesson!</h4>
                <p className="text-slate-600 text-[13px] font-semibold leading-relaxed max-w-md px-2">
                  Stellar learning! Now you are ready to play interactive games, test yourself in quizzes to win the gold medal completion badges!
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom control button row */}
          <div className="flex gap-3 justify-between mt-8 border-t border-slate-100 pt-6">
            <button
              onClick={() => { playSound('CLICK'); setLessonSlide(prev => Math.max(0, prev - 1)); }}
              disabled={lessonSlide === 0}
              className="px-5 py-2.5 rounded-2xl bg-slate-50 text-slate-700 border border-slate-200 disabled:opacity-40 text-xs font-black uppercase cursor-pointer"
            >
              ◀ Back
            </button>

            <button
              onClick={() => handleNextLessonSlide(3)}
              className="px-8 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 text-amber-955 border-b-4 border-amber-600/30 text-xs font-black uppercase flex items-center gap-1 cursor-pointer hover:shadow-md transition-all"
            >
              {lessonSlide === 2 ? 'Unlock Sandbox Quests ➔' : 'Next slide ▶'}
            </button>
          </div>
        </motion.div>
      )}

      {/* VIEW: INTERACTIVE PLAY TIME SECTION */}
      {activeTab === 'PLAY' && selectedModule && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full bg-white p-6 sm:p-8 rounded-[2.5rem] border-4 border-amber-200/50 shadow-xl max-w-2xl select-none relative z-10"
        >
          {/* Header row */}
          <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <span className="text-3xl">{selectedModule.emoji}</span>
              <div>
                <h3 className="text-lg font-display font-black text-slate-800 uppercase leading-none">{selectedModule.title} Game</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Play sandbox to earn +100 XP!</p>
              </div>
            </div>
            <button
              onClick={() => { playSound('CLICK'); setActiveTab('OVERVIEW'); }}
              className="text-xs font-black uppercase text-slate-400 hover:text-slate-800 bg-slate-50 px-3.5 py-2 rounded-xl border cursor-pointer border-slate-100"
            >
              Quit Play 🚪
            </button>
          </div>

          {/* RENDER INDIVIDUAL ACTIVITY ENGINES */}

          {/* 1. COUNTING GAMES WRAPPER */}
          {selectedModule.id === 'COUNTING_ADVENTURE' && (
            <div className="flex flex-col items-center">
              <div className="bg-amber-100 border border-amber-300 text-amber-800 text-[9px] font-black uppercase px-3 py-1 rounded-full mb-4">
                Round {countingStage} of 3
              </div>
              <h4 className="text-sm font-black uppercase text-slate-700 mb-6 text-center">Count the elements below! Code options:</h4>

              {/* Counting Box Stage Sandbox */}
              <div className="w-full h-44 bg-gradient-to-br from-amber-50 to-orange-50/50 rounded-3xl border-2 border-dashed border-amber-200 p-4 relative overflow-hidden mb-8 shadow-inner">
                {countItems.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1, y: [0, -4, 0] }}
                    transition={{ y: { repeat: Infinity, duration: 2 + Math.random() * 2, ease: "easeInOut" } }}
                    className="absolute select-none cursor-pointer"
                    style={{ left: `${item.left}%`, top: `${item.top}%` }}
                    onClick={() => playSound('POP')}
                  >
                    <span className="filter drop-shadow-sm pointer-events-none" style={{ fontSize: `${item.size}px` }}>⭐</span>
                  </motion.div>
                ))}

                {countAnswered === true && (
                  <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex flex-col items-center justify-center text-emerald-600 text-lg font-bold font-display uppercase tracking-wider">
                    🎉 Excellent Count!
                  </div>
                )}
                {countAnswered === false && (
                  <div className="absolute inset-0 bg-red-50/70 backdrop-blur-sm flex flex-col items-center justify-center text-red-600 text-sm font-semibold uppercase tracking-wider">
                    ⚠️ Oops! Try counting again!
                  </div>
                )}
              </div>

              {/* Options selection tray */}
              <div className="flex gap-4 justify-center w-full">
                {countOptions.map((opt) => (
                  <motion.button
                    key={opt}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => submitCountingSelection(opt)}
                    className="w-16 h-16 rounded-2xl bg-white border-b-6 border-slate-200 hover:border-slate-300 text-2xl font-display font-black text-slate-800 flex items-center justify-center shadow hover:bg-slate-50 cursor-pointer"
                  >
                    {opt}
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* 2. NUMBER RECOGNITION (MEMORY MATCHING GAME) */}
          {selectedModule.id === 'NUMBER_RECOGNITION' && (
            <div className="flex flex-col items-center">
              <div className="bg-rose-100 border border-rose-300 text-rose-800 text-[9px] font-black uppercase px-3 py-1 rounded-full mb-4">
                Card block matching! Match digit to dot count
              </div>
              <h4 className="text-sm font-black uppercase text-slate-700 mb-6 text-center">Flipped cards matched:</h4>

              <div className="grid grid-cols-4 gap-3 w-full max-w-sm mb-6">
                {matchCards.map((card, idx) => {
                  const isOpen = card.open || card.matched;
                  return (
                    <motion.button
                      key={card.id}
                      whileHover={{ scale: card.matched ? 1 : 1.05 }}
                      whileTap={{ scale: card.matched ? 1 : 0.95 }}
                      onClick={() => handleFlipCard(idx)}
                      className={`h-20 rounded-xl flex flex-col items-center justify-center cursor-pointer border-b-4 transition-all duration-300 ${
                        card.matched
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-600 opacity-60 cursor-default'
                          : isOpen
                          ? 'bg-white border-pink-300 text-pink-600 font-black text-lg'
                          : 'bg-gradient-to-br from-pink-400 to-rose-400 border-rose-600 text-white font-display font-black text-2xl'
                      }`}
                    >
                      {card.matched ? (
                        <div className="flex flex-col items-center">
                          <span className="text-lg">✔️</span>
                          <span className="text-[9px] font-black uppercase text-slate-500">{card.value}</span>
                        </div>
                      ) : isOpen ? (
                        card.type === 'number' ? (
                          <span>{card.value}</span>
                        ) : (
                          <div className="grid grid-cols-3 gap-0.5 max-w-[2.5rem]">
                            {Array.from({ length: card.value }).map((_, i) => (
                              <span key={i} className="text-[10px]">🍎</span>
                            ))}
                          </div>
                        )
                      ) : (
                        <span>⭐</span>
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {matchDone && (
                <div className="text-center py-4 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[13px] rounded-2xl px-6 w-full max-w-xs font-semibold">
                  🎉 Magical memory matched complete!
                </div>
              )}
            </div>
          )}

          {/* 3. MISSING NUMBERS SEQUENCE GAME */}
          {selectedModule.id === 'MISSING_NUMBERS' && (
            <div className="flex flex-col items-center">
              <div className="bg-cyan-100 border border-cyan-300 text-cyan-800 text-[9px] font-black uppercase px-3 py-1 rounded-full mb-4">
                Plank Step {sequenceStage} of 3
              </div>
              <h4 className="text-sm font-black uppercase text-slate-700 mb-6 text-center">Place the correct log into the sequence track!</h4>

              {/* Magical Train sequence view */}
              <div className="flex gap-4 justify-center items-center py-6 px-4 bg-gradient-to-r from-cyan-50 to-indigo-50/50 border-2 border-cyan-150 rounded-3xl w-full max-w-md shadow-inner mb-8">
                {sequenceNumbers.map((num, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 && <span className="text-cyan-400 text-xl">➔</span>}
                    {num === '?' ? (
                      <motion.div
                        animate={{ scale: [1, 1.08, 1] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="w-14 h-14 bg-amber-400 border-4 border-amber-500 rounded-2xl flex items-center justify-center text-lg font-black text-slate-800 shadow-lg"
                      >
                        ?
                      </motion.div>
                    ) : (
                      <div className="w-14 h-14 bg-white border-2 border-slate-200 rounded-2xl flex items-center justify-center text-lg font-black text-slate-700 shadow-sm">
                        {num}
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>

              {sequenceSuccess === true && <div className="text-emerald-600 font-black text-center mb-4 uppercase text-xs">🎉 Splanderful Repair! Plank fixed!</div>}
              {sequenceSuccess === false && <div className="text-red-500 font-extrabold text-center mb-4 uppercase text-xs">⚠️ Number doesn't fit! Try another!</div>}

              {/* Plank Options choices bottom */}
              <div className="flex gap-4 justify-center">
                {sequenceOptions.map((opt) => (
                  <motion.button
                    key={opt}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => submitSequencePlank(opt)}
                    className="px-6 py-2 bg-white hover:bg-slate-50 border-2 border-slate-200 font-display font-black text-lg rounded-2xl text-slate-800 cursor-pointer shadow-sm shadow-slate-100"
                  >
                    🚧 {opt}
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* 4. BIGGER OR SMALLER COMPARISON FUN */}
          {selectedModule.id === 'BIGGER_SMALLER' && compSide && (
            <div className="flex flex-col items-center">
              <div className="bg-purple-100 border border-purple-300 text-purple-800 text-[9px] font-black uppercase px-3 py-1 rounded-full mb-4">
                Comparison Challenge {compStage} of 3
              </div>

              <h4 className="text-lg font-display font-black uppercase text-purple-951 text-center mb-6">
                {compSide.questionType === 'LARGER' && 'Tap the LARGEST animal!'}
                {compSide.questionType === 'HEAVIER' && 'Tap the HEAVIER scale plate!'}
                {compSide.questionType === 'MORE' && 'Tap the side containing MORE item dots!'}
              </h4>

              <div className="flex gap-8 justify-center w-full max-w-md items-stretch mb-8">
                {/* Left card choice */}
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => submitCompSide('LEFT')}
                  className="flex-1 bg-gradient-to-br from-violet-50 to-fuchsia-50/50 hover:to-purple-100/40 p-5 rounded-3xl border-2 border-purple-200 hover:border-purple-300 shadow cursor-pointer text-center flex flex-col justify-between"
                >
                  <div className="flex flex-wrap text-4xl gap-2 justify-center py-6">
                    {compSide.questionType === 'MORE' ? (
                      Array.from({ length: compSide.left.count }).map((_, i) => (
                        <span key={i} className="animate-bounce" style={{ animationDelay: `${i * 0.1}s` }}>
                          {compSide.left.emoji}
                        </span>
                      ))
                    ) : (
                      <span className="text-5xl">{compSide.left.emoji}</span>
                    )}
                  </div>
                  <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mt-2 bg-white/70 py-1.5 rounded-full border">
                    Side A
                  </span>
                </motion.button>

                {/* Right card choice */}
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => submitCompSide('RIGHT')}
                  className="flex-1 bg-gradient-to-br from-violet-50 to-fuchsia-50/50 hover:to-purple-100/40 p-5 rounded-3xl border-2 border-purple-200 hover:border-purple-300 shadow cursor-pointer text-center flex flex-col justify-between"
                >
                  <div className="flex flex-wrap text-4xl gap-2 justify-center py-6">
                    {compSide.questionType === 'MORE' ? (
                      Array.from({ length: compSide.right.count }).map((_, i) => (
                        <span key={i} className="animate-bounce" style={{ animationDelay: `${i * 0.1}s` }}>
                          {compSide.right.emoji}
                        </span>
                      ))
                    ) : (
                      <span className="text-5xl">{compSide.right.emoji}</span>
                    )}
                  </div>
                  <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mt-2 bg-white/70 py-1.5 rounded-full border">
                    Side B
                  </span>
                </motion.button>
              </div>

              {compSuccess === true && <div className="text-emerald-600 font-extrabold text-center uppercase text-xs mb-2">🎉 Spot on! Brilliant observation!</div>}
              {compSuccess === false && <div className="text-red-500 font-extrabold text-center uppercase text-xs mb-2">⚠️ Look closer! Compare size or quantity!</div>}
            </div>
          )}

          {/* 5. SORTING FUN ACTIVITY */}
          {selectedModule.id === 'SORTING_FUN' && (
            <div className="flex flex-col items-center">
              <div className="bg-teal-100 border border-teal-300 text-teal-800 text-[9px] font-black uppercase px-3 py-1 rounded-full mb-4">
                Sorting Category Box! Click matching container
              </div>

              <h4 className="text-sm font-black uppercase text-slate-700 mb-6 text-center">
                Sorted toys: {sortedCount} of {sortItems.length}
              </h4>

              {/* Items pending sandbox tray */}
              <div className="flex flex-wrap justify-center gap-3 py-4 px-6 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl w-full mb-8">
                {sortItems.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    className={`p-3 bg-white border border-slate-200 rounded-2xl flex flex-col items-center shadow-sm relative ${
                      item.sorted ? 'opacity-25' : 'hover:border-teal-400'
                    }`}
                  >
                    <span className="text-4xl pointer-events-none select-none filter drop-shadow-sm">{item.emoji}</span>
                    <span className="text-[8px] font-sans font-black text-slate-350 block uppercase tracking-wider mt-1.5">
                      {item.category === 'SMALL' ? 'Tiny Size' : 'LARGE size'}
                    </span>

                    {!item.sorted && (
                      <div className="flex gap-1.5 mt-2.5">
                        <button
                          onClick={() => handleSortItem(item.id, 'SMALL')}
                          className="px-2 py-0.5 text-[8.5px] font-black uppercase bg-teal-50 border border-teal-200 rounded text-teal-700 cursor-pointer"
                        >
                          Tiny 🧺
                        </button>
                        <button
                          onClick={() => handleSortItem(item.id, 'LARGE')}
                          className="px-2 py-0.5 text-[8.5px] font-black uppercase bg-orange-50 border border-orange-250 rounded text-orange-700 cursor-pointer"
                        >
                          GIANT 🦖
                        </button>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Display Buckets containers */}
              <div className="flex justify-between w-full gap-6">
                <div className="flex-1 bg-gradient-to-br from-teal-50 to-emerald-100/50 p-4 border-2 border-teal-300 rounded-3xl text-center shadow shadow-teal-100">
                  <span className="text-2xl block mb-1">🧺</span>
                  <span className="text-xs font-black uppercase text-teal-800 block">TINY BUCKET</span>
                  <p className="text-[10px] text-slate-400 mt-1">Sort cookies & berries here</p>
                </div>

                <div className="flex-1 bg-gradient-to-br from-orange-50 to-red-100/50 p-4 border-2 border-orange-200 rounded-3xl text-center shadow shadow-orange-100">
                  <span className="text-2xl block mb-1">🦖</span>
                  <span className="text-xs font-black uppercase text-orange-800 block">GIANT CHEST</span>
                  <p className="text-[10px] text-slate-400 mt-1">Sort dinosaurs & planes here</p>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* VIEW: MINI QUIZZES SECTION */}
      {activeTab === 'QUIZ' && selectedModule && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full bg-white p-6 sm:p-8 rounded-[2.5rem] border-4 border-amber-200/50 shadow-xl max-w-sm sm:max-w-md select-none relative z-10"
        >
          <div className="flex justify-between items-center mb-6">
            <span className="text-[9px] font-black uppercase text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full flex items-center gap-1">
              🏆 Module Quiz
            </span>
            <span className="text-xs font-mono font-black text-slate-400 bg-slate-50 px-2 py-0.5 rounded">
              Q: {quizIndex + 1} / 3
            </span>
          </div>

          {!quizFinished ? (
            <div>
              <h3 className="text-md sm:text-[15px] font-display font-black text-slate-800 uppercase px-2 mb-6 leading-relaxed">
                {quizzesList[selectedModule.id][quizIndex].question}
              </h3>

              <div className="flex flex-col gap-3">
                {quizzesList[selectedModule.id][quizIndex].options.map((opt, i) => {
                  const isChosen = selectedQuizOption === i;
                  const isCorrect = i === quizzesList[selectedModule.id][quizIndex].answerIndex;
                  return (
                    <motion.button
                      key={opt}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSelectQuizOption(i)}
                      className={`w-full py-4 px-5 rounded-2xl font-sans text-xs sm:text-[13px] font-black text-left border-2 flex items-center justify-between cursor-pointer transition-all ${
                        selectedQuizOption !== null
                          ? isCorrect
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                            : isChosen
                            ? 'bg-red-50 border-red-400 text-red-800'
                            : 'bg-slate-50 border-slate-100 text-slate-400'
                          : 'bg-white border-slate-150 hover:border-slate-300 text-slate-700 hover:bg-slate-50 shadow-sm'
                      }`}
                    >
                      <span>{opt}</span>
                      {selectedQuizOption !== null && (
                        <span>{isCorrect ? '✔️' : isChosen ? '❌' : ''}</span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center text-center py-6">
              <div className="text-6xl mb-6">🏆</div>
              <h4 className="text-xl font-display font-black text-slate-800 uppercase mb-2">Quiz Complete!</h4>
              <p className="text-[11.5px] text-slate-500 font-semibold mb-6">
                Magnificent exploration! You got {quizScore} of 3 questions correct!
              </p>

              {/* Award XP & unlock badge visuals */}
              <div className="bg-indigo-50 border border-indigo-150 rounded-2xl p-4 w-full mb-6 flex flex-col items-center">
                <span className="text-[9px] font-black uppercase text-indigo-700 mb-2">Unlocked rewards:</span>
                <div className="flex gap-4">
                  <div className="flex items-center gap-1.5">
                    <span className="text-2xl">✨</span>
                    <span className="text-xs font-black text-slate-700">+150 XP</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-2xl">⭐</span>
                    <span className="text-xs font-black text-slate-700">+5 Stars</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4 bg-white/90 border px-3 py-1.5 rounded-full shadow-sm">
                  <span className="text-2xl filter drop-shadow">{selectedModule.badgeEmoji}</span>
                  <span className="text-[10px] font-black uppercase text-slate-600">{selectedModule.title} Badge</span>
                </div>
              </div>

              <button
                onClick={() => {
                  playSound('POP');
                  setActiveTab('OVERVIEW');
                }}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-sans text-xs font-black uppercase py-3 rounded-2xl shadow-md border-b-4 border-indigo-900 cursor-pointer max-w-xs"
              >
                Return to Island Board
              </button>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};
