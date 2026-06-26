import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, HelpCircle } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useSound } from '../../SoundManager';
import { ProgressBar } from '../../ProgressBar';
import { MascotCustomization } from '../../../types';
import { Mascot } from '../../Mascot';

interface LevelProps {
  onComplete: (stars: number) => void;
  onExit: () => void;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  shownTutorials: string[];
  onMarkTutorialShown: (id: string) => void;
  customization: MascotCustomization;
}

interface Racer {
  id: string;
  name: string;
  emoji: string;
  speed: number; // 1 = slow, 3 = medium, 10 = fast
  color: string;
}

const ALL_RACERS: Racer[] = [
  { id: 'turtle', name: 'Slow Turtle', emoji: '🐢', speed: 1.5, color: 'bg-emerald-100' },
  { id: 'rabbit', name: 'Fast Rabbit', emoji: '🐇', speed: 4.5, color: 'bg-sky-100' },
  { id: 'car', name: 'Toy Racing Car', emoji: '🚗', speed: 10, color: 'bg-red-100' }
];

interface RaceRound {
  questionType: 'FASTEST' | 'SLOWEST';
  questionText: string;
  correctRacerId: string;
}

const EASY_ROUNDS: RaceRound[] = [
  { questionType: 'FASTEST', questionText: 'Who will finish the race FIRST? Guess who is FASTEST!', correctRacerId: 'car' },
  { questionType: 'SLOWEST', questionText: 'Who will crawl in last? Guess who is SLOWEST!', correctRacerId: 'turtle' },
];

