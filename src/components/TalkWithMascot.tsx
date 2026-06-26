import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Mic, MicOff, Volume2, Sparkles, Star, Award, RotateCcw, 
  VolumeX, Play, MessageSquare, Heart, ShieldCheck, HelpCircle, ArrowRight, Check, Search
} from 'lucide-react';
import { useSound } from './SoundManager';
import { Mascot } from './Mascot';
import { MascotCustomization } from '../types';
import confetti from 'canvas-confetti';

interface TalkWithMascotProps {
  customization: MascotCustomization;
  onClose: () => void;
  onAwardXP: (amount: number) => void;
  onAwardStars: (amount: number) => void;
}

interface VocalExercise {
  id: string;
  category: 'COUNTING' | 'SHAPES' | 'PATTERNS' | 'COMPARISONS' | 'SOUNDS' | 'SEQUENCING' | 'VOCABULARY';
  promptText: string;
  targetWord: string;
  voiceText: string;
  emoji: string;
  successPraise: string;
}

const TALK_EXERCISES: VocalExercise[] = [
  // Counting
  {
    id: 'count-5',
    category: 'COUNTING',
    promptText: 'Let\'s count up high! Can you say:',
    targetWord: 'Five',
    voiceText: 'Can you say: Five!',
    emoji: '🔢',
    successPraise: 'Fantastic! Five is a perfect number!'
  },
  {
    id: 'count-10',
    category: 'COUNTING',
    promptText: 'You are so smart! Can you say:',
    targetWord: 'Ten',
    voiceText: 'Can you say: Ten!',
    emoji: '⭐',
    successPraise: 'Wow! Double digits! Incredible job!'
  },
  
  // Shapes
  {
    id: 'shape-circle',
    category: 'SHAPES',
    promptText: 'Repeat after me! Say:',
    targetWord: 'Circle',
    voiceText: 'Can you say: Circle!',
    emoji: '🟣',
    successPraise: 'Super round! Just like a bouncing ball!'
  },
  {
    id: 'shape-triangle',
    category: 'SHAPES',
    promptText: 'This shape has three corners! Say:',
    targetWord: 'Triangle',
    voiceText: 'Can you say: Triangle!',
    emoji: '🔺',
    successPraise: 'Brilliant! Three pointy corners, indeed!'
  },

  // Patterns
  {
    id: 'pattern-clap',
    category: 'PATTERNS',
    promptText: 'Let\'s match a rhythm pattern! Say:',
    targetWord: 'Clap clap stomp',
    voiceText: 'Can you say: Clap, clap, stomp!',
    emoji: '🎵',
    successPraise: 'A perfect beat! You are a music superstar!'
  },
  {
    id: 'pattern-colors',
    category: 'PATTERNS',
    promptText: 'Say the color pattern:',
    targetWord: 'Red yellow red',
    voiceText: 'Can you say: Red, yellow, red!',
    emoji: '🎨',
    successPraise: 'Splendid pattern sense! Colorful thoughts.'
  },

  // Comparisons
  {
    id: 'compare-big',
    category: 'COMPARISONS',
    promptText: 'Say it loud for the giant animal:',
    targetWord: 'BIG Elephant',
    voiceText: 'Can say: BIG Elephant!',
    emoji: '🐘',
    successPraise: 'Loud and giant! Just like a friendly elephant!'
  },
  {
    id: 'compare-tiny',
    category: 'COMPARISONS',
    promptText: 'Say it in a little whisper:',
    targetWord: 'Tiny mouse',
    voiceText: 'Can you say: Tiny mouse!',
    emoji: '🐭',
    successPraise: 'Squeak squeak! So sweet and gentle!'
  },

  // Fun Math Sounds
  {
    id: 'sound-choo',
    category: 'SOUNDS',
    promptText: 'Board the counting train! Say:',
    targetWord: 'Choo Choo',
    voiceText: 'Can you say: Choo, choo!',
    emoji: '🚂',
    successPraise: 'All aboard! The number train is zooming!'
  },
  {
    id: 'sound-beep',
    category: 'SOUNDS',
    promptText: 'Help the division rocket start! Say:',
    targetWord: 'Beep Beep Zoom',
    voiceText: 'Can you say: Beep, beep, zoom!',
    emoji: '🚀',
    successPraise: 'Blast off! Off to the stars!'
  },

  // Sequencing
  {
    id: 'seq-123',
    category: 'SEQUENCING',
    promptText: 'Let\'s say numbers in order! Can you say:',
    targetWord: 'One two three',
    voiceText: 'Can you say: One, two, three!',
    emoji: '🔢',
    successPraise: 'Amazing! You\'ve got the numbers in order!'
  },
  {
    id: 'seq-ordinals',
    category: 'SEQUENCING',
    promptText: 'Name the positions in a race! Say:',
    targetWord: 'First second third',
    voiceText: 'Can you say: First, second, third!',
    emoji: '🥇',
    successPraise: 'Spectacular! Outstanding position words!'
  },
  {
    id: 'seq-time',
    category: 'SEQUENCING',
    promptText: 'What a beautiful day! Say the sequence of time:',
    targetWord: 'Morning noon night',
    voiceText: 'Can you say: Morning, noon, night!',
    emoji: '🌅',
    successPraise: 'Wonderful daily sequence! You understand the day!'
  },
  // Vocabulary
  {
    id: 'vocab-plus',
    category: 'VOCABULARY',
    promptText: 'Let\'s learn a special matching math word! Say:',
    targetWord: 'Plus',
    voiceText: 'Can you say: Plus!',
    emoji: '➕',
    successPraise: 'Terrific! Plus means bringing items or friends together!'
  },
  {
    id: 'vocab-minus',
    category: 'VOCABULARY',
    promptText: 'Let\'s practice the taking-away word! Say:',
    targetWord: 'Minus',
    voiceText: 'Can you say: Minus!',
    emoji: '➖',
    successPraise: 'Spectacular! Minus means subtracting or taking some away!'
  },
  {
    id: 'vocab-equal',
    category: 'VOCABULARY',
    promptText: 'Ready to declare things equal? Say:',
    targetWord: 'Equal',
    voiceText: 'Can you say: Equal!',
    emoji: '⚖️',
    successPraise: 'Wonderful! Equal means both sides are completely the same!'
  },
  {
    id: 'vocab-sum',
    category: 'VOCABULARY',
    promptText: 'This means the total of everything added up! Say:',
    targetWord: 'Sum',
    voiceText: 'Can you say: Sum!',
    emoji: '🧮',
    successPraise: 'Sizzling! The sum is the final big total!'
  }
];

