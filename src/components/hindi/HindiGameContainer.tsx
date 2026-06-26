import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, Volume2, Mic, Play, Check, Star, RefreshCw, X, Sparkles, Hand, HelpCircle, 
  BookOpen, Heart, Smile, Compass, ChevronRight, Award, Trash, Plus, CheckCircle2, ChevronLeft
} from 'lucide-react';
import { MascotCustomization } from '../../types';
import { HINDI_SUBMODULES, HINDI_LEVELS } from './HindiData';
import { useSound } from '../SoundManager';

interface HindiGameContainerProps {
  submoduleId: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  onExit: () => void;
  onComplete: (levelId: number, stars: number) => void;
  customization: MascotCustomization;
}

export const HindiGameContainer: React.FC<HindiGameContainerProps> = ({
  submoduleId,
  difficulty,
  onExit,
  onComplete,
  customization,
}) => {
  const { playSound } = useSound();
  const currentSubmodule = HINDI_SUBMODULES.find(s => s.id === submoduleId) || HINDI_SUBMODULES[0];
  
  // Mapped level ID:
  // LISTENING_SPEAKING = 61, VARNAMALA = 62, PHONICS = 63, PRE_READING = 64, PRE_WRITING = 65, MOTOR_SKILLS = 66
  const getLevelId = () => {
    switch (submoduleId) {
      case 'LISTENING_SPEAKING': return 61;
      case 'VARNAMALA': return 62;
      case 'PHONICS': return 63;
      case 'PRE_READING': return 64;
      case 'PRE_WRITING': return 65;
      case 'MOTOR_SKILLS': return 66;
      default: return 61;
    }
  };

  const levelId = getLevelId();
  const levelMeta = HINDI_LEVELS.find(l => l.id === levelId) || HINDI_LEVELS[0];

  const [gameState, setGameState] = useState<'INTRO' | 'PLAYING' | 'CELEBRATION'>('INTRO');
  const [stage, setStage] = useState<number>(0);
  const [starsWon, setStarsWon] = useState<number>(3);
  const [xpEarned, setXpEarned] = useState<number>(50);
  const [errorsCount, setErrorsCount] = useState<number>(0);

  // Sparkles list for tactile feedback
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number; color: string }[]>([]);

  const addSparkle = (x: number, y: number, color = '#ffd166') => {
    const id = Date.now() + Math.random();
    setSparkles(prev => [...prev.slice(-15), { id, x, y, color }]);
    setTimeout(() => {
      setSparkles(prev => prev.filter(sp => sp.id !== id));
    }, 1000);
  };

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

  const getMascotEmoji = () => {
    switch (customization.mascotType) {
      case 'ROBOT': return '🤖';
      case 'LION': return '🦁';
      case 'ALIEN': return '👾';
      default: return '🎒';
    }
  };

  // 1. LISTENING & SPEAKING STATE
  const [speakWord, setSpeakWord] = useState({ word: 'सेब', image: '🍎', phonetic: 'Seb (Apple)' });
  const [micState, setMicState] = useState<'IDLE' | 'LISTENING' | 'SUCCESS'>('IDLE');
  const [micWave, setMicWave] = useState<number[]>([10, 20, 10, 40, 25, 45, 60, 30, 15]);
  const [speakRound, setSpeakRound] = useState(0);

  const SPEAK_WORDS = [
    { word: 'तितली', image: '🦋', phonetic: 'Titli (Butterfly)' },
    { word: 'खरगोश', image: '🐇', phonetic: 'Khargosh (Rabbit)' },
    { word: 'सूरज', image: '☀️', phonetic: 'Sooraj (Sun)' },
    { word: 'मछली', image: '🐟', phonetic: 'Machhli (Fish)' },
    { word: 'आम', image: '🥭', phonetic: 'Aam (Mango)' }
  ];

  const handleSpeakMascot = () => {
    playSound('POP');
  };

  const handleStartRecording = () => {
    if (micState === 'SUCCESS') return;
    playSound('CLICK');
    setMicState('LISTENING');
    
    const interval = setInterval(() => {
      setMicWave(Array.from({ length: 12 }, () => Math.floor(Math.random() * 80) + 10));
    }, 120);

    setTimeout(() => {
      clearInterval(interval);
      setMicState('SUCCESS');
      playSound('CORRECT');
      
      setTimeout(() => {
        const maxRounds = difficulty === 'EASY' ? 1 : difficulty === 'MEDIUM' ? 2 : 3;
        if (speakRound < maxRounds) {
          setSpeakRound(prev => prev + 1);
          setSpeakWord(SPEAK_WORDS[speakRound % SPEAK_WORDS.length]);
          setMicState('IDLE');
        } else {
          completeGame(errorsCount === 0 ? 3 : errorsCount <= 2 ? 2 : 1);
        }
      }, 2000);
    }, 2800);
  };


  // 2. VARNAMALA RECOGNITION BALLOON STATE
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
  const [targetLetter, setTargetLetter] = useState<string>('अ');
  const [balloonHits, setBalloonHits] = useState<number>(0);
  const balloonIntervalRef = useRef<any>(null);

  const BALLOON_COLORS = [
    'from-orange-400 to-amber-500 shadow-orange-300',
    'from-pink-400 to-rose-500 shadow-rose-300',
    'from-emerald-400 to-green-500 shadow-green-300',
    'from-cyan-400 to-blue-500 shadow-blue-300',
    'from-purple-400 to-fuchsia-500 shadow-purple-300'
  ];

  const generateBalloons = () => {
    const vowels = ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ'];
    const consonants = ['क', 'ख', 'ग', 'घ', 'च', 'छ'];
    const pool = difficulty === 'EASY' ? vowels.slice(0, 4) : difficulty === 'MEDIUM' ? consonants.slice(0, 5) : [...vowels, ...consonants];
    const chosenTarget = pool[Math.floor(Math.random() * pool.length)];
    setTargetLetter(chosenTarget);

    const initialBalloons = Array.from({ length: difficulty === 'EASY' ? 4 : difficulty === 'MEDIUM' ? 6 : 8 }, (_, i) => {
      const sizeList = [75, 85, 95];
      const isTarget = i === 0;
      return {
        id: `bal-${i}-${Date.now()}`,
        letter: isTarget ? chosenTarget : pool.filter(l => l !== chosenTarget)[Math.floor(Math.random() * (pool.length - 1))] || 'क',
        color: BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)],
        x: 10 + Math.random() * 80,
        y: 110 + Math.random() * 50,
        speed: 0.4 + Math.random() * (difficulty === 'EASY' ? 0.4 : difficulty === 'MEDIUM' ? 0.8 : 1.2),
        size: sizeList[Math.floor(Math.random() * sizeList.length)]
      };
    });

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
    }
  };

  useEffect(() => {
    if (gameState === 'PLAYING' && submoduleId === 'VARNAMALA') {
      balloonIntervalRef.current = setInterval(() => {
        setBalloons(prev => prev.map(b => {
          let nextY = b.y - b.speed;
          if (nextY < -100) {
            nextY = 450;
          }
          return { ...b, y: nextY };
        }));
      }, 16);
    }
    return () => clearInterval(balloonIntervalRef.current);
  }, [gameState, submoduleId]);


  // 3. HINDI PHONICS STATE
  interface PhonicsItem {
    id: string;
    name: string;
    emoji: string;
    startingLetter: string;
  }
  
  const [phonicsItems, setPhonicsItems] = useState<PhonicsItem[]>([]);
  const [phTrainTargets, setPhTrainTargets] = useState<{ id: string; letter: string; filled: PhonicsItem | null }[]>([]);
  const [placedCount, setPlacedCount] = useState(0);

  const HINDI_PHONICS_ITEMS: PhonicsItem[] = [
    { id: 'h1', name: 'अनार', emoji: '🍎', startingLetter: 'अ' },
    { id: 'h2', name: 'इमली', emoji: '🟤', startingLetter: 'इ' },
    { id: 'h3', name: 'उल्लू', emoji: '🦉', startingLetter: 'उ' },
    { id: 'h4', name: 'कबूतर', emoji: '🐦', startingLetter: 'क' },
    { id: 'h5', name: 'खरगोश', emoji: '🐇', startingLetter: 'ख' },
    { id: 'h6', name: 'गमला', emoji: '🪴', startingLetter: 'ग' },
    { id: 'h7', name: 'घर', emoji: '🏡', startingLetter: 'घ' },
    { id: 'h8', name: 'चम्मच', emoji: '🥄', startingLetter: 'च' },
    { id: 'h9', name: 'छाता', emoji: '☂️', startingLetter: 'छ' },
  ];

  const initPhonicsGame = () => {
    const lettersPool = ['अ', 'इ', 'क', 'ख', 'ग', 'च'];
    const shuffledLetters = lettersPool.sort(() => Math.random() - 0.5);
    const activeLetters = shuffledLetters.slice(0, difficulty === 'EASY' ? 2 : difficulty === 'MEDIUM' ? 3 : 3);

    const gameItems: PhonicsItem[] = [];
    activeLetters.forEach(letter => {
      const matchingItems = HINDI_PHONICS_ITEMS.filter(it => it.startingLetter === letter);
      if (matchingItems.length > 0) {
        gameItems.push({ ...matchingItems[Math.floor(Math.random() * matchingItems.length)] });
      }
    });

    if (difficulty === 'HARD') {
      const unusedLetters = lettersPool.filter(l => !activeLetters.includes(l));
      const distractorLetter = unusedLetters[0];
      const items = HINDI_PHONICS_ITEMS.filter(it => it.startingLetter === distractorLetter);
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
        if (t.id === targetId) return { ...t, filled: item };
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

  const HINDI_STORIES_DATABASE = {
    EASY: [
      { id: 'g1', text: 'गोलू बंदर पीला मीठ आम लाता है 🥭', emoji: '🐒', correctOrder: 0 },
      { id: 'g2', text: 'वह आम को ठंडे झरने के ताजे पानी से धोता है 💧', emoji: '🏞️', correctOrder: 1 },
      { id: 'g3', text: 'गोलू मजे से मीठे आम खाता है 😋', emoji: '🥳', correctOrder: 2 },
    ],
    MEDIUM: [
      { id: 'n1', text: 'नन्ही चिड़िया सूखे तिनके ढूंढती है 🪹', emoji: '🐦', correctOrder: 0 },
      { id: 'n2', text: 'वह पेड़ पर एक प्यारा घोंसला बुनती है 🪵', emoji: '🏡', correctOrder: 1 },
      { id: 'n3', text: 'नन्ही चिड़िया घोंसले में दो सफेद अंडे देती है 🥚', emoji: '🪺', correctOrder: 2 },
      { id: 'n4', text: 'अंडों में से प्यारे बच्चे चूँ-चूँ गाते हैं 🐥', emoji: '🎶', correctOrder: 3 },
    ],
    HARD: [
      { id: 'k1', text: 'गिल्लू गिलहरी बगीचे में गोल बीज दबाती है 🌱', emoji: '🐿️', correctOrder: 0 },
      { id: 'k2', text: 'सूरज की किरणों से सुंदर पौधा बड़ा होता है ☀️', emoji: '🌿', correctOrder: 1 },
      { id: 'k3', text: 'पौधे पर गोल हरी पत्तियां निकलती हैं 🍃', emoji: '🍀', correctOrder: 2 },
      { id: 'k4', text: 'पौधे पर लाल गुलाब के फूल उगते हैं 🌹', emoji: '🌸', correctOrder: 3 },
    ]
  };

  const initReadingGame = () => {
    const currentStory = difficulty === 'EASY' ? HINDI_STORIES_DATABASE.EASY : difficulty === 'MEDIUM' ? HINDI_STORIES_DATABASE.MEDIUM : HINDI_STORIES_DATABASE.HARD;
    setStoryCards([...currentStory].sort(() => Math.random() - 0.5));
    setArrangedCards(Array(currentStory.length).fill(null));
    setReadingStoryUnlocked(false);
    setStoryPage(0);
  };

  const handlePlaceCardInSequence = (card: StoryCard, index: number) => {
    playSound('DRAG');
    if (card.correctOrder === index) {
      playSound('CORRECT');
      setArrangedCards(prev => {
        const copy = [...prev];
        copy[index] = card;
        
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

  const HINDI_PATHS_STORE = {
    // Basic loops / triangles for easy
    LOOPS: [
      { id: 1, x: 100, y: 220, label: '१' },
      { id: 2, x: 200, y: 120, label: '२' },
      { id: 3, x: 300, y: 320, label: '३' },
      { id: 4, x: 400, y: 220, label: '४' },
    ],
    // Tracing lines similar to Devanagari horizontal bar / Shirorekha
    SHI_REKHA: [
      { id: 1, x: 100, y: 150, label: '१' },
      { id: 2, x: 400, y: 150, label: '२' },
      { id: 3, x: 250, y: 150, label: '३' },
      { id: 4, x: 250, y: 350, label: '४' },
    ],
    // Letter curved shape approximation
    AKSHAR_CURVE: [
      { id: 1, x: 350, y: 130, label: '१' },
      { id: 2, x: 220, y: 100, label: '२' },
      { id: 3, x: 140, y: 180, label: '३' },
      { id: 4, x: 220, y: 260, label: '४' },
      { id: 5, x: 120, y: 340, label: '५' },
    ]
  };

  const getTracingPath = () => {
    if (difficulty === 'EASY') return HINDI_PATHS_STORE.LOOPS;
    if (difficulty === 'MEDIUM') return HINDI_PATHS_STORE.SHI_REKHA;
    return HINDI_PATHS_STORE.AKSHAR_CURVE;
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
    if (!isTracingActive || !touchAreaRef.current) return;
    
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

    addSparkle(x, y, '#fdba74');

    points.forEach((point) => {
      const rx = (point.x / 500) * rect.width;
      const ry = (point.y / 450) * rect.height;
      const dist = Math.hypot(x - rx, y - ry);

      if (dist < 35) {
        const nextTargetIndex = visitedPoints.length;
        if (point.id === points[nextTargetIndex]?.id) {
          if (!visitedPoints.includes(point.id)) {
            playSound('DRAG');
            setVisitedPoints(prev => {
              const next = [...prev, point.id];
              if (next.length === points.length) {
                playSound('CORRECT');
                setTimeout(() => completeGame(errorsCount === 0 ? 3 : errorsCount <= 1 ? 2 : 1), 600);
              }
              return next;
            });
          }
        } else if (nextTargetIndex > 0 && !visitedPoints.includes(point.id)) {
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
    color: string;
  }

  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [motorTargetSlots, setMotorTargetSlots] = useState<{ id: string; targetLabel: string; emojiMatch: string; filled: Sticker | null }[]>([]);

  const HINDI_MOTOR_ITEMS = [
    { id: 'm1', emoji: '🐄', label: 'गाय (Cow)', color: 'bg-amber-50' },
    { id: 'm2', emoji: '🦜', label: 'तोता (Parrot)', color: 'bg-green-50' },
    { id: 'm3', emoji: '🐘', label: 'हाथी (Elephant)', color: 'bg-slate-50' },
    { id: 'm4', emoji: '🐒', label: 'बंदर (Monkey)', color: 'bg-orange-50' },
    { id: 'm5', emoji: '🦚', label: 'मोर (Peacock)', color: 'bg-blue-50' }
  ];

  const initMotorGame = () => {
    const listCount = difficulty === 'EASY' ? 3 : difficulty === 'MEDIUM' ? 4 : 5;
    const shuffled = [...HINDI_MOTOR_ITEMS].sort(() => Math.random() - 0.5).slice(0, listCount);

    setStickers(shuffled.map(s => ({ ...s, placed: false })));
    setMotorTargetSlots(shuffled.map(s => ({ id: `slot-${s.id}`, targetLabel: s.label, emojiMatch: s.emoji, filled: null })));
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


  useEffect(() => {
    setGameState('INTRO');
    setStage(0);
    setErrorsCount(0);
    setStarsWon(3);

    if (submoduleId === 'LISTENING_SPEAKING') {
      setSpeakWord(SPEAK_WORDS[0]);
      setMicState('IDLE');
      setSpeakRound(0);
    } else if (submoduleId === 'VARNAMALA') {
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
      
      {/* Floating backgrounds */}
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-orange-200/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-rose-200/20 rounded-full blur-3xl pointer-events-none" />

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
          वापस
        </motion.button>

        <div className="flex items-center gap-2.5">
          <span className="bg-slate-100 border-2 border-white px-3.5 py-1 rounded-full text-[10px] font-sans font-black text-slate-500 uppercase tracking-wider shadow-inner flex items-center gap-1.5">
            🎯 {difficulty} स्तर
          </span>
          <span className="bg-orange-500/10 border-2 border-orange-500/20 px-3.5 py-1 rounded-full text-[10px] font-sans font-black text-orange-600 uppercase tracking-wider shadow-inner">
            🌸 {currentSubmodule.title}
          </span>
        </div>

        <div className="flex items-center gap-1.5 bg-white px-3.5 py-1 rounded-full border border-yellow-250 shadow-sm shrink-0">
          <Star className="w-4 h-4 fill-yellow-400 text-yellow-500" />
          <span className="font-sans font-black text-xs text-amber-955">स्तर {levelId}</span>
        </div>
      </header>

      {/* MAIN GAMEPORTAL PANEL */}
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
                चलो खेलें: {currentSubmodule.title}!
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm max-w-md font-sans mb-8">
                {currentSubmodule.description}
              </p>

              <div className="bg-slate-50 p-4 rounded-3xl border border-dashed border-slate-200 text-slate-400 max-w-sm mb-8">
                <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">सीखने का लक्ष्य</span>
                <span className="text-xs font-sans text-slate-600 block leading-snug">{levelMeta.curriculum.skills.join(' • ')}</span>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { playSound('CLICK'); setGameState('PLAYING'); }}
                className={`w-full max-w-xs ${currentSubmodule.playColor} text-white font-sans font-black text-sm uppercase tracking-wide py-4 rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all text-center border-b-4 border-black/10 cursor-pointer`}
              >
                शुरू करें! <Play className="w-3.5 h-3.5 fill-current inline ml-1" />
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
              
              <div className="w-full bg-white rounded-[3.5rem] border-4 border-slate-100 shadow-xl p-6 sm:p-8 relative overflow-hidden min-h-[28rem] flex flex-col justify-between">
                
                {/* 1. LISTENING & SPEAKING */}
                {submoduleId === 'LISTENING_SPEAKING' && (
                  <div className="flex-1 flex flex-col justify-between items-center w-full">
                    <div className="text-center">
                      <span className="bg-orange-55 border text-[9px] font-sans font-black text-orange-600 px-3 py-1 rounded-full uppercase tracking-wider">मस्कट की गूँज</span>
                      <h3 className="text-xl sm:text-2xl font-display font-black text-slate-800 uppercase mt-2">हमारे साथ बोलें!</h3>
                      <p className="text-slate-400 text-[10.5px] uppercase font-bold mt-1">मस्कट पर टैप कर शब्द सुनें, फिर माइक दबाकर गूँज दोहराएं!</p>
                    </div>

                    <div className="flex flex-col md:flex-row items-center gap-12 w-full max-w-2xl justify-center my-6">
                      
                      <div className="flex flex-col items-center gap-3">
                        <motion.div 
                          animate={{ y: [0, -8, 0] }}
                          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                          className="w-32 h-32 bg-orange-50 border-2 border-orange-100 rounded-full flex items-center justify-center text-7xl shadow-md cursor-pointer hover:rotate-6 transition-all relative"
                          onClick={handleSpeakMascot}
                        >
                          {getMascotEmoji()}
                          <div className="absolute right-0 top-0 bg-white border border-slate-100 p-2 rounded-full shadow-md">
                            <Volume2 className="w-5 h-5 text-orange-505 animate-pulse" />
                          </div>
                        </motion.div>
                        <span className="text-xs font-black text-orange-600 uppercase">आवाज सुनें</span>
                      </div>

                      <motion.div 
                        whileHover={{ scale: 1.03 }}
                        className="bg-gradient-to-br from-orange-400 to-amber-500 p-6 sm:p-8 rounded-[2.5rem] text-white text-center shadow-lg w-52 border-4 border-white flex flex-col items-center relative overflow-hidden"
                      >
                        <span className="text-5xl my-2">{speakWord.image}</span>
                        <h4 className="text-3xl font-display font-black tracking-wider leading-none uppercase">{speakWord.word}</h4>
                        <span className="text-[10px] font-bold block mt-1 tracking-wider text-orange-100">{speakWord.phonetic}</span>
                      </motion.div>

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
                            <div className="flex gap-1 items-center justify-center h-14 mb-3 px-4">
                              {micWave.map((h, i) => (
                                <motion.div 
                                  key={i}
                                  animate={{ height: [`${h * 0.4}px`, `${h}px`, `${h * 0.4}px`] }}
                                  transition={{ repeat: Infinity, duration: 0.6 + i*0.05, ease: "easeInOut" }}
                                  className="w-1.5 bg-rose-455 rounded-full"
                                  style={{ minHeight: '6px' }}
                                />
                              ))}
                            </div>
                            <span className="text-[10px] font-sans font-black text-rose-500 uppercase tracking-widest">आवाज रिकॉर्ड...</span>
                          </div>
                        )}

                        {micState === 'SUCCESS' && (
                          <motion.div 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg ring-4 ring-emerald-100"
                          >
                            <Check className="w-10 h-10 stroke-[3]" />
                          </motion.div>
                        )}

                        {micState === 'IDLE' && <span className="text-xs font-black text-slate-500 uppercase">दबाकर बोलें!</span>}
                        {micState === 'SUCCESS' && <span className="text-xs font-black text-emerald-600 uppercase">सटीक आवाज!</span>}
                      </div>

                    </div>

                    <div className="flex gap-2.5 my-4">
                      {[...Array(difficulty === 'EASY' ? 2 : difficulty === 'MEDIUM' ? 3 : 4)].map((_, i) => (
                        <div 
                          key={i}
                          className={`w-4 h-4 rounded-full border-2 
                            ${i < speakRound 
                              ? 'bg-orange-500 border-orange-600' 
                              : i === speakRound && micState === 'SUCCESS'
                                ? 'bg-orange-400 border-orange-500'
                                : 'bg-slate-100 border-slate-200'}`}
                        />
                      ))}
                    </div>
                  </div>
                )}


                {/* 2. VARNAMALA RECOGNITION */}
                {submoduleId === 'VARNAMALA' && (
                  <div className="flex-1 flex flex-col justify-between items-center w-full">
                    <div className="text-center">
                      <span className="bg-pink-55 border text-[9px] font-sans font-black text-pink-700 px-3 py-1 rounded-full uppercase tracking-wider">गुब्बारा फोड़ो</span>
                      <h3 className="text-xl sm:text-2xl font-display font-black text-slate-800 uppercase mt-2">अक्षर गुब्बारा खोजें!</h3>
                      <p className="text-slate-400 text-[10.5px] uppercase font-bold mt-1">
                        खोजें और फोड़ें: <span className="text-pink-600 text-lg font-black bg-pink-50 px-3 py-0.5 rounded-lg border border-pink-200">{targetLetter}</span>
                      </p>
                    </div>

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
                            
                            <span className="relative z-10 font-display font-black text-4xl text-white drop-shadow">
                              {b.letter}
                            </span>
                            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-0.5 h-6 bg-slate-300" />
                          </motion.button>
                        ))}
                      </AnimatePresence>
                    </div>

                    <div className="mt-4 flex gap-1.5 items-center">
                      <span className="text-[10px] font-sans font-black text-slate-400 uppercase tracking-wider">प्रगति:</span>
                      <div className="flex gap-1.5">
                        {[...Array(difficulty === 'EASY' ? 2 : difficulty === 'MEDIUM' ? 3 : 4)].map((_, i) => (
                          <div 
                            key={i}
                            className={`w-7 h-3 rounded-full border-2 border-slate-100 
                              ${i < balloonHits ? 'bg-pink-500 border-pink-100' : 'bg-slate-100/60'}`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}


                {/* 3. PHONICS EXPRESS */}
                {submoduleId === 'PHONICS' && (
                  <div className="flex-1 flex flex-col justify-between items-center w-full">
                    <div className="text-center">
                      <span className="bg-amber-55 border text-[9px] font-sans font-black text-amber-700 px-3 py-1 rounded-full uppercase tracking-wider">ध्वनि एक्सप्रेस</span>
                      <h3 className="text-xl sm:text-2xl font-display font-black text-slate-800 uppercase mt-2">शुरुआती ध्वनि डिब्बे में लोड करें!</h3>
                      <p className="text-slate-400 text-[10.5px] uppercase font-bold mt-1">वस्तुओं को उनके आरंभिक हिंदी अक्षर के साथ मिलाएं!</p>
                    </div>

                    <div className="flex-1 w-full flex flex-col md:flex-row justify-around items-center gap-6 my-6">
                      
                      <div className="flex flex-col md:flex-row gap-5">
                        {phTrainTargets.map((target) => (
                          <div 
                            key={target.id}
                            className={`w-36 h-40 rounded-3xl bg-slate-50 border-4 border-dashed border-slate-200/80 p-4 relative flex flex-col items-center justify-between shadow-inner transition-colors duration-300
                              ${target.filled ? 'bg-amber-50 border-amber-300' : 'hover:border-amber-205'}`}
                          >
                            <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider">डिब्बा</span>
                            
                            {target.filled ? (
                              <motion.div 
                                initial={{ scale: 0.5 }}
                                animate={{ scale: 1 }}
                                className="w-16 h-16 bg-white border border-amber-200 rounded-2xl flex items-center justify-center text-4xl shadow-md"
                              >
                                {target.filled.emoji}
                              </motion.div>
                            ) : (
                              <div className="w-16 h-16 rounded-2xl border-4 border-dashed border-slate-205 flex items-center justify-center text-3xl font-display font-black text-slate-350 bg-white/50">
                                ?
                              </div>
                            )}

                            <div className="bg-gradient-to-br from-[#f59e0b] to-amber-500 text-white font-display font-black text-2xl py-1 px-4 rounded-full border-2 border-white shadow-md leading-none">
                              {target.letter}
                            </div>

                            {!target.filled && phonicsItems.length > 0 && (
                              <button
                                onClick={() => {
                                  const candidate = phonicsItems[0];
                                  handlePlacePhonicsItem(candidate, target.id);
                                }}
                                className="text-[8.5px] font-sans font-black uppercase text-[#f59e0b] bg-[#f59e0b]/5 px-2 py-0.5 rounded border border-[#f59e0b]/20 cursor-pointer"
                              >
                                टैप और लोड
                              </button>
                            )}

                            {target.filled && (
                              <span className="text-[9px] text-[#f59e0b] font-extrabold uppercase bg-[#f59e0b]/10 px-2 py-0.5 rounded">{target.filled.name}</span>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="bg-slate-50 border border-slate-105 p-5 rounded-3xl w-full max-w-sm flex flex-col justify-center shadow-inner">
                        <span className="text-[9px] font-sans font-black uppercase text-slate-400 block tracking-wider mb-2 text-center">लोडिंग रैक</span>
                        
                        <div className="flex gap-4 justify-center items-center flex-wrap">
                          <AnimatePresence>
                            {phonicsItems.map((item) => (
                              <motion.button
                                key={item.id}
                                layoutId={item.id}
                                whileHover={{ scale: 1.15, y: -4 }}
                                whileTap={{ scale: 0.95 }}
                                className="w-16 h-16 bg-white rounded-2xl border-2 border-slate-100/50 flex flex-col items-center justify-center cursor-pointer shadow-md hover:border-amber-200 transition-all select-none focus:outline-none"
                                onClick={() => {
                                  const vacant = phTrainTargets.find(t => !t.filled);
                                  if (vacant) {
                                    handlePlacePhonicsItem(item, vacant.id);
                                  }
                                }}
                              >
                                <span className="text-3xl">{item.emoji}</span>
                                <span className="text-[10px] font-black text-slate-500 uppercase leading-none mt-1">{item.name}</span>
                              </motion.button>
                            ))}
                          </AnimatePresence>

                          {phonicsItems.length === 0 && placedCount >= phTrainTargets.length && (
                            <div className="text-center py-4 text-[10px] font-sans font-black text-emerald-555 uppercase tracking-widest leading-none flex flex-col items-center gap-1.5 w-full">
                              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                              सभी लोड हो गए!
                            </div>
                          )}
                        </div>
                      </div>

                    </div>
                  </div>
                )}


                {/* 4. PRE-READING */}
                {submoduleId === 'PRE_READING' && (
                  <div className="flex-1 flex flex-col justify-between items-center w-full">
                    
                    {!readingStoryUnlocked ? (
                      <div className="flex-1 flex flex-col justify-between items-center w-full">
                        <div className="text-center">
                          <span className="bg-emerald-55 border text-[9px] font-sans font-black text-emerald-700 px-3 py-1 rounded-full uppercase tracking-wider">कहानी अनुक्रम</span>
                          <h3 className="text-xl sm:text-2xl font-display font-black text-slate-800 uppercase mt-2">कहानियों को सही क्रम में लगाएं!</h3>
                          <p className="text-slate-400 text-[10.5px] uppercase font-bold mt-1">शुरुआती घटना से कहानी के अंत तक व्यवस्थित करें (बाएं से दाएं)</p>
                        </div>

                        <div className="flex-1 w-full flex flex-col justify-center items-center gap-6 my-4">
                          
                          <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-4 w-full justify-center">
                            {arrangedCards.map((cell, idx) => (
                              <div 
                                key={idx}
                                className={`h-40 rounded-3xl bg-slate-50 border-4 border-dashed border-slate-200/85 p-3 flex flex-col justify-between items-center shadow-inner relative transition-colors duration-300
                                  ${cell ? 'bg-emerald-50 border-emerald-300' : 'hover:border-emerald-202'}`}
                              >
                                <span className="text-[9px] font-sans font-black uppercase text-slate-400 tracking-wider">पड़ाव {idx + 1}</span>
                                
                                {cell ? (
                                  <motion.div 
                                    initial={{ scale: 0.6 }}
                                    animate={{ scale: 1 }}
                                    className="bg-white border rounded-2xl p-2.5 flex flex-col items-center justify-center text-center shadow-md w-full h-24"
                                  >
                                    <span className="text-3xl">{cell.emoji}</span>
                                    <p className="text-[9.5px] text-slate-655 font-bold leading-normal mt-1">{cell.text}</p>
                                  </motion.div>
                                ) : (
                                  <div className="w-10 h-10 rounded-full bg-white/40 border-2 border-slate-200 flex items-center justify-center text-slate-400 font-display font-black">
                                    ?
                                  </div>
                                )}

                                {!cell && storyCards.length > 0 && (
                                  <button
                                    onClick={() => handlePlaceCardInSequence(storyCards[0], idx)}
                                    className="text-[8.5px] font-sans font-black uppercase text-emerald-600 bg-emerald-50/50 px-2 py-0.5 rounded border border-emerald-250 cursor-pointer"
                                  >
                                    यहाँ रखें
                                  </button>
                                )}

                                {cell && (
                                  <span className="text-[9px] text-[#059669] font-sans font-black">✓ सही क्रम</span>
                                )}
                              </div>
                            ))}
                          </div>

                          <div className="bg-slate-50 border border-slate-105 p-4 rounded-3xl w-full max-w-2xl flex flex-col justify-center">
                            <span className="text-[9px] font-sans font-black uppercase text-slate-400 block tracking-wider mb-2 text-center">गत्ते के टुकड़े</span>
                            
                            <div className="flex gap-4 justify-center items-center flex-wrap">
                              <AnimatePresence>
                                {storyCards.map((card) => (
                                  <motion.button
                                    key={card.id}
                                    layoutId={card.id}
                                    whileHover={{ scale: 1.05, y: -4 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => {
                                      const vacantIdx = arrangedCards.indexOf(null);
                                      if (vacantIdx !== -1) {
                                        handlePlaceCardInSequence(card, vacantIdx);
                                      }
                                    }}
                                    className="bg-white border-2 border-slate-100 rounded-3xl w-44 p-3 flex flex-row items-center gap-3 shadow-md hover:border-emerald-250 cursor-pointer text-left focus:outline-none select-none"
                                  >
                                    <span className="text-3xl bg-slate-50 p-2 rounded-xl shrink-0">{card.emoji}</span>
                                    <p className="text-[9.5px] font-bold leading-normal text-slate-600">{card.text}</p>
                                  </motion.button>
                                ))}
                              </AnimatePresence>
                            </div>
                          </div>

                        </div>
                      </div>
                    ) : (
                      // Unlocked Play interactive Storybook Reader!
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex-1 flex flex-col items-center justify-center p-6 w-full max-w-xl text-center"
                      >
                        <div className="bg-emerald-500/10 border border-emerald-300 px-4 py-1.5 rounded-full text-xs font-sans font-black text-emerald-600 uppercase flex items-center gap-1.5 shadow-sm mb-4">
                          <BookOpen className="w-4 h-4" /> कहानी किताब खुली!
                        </div>
                        
                        <div className="bg-[#f0fdf4] border-4 border-white p-8 rounded-[3rem] shadow-xl w-full flex flex-col items-center relative overflow-hidden">
                          <div className="absolute top-2 right-2 text-7xl select-none opacity-5">📖</div>
                          
                          <motion.div 
                            key={storyPage}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex flex-col items-center"
                          >
                            <span className="text-7xl mb-4 dropdown-shadow-md select-none">{arrangedCards[storyPage]?.emoji}</span>
                            <span className="text-xs uppercase font-sans font-black text-emerald-500 tracking-wider">घटना {storyPage + 1} of {arrangedCards.length}</span>
                            <p className="text-xl sm:text-2xl font-display font-black text-slate-800 leading-snug mt-3 px-4 uppercase">{arrangedCards[storyPage]?.text}</p>
                          </motion.div>

                          <div className="w-full flex justify-between mt-8">
                            <button
                              disabled={storyPage === 0}
                              onClick={() => { playSound('CLICK'); setStoryPage(v => v - 1); }}
                              className="px-4 py-2 bg-white rounded-xl text-xs font-semibold text-slate-500 border border-slate-100 disabled:opacity-40"
                            >
                              पीछे
                            </button>

                            <button
                              onClick={() => {
                                playSound('CLICK');
                              }}
                              className="px-4 py-2 bg-emerald-100 rounded-xl text-xs font-black text-emerald-700 hover:bg-emerald-200"
                            >
                              🔊 कहानी सुनें
                            </button>

                            {storyPage < arrangedCards.length - 1 ? (
                              <button
                                onClick={() => { playSound('CLICK'); setStoryPage(v => v + 1); }}
                                className="px-4 py-2 bg-emerald-500 text-white font-sans font-black text-xs rounded-xl"
                              >
                                आगे
                              </button>
                            ) : (
                              <button
                                onClick={() => completeGame(errorsCount === 0 ? 3 : errorsCount <= 1 ? 2 : 1)}
                                className="px-6 py-2 bg-indigo-500 text-white font-sans font-black text-xs rounded-xl"
                              >
                                कहानी समाप्त 🏆
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}

                  </div>
                )}


                {/* 5. PRE-WRITING */}
                {submoduleId === 'PRE_WRITING' && (
                  <div className="flex-1 flex flex-col justify-between items-center w-full">
                    <div className="text-center">
                      <span className="bg-purple-55 border text-[9px] font-sans font-black text-purple-700 px-3 py-1 rounded-full uppercase tracking-wider">जादुई अनुरेखण</span>
                      <h3 className="text-xl sm:text-2xl font-display font-black text-slate-800 uppercase mt-2">सितारों को सही क्रम में जोड़ें!</h3>
                      <p className="text-slate-400 text-[10.5px] uppercase font-bold mt-1">
                        अपनी उंगली या कर्सर को बिंदु <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded font-black font-mono">१</span> से शुरू करके आगे बढ़ायें!
                      </p>
                    </div>

                    <div 
                      ref={touchAreaRef}
                      onMouseDown={handleTouchStart}
                      onMouseMove={handleTouchMove}
                      onMouseUp={handleTouchEnd}
                      onMouseLeave={handleTouchEnd}
                      onTouchStart={handleTouchStart}
                      onTouchMove={handleTouchMove}
                      onTouchEnd={handleTouchEnd}
                      className="flex-1 w-full max-w-lg min-h-[18rem] relative mt-4 overflow-hidden border border-dashed border-purple-200 bg-purple-50/10 rounded-[2.5rem]  shadow-inner cursor-pointer"
                    >
                      <svg className="absolute inset-0 w-full h-full pointer-events-none">
                        {/* Draw target guidelines path line */}
                        <path 
                          d={points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')}
                          fill="none"
                          stroke="#e9d5ff"
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray="10 10"
                        />

                        {/* Draw traced line */}
                        {visitedPoints.length > 1 && (
                          <path 
                            d={visitedPoints.map((id, i) => {
                              const p = points.find(node => node.id === id);
                              return p ? `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}` : '';
                            }).join(' ')}
                            fill="none"
                            stroke="#a855f7"
                            strokeWidth="12"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                      </svg>

                      {/* Render Star Nodes */}
                      {points.map((pt) => {
                        const isVisited = visitedPoints.includes(pt.id);
                        const isNextTarget = visitedPoints.length === 0 ? pt.id === points[0].id : pt.id === points[visitedPoints.length]?.id;

                        return (
                          <motion.div
                            key={pt.id}
                            style={{ left: `${pt.x}px`, top: `${pt.y}px` }}
                            className={`absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center font-display font-black text-sm z-20 shadow-md border-2
                              ${isVisited 
                                ? 'bg-purple-500 border-purple-250 text-white' 
                                : isNextTarget 
                                  ? 'bg-amber-400 border-white text-white animate-bounce ring-4 ring-amber-100' 
                                  : 'bg-white border-slate-201 text-slate-400'}`}
                          >
                            ⭐ <span className="absolute text-[8px] -bottom-3 text-slate-500 bg-white border border-slate-100 px-1 rounded shadow-sm leading-none">{pt.label}</span>
                          </motion.div>
                        );
                      })}

                      {visitedPoints.length === 0 && (
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/90 border border-purple-100 px-4 py-1.5 rounded-full text-[9px] font-sans font-black text-[#a855f7] uppercase flex items-center gap-1.5 shadow animate-pulse">
                          <Hand className="w-3.5 h-3.5 text-[#a855f7]" /> उंगली घुमाना शुरू करें
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex gap-2">
                      <span className="text-[10px] font-sans font-black text-slate-400 uppercase">अनुरेखण प्रगति:</span>
                      <span className="text-[10px] font-black text-purple-700 bg-purple-50 border border-purple-100 px-2 rounded">
                        {visitedPoints.length} / {points.length} बिंदु
                      </span>
                    </div>
                  </div>
                )}


                {/* 6. FINE MOTOR SKILLS */}
                {submoduleId === 'MOTOR_SKILLS' && (
                  <div className="flex-1 flex flex-col justify-between items-center w-full">
                    <div className="text-center">
                      <span className="bg-sky-55 border text-[9px] font-sans font-black text-sky-700 px-3 py-1 rounded-full uppercase tracking-wider">समन्वय और स्टीकर</span>
                      <h3 className="text-xl sm:text-2xl font-display font-black text-slate-800 uppercase mt-2">स्टीकर को उसके मिलान वाले डिब्बे में लोड करें!</h3>
                      <p className="text-slate-400 text-[10.5px] uppercase font-bold mt-1">अक्षर को सही स्टीकर बक्से पर ले जाएँ!</p>
                    </div>

                    <div className="flex-1 w-full flex flex-col md:flex-row justify-around items-center gap-6 my-6">
                      
                      <div className="flex flex-col gap-4">
                        {motorTargetSlots.map((slot) => (
                          <div 
                            key={slot.id}
                            className={`w-64 h-16 rounded-2xl bg-slate-50 border-4 border-dashed border-slate-200/80 px-4 flex items-center justify-between shadow-inner transition-colors duration-300
                              ${slot.filled ? 'bg-sky-50 border-sky-300' : 'hover:border-sky-200'}`}
                          >
                            <span className="text-[10.5px] font-black text-slate-600 block uppercase">{slot.targetLabel}</span>
                            
                            {slot.filled ? (
                              <motion.div 
                                initial={{ scale: 0.5 }}
                                animate={{ scale: 1 }}
                                className="w-10 h-10 bg-white border border-sky-200 rounded-xl flex items-center justify-center text-2xl shadow-md"
                              >
                                {slot.filled.emoji}
                              </motion.div>
                            ) : (
                              <div className="w-10 h-10 rounded-xl border-2 border-dashed border-slate-205 flex items-center justify-center text-slate-350 bg-white/50">
                                ?
                              </div>
                            )}

                            {!slot.filled && stickers.length > 0 && (
                              <button
                                onClick={() => {
                                  const candidate = stickers[0];
                                  handlePlaceStickerInSlot(candidate.id, slot.id);
                                }}
                                className="text-[8.5px] font-sans font-black uppercase text-sky-600 bg-sky-50/50 px-2 py-0.5 rounded border border-sky-200/30 cursor-pointer"
                              >
                                मिलाएँ
                              </button>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="bg-slate-50 border border-slate-105 p-5 rounded-3xl w-full max-w-sm flex flex-col justify-center shadow-inner">
                        <span className="text-[9px] font-sans font-black uppercase text-slate-400 block tracking-wider mb-2 text-center">खिलौने और पात्र</span>
                        
                        <div className="flex gap-4 justify-center items-center flex-wrap">
                          <AnimatePresence>
                            {stickers.map((st) => (
                              <motion.button
                                key={st.id}
                                layoutId={st.id}
                                whileHover={{ scale: 1.15, y: -4 }}
                                whileTap={{ scale: 0.95 }}
                                className={`w-16 h-16 rounded-2xl border-2 border-slate-100/50 flex flex-col items-center justify-center cursor-pointer shadow-md hover:border-sky-200 transition-all focus:outline-none select-none ${st.color}`}
                                onClick={() => {
                                  const vacant = motorTargetSlots.find(s => !s.filled);
                                  if (vacant) {
                                    handlePlaceStickerInSlot(st.id, vacant.id);
                                  }
                                }}
                              >
                                <span className="text-3xl">{st.emoji}</span>
                              </motion.button>
                            ))}
                          </AnimatePresence>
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
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white p-8 sm:p-10 rounded-[3rem] border-4 border-yellow-200 shadow-2xl w-full max-w-lg text-center flex flex-col items-center relative"
            >
              <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-yellow-500 text-white font-sans font-black text-[10px] px-6 py-1 rounded-full uppercase border-2 border-white shadow-md tracking-widest leading-none">
                अद्भुत प्रदर्शन 🏆
              </div>

              <div className="text-8xl mt-4 select-none animate-bounce">{getMascotEmoji()}</div>
              
              <h2 className="text-3xl font-display font-black text-slate-800 leading-none uppercase mt-6 mb-1">
                बहुत बढ़िया!
              </h2>
              <p className="text-slate-400 text-xs font-display font-black uppercase tracking-wider mb-6">
                आपने यह पड़ाव पूरा कर लिया है!
              </p>

              {/* Award Stars */}
              <div className="flex gap-4 mb-8 justify-center items-center">
                {[...Array(3)].map((_, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: idx * 0.15, type: 'spring' }}
                  >
                    <Star 
                      className={`w-14 h-14 ${idx < starsWon ? 'fill-yellow-400 text-yellow-500 drop-shadow-md' : 'text-slate-100'}`}
                    />
                  </motion.div>
                ))}
              </div>

              {/* Reward stats board */}
              <div className="grid grid-cols-2 gap-4 w-full max-w-sm mb-8">
                <div className="bg-slate-50 border border-slate-105 p-3 rounded-2xl text-center shadow-inner">
                  <span className="text-[9px] font-sans font-black block text-slate-400 uppercase tracking-wider">नहने सितारे</span>
                  <span className="text-2xl font-sans font-black text-amber-500">+{starsWon * 10} Stars</span>
                </div>
                <div className="bg-slate-50 border border-slate-105 p-3 rounded-2xl text-center shadow-inner">
                  <span className="text-[9px] font-sans font-black block text-slate-400 uppercase tracking-wider">सफलता XP</span>
                  <span className="text-2xl font-sans font-black text-[#a855f7]">+{xpEarned} XP</span>
                </div>
              </div>

              <div className="flex gap-4 w-full">
                <button
                  onClick={() => {
                    playSound('CLICK');
                    setGameState('INTRO');
                  }}
                  className="flex-1 bg-slate-50 text-slate-700 border-2 border-slate-100 hover:text-slate-900 font-sans font-black uppercase tracking-wider text-xs py-4 rounded-xl shadow cursor-pointer text-center"
                >
                  <RefreshCw className="w-3.5 h-3.5 inline mr-1" /> पुनः प्रयास
                </button>

                <button
                  onClick={triggerBack}
                  className="flex-1 bg-[#a855f7] hover:bg-purple-600 text-white font-sans font-black uppercase tracking-wider text-xs py-4 rounded-xl shadow border-b-4 border-black/10 cursor-pointer text-center"
                >
                  अगला स्तर 🚀
                </button>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </main>

    </div>
  );
};