export const BigLittleLevel5: React.FC<LevelProps> = ({
  onComplete,
  onExit,
  difficulty = 'EASY',
  shownTutorials,
  onMarkTutorialShown,
  customization,
}) => {
  const { playSound } = useSound();
  const [roundIdx, setRoundIdx] = useState(0);
  const [rounds, setRounds] = useState<RaceRound[]>([]);
  const [predictionId, setPredictionId] = useState<string | null>(null);
  const [isRaceRunning, setIsRaceRunning] = useState(false);
  const [hasRaceCompleted, setHasRaceCompleted] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [tutorialOpen, setTutorialOpen] = useState(true);
  const [inLevelDifficulty, setInLevelDifficulty] = useState<'EASY' | 'HARD'>(
    difficulty === 'HARD' ? 'HARD' : 'EASY'
  );

  // Position offsets of racer emojis on tracks
  const [carPos, setCarPos] = useState(10);
  const [rabbitPos, setRabbitPos] = useState(10);
  const [turtlePos, setTurtlePos] = useState(10);

  useEffect(() => {
    // Generate Round configs
    let list = [...EASY_ROUNDS];
    if (difficulty === 'MEDIUM' || difficulty === 'HARD') {
      list = [
        { questionType: 'FASTEST', questionText: 'Who is the FASTEST speed champion of the playground?', correctRacerId: 'car' },
        { questionType: 'SLOWEST', questionText: 'Who is style-focused and is the SLOWEST racer?', correctRacerId: 'turtle' },
        { questionType: 'FASTEST', questionText: 'If we remove the Toy Car, who between Turtle & Rabbit will finish FIRST?', correctRacerId: 'rabbit' }
      ];
    }
    setRounds(list);
    setRoundIdx(0);
    resetTrack();
  }, [difficulty]);

  const resetTrack = () => {
    setCarPos(10);
    setRabbitPos(10);
    setTurtlePos(10);
    setPredictionId(null);
    setIsRaceRunning(false);
    setHasRaceCompleted(false);
    setFeedback(null);
  };

  const currentRound = rounds[roundIdx];
  const isEasyMode = inLevelDifficulty === 'EASY';

  // Dynamic Chart Data representing actual speed curves
  const chartData = isEasyMode
    ? [
        { time: '0s', 'Toy Car (🚗)': 0, 'Rabbit (🐇)': 0, 'Turtle (🐢)': 0 },
        { time: '1s', 'Toy Car (🚗)': 10.0, 'Rabbit (🐇)': 4.2, 'Turtle (🐢)': 1.4 },
        { time: '2s', 'Toy Car (🚗)': 10.0, 'Rabbit (🐇)': 4.5, 'Turtle (🐢)': 1.5 },
        { time: '3s', 'Toy Car (🚗)': 10.0, 'Rabbit (🐇)': 4.5, 'Turtle (🐢)': 1.5 },
        { time: '4s', 'Toy Car (🚗)': 10.0, 'Rabbit (🐇)': 4.5, 'Turtle (🐢)': 1.5 },
        { time: '5s', 'Toy Car (🚗)': 10.0, 'Rabbit (🐇)': 4.5, 'Turtle (🐢)': 1.5 },
      ]
    : [
        { time: '0s', 'Toy Car (🚗)': 0, 'Rabbit (🐇)': 0, 'Turtle (🐢)': 0 },
        { time: '1s', 'Toy Car (🚗)': 6.2, 'Rabbit (🐇)': 5.2, 'Turtle (🐢)': 4.1 },
        { time: '2s', 'Toy Car (🚗)': 6.5, 'Rabbit (🐇)': 5.5, 'Turtle (🐢)': 4.5 },
        { time: '3s', 'Toy Car (🚗)': 6.5, 'Rabbit (🐇)': 5.5, 'Turtle (🐢)': 4.5 },
        { time: '4s', 'Toy Car (🚗)': 6.5, 'Rabbit (🐇)': 5.5, 'Turtle (🐢)': 4.5 },
        { time: '5s', 'Toy Car (🚗)': 6.5, 'Rabbit (🐇)': 5.5, 'Turtle (🐢)': 4.5 },
      ];

  const carTransition = isEasyMode ? { type: 'spring', stiffness: 35, damping: 10 } : { type: 'spring', stiffness: 22, damping: 12 };
  const rabbitTransition = isEasyMode ? { type: 'spring', stiffness: 20, damping: 10 } : { type: 'spring', stiffness: 20, damping: 12 };
  const turtleTransition = isEasyMode ? { type: 'spring', stiffness: 8, damping: 12 } : { type: 'spring', stiffness: 18, damping: 12 };

  const handlePredict = (racerId: string) => {
    if (isRaceRunning || hasRaceCompleted) return;
    playSound('CLICK');
    setPredictionId(racerId);

    // Trigger Race Simulation!
    setIsRaceRunning(true);
    
    // Animate cars over timers reflecting relative speeds
    // 🚗 speed 10, 🐇 speed 4.5, 🐢 speed 1.5
    // Easy: Obvious speed difference. Hard: extremely similar speeds.
    const carDelay = isEasyMode ? 200 : 500;
    const rabbitDelay = isEasyMode ? 600 : 650;
    const turtleDelay = isEasyMode ? 1200 : 800;

    setTimeout(() => setCarPos(85), carDelay);
    setTimeout(() => setRabbitPos(82), rabbitDelay);
    setTimeout(() => setTurtlePos(78), turtleDelay);

    // Evaluate race victory complete triggers
    setTimeout(() => {
      setIsRaceRunning(false);
      setHasRaceCompleted(true);
      
      const isCorrectValue = racerId === currentRound.correctRacerId;
      if (isCorrectValue) {
        playSound('CORRECT');
        setFeedback('correct');
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.65 }
        });

        // Delay move
        setTimeout(() => {
          if (roundIdx + 1 < rounds.length) {
            setRoundIdx(prev => prev + 1);
            resetTrack();
          } else {
            onComplete(3);
          }
        }, 3000);
      } else {
        playSound('WRONG');
        setFeedback('wrong');
        // Let them reset track to try again
        setTimeout(() => {
          resetTrack();
        }, 2200);
      }
    }, 4200);
  };

  if (rounds.length === 0) return null;

  return (
    <div className="flex-1 w-full min-h-screen bg-gradient-to-b from-[#e0f2fe] via-[#f5f3ff] to-[#f0fdf4] p-4 md:p-8 flex flex-col justify-between overflow-hidden select-none">
      
      {/* Background track layout */}
      <div className="absolute inset-0 pointer-events-none opacity-25 z-0">
        <span className="absolute bottom-[35%] left-[2%] text-8xl">🏁</span>
        <span className="absolute bottom-[35%] right-[2%] text-8xl">🏁</span>
      </div>

      {/* Header */}
      <div className="relative z-10 w-full max-w-5xl mx-auto flex justify-between items-center bg-white/70 backdrop-blur-md px-4 py-2.5 rounded-2xl border-4 border-white/85 shadow-md">
        <button
          onClick={() => { playSound('CLICK'); onExit(); }}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-display font-black text-xs uppercase rounded-full border-2 border-slate-300/55 transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>
        <div className="flex flex-col items-center flex-1 mx-4 max-w-xs md:max-w-md">
          <ProgressBar progress={((roundIdx) / rounds.length) * 100} />
          <div className="flex items-center gap-2 mt-1">
            <span className="font-display font-black text-[10px] tracking-widest text-[#10b981] uppercase">
              Racing Playground • Round {roundIdx + 1} of {rounds.length}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border-2 shadow-sm
              ${difficulty === 'EASY' ? 'bg-emerald-50 border-emerald-200 text-emerald-600' :
                difficulty === 'MEDIUM' ? 'bg-amber-50 border-amber-200 text-amber-600' :
                'bg-rose-50 border-rose-200 text-rose-600'}`}
            >
              {difficulty}
            </span>
          </div>
        </div>
        <button
          onClick={() => { playSound('CLICK'); setTutorialOpen(true); }}
          className="w-10 h-10 flex items-center justify-center bg-emerald-500/10 hover:bg-emerald-500/20 text-[#10b981] rounded-full border-2 border-emerald-500/30 transition-all"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
      </div>

      {/* Showcase Grid */}
      <div className="relative z-10 w-full max-w-4xl mx-auto flex-1 flex flex-col justify-center items-center my-4 gap-6">
        
        {/* Call to action dialogue */}
        <div className="flex items-center gap-4 bg-white/95 p-5 rounded-3xl border-4 border-emerald-300 shadow-xl max-w-xl text-center relative">
          <div className="hidden sm:block">
            <Mascot customization={customization} size="sm" />
          </div>
          <div className="text-left flex-1">
            <p className="text-stone-400 font-bold text-[10px] uppercase tracking-widest leading-none mb-1">Race Referee</p>
            <h3 className="text-xl sm:text-2xl font-display font-black text-emerald-700 leading-none">
              🏁 {currentRound.questionText}
            </h3>
            <p className="text-[10px] font-bold text-stone-500 mt-1 uppercase">TAP a character below or on the starting flags to lock prediction and start the racing dash!</p>
          </div>
        </div>

        {/* Competitor Poll selector options row (Only active before race ends) */}
        {!isRaceRunning && !hasRaceCompleted && (
          <div className="grid grid-cols-3 gap-4 sm:gap-6 w-full max-w-2xl justify-center">
            {ALL_RACERS.map((r) => {
              // Hide Toy Car in last round optional of difficulty selection
              if (roundIdx === 2 && r.id === 'car') return <div key={r.id} className="w-0" />;

              return (
                <motion.button
                  key={r.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handlePredict(r.id)}
                  className={`flex flex-col items-center p-3 rounded-2xl bg-white border-4 border-slate-100 shadow-lg ${predictionId === r.id ? 'ring-4 ring-emerald-400 border-emerald-200' : ''}`}
                >
                  <span className="text-4xl sm:text-5xl">{r.emoji}</span>
                  <p className="text-[10px] sm:text-xs font-display font-black uppercase text-[#10b981] mt-2 leading-none">
                    {r.name}
                  </p>
                </motion.button>
              );
            })}
          </div>
        )}

        {/* Arena Speed Settings Toggle */}
        <div className="bg-white/85 backdrop-blur-sm shadow-md border-4 border-white rounded-[2rem] px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4 w-full max-w-lg">
          <div className="text-center sm:text-left">
            <span className="text-xs font-display font-black text-slate-700 uppercase tracking-widest flex items-center justify-center sm:justify-start gap-1">
              ⚡ Lane Speed: {inLevelDifficulty === 'EASY' ? '🟢 Easy' : '🔴 Hard'}
            </span>
            <p className="text-[10px] font-semibold text-slate-450 mt-0.5">
              {inLevelDifficulty === 'EASY' 
                ? 'Obvious speed difference. Perfect for beginners!' 
                : 'Similar speeds. Pay close attention to who finishes first!'}
            </p>
          </div>
          <div className="flex bg-slate-100/90 p-1 rounded-2xl border border-slate-200/65 gap-1 shadow-inner">
            <button
              onClick={() => {
                if (isRaceRunning || hasRaceCompleted) return;
                playSound('CLICK');
                setInLevelDifficulty('EASY');
              }}
              disabled={isRaceRunning || hasRaceCompleted}
              className={`px-3 py-2 rounded-xl text-[10.5px] font-display font-black uppercase tracking-wider transition-all cursor-pointer select-none
                ${inLevelDifficulty === 'EASY'
                  ? 'bg-emerald-500 text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 disabled:opacity-50 disabled:cursor-not-allowed'}`}
            >
              Easy
            </button>
            <button
              onClick={() => {
                if (isRaceRunning || hasRaceCompleted) return;
                playSound('CLICK');
                setInLevelDifficulty('HARD');
              }}
              disabled={isRaceRunning || hasRaceCompleted}
              className={`px-3 py-2 rounded-xl text-[10.5px] font-display font-black uppercase tracking-wider transition-all cursor-pointer select-none
                ${inLevelDifficulty === 'HARD'
                  ? 'bg-rose-500 text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 disabled:opacity-50 disabled:cursor-not-allowed'}`}
            >
              Hard
            </button>
          </div>
        </div>

        {/* Playground Race Tracks (Drawn tracks layer) */}
        <div className="w-full max-w-3xl bg-amber-100/60 rounded-[3rem] p-6 border-8 border-white shadow-2xl relative">
          {/* Finish Line banners */}
          <div className="absolute right-12 top-6 bottom-6 w-3 border-r-4 border-dashed border-red-500 z-10" />
          <span className="absolute right-6 top-4 text-3xl z-10">🏁</span>
          <span className="absolute right-6 bottom-4 text-3xl z-10">🏁</span>

          <div className="flex flex-col gap-6 relative">
            
            {/* Track 1: Car */}
            <div className="h-16 bg-slate-200/50 rounded-2xl relative flex items-center border border-slate-200 shadow-inner">
              <span className="absolute left-2 text-[10px] font-bold text-slate-400 uppercase">Lane 1</span>
              {/* Animated runner */}
              <motion.div
                animate={{ x: `${carPos}%` }}
                transition={carTransition}
                className="absolute left-0 flex items-center bg-white px-2.5 py-1 rounded-xl shadow-md border-2 border-slate-100"
              >
                <span className="text-3xl sm:text-4xl">🚗</span>
              </motion.div>
            </div>

            {/* Track 2: Rabbit */}
            <div className="h-16 bg-slate-205/50 rounded-2xl relative flex items-center border border-slate-200 shadow-inner">
              <span className="absolute left-2 text-[10px] font-bold text-slate-400 uppercase">Lane 2</span>
              <motion.div
                animate={{ x: `${rabbitPos}%` }}
                transition={rabbitTransition}
                className="absolute left-0 flex items-center bg-white px-2.5 py-1 rounded-xl shadow-md border-2 border-slate-100"
              >
                <span className="text-3xl sm:text-4xl">🐇</span>
              </motion.div>
            </div>

            {/* Track 3: Turtle */}
            <div className="h-16 bg-slate-205/50 rounded-2xl relative flex items-center border border-slate-200 shadow-inner overflow-hidden">
              <span className="absolute left-2 text-[10px] font-bold text-slate-400 uppercase">Lane 3</span>
              <motion.div
                animate={{ x: `${turtlePos}%` }}
                transition={turtleTransition}
                className="absolute left-0 flex items-center bg-white px-2.5 py-1 rounded-xl shadow-md border-2 border-slate-100"
              >
                <span className="text-3xl sm:text-4xl">🐢</span>
              </motion.div>
            </div>

          </div>
        </div>

        {/* Parent & Teacher Analytics Corner */}
        <div className="w-full max-w-3xl bg-white border-4 border-slate-100 rounded-[2.5rem] p-6 shadow-xl relative">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-dashed border-slate-100 pb-3 mb-4 gap-2">
            <div>
              <span className="text-[10px] font-bold text-[#10b981] uppercase tracking-widest block">Pedagogical Analytics</span>
              <h4 className="text-xl font-display font-black text-slate-800 flex items-center gap-1.5 leading-none">
                📊 Speed Velocity Profiles
              </h4>
            </div>
            <span className={`inline-block self-start sm:self-center px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-full border-2 shadow-sm
              ${inLevelDifficulty === 'EASY' 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-600' 
                : 'bg-rose-50 border-rose-200 text-rose-600'}`}
            >
              {inLevelDifficulty === 'EASY' ? '🟢 Wide Gap Concept' : '🔴 Compressed Gap Concept'}
            </span>
          </div>

          <p className="text-xs text-slate-500 font-medium leading-relaxed mb-6">
            Young learners differentiate speeds (first vs. last) best when velocity vectors differ by at least a <strong className="text-slate-700">2:1 ratio</strong>.
            This chart illustrates the real-time velocity curves (meters/second) of each competitor in <span className="font-bold text-slate-700">{inLevelDifficulty} Mode</span> to help parents visualize cognitive speed estimation!
          </p>

          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 10, right: 30, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis 
                  dataKey="time" 
                  tick={{ fill: '#64748b', fontSize: 10, fontWeight: '700' }}
                  label={{ value: 'Race Duration (Seconds)', position: 'insideBottom', offset: -5, fill: '#64748b', fontSize: 10, fontWeight: '700' }}
                />
                <YAxis 
                  domain={[0, 11]}
                  tick={{ fill: '#64748b', fontSize: 10, fontWeight: '700' }}
                  label={{ value: 'Velocity (m/s)', angle: -90, position: 'insideLeft', offset: 10, fill: '#64748b', fontSize: 10, fontWeight: '700' }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '2px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontWeight: '800', fontSize: '11px', color: '#1e293b' }}
                />
                <Legend 
                  verticalAlign="top" 
                  height={36}
                  iconType="circle"
                  wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase' }}
                />
                {!(roundIdx === 2 && difficulty !== 'EASY') && (
                  <Line 
                    type="monotone" 
                    dataKey="Toy Car (🚗)" 
                    stroke="#ef4444" 
                    strokeWidth={4} 
                    activeDot={{ r: 8 }} 
                    dot={{ r: 3 }}
                  />
                )}
                <Line 
                  type="monotone" 
                  dataKey="Rabbit (🐇)" 
                  stroke="#0ea5e9" 
                  strokeWidth={4} 
                  activeDot={{ r: 8 }}
                  dot={{ r: 3 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="Turtle (🐢)" 
                  stroke="#10b981" 
                  strokeWidth={4} 
                  activeDot={{ r: 8 }}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col gap-2.5">
            <div className="flex items-start gap-1.5">
              <span className="text-emerald-500 font-bold">💡 Learning Strategy:</span>
              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                {inLevelDifficulty === 'EASY' ? (
                  <span>
                    Currently in <strong className="text-emerald-600">Easy Mode</strong>: The curves are clearly separated. The high visual separation teaches kids basic speed comparison nouns like &ldquo;fastest&rdquo; and &ldquo;slowest&rdquo;.
                  </span>
                ) : (
                  <span>
                    Currently in <strong className="text-rose-600">Hard Mode</strong>: Notice how closely packed the curves run. This encourages kids to refine their fine observation skills and temporal estimation!
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Overlay response banners */}
        <div className="h-14">
          <AnimatePresence>
            {isRaceRunning && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-stone-600 font-display font-black text-sm tracking-widest text-center animate-pulse uppercase"
              >
                ⚡ WHOOSH! RACERS ZOOMING FORWARD! ⚡
              </motion.div>
            )}

            {feedback === 'correct' && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-brand-green text-white font-display font-black text-xs tracking-widest px-6 py-2.5 rounded-full shadow-lg uppercase"
              >
                🏆 HOORAY! Speedy prediction correct! You earned: 🏆 &ldquo;Big &amp; Little Explorer Badge&rdquo;!
              </motion.div>
            )}

            {feedback === 'wrong' && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-rose-450 text-white font-display font-black text-xs tracking-widest px-6 py-2.5 rounded-full shadow-lg uppercase"
              >
                😅 Oops! Let&apos;s predict the speed champions again!
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* Tutorial overlay */}
      <AnimatePresence>
        {tutorialOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-[2.5rem] p-8 max-w-md w-full border-8 border-emerald-250/50 shadow-2xl flex flex-col items-center text-center relative"
            >
              <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center text-4xl border-4 border-emerald-100 drop-shadow-md mb-6">
                🚗🐢
              </div>

              <h3 className="text-3xl font-display font-black text-slate-800 tracking-wide uppercase">
                Fast &amp; Slow Race Track
              </h3>
              <p className="text-slate-500 font-semibold text-sm leading-relaxed mt-3">
                Welcome to the Cute Playground Race Arena! Look at Turtle 🐢, Rabbit 🐇, and Racing Car 🚗. Read the quiz question and predict who will cross the finish line FIRST or LAST!
              </p>

              <button
                onClick={() => { playSound('CLICK'); setTutorialOpen(false); }}
                className="mt-8 w-full py-4 bg-brand-green hover:bg-emerald-500 text-white font-display font-black text-sm tracking-widest uppercase rounded-2xl shadow-lg transition-all"
              >
                Let&apos;s Race!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