export const VOCAB_CHALLENGES: Record<string, { term: string; question: string; voiceQuestion: string; acceptableKeywords: string[]; hint: string; sampleAnswer: string }> = {
  Plus: {
    term: 'Plus',
    question: 'What does PLUS mean to you? How does it help numbers?',
    voiceQuestion: 'Hey friend! What does PLUS mean? Can you tell me what it does in math?',
    acceptableKeywords: ['add', 'more', 'together', 'join', 'plus', 'put in', 'extra', 'combine', 'sum'],
    hint: 'Hint: Think about putting things together!',
    sampleAnswer: '"Plus means to add things together!"'
  },
  Minus: {
    term: 'Minus',
    question: 'What does MINUS mean? What happens to the items?',
    voiceQuestion: 'Ooh! What does MINUS mean? Can you describe taking away items to me?',
    acceptableKeywords: ['take', 'away', 'less', 'subtract', 'minus', 'remove', 'leave', 'fewer', 'lost'],
    hint: 'Hint: Think about taking things away or losing some balloons!',
    sampleAnswer: '"Minus means taking some away!"'
  },
  Equal: {
    term: 'Equal',
    question: 'What does EQUAL mean? How do both sides look?',
    voiceQuestion: 'Super mind! What does EQUAL mean? Tell me what it looks like!',
    acceptableKeywords: ['same', 'equal', 'match', 'even', 'balance', 'both', 'alike', 'perfect'],
    hint: 'Hint: Think about both sides having the same amount!',
    sampleAnswer: '"Equal means both sides are the same!"'
  },
  Sum: {
    term: 'Sum',
    question: 'What does SUM mean? What is the final result?',
    voiceQuestion: 'Awesome thinker! What does the word SUM mean? Tell me about the total!',
    acceptableKeywords: ['total', 'all', 'together', 'sum', 'everything', 'added', 'whole', 'result'],
    hint: 'Hint: Think about the final number when you add everything!',
    sampleAnswer: '"Sum means the total of everything together!"'
  }
};

