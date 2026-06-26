import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, Volume2, Mic, Play, Check, Star, RefreshCw, X, Sparkles, Hand, HelpCircle, 
  BookOpen, Heart, Smile, Compass, ChevronRight, Award, Trash, Plus, CheckCircle2, ChevronLeft
} from 'lucide-react';
import { MascotCustomization } from '../../types';
import { ENGLISH_SUBMODULES, ENGLISH_LEVELS } from './EnglishData';
import { useSound } from '../SoundManager';

interface EnglishGameContainerProps {
  submoduleId: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  onExit: () => void;
  onComplete: (levelId: number, stars: number) => void;
  customization: MascotCustomization;
}

export const EnglishGameContainer: React.FC<EnglishGameContainerProps> = ({
  submoduleId,
  difficulty,
  onExit,
  onComplete,
  customization,
}) => {
  const { playSound } = useSound();
  const currentSubmodule = ENGLISH_SUBMODULES.find(s => s.id === submoduleId) || ENGLISH_SUBMODULES[0];
  
  // Find mapped level ID for scoring/rewards:
  // LISTENING_SPEAKING = 51, ALPHABET = 52, PHONICS = 53, PRE_READING = 54, PRE_WRITING = 55, MOTOR_SKILLS = 56
  const getLevelId = () => {
    switch (submoduleId) {
      case 'LISTENING_SPEAKING': return 51;
      case 'ALPHABET': return 52;
      case 'PHONICS': return 53;
      case 'PRE_READING': return 54;
      case 'PRE_WRITING': return 55;
      case 'MOTOR_SKILLS': return 56;
      default: return 51;
    }
  };

  const levelId = getLevelId();
  const levelMeta = ENGLISH_LEVELS.find(l => l.id === levelId) || ENGLISH_LEVELS[0];

  const [gameState, setGameState] = useState<'INTRO' | 'PLAYING' | 'CELEBRATION'>('INTRO');
  const [stage, setStage] = useState<number>(0);
  const [starsWon, setStarsWon] = useState<number>(3);
  const [xpEarned, setXpEarned] = useState<number>(50);
  const [errorsCount, setErrorsCount] = useState<number>(0);

  // Sparkles list for tactile feedback
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number; color: string }[]>([]);

  const addSparkle = (x: number, y: number, color = '#fbcfe8') => {
    const id = Date.now() + Math.random();
    setSparkles(prev => [...prev.slice(-15), { id, x, y, color }]);
    setTimeout(() => {
      setSparkles(prev => prev.filter(sp => sp.id !== id));
    }, 1000);
  };

  // Sound triggers
  const triggerBack = () => {
    playSound('CLICK');
    onExit();
  };

  const completeGame = (finalStars: number) => {
    setStarsWon(finalStars);
    setXpEarned(finalStars * 20);
    setGameState('CELEBRATION');
    playSound('CELEBRATE');
    onComplete(levelId, finalStars);
  };

  // Mascot emoji helper standard
  const getMascotEmoji = () => {
    switch (customization.mascotType) {
      case 'ROBOT': return '🤖';
      case 'LION': return '🦁';
      case 'ALIEN': return '👾';
      default: return '🎒';
    }
  };

  // 1. LISTENING & SPEAKING GAME STATE
  const [speakWord, setSpeakWord] = useState({ word: 'APPLE', image: '🍎', phonetic: '/ˈæp.əl/' });
  const [micState, setMicState] = useState<'IDLE' | 'LISTENING' | 'SUCCESS'>('IDLE');
  const [micWave, setMicWave] = useState<number[]>([10, 20, 10, 40, 25, 45, 60, 30, 15]);
  const [speakRound, setSpeakRound] = useState(0);

  const SPEAK_WORDS = [
    { word: 'BUTTERFLY', image: '🦋', phonetic: '/ˈbʌt.ə.flaɪ/' },
    { word: 'DINOSAUR', image: '🦕', phonetic: '/ˈdaɪ.nə.sɔːr/' },
    { word: 'RAINBOW', image: '🌈', phonetic: '/ˈreɪn.bəʊ/' },
    { word: 'CHOCOLATE', image: '🍫', phonetic: '/ˈtʃɒk.lət/' },
    { word: 'OCTOPUS', image: '🐙', phonetic: '/ˈɒk.tə.pəs/' }
  ];

  const handleSpeakMascot = () => {
    playSound('POP');
  };

  const handleStartRecording = () => {
    if (micState === 'SUCCESS') return;
    playSound('CLICK');
    setMicState('LISTENING');
    
    // Simulate speaking audio waveform flutter
    const interval = setInterval(() => {
      setMicWave(Array.from({ length: 12 }, () => Math.floor(Math.random() * 80) + 10));
    }, 120);

    // After 3 seconds, speech completes successfully
    setTimeout(() => {
      clearInterval(interval);
      setMicState('SUCCESS');
      playSound('CORRECT');
      
      setTimeout(() => {
        if (speakRound < (difficulty === 'EASY' ? 1 : difficulty === 'MEDIUM' ? 2 : 3)) {
          setSpeakRound(prev => prev + 1);
          setSpeakWord(SPEAK_WORDS[speakRound % SPEAK_WORDS.length]);
          setMicState('IDLE');
        } else {
          completeGame(errorsCount === 0 ? 3 : errorsCount <= 2 ? 2 : 1);
        }
      }, 2000);
    }, 2800);
  };


  // 2. ALPHABETS & LETTER RECOGNITION GAME STATE
  interface LetterBalloon {
    id: string;
    letter: string;
    color: string;
    x: number;
    y: number;
    speed: number;
    size: number;
  }

  const [balloons, setBalloons] = useState<LetterBalloon[]>([]);
  const [targetLetter, setTargetLetter] = useState<string>('A');
  const [balloonHits, setBalloonHits] = useState<number>(0);
  const balloonIntervalRef = useRef<any>(null);

  const BALLOON_COLORS = [
    'from-red-400 to-rose-500 shadow-red-300',
    'from-sky-400 to-blue-500 shadow-blue-300',
    'from-emerald-400 to-green-500 shadow-green-300',
    'from-amber-400 to-yellow-500 shadow-yellow-300',
    'from-purple-400 to-fuchsia-500 shadow-purple-300'
  ];

  const generateBalloons = () => {
    const pool = difficulty === 'EASY' ? ['A', 'B', 'C', 'D'] : difficulty === 'MEDIUM' ? ['X', 'Y', 'Z', 'M', 'N', 'A'] : ['A', 'a', 'B', 'b', 'Q', 'q', 'O', 'o'];
    const chosenTarget = pool[Math.floor(Math.random() * pool.length)];
    setTargetLetter(chosenTarget);

    const initialBalloons = Array.from({ length: difficulty === 'EASY' ? 4 : difficulty === 'MEDIUM' ? 6 : 8 }, (_, i) => {
      const sizeList = [70, 80, 90];
      const isTarget = i === 0;
      return {
        id: `bal-${i}-${Date.now()}`,
        letter: isTarget ? chosenTarget : pool.filter(l => l !== chosenTarget)[Math.floor(Math.random() * (pool.length - 1))] || 'Z',
        color: BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)],
        x: 10 + Math.random() * 80,
        y: 110 + Math.random() * 50,
        speed: 0.5 + Math.random() * (difficulty === 'EASY' ? 0.4 : difficulty === 'MEDIUM' ? 0.8 : 1.4),
        size: sizeList[Math.floor(Math.random() * sizeList.length)]
      };
    });

    // Shuffle balloons
    setBalloons(initialBalloons.sort(() => Math.random() - 0.5));
  };

  const handlePopBalloon = (balloon: LetterBalloon) => {
    if (balloon.letter === targetLetter) {
      playSound('POP');
      playSound('CORRECT');
      setBalloonHits(prev => {
        const next = prev + 1;
        const totalTarget = difficulty === 'EASY' ? 2 : difficulty === 'MEDIUM' ? 3 : 4;
        if (next >= totalTarget) {
          setTimeout(() => completeGame(errorsCount === 0 ? 3 : errorsCount <= 2 ? 2 : 1), 600);
        } else {
          setTimeout(() => generateBalloons(), 800);
        }
        return next;
      });
      setBalloons(prev => prev.filter(b => b.id !== balloon.id));
    } else {
      playSound('WRONG');
      setErrorsCount(prev => prev + 1);
      // Give feedback animation inside card
    }
  };

  // Float balloons upward in infinite ticker
  useEffect(() => {
    if (gameState === 'PLAYING' && submoduleId === 'ALPHABET') {
      balloonIntervalRef.current = setInterval(() => {
        setBalloons(prev => prev.map(b => {
          let nextY = b.y - b.speed;
          if (nextY < -100) {
            nextY = 450; // loop back down
          }
          return { ...b, y: nextY };
        }));
      }, 16);
    }
    return () => clearInterval(balloonIntervalRef.current);
  }, [gameState, submoduleId]);


  // 3. PHONICS GAME STATE
  interface PhonicsItem {
    id: string;
    name: string;
    emoji: string;
    startingLetter: string;
  }
  
  const [phonicsItems, setPhonicsItems] = useState<PhonicsItem[]>([]);
  const [phTrainTargets, setPhTrainTargets] = useState<{ id: string; letter: string; filled: PhonicsItem | null }[]>([]);
  const [placedCount, setPlacedCount] = useState(0);

  const PHONICS_TRAIL_ITEMS: PhonicsItem[] = [
    { id: '1', name: 'Apple', emoji: '🍎', startingLetter: 'A' },
    { id: '2', name: 'Banana', emoji: '🍌', startingLetter: 'B' },
    { id: '3', name: 'Cat', emoji: '🐱', startingLetter: 'C' },
    { id: '4', name: 'Dinosaur', emoji: '🦕', startingLetter: 'D' },
    { id: '5', name: 'Elephant', emoji: '🐘', startingLetter: 'E' },
    { id: '6', name: 'Fox', emoji: '🦊', startingLetter: 'F' },
    { id: '7', name: 'Grapes', emoji: '🍇', startingLetter: 'G' },
    { id: '8', name: 'Hat', emoji: '🎩', startingLetter: 'H' },
    { id: '9', name: 'Ice Cream', emoji: '🍦', startingLetter: 'I' },
  ];

  const initPhonicsGame = () => {
    // Select 2-3 starting letters
    const lettersPool = ['A', 'B', 'C', 'D', 'E', 'F'];
    const shuffledLetters = lettersPool.sort(() => Math.random() - 0.5);
    const activeLetters = shuffledLetters.slice(0, difficulty === 'EASY' ? 2 : difficulty === 'MEDIUM' ? 3 : 3);

    // Pick 1 matching item for each letter
    const gameItems: PhonicsItem[] = [];
    activeLetters.forEach(letter => {
      const matchingItems = PHONICS_TRAIL_ITEMS.filter(it => it.startingLetter === letter);
      if (matchingItems.length > 0) {
        gameItems.push({ ...matchingItems[Math.floor(Math.random() * matchingItems.length)] });
      }
    });

    // Add 1 distractor if Hard
    if (difficulty === 'HARD') {
      const unusedLetters = lettersPool.filter(l => !activeLetters.includes(l));
      const distractorLetter = unusedLetters[0];
      const items = PHONICS_TRAIL_ITEMS.filter(it => it.startingLetter === distractorLetter);
      if (items.length > 0) {
        gameItems.push({ ...items[0], id: 'distractor' });
      }
    }

    setPhonicsItems(gameItems.sort(() => Math.random() - 0.5));
    setPhTrainTargets(activeLetters.map(letter => ({ id: `train-${letter}`, letter, filled: null })));
    setPlacedCount(0);
  };

  const handlePlacePhonicsItem = (item: PhonicsItem, targetId: string) => {
    const target = phTrainTargets.find(t => t.id === targetId);
    if (!target) return;

    if (item.startingLetter === target.letter) {
      playSound('DRAG');
      playSound('CORRECT');
      
      setPhTrainTargets(prev => prev.map(t => {
        if (t.id === targetId) {
          return { ...t, filled: item };
        }
        return t;
      }));

      setPhonicsItems(prev => prev.filter(ph => ph.id !== item.id));
      
      setPlacedCount(prev => {
        const next = prev + 1;
        const totalRequired = phTrainTargets.length;
        if (next >= totalRequired) {
          setTimeout(() => completeGame(errorsCount === 0 ? 3 : errorsCount <= 1 ? 2 : 1), 800);
        }
        return next;
      });
    } else {
      playSound('WRONG');
      setErrorsCount(prev => prev + 1);
    }
  };


  // 4. PRE-READING STORY STATE
  interface StoryCard {
    id: string;
    text: string;
    emoji: string;
    correctOrder: number;
  }

  const [storyCards, setStoryCards] = useState<StoryCard[]>([]);
  const [arrangedCards, setArrangedCards] = useState<(StoryCard | null)[]>([]);
  const [readingStoryUnlocked, setReadingStoryUnlocked] = useState(false);
  const [storyPage, setStoryPage] = useState(0);

  const STORIES_DATABASE = {
    EASY: [
      { id: 'p1', text: 'Spike packs cute sweet cupcakes 🧁', emoji: '🦕', correctOrder: 0 },
      { id: 'p2', text: 'Spike sits on a yellow picnic mat 🧺', emoji: '🌳', correctOrder: 1 },
      { id: 'p3', text: 'Spike eats cupcakes with animal friends 🍰', emoji: '🐻', correctOrder: 2 },
    ],
    MEDIUM: [
      { id: 'm1', text: 'Luna the Owl wakes up at shiny midnight 🦉', emoji: '🌕', correctOrder: 0 },
      { id: 'm2', text: 'Luna sings musical melodies with frogs 🐸', emoji: '🎶', correctOrder: 1 },
      { id: 'm3', text: 'Luna flies high searching sparkly stars ✨', emoji: '🌌', correctOrder: 2 },
      { id: 'm4', text: 'Luna sleeps happy in her cosy tree nest 🪵', emoji: '💤', correctOrder: 3 },
    ],
    HARD: [
      { id: 'h1', text: 'Baby Turtle hatches inside a warm sandbox 🐣', emoji: '🏝️', correctOrder: 0 },
      { id: 'h2', text: 'Turtle crawls slowly tracing blue sea footprints 🐚', emoji: '🏖️', correctOrder: 1 },
      { id: 'h3', text: 'Turtle meets friendly glowing jellyfish 🪼', emoji: '🌊', correctOrder: 2 },
      { id: 'h4', text: 'Turtle rides ocean currents with master Whale 🐳', emoji: '🌊', correctOrder: 3 },
    ]
  };

  const initReadingGame = () => {
    const currentStory = difficulty === 'EASY' ? STORIES_DATABASE.EASY : difficulty === 'MEDIUM' ? STORIES_DATABASE.MEDIUM : STORIES_DATABASE.HARD;
    setStoryCards([...currentStory].sort(() => Math.random() - 0.5));
    setArrangedCards(Array(currentStory.length).fill(null));
    setReadingStoryUnlocked(false);
    setStoryPage(0);
  };

  const handlePlaceCardInSequence = (card: StoryCard, index: number) => {
    playSound('DRAG');
    // Check if correct order matches index!
    if (card.correctOrder === index) {
      playSound('CORRECT');
      setArrangedCards(prev => {
        const copy = [...prev];
        copy[index] = card;
        
        // Count how many cards are filled correctly
        const correctCount = copy.filter((c, idx) => c !== null && c.correctOrder === idx).length;
        if (correctCount === copy.length) {
          setReadingStoryUnlocked(true);
          playSound('REWARD');
        }
        return copy;
      });
      setStoryCards(prev => prev.filter(c => c.id !== card.id));
    } else {
      playSound('WRONG');
      setErrorsCount(prev => prev + 1);
    }
  };


  // 5. PRE-WRITING TRACING PATHS STATE
  interface TracingNode {
    id: number;
    x: number;
    y: number;
    label: string;
  }

  const [points, setPoints] = useState<TracingNode[]>([]);
  const [visitedPoints, setVisitedPoints] = useState<number[]>([]);
  const [isTracingActive, setIsTracingActive] = useState(false);
  const touchAreaRef = useRef<HTMLDivElement>(null);

  const PATHS_STORE = {
    TRIANGLE: [
      { id: 1, x: 250, y: 100, label: '1' },
      { id: 2, x: 400, y: 350, label: '2' },
      { id: 3, x: 100, y: 350, label: '3' },
      { id: 4, x: 250, y: 100, label: '4' },
    ],
    HEART: [
      { id: 1, x: 250, y: 150, label: '1' },
      { id: 2, x: 380, y: 100, label: '2' },
      { id: 3, x: 420, y: 220, label: '3' },
      { id: 4, x: 250, y: 380, label: '4' },
      { id: 5, x: 80, y: 220, label: '5' },
      { id: 6, x: 120, y: 100, label: '6' },
      { id: 7, x: 250, y: 150, label: '7' },
    ],
    LETTER_S: [
      { id: 1, x: 350, y: 100, label: '1' },
      { id: 2, x: 230, y: 80, label: '2' },
      { id: 3, x: 125, y: 140, label: '3' },
      { id: 4, x: 250, y: 220, label: '4' },
      { id: 5, x: 360, y: 300, label: '5' },
      { id: 6, x: 260, y: 360, label: '6' },
      { id: 7, x: 140, y: 340, label: '7' },
    ]
  };

  const getTracingPath = () => {
    if (difficulty === 'EASY') return PATHS_STORE.TRIANGLE;
    if (difficulty === 'MEDIUM') return PATHS_STORE.HEART;
    return PATHS_STORE.LETTER_S;
  };

  const initTracingGame = () => {
    setPoints(getTracingPath());
    setVisitedPoints([]);
    setIsTracingActive(false);
  };

  const handleTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
    setIsTracingActive(true);
    handleTouchMove(e);
  };

  const handleTouchMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (!isTracingActive) return;

    // Get touch coordinates relative to the canvas container
    if (!touchAreaRef.current) return;
    const rect = touchAreaRef.current.getBoundingClientRect();
    
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches.length === 0) return;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    // Add tactile sparkles
    addSparkle(x, y, '#e9d5ff');

    // Find if we are near any node in points
    points.forEach((point) => {
      const rx = (point.x / 500) * rect.width;
      const ry = (point.y / 450) * rect.height;
      const dist = Math.hypot(x - rx, y - ry);

      if (dist < 35) { // broad preschool-safe radius
        const nextTargetIndex = visitedPoints.length;
        if (point.id === points[nextTargetIndex]?.id) {
          // Point visited successfully!
          if (!visitedPoints.includes(point.id)) {
            playSound('DRAG');
            setVisitedPoints(prev => {
              const next = [...prev, point.id];
              if (next.length === points.length) {
                // Completed!
                playSound('CORRECT');
                setTimeout(() => completeGame(errorsCount === 0 ? 3 : errorsCount <= 1 ? 2 : 1), 600);
              }
              return next;
            });
          }
        } else if (nextTargetIndex > 0 && !visitedPoints.includes(point.id)) {
          // If they missed sequence
          playSound('WRONG');
          setErrorsCount(prev => prev + 1);
        }
      }
    });
  };

  const handleTouchEnd = () => {
    setIsTracingActive(false);
  };


  // 6. FINE MOTOR SKILLS STATE
  interface Sticker {
    id: string;
    emoji: string;
    label: string;
    placed: boolean;
    x?: number;
    y?: number;
    color: string;
  }

  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [motorTargetSlots, setMotorTargetSlots] = useState<{ id: string; targetLabel: string; emojiMatch: string; filled: Sticker | null }[]>([]);

  const MOTOR_ITEMS_STORE = [
    { id: 'st1', emoji: '🦊', label: 'Fox', color: 'bg-orange-50' },
    { id: 'st2', emoji: '🦋', label: 'Butterfly', color: 'bg-pink-50' },
    { id: 'st3', emoji: '🦖', label: 'Dino', color: 'bg-emerald-50' },
    { id: 'st4', emoji: '🌻', label: 'Flower', color: 'bg-yellow-50' },
    { id: 'st5', emoji: '🎈', label: 'Balloon', color: 'bg-rose-50' },
    { id: 'st6', emoji: '🐿️', label: 'Squirrel', color: 'bg-amber-50' }
  ];

  const initMotorGame = () => {
    const listCount = difficulty === 'EASY' ? 3 : difficulty === 'MEDIUM' ? 4 : 5;
    const shuffled = [...MOTOR_ITEMS_STORE].sort(() => Math.random() - 0.5);
    const subList = shuffled.slice(0, listCount);

    setStickers(subList.map(st => ({ ...st, placed: false })));
    setMotorTargetSlots(subList.map(st => ({ id: `slot-${st.id}`, targetLabel: st.label, emojiMatch: st.emoji, filled: null })));
  };

  const handlePlaceStickerInSlot = (stickerId: string, slotId: string) => {
    const slot = motorTargetSlots.find(s => s.id === slotId);
    const sticker = stickers.find(st => st.id === stickerId);
    
    if (!slot || !sticker) return;

    if (slot.targetLabel === sticker.label) {
      playSound('DRAG');
      playSound('CORRECT');

      setMotorTargetSlots(prev => prev.map(s => {
        if (s.id === slotId) return { ...s, filled: sticker };
        return s;
      }));

      setStickers(prev => prev.filter(st => st.id !== stickerId));

      // Calculate if completed
      setTimeout(() => {
        const completedSlots = motorTargetSlots.filter(s => s.filled !== null || (s.id === slotId));
        if (completedSlots.length === motorTargetSlots.length) {
          completeGame(errorsCount === 0 ? 3 : errorsCount <= 2 ? 2 : 1);
        }
      }, 300);
    } else {
      playSound('WRONG');
      setErrorsCount(prev => prev + 1);
    }
  };


  // Trigger initialization depending on submodule selected
  useEffect(() => {
    setGameState('INTRO');
    setStage(0);
    setErrorsCount(0);
    setStarsWon(3);

    if (submoduleId === 'LISTENING_SPEAKING') {
      setSpeakWord(SPEAK_WORDS[0]);
      setMicState('IDLE');
      setSpeakRound(0);
    } else if (submoduleId === 'ALPHABET') {
      generateBalloons();
      setBalloonHits(0);
    } else if (submoduleId === 'PHONICS') {
      initPhonicsGame();
    } else if (submoduleId === 'PRE_READING') {
      initReadingGame();
    } else if (submoduleId === 'PRE_WRITING') {
      initTracingGame();
    } else if (submoduleId === 'MOTOR_SKILLS') {
      initMotorGame();
    }
  }, [submoduleId, difficulty]);


  return (
    <div className="flex-1 min-h-screen bg-slate-50 relative flex flex-col justify-between pb-6 select-none overflow-hidden">
      
      {/* Absolute floating decorations */}
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-pink-200/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-cyan-200/20 rounded-full blur-3xl pointer-events-none" />

      {/* Sparks particles */}
      {sparkles.map(sp => (
        <span 
          key={sp.id} 
          className="absolute z-50 pointer-events-none text-xl animate-ping opacity-75"
          style={{ left: sp.x, top: sp.y, color: sp.color }}
        >
          ✨
        </span>
      ))}

      {/* GAME RUN HEADER */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-6 pt-4 flex items-center justify-between">
        <motion.button
          whileHover={{ scale: 1.05, x: -3 }}
          whileTap={{ scale: 0.95 }}
          onClick={triggerBack}
          className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl shadow-md border-2 border-slate-100 text-slate-700 hover:text-slate-900 font-sans font-black uppercase text-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
          Map
        </motion.button>

        <div className="flex items-center gap-2.5">
          <span className="bg-slate-100 border-2 border-white px-3.5 py-1 rounded-full text-[10px] font-sans font-black text-slate-500 uppercase tracking-wider shadow-inner flex items-center gap-1.5">
            🎯 {difficulty} Mode
          </span>
          <span className="bg-[#a855f7]/10 border-2 border-[#a855f7]/20 px-3.5 py-1 rounded-full text-[10px] font-sans font-black text-[#a855f7] uppercase tracking-wider shadow-inner">
            🌸 {currentSubmodule.title}
          </span>
        </div>

        <div className="flex items-center gap-1.5 bg-white px-3.5 py-1 rounded-full border border-yellow-250 shadow-sm shrink-0">
          <Star className="w-4 h-4 fill-yellow-400 text-yellow-500" />
          <span className="font-sans font-black text-xs text-amber-950">Level {levelId}</span>
        </div>
      </header>

      {/* GAME VIEWPORT PORTAL */}
      <main className="relative z-10 flex-1 flex flex-col justify-center items-center w-full max-w-5xl mx-auto px-4 mt-2">
        <AnimatePresence mode="wait">
          {gameState === 'INTRO' && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white p-8 sm:p-10 rounded-[3rem] border-4 border-slate-100 shadow-xl w-full max-w-xl text-center flex flex-col items-center"
            >
              <div className="text-8xl drop-shadow-md select-none animate-bounce" style={{ animationDuration: '3s' }}>
                {getMascotEmoji()}
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-black text-slate-800 leading-tight uppercase mt-6 mb-2">
                Let's play {currentSubmodule.title}!
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm max-w-md font-sans mb-8">
                {currentSubmodule.description}
              </p>

              <div className="bg-slate-50 p-4 rounded-3xl border border-dashed border-slate-200 text-slate-400 max-w-sm mb-8">
                <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">LEARNING GOAL</span>
                <span className="text-xs font-sans text-slate-600 block leading-snug">{levelMeta.curriculum.skills.join(' • ')}</span>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { playSound('CLICK'); setGameState('PLAYING'); }}
                className={`w-full max-w-xs ${currentSubmodule.playColor} text-white font-sans font-black text-sm uppercase tracking-wide py-4 rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all text-center border-b-4 border-black/10 cursor-pointer`}
              >
                Let’s Play! <Play className="w-3.5 h-3.5 fill-current inline ml-1" />
              </motion.button>
            </motion.div>
          )}

          {gameState === 'PLAYING' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full flex flex-col items-center"
            >
              
              {/* GAME BOARD COMPONENT */}
              <div className="w-full bg-white rounded-[3.5rem] border-4 border-slate-100 shadow-xl p-6 sm:p-8 relative overflow-hidden min-h-[28rem] flex flex-col justify-between">
                
                {/* Visual Submodule Specific game logic rendering */}

                {/* 1. LISTENING & SPEAKING SCREEN */}
                {submoduleId === 'LISTENING_SPEAKING' && (
                  <div className="flex-1 flex flex-col justify-between items-center w-full">
                    <div className="text-center">
                      <span className="bg-indigo-55 border text-[9px] font-sans font-black text-indigo-700 px-3 py-1 rounded-full uppercase tracking-wider">Mascot Vocal Echo</span>
                      <h3 className="text-xl sm:text-2xl font-display font-black text-slate-800 uppercase mt-2">Listen & Echo louder!</h3>
                      <p className="text-slate-400 text-[10.5px] uppercase font-bold mt-1">Tap standard speaker to hear, then hold microphone and speak!</p>
                    </div>

                    <div className="flex flex-col md:flex-row items-center gap-12 w-full max-w-2xl justify-center my-6">
                      
                      {/* Left: Mascot Box with Volume bubble */}
                      <div className="flex flex-col items-center gap-3">
                        <motion.div 
                          animate={{ y: [0, -8, 0], scale: micState === 'LISTENING' ? [1, 1.05, 1] : 1 }}
                          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                          className="w-32 h-32 bg-indigo-50 border-2 border-indigo-100 rounded-full flex items-center justify-center text-7xl shadow-md cursor-pointer hover:rotate-6 transition-all relative"
                          onClick={handleSpeakMascot}
                          title="Click Mascot to Speak!"
                        >
                          {getMascotEmoji()}
                          
                          <div className="absolute right-0 top-0 bg-white border border-slate-100 p-2 rounded-full shadow hover:scale-115">
                            <Volume2 className="w-5 h-5 text-indigo-505 animate-pulse" />
                          </div>
                        </motion.div>
                        <span className="text-xs font-black text-indigo-700 uppercase">Hear Mascot</span>
                      </div>

                      {/* Middle: Sparkly word card */}
                      <motion.div 
                        whileHover={{ scale: 1.03 }}
                        className="bg-gradient-to-br from-indigo-500 to-indigo-700 p-6 sm:p-8 rounded-[2.5rem] text-white text-center shadow-lg w-52 border-4 border-white flex flex-col items-center relative overflow-hidden"
                      >
                        <div className="absolute top-2 right-2 animate-spin text-white/10 text-6xl">⭐</div>
                        <span className="text-5xl my-2">{speakWord.image}</span>
                        <h4 className="text-2xl font-display font-black tracking-wider leading-none uppercase">{speakWord.word}</h4>
                        <span className="text-[10px] font-mono block mt-1 tracking-wider text-indigo-200">{speakWord.phonetic}</span>
                      </motion.div>

                      {/* Right: Speaking interface */}
                      <div className="flex flex-col items-center gap-3 w-52">
                        {micState === 'IDLE' && (
                          <motion.button
                            whileHover={{ scale: 1.08 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleStartRecording}
                            className="w-20 h-20 bg-rose-500 border-4 border-white text-white rounded-full flex items-center justify-center shadow-lg hover:bg-rose-600 transition-all cursor-pointer ring-4 ring-rose-100"
                          >
                            <Mic className="w-8 h-8 fill-current" />
                          </motion.button>
                        )}

                        {micState === 'LISTENING' && (
                          <div className="flex flex-col items-center">
                            {/* Listening waves */}
                            <div className="flex gap-1 items-center justify-center h-14 mb-3 px-4">
                              {micWave.map((h, i) => (
                                <motion.div 
                                  key={i}
                                  animate={{ height: [`${h * 0.4}px`, `${h}px`, `${h * 0.4}px`] }}
                                  transition={{ repeat: Infinity, duration: 0.6 + i*0.05, ease: "easeInOut" }}
                                  className="w-1.5 bg-rose-450 rounded-full"
                                  style={{ minHeight: '6px' }}
                                />
                              ))}
                            </div>
                            <span className="text-[10px] font-sans font-black text-rose-500 uppercase tracking-widest animate-pulse">RECORDING SOUND...</span>
                          </div>
                        )}

                        {micState === 'SUCCESS' && (
                          <motion.div 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1, rotate: [0, 10, -10, 0] }}
                            className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg ring-4 ring-emerald-100"
                          >
                            <Check className="w-10 h-10 stroke-[3]" />
                          </motion.div>
                        )}

                        {micState === 'IDLE' && <span className="text-xs font-black text-slate-500 uppercase">Tap to speak!</span>}
                        {micState === 'SUCCESS' && <span className="text-xs font-black text-emerald-600 uppercase">Perfect echo!</span>}
                      </div>

                    </div>

                    {/* Progress checkpoints */}
                    <div className="flex gap-2.5 my-4">
                      {[...Array(difficulty === 'EASY' ? 2 : difficulty === 'MEDIUM' ? 3 : 4)].map((_, i) => (
                        <div 
                          key={i}
                          className={`w-4 h-4 rounded-full border-2 
                            ${i < speakRound 
                              ? 'bg-indigo-500 border-indigo-600' 
                              : i === speakRound && micState === 'SUCCESS'
                                ? 'bg-indigo-400 border-indigo-500'
                                : 'bg-slate-100 border-slate-200'}`}
                        />
                      ))}
                    </div>
                  </div>
                )}


                {/* 2. ALPHABETS & LETTER RECOGNITION SCREEN */}
                {submoduleId === 'ALPHABET' && (
                  <div className="flex-1 flex flex-col justify-between items-center w-full">
                    <div className="text-center">
                      <span className="bg-pink-55 border text-[9px] font-sans font-black text-pink-700 px-3 py-1 rounded-full uppercase tracking-wider">Treasure Balloon pop</span>
                      <h3 className="text-xl sm:text-2xl font-display font-black text-slate-800 uppercase mt-2">Pop target letter balloon!</h3>
                      <p className="text-slate-400 text-[10.5px] uppercase font-bold mt-1">
                        Find and tap: <span className="text-pink-600 text-lg font-black bg-pink-50 px-3 py-0.5 rounded-lg border border-pink-200">{targetLetter}</span>
                      </p>
                    </div>

                    {/* Balloon field relative container */}
                    <div className="flex-1 w-full min-h-[16rem] relative mt-4 overflow-hidden border border-dashed border-slate-100 rounded-3xl bg-sky-50/20 shadow-inner">
                      <AnimatePresence>
                        {balloons.map((b) => (
                          <motion.button
                            key={b.id}
                            style={{ 
                              left: `${b.x}%`, 
                              top: `${b.y}px`, 
                              width: `${b.size}px`, 
                              height: `${b.size * 1.25}px` 
                            }}
                            whileHover={{ scale: 1.08 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handlePopBalloon(b)}
                            className="absolute rounded-[50%_50%_50%_50%_/_40%_40%_60%_60%] border-4 border-white shadow-lg flex items-center justify-center text-center cursor-pointer select-none"
                          >
                            <div className={`absolute inset-0 rounded-[50%_50%_50%_50%_/_40%_40%_60%_60%] bg-gradient-to-tr ${b.color} opacity-90`} />
                            
                            {/* Balloon letter overlay */}
                            <span className="relative z-10 font-display font-black text-3xl text-white drop-shadow">
                              {b.letter}
                            </span>

                            {/* Balloon knot string line */}
                            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-0.5 h-6 bg-slate-300" />
                          </motion.button>
                        ))}
                      </AnimatePresence>

                      {balloons.length === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center text-xs font-black text-slate-400 uppercase tracking-widest leading-none">
                          GETTING BALLOONS...
                        </div>
                      )}
                    </div>

                    {/* Overall pop progression */}
                    <div className="mt-4 flex gap-1.5 items-center">
                      <span className="text-[10px] font-sans font-black text-slate-400 uppercase tracking-wider">PROGRESS:</span>
                      <div className="flex gap-1.5">
                        {[...Array(difficulty === 'EASY' ? 2 : difficulty === 'MEDIUM' ? 3 : 4)].map((_, i) => (
                          <div 
                            key={i}
                            className={`w-7 h-3 rounded-full border-2 border-slate-100 
                              ${i < balloonHits ? 'bg-pink-500 border-pink-100 shadow-sm' : 'bg-slate-100/60'}`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}


                {/* 3. PHONICS CARRIAGE RAILWAY GAME SCREEN */}
                {submoduleId === 'PHONICS' && (
                  <div className="flex-1 flex flex-col justify-between items-center w-full">
                    <div className="text-center">
                      <span className="bg-amber-55 border text-[9px] font-sans font-black text-amber-700 px-3 py-1 rounded-full uppercase tracking-wider">Phonics Caboose express</span>
                      <h3 className="text-xl sm:text-2xl font-display font-black text-slate-800 uppercase mt-2">Load the starting sound caboose!</h3>
                      <p className="text-slate-400 text-[10.5px] uppercase font-bold mt-1">Match item emojis with the correct carriage letter board!</p>
                    </div>

                    {/* Phonics Railway layout */}
                    <div className="flex-1 w-full flex flex-col md:flex-row justify-around items-center gap-6 my-6">
                      
                      {/* Left side: Train Carriages Target Areas */}
                      <div className="flex flex-col md:flex-row gap-5">
                        {phTrainTargets.map((target) => (
                          <div 
                            key={target.id}
                            className={`w-36 h-40 rounded-3xl bg-slate-50 border-4 border-dashed border-slate-200/80 p-4 relative flex flex-col items-center justify-between shadow-inner transition-colors duration-300
                              ${target.filled ? 'bg-amber-50 border-amber-350' : 'hover:border-amber-250'}`}
                          >
                            <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider">CARRIAGE</span>
                            
                            {/* Target slot box */}
                            {target.filled ? (
                              <motion.div 
                                initial={{ scale: 0.5, rotate: -6 }}
                                animate={{ scale: 1, rotate: 0 }}
                                className="w-16 h-16 bg-white border border-amber-200 rounded-2xl flex items-center justify-center text-4xl shadow-md"
                              >
                                {target.filled.emoji}
                              </motion.div>
                            ) : (
                              <div className="w-16 h-16 rounded-2xl border-4 border-dashed border-slate-205 flex items-center justify-center text-3xl font-display font-black text-slate-350 bg-white/50">
                                ?
                              </div>
                            )}

                            {/* Ticket Badge Target Letter */}
                            <div className="bg-gradient-to-br from-[#f59e0b] to-amber-500 text-white font-display font-black text-xl py-1 px-4 rounded-full border-2 border-white shadow-md leading-none">
                              {target.letter}
                            </div>

                            {/* Drop support button fallback (click to place) */}
                            {!target.filled && phonicsItems.length > 0 && (
                              <button
                                onClick={() => {
                                  // Click support helper
                                  const candidate = phonicsItems[0];
                                  handlePlacePhonicsItem(candidate, target.id);
                                }}
                                className="text-[8.5px] font-sans font-black uppercase text-[#f59e0b] bg-[#f59e0b]/5 px-2 py-0.5 rounded border border-[#f59e0b]/20 hover:bg-[#f59e0b]/10 cursor-pointer"
                              >
                                Tap Item Here
                              </button>
                            )}

                            {target.filled && (
                              <span className="text-[9px] text-[#f59e0b] font-extrabold uppercase bg-[#f59e0b]/10 px-2 py-0.5 rounded">{target.filled.name}</span>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Right side: Cargo Items Shelves */}
                      <div className="bg-slate-50 border border-slate-105 p-5 rounded-3xl w-full max-w-sm flex flex-col justify-center shadow-inner">
                        <span className="text-[9px] font-sans font-black uppercase text-slate-400 block tracking-wider mb-2 text-center">CARGO LOADING SHELF</span>
                        
                        <div className="flex gap-4 justify-center items-center flex-wrap">
                          <AnimatePresence>
                            {phonicsItems.map((item) => (
                              <motion.button
                                key={item.id}
                                layoutId={item.id}
                                whileHover={{ scale: 1.15, y: -4 }}
                                whileTap={{ scale: 0.95 }}
                                className="w-16 h-16 bg-white rounded-2xl border-2 border-slate-100/50 flex flex-col items-center justify-center cursor-pointer shadow-md hover:border-amber-200 transition-all group relative focus:outline-none select-none"
                                onClick={() => {
                                  // Tap to place helper: finds first vacant carriage
                                  const vacant = phTrainTargets.find(t => !t.filled);
                                  if (vacant) {
                                    handlePlacePhonicsItem(item, vacant.id);
                                  }
                                }}
                              >
                                <span className="text-3xl">{item.emoji}</span>
                                <span className="text-[9px] font-black text-slate-500 uppercase leading-none mt-1 opacity-75 group-hover:opacity-100">{item.name}</span>
                              </motion.button>
                            ))}
                          </AnimatePresence>

                          {phonicsItems.length === 0 && placedCount >= phTrainTargets.length && (
                            <div className="text-center py-4 text-[10px] font-sans font-black text-emerald-555 uppercase tracking-widest leading-none flex flex-col items-center gap-1.5 w-full">
                              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                              All CARGO LOADED!
                            </div>
                          )}
                        </div>
                      </div>

                    </div>
                  </div>
                )}


                {/* 4. PRE-READING PICTURE STORIES CHRONOLOGICAL SEQUENCE GAME SCREEN */}
                {submoduleId === 'PRE_READING' && (
                  <div className="flex-1 flex flex-col justify-between items-center w-full">
                    
                    {!readingStoryUnlocked ? (
                      <div className="flex-1 flex flex-col justify-between items-center w-full">
                        <div className="text-center">
                          <span className="bg-emerald-55 border text-[9px] font-sans font-black text-emerald-700 px-3 py-1 rounded-full uppercase tracking-wider">Mini storybook chronos</span>
                          <h3 className="text-xl sm:text-2xl font-display font-black text-slate-800 uppercase mt-2">Sort story steps in order!</h3>
                          <p className="text-slate-400 text-[10.5px] uppercase font-bold mt-1">Order the cartoon frames starting from the very first event (Left to Right)</p>
                        </div>

                        {/* Drag Sequence Layout */}
                        <div className="flex-1 w-full flex flex-col justify-center items-center gap-6 my-4">
                          
                          {/* target cells slots in order */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-4 w-full justify-center">
                            {arrangedCards.map((cell, idx) => (
                              <div 
                                key={idx}
                                className={`h-40 rounded-3xl bg-slate-50 border-4 border-dashed border-slate-200/85 p-3 flex flex-col justify-between items-center shadow-inner relative transition-colors duration-300
                                  ${cell ? 'bg-emerald-50 border-emerald-300' : 'hover:border-emerald-200'}`}
                              >
                                <span className="text-[9px] font-sans font-black uppercase text-slate-400 tracking-wider">STEP {idx + 1}</span>
                                
                                {cell ? (
                                  <motion.div 
                                    initial={{ scale: 0.6 }}
                                    animate={{ scale: 1 }}
                                    className="bg-white border rounded-2xl p-2.5 flex flex-col items-center justify-center text-center shadow-md w-full h-24"
                                  >
                                    <span className="text-2xl">{cell.emoji}</span>
                                    <p className="text-[10px] text-slate-655 font-semibold leading-normal line-clamp-2 mt-1.5">{cell.text}</p>
                                  </motion.div>
                                ) : (
                                  <div className="w-12 h-12 rounded-full bg-white/40 border-2 border-slate-201 flex items-center justify-center text-slate-400 font-display font-black">
                                    ?
                                  </div>
                                )}

                                {!cell && storyCards.length > 0 && (
                                  <button
                                    onClick={() => handlePlaceCardInSequence(storyCards[0], idx)}
                                    className="text-[8.5px] font-sans font-black uppercase text-emerald-600 bg-emerald-50/50 px-2 py-0.5 rounded border border-emerald-200/30 cursor-pointer"
                                  >
                                    Place First Item
                                  </button>
                                )}

                                {cell && (
                                  <span className="text-[9px] text-[#059669] font-sans font-black flex items-center gap-0.5">✓ MATCH</span>
                                )}
                              </div>
                            ))}
                          </div>

                          {/* options remaining at bottom shelf */}
                          <div className="bg-slate-50 border border-slate-105 p-4 rounded-3xl w-full max-w-2xl flex flex-col justify-center">
                            <span className="text-[9px] font-sans font-black uppercase text-slate-400 block tracking-wider mb-2 text-center">CARDS TO SEQUENCE</span>
                            
                            <div className="flex gap-4 justify-center items-center flex-wrap">
                              <AnimatePresence>
                                {storyCards.map((card) => (
                                  <motion.button
                                    key={card.id}
                                    layoutId={card.id}
                                    whileHover={{ scale: 1.05, y: -4 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => {
                                      // Auto slot in first vacant target position
                                      const vacantIdx = arrangedCards.indexOf(null);
                                      if (vacantIdx !== -1) {
                                        handlePlaceCardInSequence(card, vacantIdx);
                                      }
                                    }}
                                    className="bg-white border-2 border-slate-100 rounded-3xl w-44 p-3 flex flex-row items-center gap-3 shadow-md hover:border-emerald-250 cursor-pointer text-left focus:outline-none select-none"
                                  >
                                    <span className="text-3xl bg-slate-50 p-2 rounded-xl shrink-0">{card.emoji}</span>
                                    <p className="text-[9.5px] font-medium leading-normal text-slate-600 select-none">{card.text}</p>
                                  </motion.button>
                                ))}
                              </AnimatePresence>
                            </div>
                          </div>

                        </div>
                      </div>
                    ) : (
                      // Story complete: show story reader portal
                      <div className="flex-1 flex flex-col justify-between items-center w-full select-none">
                        <div className="text-center">
                          <span className="bg-emerald-100 border text-[9px] font-sans font-black text-emerald-800 px-3 py-1 rounded-full uppercase tracking-wider">STORY COMPLETED!</span>
                          <h3 className="text-xl sm:text-2xl font-display font-black text-slate-800 uppercase mt-2">Tap book to read story aloud</h3>
                          <p className="text-slate-405 text-[10.5px] uppercase font-bold mt-1">Excellent arrangement! Enjoy your full unlocked mini book illustration!</p>
                        </div>

                        {/* Page layout with transition */}
                        <div className="w-full max-w-md bg-gradient-to-tr from-emerald-50 to-[#ecfdf5] rounded-[3rem] border-4 border-emerald-400/20 p-8 text-center my-6 shadow-xl relative overflow-hidden flex flex-col items-center">
                          <div className="absolute top-4 left-4 text-emerald-200 text-6xl opacity-35">📖</div>
                          
                          <motion.div
                            key={storyPage}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex flex-col items-center py-6"
                          >
                            <span className="text-7xl mb-4 text-emerald-600 animate-bounce">{arrangedCards[storyPage]?.emoji}</span>
                            <span className="bg-emerald-150 text-emerald-800 text-[10.5px] font-black uppercase px-3 py-0.5 rounded-full">PAGE {storyPage + 1} OUT OF {arrangedCards.length}</span>
                            <p className="text-sm text-slate-755 font-display font-black tracking-wide leading-relaxed max-w-xs mt-4 select-none px-2">{arrangedCards[storyPage]?.text}</p>
                          </motion.div>

                          {/* Navigation */}
                          <div className="flex justify-between items-center w-full mt-4 border-t border-slate-205/50 pt-4">
                            <button
                              onClick={() => { playSound('CLICK'); setStoryPage(prev => Math.max(0, prev - 1)); }}
                              disabled={storyPage === 0}
                              className={`p-2 rounded-full border bg-white cursor-pointer ${storyPage === 0 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-slate-50'}`}
                            >
                              <ChevronLeft className="w-5 h-5 text-slate-650" />
                            </button>

                            <button
                              onClick={() => {
                                playSound('CLICK');
                                if (storyPage < arrangedCards.length - 1) {
                                  setStoryPage(prev => prev + 1);
                                } else {
                                  // Complete matching
                                  completeGame(errorsCount === 0 ? 3 : errorsCount <= 2 ? 2 : 1);
                                }
                              }}
                              className="px-5 py-2.5 rounded-2xl bg-emerald-500 text-white font-sans font-black uppercase text-xs shadow-md hover:bg-emerald-600 cursor-pointer flex items-center gap-1 leading-none"
                            >
                              {storyPage === arrangedCards.length - 1 ? 'Finish Story ✓' : 'Next Page ➔'}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}


                {/* 5. PRE-WRITING GLOWING TRAILS TRACING BOARD SCREEN */}
                {submoduleId === 'PRE_WRITING' && (
                  <div className="flex-1 flex flex-col justify-between items-center w-full">
                    <div className="text-center">
                      <span className="bg-purple-55 border text-[9px] font-sans font-black text-purple-700 px-3 py-1 rounded-full uppercase tracking-wider">Magic stellar tracers</span>
                      <h3 className="text-xl sm:text-2xl font-display font-black text-slate-800 uppercase mt-2">Trace glowing path coordinates!</h3>
                      <p className="text-slate-400 text-[10.5px] uppercase font-bold mt-1">Press down and drag your finger or mouse through the glowing numbers in order!</p>
                    </div>

                    {/* interactive tracing board */}
                    <div 
                      ref={touchAreaRef}
                      onMouseDown={handleTouchStart}
                      onMouseMove={handleTouchMove}
                      onMouseUp={handleTouchEnd}
                      onMouseLeave={handleTouchEnd}
                      onTouchStart={handleTouchStart}
                      onTouchMove={handleTouchMove}
                      onTouchEnd={handleTouchEnd}
                      className="flex-1 w-full max-w-lg min-h-[17rem] bg-indigo-950 border-4 border-indigo-900 rounded-[2.5rem] relative select-none cursor-crosshair overflow-hidden my-4 shadow-xl shadow-purple-900/10"
                    >
                      {/* Grid background mesh */}
                      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:30px_30px] opacity-25" />
                      
                      {/* Connect guidance path */}
                      <svg className="absolute inset-0 w-full h-full pointer-events-none">
                        {/* completed path line */}
                        {visitedPoints.length > 1 && (
                          <path 
                            d={visitedPoints.map((id, index) => {
                              const nd = points.find(p => p.id === id);
                              if (!nd) return '';
                              return `${index === 0 ? 'M' : 'L'}${nd.x}% ${nd.y}%`;
                            }).join(' ')}
                            fill="none"
                            stroke="#e9d5ff"
                            strokeWidth="12"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="opacity-70 shadow-inner blur-[1px] animate-pulse"
                          />
                        )}

                        {/* remaining guide dotted lines */}
                        <path 
                          d={points.map((nd, idx) => `${idx === 0 ? 'M' : 'L'}${nd.x}% ${nd.y}%`).join(' ')}
                          fill="none"
                          stroke="#cbd5e1"
                          strokeWidth="2.5"
                          strokeDasharray="10 10"
                          strokeLinecap="round"
                          className="opacity-40"
                        />
                      </svg>

                      {/* Render nodes */}
                      {points.map((point) => {
                        const isVisited = visitedPoints.includes(point.id);
                        const isNextTarget = visitedPoints.length === points.indexOf(point);

                        return (
                          <div
                            key={point.id}
                            style={{ left: `${point.x}%`, top: `${point.y}%` }}
                            className="absolute -translate-x-1/2 -translate-y-1/2 group scale-100 hover:scale-105 pointer-events-none"
                          >
                            <motion.div
                              animate={isNextTarget ? { scale: [1, 1.15, 1], ring: ['0px', '4px', '0px'] } : {}}
                              transition={{ repeat: Infinity, duration: 1.5 }}
                              className={`w-11 h-11 rounded-full flex items-center justify-center text-xs font-black shadow-lg border-2 select-none
                                ${isVisited 
                                  ? 'bg-gradient-to-b from-purple-400 to-fuchsia-600 text-white border-white ring-4 ring-purple-900/30 shadow-fuchsia-300' 
                                  : isNextTarget 
                                    ? 'bg-white text-slate-800 border-purple-450 ring-4 ring-purple-400/40 animate-pulse' 
                                    : 'bg-indigo-900/80 text-indigo-200 border-indigo-800'}`}
                            >
                              {isVisited ? '✓' : point.label}
                            </motion.div>
                          </div>
                        );
                      })}

                      {/* Pointer placeholder helper if empty */}
                      {visitedPoints.length === 0 && (
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-2 pointer-events-none text-center select-none opacity-40">
                          <Hand className="w-10 h-10 text-white animate-bounce mx-auto" />
                          <span className="text-[10px] font-mono font-black text-rose-100 uppercase tracking-widest block mt-2">TAP 1 TO START TRACING</span>
                        </div>
                      )}
                    </div>

                    {/* Progress score tracker */}
                    <span className="text-[11px] text-slate-400 font-bold uppercase select-none mb-1">
                      TRACED: {visitedPoints.length} OF {points.length} STATIONS
                    </span>
                  </div>
                )}


                {/* 6. FINE MOTOR SKILLS STICKER SCENE BOARD */}
                {submoduleId === 'MOTOR_SKILLS' && (
                  <div className="flex-1 flex flex-col justify-between items-center w-full">
                    <div className="text-center">
                      <span className="bg-blue-55 border text-[9px] font-sans font-black text-blue-700 px-3 py-1 rounded-full uppercase tracking-wider">Tactile stickers matching</span>
                      <h3 className="text-xl sm:text-2xl font-display font-black text-slate-800 uppercase mt-2">Drag Sticker on correct pasture target!</h3>
                      <p className="text-slate-400 text-[10.5px] uppercase font-bold mt-1">Tap a shelf sticker then tap its matching shadow target shape on coordinates pasture!</p>
                    </div>

                    {/* Meadow stickers drag and snap board */}
                    <div className="flex-1 w-full gap-5 flex flex-col md:flex-row justify-around items-center my-4 select-none">
                      
                      {/* Left: Sticker Pasture Field (Targets) */}
                      <div className="flex-1 max-w-md bg-gradient-to-b from-[#e0f2fe] via-[#ecfdf5] to-[#f0fdf4] rounded-[3rem] border-4 border-emerald-100/50 p-6 min-h-[16rem] relative flex flex-wrap gap-4 items-center justify-center shadow-inner overflow-hidden select-none">
                        
                        {/* Sun in sky backdrop */}
                        <div className="absolute top-3 right-4 text-3xl opacity-35 animate-spin" style={{ animationDuration: '30s' }}>☀️</div>
                        <div className="absolute top-8 left-6 text-2xl opacity-20">☁️</div>

                        {motorTargetSlots.map((slot) => (
                          <div
                            key={slot.id}
                            className={`w-28 h-28 rounded-3xl bg-slate-100/60 border-2 border-dashed border-slate-300 p-2 text-center flex flex-col items-center justify-between shadow-sm relative transition-all duration-300
                              ${slot.filled ? 'bg-white border-solid border-emerald-355 shadow-md scale-103' : 'hover:scale-102 hover:border-slate-400'}`}
                          >
                            <span className="text-[8.5px] font-sans font-black uppercase text-slate-400 block tracking-wider leading-none">SHADOW</span>
                            
                            {slot.filled ? (
                              <motion.div
                                initial={{ scale: 0.5, rotate: 10 }}
                                animate={{ scale: 1, rotate: 0 }}
                                className="text-4xl"
                              >
                                {slot.filled.emoji}
                              </motion.div>
                            ) : (
                              <span className="text-3xl text-slate-300 select-none grayscale opacity-35">{slot.emojiMatch}</span>
                            )}

                            <span className="text-[10px] uppercase font-sans font-black text-slate-500 bg-white/70 px-2 rounded-full border border-slate-100">{slot.targetLabel}</span>
                          </div>
                        ))}
                      </div>

                      {/* Right: Shelf containing remaining stickers */}
                      <div className="bg-slate-50 border border-slate-105 p-5 rounded-[2.5rem] w-full max-w-xs flex flex-col justify-center shadow-inner select-none">
                        <span className="text-[9px] font-sans font-black uppercase text-slate-400 block tracking-wider mb-2 text-center">SHELF STICKERS TO SNAP</span>
                        
                        <div className="flex gap-4 justify-center items-center flex-wrap">
                          <AnimatePresence>
                            {stickers.map((st) => (
                              <motion.button
                                key={st.id}
                                layoutId={st.id}
                                whileHover={{ scale: 1.12, rotate: -3 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => {
                                  // Automated placement helper on click: snaps to appropriate vacant slot
                                  const targetSlot = motorTargetSlots.find(s => s.targetLabel === st.label);
                                  if (targetSlot) {
                                    handlePlaceStickerInSlot(st.id, targetSlot.id);
                                  }
                                }}
                                className={`w-20 h-20 ${st.color} border border-slate-150 rounded-2xl flex flex-col items-center justify-center cursor-pointer shadow-md hover:shadow-lg focus:outline-none select-none relative`}
                              >
                                <span className="text-4xl">{st.emoji}</span>
                                <span className="text-[8.5px] font-sans font-black text-slate-500 uppercase leading-none mt-1 select-none">{st.label}</span>
                              </motion.button>
                            ))}
                          </AnimatePresence>

                          {stickers.length === 0 && (
                            <div className="text-center py-4 text-[10px] font-sans font-black text-slate-400 uppercase tracking-widest leading-none flex flex-col items-center gap-1">
                              👑 ALL SNAP-PLACED!
                            </div>
                          )}
                        </div>
                      </div>

                    </div>
                  </div>
                )}

              </div>

            </motion.div>
          )}

          {gameState === 'CELEBRATION' && (
            <motion.div
              key="celebration"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-8 sm:p-12 rounded-[3.5rem] border-4 border-yellow-300 shadow-2xl w-full max-w-md text-center flex flex-col items-center relative overflow-hidden"
            >
              {/* Confetti floats */}
              <div className="absolute -top-12 -left-12 opacity-35 text-8xl pointer-events-none select-none animate-bounce">🎈</div>
              <div className="absolute -bottom-12 -right-12 opacity-35 text-8xl pointer-events-none select-none animate-bounce">✨</div>
              
              <div className="w-20 h-20 bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] text-white rounded-3xl flex items-center justify-center text-4xl shadow-lg border-2 border-white ring-4 ring-yellow-100">
                🏆
              </div>

              <h2 className="text-3xl font-display font-black text-slate-800 leading-tight uppercase mt-6 mb-2">
                Quest Completed!
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm font-sans mb-8">
                Outstanding progress! You earned shiny rewards in our magical English learning universe!
              </p>

              {/* Award Stars */}
              <div className="flex gap-2.5 justify-center mb-8 bg-yellow-50/60 p-4 rounded-3xl border border-yellow-105 shadow-inner leading-none">
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.2 + i * 0.15, type: 'spring' }}
                  >
                    <Star 
                      className={`w-10 h-10 ${i < starsWon ? 'fill-yellow-400 text-yellow-500' : 'text-slate-200'}`} 
                    />
                  </motion.div>
                ))}
              </div>

              {/* Reward stats cards */}
              <div className="grid grid-cols-2 gap-4 w-full mb-8">
                <div className="bg-emerald-50 border border-emerald-110 p-3.5 rounded-2xl text-center">
                  <span className="text-[9px] font-sans font-black uppercase text-emerald-400 block tracking-wider leading-none">XP AWARD</span>
                  <span className="text-xl font-display font-black text-emerald-700 mt-1 block">+{xpEarned} XP</span>
                </div>

                <div className="bg-cyan-50 border border-cyan-110 p-3.5 rounded-2xl text-center">
                  <span className="text-[9px] font-sans font-black uppercase text-cyan-400 block tracking-wider leading-none">STARS EARNED</span>
                  <span className="text-xl font-display font-black text-cyan-700 mt-1 block">+{starsWon} Stars</span>
                </div>
              </div>

              {/* Unlocked Badge Alert if no errors */}
              {errorsCount === 0 && (
                <div className="bg-[#a855f7]/5 border border-[#a855f7]/20 p-4 rounded-2xl mb-8 flex items-center gap-3 w-full text-left">
                  <div className="text-3xl">🛡️</div>
                  <div>
                    <h5 className="text-xs font-black text-purple-950 uppercase leading-none">ECHO LEGEND UNLOCKED</h5>
                    <p className="text-[10px] text-purple-700 font-semibold leading-normal mt-1">Excellent job! Earned the flawless scholar golden frame badge!</p>
                  </div>
                </div>
              )}

              <div className="flex gap-4 w-full">
                <button
                  onClick={() => {
                    playSound('CLICK');
                    setGameState('PLAYING');
                  }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-705 font-sans font-black text-xs uppercase py-3.5 rounded-xl cursor-pointer shadow-sm text-center"
                >
                  <RefreshCw className="w-3 h-3 inline mr-1" /> Retry
                </button>

                <button
                  onClick={triggerBack}
                  className={`flex-2 ${currentSubmodule.playColor} text-white font-sans font-black text-xs uppercase py-3.5 rounded-xl cursor-pointer shadow-md text-center`}
                >
                  Adventure Map ➔
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* FOOTER TUTORIAL HINT */}
      <footer className="relative z-10 w-full max-w-4xl mx-auto px-6 text-center text-slate-400 select-none pointer-events-none mt-4">
        <p className="text-[9.5px] font-mono tracking-widest uppercase">CRAFTED WITH SPEECH RECOGNITION & PHYSICS MOTIONS FOR THE ACADEMY!</p>
      </footer>

    </div>
  );
};