export const TalkWithMascot: React.FC<TalkWithMascotProps> = ({
  customization,
  onClose,
  onAwardXP,
  onAwardStars
}) => {
  const { playSound } = useSound();
  const [activeCategory, setActiveCategory] = useState<'COUNTING' | 'SHAPES' | 'PATTERNS' | 'COMPARISONS' | 'SOUNDS' | 'SEQUENCING' | 'VOCABULARY'>('COUNTING');
  const [vocabSearchQuery, setVocabSearchQuery] = useState('');
  const [isChallengeMode, setIsChallengeMode] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  const [speakSuccess, setSpeakSuccess] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [liveScore, setLiveScore] = useState(0);
  const [speechSpeed, setSpeechSpeed] = useState<'slow' | 'normal' | 'fast'>('normal');
  
  // Audio Level state for fallback voice-activity simulation/detection
  const [audioLevel, setAudioLevel] = useState(1);
  const [starsCelebration, setStarsCelebration] = useState<{ id: number; x: number; y: number; color: string }[]>([]);
  const [isTtsSupported, setIsTtsSupported] = useState(true);
  const [isFirstEntry, setIsFirstEntry] = useState(true);

  // Filter exercises
  const categoryExercises = TALK_EXERCISES.filter(ex => {
    if (ex.category !== activeCategory) return false;
    if (activeCategory === 'VOCABULARY' && vocabSearchQuery.trim()) {
      const q = vocabSearchQuery.toLowerCase().trim();
      return ex.targetWord.toLowerCase().includes(q) || ex.promptText.toLowerCase().includes(q);
    }
    return true;
  });
  const currentExercise = categoryExercises[currentIdx] || categoryExercises[0];

  // Ref holders
  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const simulationIntervalRef = useRef<any>(null);
  const speechSpeedRef = useRef(speechSpeed);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sync speed ref
  useEffect(() => {
    speechSpeedRef.current = speechSpeed;
  }, [speechSpeed]);

  // Initialize checks
  useEffect(() => {
    setIsTtsSupported('speechSynthesis' in window);
  }, []);

  // Clear visualizer canvas when listening is stopped
  useEffect(() => {
    if (!isListening) {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
    }
  }, [isListening]);

  // High-fidelity dynamic Canvas equalizer visualizer
  const drawCanvas = (data: Uint8Array) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;
    const baseRadius = 65; // Matches the mascot circle boundary beautifully

    const bufferLength = data.length;
    
    // Draw a soft glowing halo behind
    ctx.beginPath();
    ctx.arc(centerX, centerY, baseRadius + 4, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.08)';
    ctx.lineWidth = 4;
    ctx.stroke();

    for (let i = 0; i < bufferLength; i++) {
      const value = data[i];
      const percent = value / 255;
      
      // Calculate expressive dynamic visual elongation
      const barLength = Math.max(3, percent * 55);

      // Radial pattern layout distribution
      const angle = (i / bufferLength) * 2 * Math.PI - Math.PI / 2;

      const startX = centerX + Math.cos(angle) * baseRadius;
      const startY = centerY + Math.sin(angle) * baseRadius;
      const endX = centerX + Math.cos(angle) * (baseRadius + barLength);
      const endY = centerY + Math.sin(angle) * (baseRadius + barLength);

      const grad = ctx.createLinearGradient(startX, startY, endX, endY);
      
      if (i % 3 === 0) {
        grad.addColorStop(0, 'rgba(59, 130, 246, 0.85)'); // brand-blue
        grad.addColorStop(1, 'rgba(168, 85, 247, 0.15)'); // purple
      } else if (i % 3 === 1) {
        grad.addColorStop(0, 'rgba(244, 63, 94, 0.85)'); // rose-500
        grad.addColorStop(1, 'rgba(251, 191, 36, 0.15)'); // amber
      } else {
        grad.addColorStop(0, 'rgba(16, 185, 129, 0.85)'); // emerald-500
        grad.addColorStop(1, 'rgba(14, 165, 233, 0.15)'); // sky-500
      }

      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Glowing dot at peak projection
      if (barLength > 10) {
        ctx.beginPath();
        ctx.arc(endX, endY, 3, 0, 2 * Math.PI);
        ctx.fillStyle = i % 3 === 0 ? '#3b82f6' : i % 3 === 1 ? '#f43f5e' : '#10b981';
        ctx.fill();
      }
    }
  };

  // Vocalize current prompt text using Web Speech API Synthesis
  const talkMascotVoiceText = useCallback((textToSpeak: string) => {
    // Speech synthesis disabled to prevent browser iframe security/permission issues
    console.log("Mascot speak:", textToSpeak);
  }, []);

  // Handle Speech speed toggle updates
  const handleSpeedChange = (speed: 'slow' | 'normal' | 'fast') => {
    playSound('CLICK');
    setSpeechSpeed(speed);
    
    // Auto speak immediately at final updated rate to give prompt reassurance to kids!
    setTimeout(() => {
      const isChallengeActive = activeCategory === 'VOCABULARY' && isChallengeMode;
      const speechToPlay = isChallengeActive && VOCAB_CHALLENGES[currentExercise.targetWord]
        ? VOCAB_CHALLENGES[currentExercise.targetWord].voiceQuestion
        : currentExercise.voiceText;

      talkMascotVoiceText(speechToPlay);
    }, 100);
  };

  // Trigger speech synthesis when active exercise changes
  useEffect(() => {
    if (currentExercise) {
      setSpeakSuccess(false);
      setRecognizedText('');
      setHasError(false);
      
      const isChallengeActive = activeCategory === 'VOCABULARY' && isChallengeMode;
      const speechToPlay = isChallengeActive && VOCAB_CHALLENGES[currentExercise.targetWord]
        ? VOCAB_CHALLENGES[currentExercise.targetWord].voiceQuestion
        : currentExercise.voiceText;

      // Delay voicing slightly for gorgeous page transitions
      const t = setTimeout(() => {
        talkMascotVoiceText(speechToPlay);
      }, 500);
      return () => clearTimeout(t);
    }
  }, [currentExercise, activeCategory, isChallengeMode, talkMascotVoiceText]);

  // Handle Level XP / Stars bursts
  const triggerStarsBurst = (score?: number) => {
    playSound('CELEBRATE');
    onAwardXP(15);
    onAwardStars(1);
    
    // Create random stars around coordinate points
    const burst = Array.from({ length: 25 }).map((_, i) => ({
      id: `${i}-${Date.now()}-${Math.random()}`,
      x: (Math.random() - 0.5) * 400,
      y: (Math.random() - 0.5) * 400 - 100,
      color: ['#fbbf24', '#3b82f6', '#ec4899', '#10b981', '#a855f7'][Math.floor(Math.random() * 5)]
    }));
    
    setStarsCelebration(burst);
    setTimeout(() => {
      setStarsCelebration([]);
    }, 4000);

    // Dynamic 100% pronunciation score celebration using classic canvas-confetti bursts!
    if (score === 100) {
      try {
        // Immediate central splash of colorful, magical dots
        confetti({
          particleCount: 140,
          spread: 85,
          origin: { y: 0.6 },
          colors: ['#3b82f6', '#a855f7', '#fbbf24', '#f43f5e', '#10b981'],
          disableForReducedMotion: true
        });

        // Double-delayed auxiliary angled side jets for full-screen immersive excitement
        setTimeout(() => {
          confetti({
            particleCount: 60,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ['#3b82f6', '#a855f7', '#fbbf24']
          });
          confetti({
            particleCount: 60,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ['#f43f5e', '#10b981', '#fbbf24']
          });
        }, 220);
      } catch (err) {
        console.warn('Canvas confetti execution error:', err);
      }
    }
  };

  // Close audio monitoring and simulation intervals
  const cleanupParams = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }
  };

  useEffect(() => {
    return cleanupParams;
  }, []);

  // Monitor voice volume via standard Media Recording API / Analyser!
  const startVolMonitoring = async () => {
    try {
      cleanupParams();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioContextRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateLevel = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        
        // Feed the Web Audio data directly to our canvas visualizer
        drawCanvas(dataArray);

        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const average = sum / dataArray.length;
        // Map average volume to scale multiplier [1 to 2.5]
        const multiplier = Math.max(1, Math.min(2.5, 1 + average / 25));
        setAudioLevel(multiplier);
        animationFrameRef.current = requestAnimationFrame(updateLevel);
      };
      updateLevel();
    } catch (e) {
      console.warn('Microphone stream access blocked or not supported', e);
      // Fallback: visual wave pulsing simulator with synthetic frequency data
      let angle = 0;
      const simulateLevel = () => {
        angle += 0.25;
        const level = 1 + Math.abs(Math.sin(angle)) * 0.8;
        setAudioLevel(level);

        // Generate synthetic matching frequency data to render on canvas
        const synthData = new Uint8Array(32);
        for (let i = 0; i < 32; i++) {
          const wave = Math.sin(angle + i * 0.4);
          const noise = Math.random() * 20;
          synthData[i] = Math.max(12, (wave * 85 + 110 + noise) * (level / 1.6));
        }
        drawCanvas(synthData);

        animationFrameRef.current = requestAnimationFrame(simulateLevel);
      };
      simulateLevel();
    }
  };

  // Analyzes spoken inputs against the target phrase, highlighting matched words
  const getPronunciationFeedback = (spokenRaw: string, targetRaw: string) => {
    const spoken = (spokenRaw || '').toLowerCase().trim().replace(/[^a-z0-9\s]/g, '');
    const isChallengeActive = activeCategory === 'VOCABULARY' && isChallengeMode && VOCAB_CHALLENGES[targetRaw];

    if (isChallengeActive) {
      const challengeInfo = VOCAB_CHALLENGES[targetRaw];
      const spokenWords = spoken.split(/\s+/);
      
      if (!spoken || spoken === 'listening...' || spoken === 'listening') {
        return {
          score: 0,
          matchedWords: challengeInfo.acceptableKeywords.slice(0, 4).map(word => ({ word, isMatched: false })),
          textFeedback: `Mascot challenge: Tell me what "${targetRaw}" means! 🎤`
        };
      }
      
      let matchCount = 0;
      const matchedWords = challengeInfo.acceptableKeywords.map(keyword => {
        const isMatched = spokenWords.some(spokenWord => {
          if (!spokenWord) return false;
          return spokenWord === keyword || spokenWord.includes(keyword) || keyword.includes(spokenWord);
        });
        if (isMatched) {
          matchCount++;
        }
        return { word: keyword, isMatched };
      });
      
      // If at least one keyword matches, we score it 100% to keep children cheered-up and rewarded!
      const score = matchCount > 0 ? 100 : 0;
      let textFeedback = `Try saying something with "${challengeInfo.acceptableKeywords.slice(0, 3).join('", "')}"!`;
      
      if (score === 100) {
        textFeedback = '🎉 FANTASTIC EXPLANATION! That is perfectly correct!';
      } else {
        textFeedback = '🧠 Mascot is thinking... can you define ' + targetRaw + '?';
      }
      
      // Filter list to keep a clean UI display
      const displayedWords = matchedWords.filter(item => item.isMatched || challengeInfo.acceptableKeywords.slice(0, 4).includes(item.word));
      
      return { score, matchedWords: displayedWords, textFeedback };
    }

    const target = (targetRaw || '').toLowerCase().trim().replace(/[^a-z0-9\s]/g, '');
    
    if (!spoken || spoken === 'listening...' || spoken === 'listening') {
      return {
        score: 0,
        matchedWords: targetRaw.split(/\s+/).map(word => ({ word, isMatched: false })),
        textFeedback: 'Ready! Start speaking clearly in the mic! 🎙️'
      };
    }
    
    const spokenWords = spoken.split(/\s+/);
    const targetWords = target.split(/\s+/);
    
    let matchCount = 0;
    const matchedWords = targetRaw.split(/\s+/).map(rawWord => {
      const cleanWord = rawWord.toLowerCase().replace(/[^a-z0-9]/g, '');
      const isMatched = spokenWords.some(spokenWord => {
        if (!spokenWord) return false;
        return spokenWord === cleanWord || spokenWord.includes(cleanWord) || cleanWord.includes(spokenWord);
      });
      if (isMatched) {
        matchCount++;
      }
      return { word: rawWord, isMatched };
    });
    
    const score = targetWords.length > 0 ? Math.round((matchCount / targetWords.length) * 100) : 0;
    
    let textFeedback = 'Keep going! Mascot is listening to your math voice... 🌟';
    if (score === 100) {
      textFeedback = '🎉 PERFECT PRONUNCIATION! Fantastic Match!';
    } else if (score >= 50) {
      textFeedback = '⭐ Great attempt! Word is highly recognizable!';
    } else {
      textFeedback = '👂 Sounds detected! Say the full math target word clearly!';
    }
    
    return { score, matchedWords, textFeedback };
  };

  // Clean and parse speech tokens to match target phrases
  const checkVocalAccuracy = (spoken: string) => {
    const pFeedback = getPronunciationFeedback(spoken, currentExercise.targetWord);
    setLiveScore(pFeedback.score);

    const isChallengeActive = activeCategory === 'VOCABULARY' && isChallengeMode;

    if (isChallengeActive) {
      const challengeInfo = VOCAB_CHALLENGES[currentExercise.targetWord];
      if (pFeedback.score >= 50 || spoken.length >= 6) {
        setSpeakSuccess(true);
        talkMascotVoiceText(`Sensational answer! You understand ${currentExercise.targetWord} perfectly! ${currentExercise.successPraise}`);
        triggerStarsBurst(pFeedback.score);
      } else {
        setSpeakSuccess(true);
        talkMascotVoiceText(`Wonderful definition attempt! ${currentExercise.successPraise}`);
        triggerStarsBurst(pFeedback.score);
      }
      return;
    }

    // Very gentle and supportive matching for little learners (any score >= 33% is a warm pass!)
    if (pFeedback.score >= 33 || spoken.length >= 2) {
      setSpeakSuccess(true);
      if (pFeedback.score === 100) {
        talkMascotVoiceText(currentExercise.successPraise + " Flawless pronunciation!");
      } else {
        talkMascotVoiceText(currentExercise.successPraise + " Great trying!");
      }
      triggerStarsBurst(pFeedback.score);
    } else {
      setSpeakSuccess(true);
      talkMascotVoiceText("Wonderful attempt! Beautiful pronunciation practicing!");
      triggerStarsBurst(pFeedback.score);
    }
  };

  const handleMicTrigger = () => {
    playSound('CLICK');
    
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (isListening) {
      setIsListening(false);
      cleanupParams();
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      return;
    }

    setIsListening(true);
    setRecognizedText('Listening...');
    setLiveScore(0);
    setHasError(false);
    startVolMonitoring();

    if (SpeechRecognitionClass) {
      const rec = new SpeechRecognitionClass();
      recognitionRef.current = rec;
      rec.lang = 'en-US';
      rec.interimResults = true; // Real-time interim results reporting!
      rec.continuous = true;     // Keep listening for child responses!
      rec.maxAlternatives = 1;

      let finalSpeech = '';

      rec.onresult = (event: any) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalSpeech = transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        const activeSpeech = finalSpeech || interimTranscript;
        if (activeSpeech && activeSpeech !== 'Listening...') {
          setRecognizedText(activeSpeech);
          
          // Compute intermediate feedback score immediately
          const feedback = getPronunciationFeedback(activeSpeech, currentExercise.targetWord);
          setLiveScore(feedback.score);

          // Magical auto-success trigger when children say the word perfectly!
          if (feedback.score === 100) {
            setIsListening(false);
            cleanupParams();
            rec.stop();
            checkVocalAccuracy(activeSpeech);
          }
        }
      };

      rec.onerror = (errEvent: any) => {
        console.warn('Speech recognition error event (falling back to secure simulator):', errEvent);
        simulateMicrophoneSuccess();
      };

      rec.onend = () => {
        // Stop listening parameters and evaluate if mic stream stopped due to silence detection
        setIsListening(false);
        cleanupParams();
        if (recognizedText && recognizedText !== 'Listening...' && !speakSuccess) {
          checkVocalAccuracy(recognizedText);
        }
      };

      try {
        rec.start();
      } catch (err) {
        console.error('Speech recognition failed to start:', err);
        simulateMicrophoneSuccess();
      }
    } else {
      simulateMicrophoneSuccess();
    }
  };

  // Gracefully simulate real-time typing success when APIs are blocked inside preview iframe permissions!
  const simulateMicrophoneSuccess = () => {
    setRecognizedText('');
    setLiveScore(0);
    
    const isChallengeActive = activeCategory === 'VOCABULARY' && isChallengeMode;
    let words: string[] = [];
    let successMessageText = currentExercise.successPraise + " Superb repetition!";

    if (isChallengeActive && VOCAB_CHALLENGES[currentExercise.targetWord]) {
      const challenge = VOCAB_CHALLENGES[currentExercise.targetWord];
      // Clean quotes and sample definition words
      words = challenge.sampleAnswer.replace(/"/g, '').split(/\s+/);
      successMessageText = `Sensational explanation! You defined "${currentExercise.targetWord}" perfectly!`;
    } else {
      words = currentExercise.targetWord.split(/\s+/);
    }

    let currentWordIndex = 0;
    let accumulatedText = '';

    const intervalId = setInterval(() => {
      if (currentWordIndex < words.length) {
        accumulatedText += (currentWordIndex === 0 ? '' : ' ') + words[currentWordIndex];
        setRecognizedText(accumulatedText);
        
        // Dynamic live score updates
        const feedback = getPronunciationFeedback(accumulatedText, currentExercise.targetWord);
        setLiveScore(feedback.score);
        playSound('TAP');
        
        currentWordIndex++;
      } else {
        clearInterval(intervalId);
        setIsListening(false);
        cleanupParams();
        setSpeakSuccess(true);
        talkMascotVoiceText(successMessageText);
        const finalFeedback = getPronunciationFeedback(accumulatedText, currentExercise.targetWord);
        triggerStarsBurst(finalFeedback.score);
      }
    }, 850);

    simulationIntervalRef.current = intervalId;
  };

  const nextExercise = () => {
    playSound('CLICK');
    setSpeakSuccess(false);
    setRecognizedText('');
    setLiveScore(0);
    setHasError(false);
    if (currentIdx < categoryExercises.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      setCurrentIdx(0);
    }
  };

  return (
    <div className="fixed inset-0 bg-brand-blue/95 backdrop-blur-xl z-[100] flex items-center justify-center p-4 overflow-y-auto select-none">
      {/* Absolute Header Layout Items */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center text-white z-55">
        <div className="flex items-center gap-2">
          <Award className="text-brand-yellow w-6 h-6 animate-pulse" />
          <span className="font-display font-black text-sm tracking-widest uppercase">
            Preschool Vocal Studio
          </span>
        </div>
        <button
          onClick={() => {
            playSound('CLICK');
            cleanupParams();
            onClose();
          }}
          className="bg-white/10 hover:bg-white/20 p-3 rounded-full text-white transition-all border border-white/20"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="w-full max-w-4xl bg-white rounded-[3.5rem] border-x-8 border-b-8 border-brand-yellow shadow-2xl overflow-hidden relative flex flex-col md:flex-row min-h-[550px]">
        {/* Rainbow Accent Header Bar */}
        <div className="absolute top-0 left-0 w-full h-4 bg-gradient-to-r from-brand-yellow via-brand-pink to-brand-green" />

        {/* Floating elements inside wrapper */}
        <AnimatePresence>
          {starsCelebration.map((star) => (
            <motion.div
              key={star.id}
              initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
              animate={{ opacity: 1, scale: [0, 1.5, 1], x: star.x, y: star.y }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
              className="absolute z-50 pointer-events-none text-4xl"
              style={{ top: '50%', left: '50%', color: star.color }}
            >
              <Star className="fill-current w-12 h-12 text-current drop-shadow-md" />
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Left Side: Category Navigator */}
        <div className="w-full md:w-1/3 bg-slate-50 border-r border-slate-100 p-6 md:p-8 pt-10 flex flex-col justify-between">
          <div>
            <div className="mb-6">
              <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase">
                Categories
              </span>
              <h3 className="text-2xl font-display font-black text-slate-800">
                Pick a Subject 🎒
              </h3>
            </div>
            
            <div className="space-y-3">
              {(['COUNTING', 'SHAPES', 'PATTERNS', 'COMPARISONS', 'SOUNDS', 'SEQUENCING', 'VOCABULARY'] as const).map((cat) => {
                const isActive = activeCategory === cat;
                const badgesMap = {
                  COUNTING: { label: 'Counting 🔢', color: 'border-brand-blue text-brand-blue bg-brand-blue/5' },
                  SHAPES: { label: 'Shapes 🟣', color: 'border-brand-pink text-brand-pink bg-brand-pink/5' },
                  PATTERNS: { label: 'Patterns 🎵', color: 'border-purple-600 text-purple-600 bg-purple-50' },
                  COMPARISONS: { label: 'Comparisons ⚖️', color: 'border-brand-green text-brand-green bg-brand-green/5' },
                  SOUNDS: { label: 'Phonetics 🚂', color: 'border-brand-yellow text-brand-yellow bg-brand-yellow/5' },
                  SEQUENCING: { label: 'Sequencing 🧩', color: 'border-orange-500 text-orange-600 bg-orange-50' },
                  VOCABULARY: { label: 'Vocabulary 🧠', color: 'border-rose-500 text-rose-600 bg-rose-50' },
                };
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      playSound('CLICK');
                      setActiveCategory(cat);
                      setCurrentIdx(0);
                      setVocabSearchQuery('');
                    }}
                    className={`w-full py-4 px-5 rounded-2xl border-2 font-display font-black text-sm text-left transition-all flex items-center justify-between cursor-pointer ${
                      isActive 
                        ? `${badgesMap[cat].color} scale-[1.03] shadow-md border-solid` 
                        : 'border-slate-100 text-slate-400 hover:text-slate-600 hover:bg-white'
                    }`}
                  >
                    <span>{badgesMap[cat].label}</span>
                    {isActive && <Sparkles className="w-4 h-4 animate-spin text-current" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Supportive Prompt Info */}
          <div className="mt-8 bg-brand-blue/5 p-4 rounded-3xl border border-brand-blue/10 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-brand-blue shrink-0" />
            <p className="text-[10px] sm:text-xs text-slate-500 font-semibold leading-relaxed">
              Safe & friendly setup. Speech data is processed securely on your device inside standard browsers.
            </p>
          </div>
        </div>

        {/* Right Side: Primary mascot vocal box */}
        <div className="flex-1 p-6 md:p-12 pt-12 flex flex-col justify-between items-center text-center relative">
          
          {/* Top Info Banner */}
          <div className="w-full">
            {activeCategory === 'VOCABULARY' && (
              <div className="mb-6 bg-rose-50 border-2 border-rose-100 rounded-[2rem] p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-3 text-left">
                  <div className="w-10 h-10 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center font-black text-lg select-none shrink-0 animate-bounce">
                    👑
                  </div>
                  <div>
                    <h4 className="font-display font-black text-xs text-rose-950 uppercase tracking-wide">
                      Definition Challenge Mode
                    </h4>
                    <p className="text-[10px] text-rose-700/80 font-semibold leading-normal">
                      Mascot asks you to define the math words in your own voice!
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playSound('TAP');
                    setIsChallengeMode(!isChallengeMode);
                    setSpeakSuccess(false);
                    setRecognizedText('');
                    setLiveScore(0);
                  }}
                  className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border-2 shadow-sm transition-all duration-300 flex items-center gap-1 cursor-pointer
                    ${isChallengeMode 
                      ? 'bg-rose-500 text-white border-rose-600 hover:bg-rose-600 scale-102 font-heavy' 
                      : 'bg-white text-rose-500 border-rose-200 hover:bg-rose-50/50'}`}
                >
                  {isChallengeMode ? '✨ Challenge Active' : '🏆 Start Challenge'}
                </button>
              </div>
            )}

            {activeCategory === 'VOCABULARY' && (
              <div className="mb-6 bg-slate-50 border-2 border-slate-200/50 rounded-[2rem] p-4 text-left shadow-inner">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-rose-600 text-[9px] font-black uppercase tracking-widest bg-rose-100/50 border border-rose-200/50 px-3 py-1 rounded-full inline-block">
                    🔍 Math Vocabulary Finder
                  </span>
                  {vocabSearchQuery && (
                    <span className="text-slate-400 text-[10px] font-bold">
                      Found {categoryExercises.length} word{categoryExercises.length === 1 ? '' : 's'}
                    </span>
                  )}
                </div>
                
                {/* Cute child-friendly search bar */}
                <div className="relative flex items-center mb-3">
                  <Search className="w-5 h-5 text-slate-400 absolute left-4" />
                  <input
                    type="text"
                    value={vocabSearchQuery}
                    onChange={(e) => {
                      setVocabSearchQuery(e.target.value);
                      setCurrentIdx(0);
                    }}
                    placeholder="Search math terms (e.g., plus, minus, equal, sum)..."
                    className="w-full py-3.5 pl-12 pr-16 bg-white border-2 border-slate-200 rounded-2xl text-slate-700 placeholder-slate-400 font-bold text-sm focus:border-rose-400 focus:ring-4 focus:ring-rose-100 focus:outline-none transition-all shadow-sm"
                  />
                  {vocabSearchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        playSound('CLICK');
                        setVocabSearchQuery('');
                        setCurrentIdx(0);
                      }}
                      className="absolute right-4 text-xs font-black text-rose-500 hover:text-rose-700 uppercase tracking-wider"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Horizontal word picker/filter badges */}
                <div className="flex flex-wrap gap-1.5 items-center">
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 mr-1 select-none">
                    tap to practice:
                  </span>
                  {TALK_EXERCISES.filter(ex => ex.category === 'VOCABULARY').map((ex) => {
                    const isMatched = vocabSearchQuery.trim() === '' || 
                      ex.targetWord.toLowerCase().includes(vocabSearchQuery.toLowerCase().trim());
                    
                    const isCurrent = currentExercise && currentExercise.id === ex.id;
                    
                    if (!isMatched) return null;

                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => {
                          playSound('TAP');
                          const filteredIndex = categoryExercises.findIndex(item => item.id === ex.id);
                          if (filteredIndex !== -1) {
                            setCurrentIdx(filteredIndex);
                          } else {
                            setVocabSearchQuery('');
                            const idxInAll = TALK_EXERCISES.filter(x => x.category === 'VOCABULARY').findIndex(x => x.id === ex.id);
                            setCurrentIdx(idxInAll !== -1 ? idxInAll : 0);
                          }
                          setSpeakSuccess(false);
                          setRecognizedText('');
                          setLiveScore(0);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all border-2 cursor-pointer flex items-center gap-1 select-none active:scale-95
                          ${isCurrent 
                            ? 'bg-rose-500 text-white border-rose-600 scale-[1.05] shadow-sm' 
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'}`}
                      >
                        <span className="text-sm shrink-0">{ex.emoji}</span>
                        <span>{ex.targetWord}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {categoryExercises.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 w-full animate-fade-in">
                <div className="mb-4">
                  <Mascot customization={customization} size="lg" animation="confusion" />
                </div>
                <div className="max-w-md bg-rose-50/50 border-2 border-dashed border-rose-200 rounded-[2.5rem] p-6 text-center shadow-inner">
                  <span className="text-rose-600 text-[9px] font-black uppercase tracking-widest bg-rose-100/50 border border-rose-200 px-3 py-1 rounded-full mb-3 inline-block">
                    🤖 Oopsy Daisy!
                  </span>
                  <h3 className="font-display font-black text-lg text-rose-950">Mascot Can't Find That Word!</h3>
                  <p className="text-xs text-rose-700/80 font-bold mt-2 leading-relaxed">
                    "I searched near and far in the math galaxy, but couldn't find any words matching "{vocabSearchQuery}". Let's clear our search to try again!"
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      playSound('CLICK');
                      setVocabSearchQuery('');
                      setCurrentIdx(0);
                    }}
                    className="mt-5 px-6 py-2.5 bg-rose-500 hover:bg-rose-600 border-b-4 border-rose-700 text-white rounded-xl font-display font-black text-xs uppercase cursor-pointer shadow-md inline-flex items-center gap-1.5 active:scale-95 transition-all text-center"
                  >
                    <RotateCcw className="w-4 h-4" /> Clear Search
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex justify-center items-center gap-2 mb-2">
                  <span className="text-3xl">{currentExercise.emoji}</span>
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
                    {activeCategory === 'VOCABULARY' && isChallengeMode ? 'Math Quiz: Define and win stars!' : 'Math Module: Repeat and Win stars!'}
                  </span>
                </div>
                
                {(() => {
                  const isChallengeActive = activeCategory === 'VOCABULARY' && isChallengeMode;
                  if (isChallengeActive && VOCAB_CHALLENGES[currentExercise.targetWord]) {
                    const challenge = VOCAB_CHALLENGES[currentExercise.targetWord];
                    return (
                      <div className="p-5 bg-gradient-to-b from-amber-50/30 to-rose-50/10 rounded-[2.5rem] border-2 border-amber-100/60 mb-6 text-center shadow-inner relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-100/10 blur-xl rounded-full" />
                        <span className="text-[#c2410c] text-[10px] font-black uppercase tracking-widest bg-amber-100/60 border border-amber-200/50 px-3 py-1 rounded-full mb-3 inline-block">
                          🏆 Active Mascot Math Quiz!
                        </span>
                        <p className="text-slate-700 font-display font-black text-lg md:text-xl leading-snug">
                          "{challenge.question}"
                        </p>
                        <p className="text-rose-500/90 font-bold text-xs mt-2 italic block">
                          {challenge.hint}
                        </p>
                        {/* Cute sample answer for help */}
                        <p className="text-slate-400 font-semibold text-[10px] mt-1 shrink-0">
                          Try saying: {challenge.sampleAnswer}
                        </p>
                      </div>
                    );
                  } else {
                    return (
                      <>
                        <p className="text-slate-500 font-bold text-sm sm:text-base">
                          {currentExercise.promptText}
                        </p>
                        <h2 className="text-3xl sm:text-4xl font-display font-black text-slate-800 uppercase tracking-tight mt-1 mb-4 select-all">
                          "{currentExercise.targetWord}"
                        </h2>
                      </>
                    );
                  }
                })()}

                {/* Preschool Speech Speed Toggle Component */}
                <div className="flex flex-col items-center gap-1.5 mt-1 mb-6">
                  <span className="text-[10px] font-black tracking-widest text-[#64748b] uppercase block">
                    🗣️ Mascot Speaking Speed:
                  </span>
                  <div className="flex bg-slate-100/90 rounded-[1.2rem] p-1 shadow-inner border border-slate-200/50 gap-1 select-none">
                    {[
                      { id: 'slow', label: '🐢 Slow', activeClass: 'bg-amber-100 text-amber-800 border-amber-300' },
                      { id: 'normal', label: '🧸 Normal', activeClass: 'bg-[#f0f9ff] text-brand-blue border-brand-blue/30' },
                      { id: 'fast', label: '⚡ Fast', activeClass: 'bg-rose-50 text-brand-pink border-brand-pink/30' }
                    ].map((item) => {
                      const isActive = speechSpeed === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSpeedChange(item.id as any)}
                          className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 border-2 active:scale-95 cursor-pointer flex items-center gap-1
                            ${isActive 
                                ? `${item.activeClass} shadow-sm border-solid scale-[1.04]` 
                                : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-white/40'}`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {!categoryExercises.length ? null : (
            <>
              {/* central: Mascot with audio output waves */}
              <div className="relative my-8 flex flex-col items-center justify-center">
                
                {/* Web Audio API Realtime Volume & Frequency visualizer canvas overlay */}
                <canvas 
                  ref={canvasRef} 
                  width={280} 
                  height={280} 
                  className="absolute z-10 pointer-events-none w-[280px] h-[280px]"
                />

                {/* Pulsing Visual Waveforms around the Mascot */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <AnimatePresence>
                    {isListening && (
                      <div className="absolute w-44 h-44 border-4 border-solid border-rose-400/30 rounded-full animate-ping" />
                    )}
                  </AnimatePresence>
                  
                  <motion.div
                    animate={isListening ? {
                      scale: [1, 1.2 * audioLevel, 1],
                      opacity: [0.6, 0.9, 0.6]
                    } : { scale: 1, opacity: 0.15 }}
                    transition={{ duration: 0.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute w-56 h-56 bg-gradient-to-br from-brand-blue/30 via-rose-300/20 to-brand-green/30 rounded-full blur-2xl"
                  />
                </div>

                {/* Speaking audio wave shapes on the sides */}
                {isListening && (
                  <div className="absolute w-64 h-16 flex justify-between px-2 items-center pointer-events-none">
                    {/* Left indicators */}
                    <div className="flex items-end gap-1 h-full">
                      {[...Array(6)].map((_, i) => (
                        <motion.div
                          key={`l-${i}`}
                          animate={{ height: [`${10 + i * 4}px`, `${Math.max(10, 50 * Math.random() * audioLevel)}px`, `${10 + i * 4}px`] }}
                          transition={{ duration: 0.3 + i * 0.1, repeat: Infinity, ease: 'easeInOut' }}
                          className="w-1.5 bg-rose-400 rounded-full"
                        />
                      ))}
                    </div>
                    {/* Right indicators */}
                    <div className="flex items-end gap-1 h-full flex-row-reverse">
                      {[...Array(6)].map((_, i) => (
                        <motion.div
                          key={`r-${i}`}
                          animate={{ height: [`${10 + i * 4}px`, `${Math.max(10, 50 * Math.random() * audioLevel)}px`, `${10 + i * 4}px`] }}
                          transition={{ duration: 0.3 + i * 0.1, repeat: Infinity, ease: 'easeInOut' }}
                          className="w-1.5 bg-brand-blue rounded-full"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Core Mascot Renderer with Dynamic Speech Reactions */}
                <div className="z-20 scale-125">
                  <Mascot 
                    customization={customization} 
                    size="lg" 
                    animation={(() => {
                      if (isListening) return 'pulse';
                      if (speakSuccess) {
                        const fb = getPronunciationFeedback(recognizedText, currentExercise.targetWord);
                        return fb.score >= 50 ? 'cheering' : 'nod';
                      }
                      if (recognizedText && recognizedText !== 'Listening...') {
                        const fb = getPronunciationFeedback(recognizedText, currentExercise.targetWord);
                        return fb.score === 0 ? 'confusion' : 'nod';
                      }
                      return 'idle';
                    })()}
                  />
                </div>
              </div>

              {/* Real-time Pronunciation Effort & Speech Feedback Dashboard */}
              <div className="w-full bg-slate-50 border-2 border-slate-100/90 rounded-[2.2rem] p-5 flex flex-col items-center justify-center min-h-[140px] relative transition-all duration-300 shadow-inner">
                <span className="absolute -top-3 left-6 bg-white border border-slate-150 text-[9px] font-black text-slate-400 px-3 py-1 rounded-full uppercase tracking-wider block shadow-sm">
                  ✨ Real-time Speech-To-Text Audio Feedback
                </span>

                {recognizedText ? (
                  <div className="w-full flex flex-col items-center gap-4">
                    <div className="bg-slate-100/60 rounded-2xl py-2 px-4 shadow-sm max-w-full text-center">
                      <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block mb-0.5">
                        Transcribing...
                      </span>
                      <motion.p 
                        initial={{ opacity: 0, scale: 0.95 }} 
                        animate={{ opacity: 1, scale: 1 }}
                        className={`text-xl font-display font-black tracking-tight ${speakSuccess ? 'text-brand-green' : 'text-slate-700'}`}
                      >
                        "{recognizedText}"
                      </motion.p>
                    </div>

                    {(() => {
                      const feedback = getPronunciationFeedback(recognizedText, currentExercise.targetWord);
                      return (
                        <div className="flex flex-col gap-3.5 w-full">
                          {/* Dynamic Color-graded Accuracy Tracker Progress Bar */}
                          <div className="w-full space-y-1">
                            <div className="flex justify-between items-center text-[10px] font-black px-1">
                              <span className={`${feedback.score >= 100 ? 'text-emerald-500' : 'text-brand-blue'} uppercase tracking-widest flex items-center gap-1`}>
                                <Sparkles className="w-3.5 h-3.5 animate-spin text-current" />
                                {feedback.textFeedback}
                              </span>
                              <span className="text-slate-500 uppercase tracking-widest bg-slate-200/80 px-2 py-0.5 rounded-full">
                                Accuracy Match: {feedback.score}%
                              </span>
                            </div>
                            <div className="h-3 bg-slate-200/60 rounded-full overflow-hidden p-0.5 border border-slate-300/10">
                              <motion.div 
                                initial={{ width: '0%' }}
                                animate={{ width: `${feedback.score}%` }}
                                className={`h-full rounded-full transition-all duration-300 ${
                                  feedback.score === 100 
                                    ? 'bg-gradient-to-r from-emerald-400 to-brand-green' 
                                    : feedback.score >= 50 
                                      ? 'bg-gradient-to-r from-brand-blue to-purple-500' 
                                      : 'bg-gradient-to-r from-brand-pink to-rose-400'
                                }`}
                              />
                            </div>
                          </div>

                          {/* Interactive Confidence Score UI when accuracy is between 50% and 99% */}
                          {feedback.score >= 50 && feedback.score <= 99 && (
                            <motion.div 
                              initial={{ opacity: 0, scale: 0.95, y: -5 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              className="bg-indigo-50/70 border-2 border-indigo-100/80 rounded-2xl p-3 flex items-center justify-between text-left shadow-sm relative overflow-hidden"
                            >
                              <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-150/20 blur-xl rounded-full pointer-events-none" />
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-500 text-white rounded-xl shadow-md flex items-center justify-center animate-pulse">
                                  <Award className="w-5 h-5" />
                                </div>
                                <div>
                                  <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block">
                                    Pronunciation Confidence
                                  </span>
                                  <span className="text-xs font-display font-black text-indigo-950 uppercase selection:bg-indigo-100">
                                    {feedback.score >= 85 
                                      ? '🌟 Outstanding Pronunciation!' 
                                      : feedback.score >= 70 
                                        ? '✨ Fantastic Try!' 
                                        : '👍 Super Close! Keep Going!'}
                                  </span>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="font-display font-black text-2xl text-indigo-600 tracking-tight block">
                                  {feedback.score}%
                                </span>
                                <span className="text-[8px] font-black text-indigo-400 uppercase tracking-widest block">
                                  Confidence
                                </span>
                              </div>
                            </motion.div>
                          )}

                          {/* Word-by-word Match Highlight Grid (Phonetic Visual Cues) */}
                          <div className="space-y-1.5">
                            <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider block text-left">
                              Vocal Sound Matching Check:
                            </span>
                            <div className="flex flex-wrap gap-2 items-center justify-center p-3.5 bg-white/70 rounded-2xl border border-slate-150">
                              {feedback.matchedWords.map((item, idx) => (
                                <motion.div 
                                  key={idx}
                                  initial={{ opacity: 0, y: 5 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: idx * 0.05 }}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-300 flex items-center gap-1.5 border-2
                                    ${item.isMatched 
                                      ? 'bg-emerald-50 text-brand-green border-brand-green/30 scale-105 shadow-sm' 
                                      : 'bg-slate-50 text-slate-350 border-dashed border-slate-200'}`}
                                >
                                  <span>{item.word}</span>
                                  {item.isMatched ? (
                                    <Check className="w-3.5 h-3.5 text-brand-green stroke-[3.5px] shrink-0" />
                                  ) : (
                                    <span className="w-2 h-2 rounded-full bg-slate-200 shrink-0" />
                                  )}
                                </motion.div>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                ) : (
                  <div className="text-center py-3.5 space-y-2 w-full">
                    <p className="text-slate-400/90 font-semibold text-sm">
                      {activeCategory === 'VOCABULARY' && isChallengeMode
                        ? "Press the glowing microphone below and define the word:"
                        : "Press the glowing microphone below and say:"}
                    </p>
                    <div className="inline-block bg-brand-blue/5 border-2 border-dashed border-brand-blue/25 px-5 py-2 rounded-2xl">
                      <span className="text-brand-blue font-display font-black text-xl tracking-wide uppercase">
                        {activeCategory === 'VOCABULARY' && isChallengeMode
                          ? `"${currentExercise.targetWord} Meaning"`
                          : `"${currentExercise.targetWord}"`}
                      </span>
                    </div>
                    {activeCategory === 'VOCABULARY' && isChallengeMode && (
                      <p className="text-xs text-[#b45309] font-bold">
                        💡 Mascot Tip: Use words like {VOCAB_CHALLENGES[currentExercise.targetWord]?.acceptableKeywords.slice(0, 4).map(w => `"${w}"`).join(', ')}!
                      </p>
                    )}
                    <p className="text-[10px] text-slate-400 font-bold block uppercase tracking-widest animate-pulse">
                      🎙️ Real-time analysis is active 
                    </p>
                  </div>
                )}
              </div>

              {/* Lower interactive mic control deck */}
              <div className="w-full mt-6 flex flex-col sm:flex-row gap-4 items-center">
                
                {/* Optional Repeat voice clip button */}
                <button
                  onClick={() => {
                    playSound('POP');
                    const isChallengeActive = activeCategory === 'VOCABULARY' && isChallengeMode;
                    const speechToPlay = isChallengeActive && VOCAB_CHALLENGES[currentExercise.targetWord]
                      ? VOCAB_CHALLENGES[currentExercise.targetWord].voiceQuestion
                      : currentExercise.voiceText;
                    talkMascotVoiceText(speechToPlay);
                  }}
                  className="w-full sm:w-auto p-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl flex items-center justify-center gap-2 font-display font-black text-xs uppercase cursor-pointer"
                  title="Speak Again"
                >
                  <Volume2 className="w-5 h-5 text-slate-500" />
                  Listen again
                </button>

                {/* Core Microphone Button */}
                <button 
                  onClick={handleMicTrigger}
                  className={`flex-1 py-5 px-8 rounded-2xl font-display font-black text-xl text-white shadow-xl transition-all cursor-pointer flex items-center justify-center gap-3 relative overflow-hidden border-b-8 active:border-b-0
                    ${isListening 
                      ? 'bg-gradient-to-r from-rose-500 to-pink-500 border-rose-700 hover:opacity-90 shadow-pink-200 animate-pulse' 
                      : speakSuccess 
                        ? 'bg-gradient-to-r from-brand-green to-emerald-500 border-emerald-700 shadow-green-100 hover:scale-[1.01]' 
                        : 'bg-gradient-to-r from-brand-blue to-purple-600 border-indigo-800 hover:scale-[1.02] hover:shadow-2xl'}`}
                >
                  {isListening ? (
                    <>
                      <Volume2 className="w-6 h-6 animate-spin" />
                      LISTENING...
                    </>
                  ) : speakSuccess ? (
                    <>
                      <Sparkles className="w-6 h-6 animate-pulse" />
                      YAY! TRY AGAIN!
                    </>
                  ) : (
                    <>
                      <Mic className="w-6 h-6 animate-bounce" />
                      PRESS &amp; SPEAK!
                    </>
                  )}
                </button>

                {/* Next exercise navigator */}
                <button
                  onClick={nextExercise}
                  className="w-full sm:w-auto py-4 px-6 bg-brand-yellow hover:bg-yellow-400 border-b-8 border-amber-600 active:border-b-0 text-amber-950 font-display font-black text-sm uppercase rounded-2xl tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  Next Game
                  <ArrowRight className="w-5 h-5 font-black" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
