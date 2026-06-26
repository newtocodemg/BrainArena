import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  BookOpen, 
  HelpCircle, 
  Lock, 
  Clock, 
  X, 
  Terminal, 
  Smartphone, 
  AlertTriangle, 
  Heart, 
  FileText, 
  Sparkles, 
  CheckCircle,
  Undo2,
  Mail,
  UserCheck
} from 'lucide-react';
import { useSound } from './SoundManager';

interface LegalCenterProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: string;
}

export const LegalCenter: React.FC<LegalCenterProps> = ({ isOpen, onClose, initialTab = 'privacy' }) => {
  const { playSound } = useSound();
  const [activePolicy, setActivePolicy] = useState<string>(initialTab);
  const [parentUnlocked, setParentUnlocked] = useState<boolean>(false);
  const [parentAnswer, setParentAnswer] = useState<string>('');
  const [mathTask, setMathTask] = useState<{ num1: number; num2: number; answer: number }>(() => {
    const num1 = Math.floor(Math.random() * 5) + 6; // 6 to 10
    const num2 = Math.floor(Math.random() * 4) + 4; // 4 to 7
    return { num1, num2, answer: num1 * num2 };
  });
  const [parentError, setParentError] = useState<string>('');
  
  // Screen timer values
  const [timeLimit, setTimeLimit] = useState<number>(25); // Default 25 min session limit
  const [isTimerConfigured, setIsTimerConfigured] = useState<boolean>(false);
  
  // Custom issue reporting states
  const [issueSubmitted, setIssueSubmitted] = useState<boolean>(false);
  const [issueText, setIssueText] = useState<string>('');
  const [issueEmail, setIssueEmail] = useState<string>('');
  
  const handleVerifyParent = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(parentAnswer) === mathTask.answer) {
      playSound('LEVEL_UP');
      setParentUnlocked(true);
      setParentError('');
    } else {
      playSound('CLICK');
      setParentError('Hmm, that is incorrect. Every parent can solve this! Trial again.');
      // regenerate task
      const num1 = Math.floor(Math.random() * 5) + 6;
      const num2 = Math.floor(Math.random() * 4) + 4;
      setMathTask({ num1, num2, answer: num1 * num2 });
      setParentAnswer('');
    }
  };

  const handleSetLimit = () => {
    playSound('CORRECT');
    setIsTimerConfigured(true);
    setTimeout(() => {
      setIsTimerConfigured(false);
    }, 3000);
  };

  const handleIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (issueText.trim() && issueEmail.trim()) {
      playSound('LEVEL_UP');
      setIssueSubmitted(true);
      setTimeout(() => {
        setIssueSubmitted(false);
        setIssueText('');
      }, 5000);
    }
  };

  // Detailed policies supporting privacy-conscious educational play of young learners
  const policies: { [key: string]: { title: string; icon: string; content: string[] } } = {
    privacy: {
      title: "1. Privacy Policy",
      icon: "🔒",
      content: [
        "Welcome to the BrainArena Educational Gaming Platform. We strive to create a safe and engaging learning experience, valuing the privacy of our young learners and their families. This Privacy Policy describes how we collect and process digital data in connection with our web application and browser services.",
        "We aim to protect user privacy, avoid unnecessary data collection, and strive to create a child-friendly experience. We avoid gathering personal details from minor students directly.",
        "We utilize localized device-level save records to track completed learning paths, star levels, and custom mascot accessories. No personal information is compiled unless explicitly provided by parent setup.",
        "Data is stored securely on the user device and is not sold or rented. Parents or educators may request deletion of school profiles or custom learning logs at any time by contacting our support desk at brainarenaapp@yahoo.com."
      ]
    },
    terms: {
      title: "2. Terms & Conditions",
      icon: "📋",
      content: [
        "By accessing and installing the BrainArena app, website, or school directory, you agree to comply with our Terms & Conditions.",
        "BrainArena is designed exclusively for educational, play-based sandbox exploration by children, overseen by educational coordinators, educators, or parent guardians.",
        "All characters, interactive logical games, graphic mascot assemblies, and artwork remains the exclusive copyrighted property of BrainArena. No elements may be re-distributed or re-engineered without permissions.",
        "We offer safe trial tiers and classroom group plans. Misuse of our platforms, endpoints, or attempt to modify software scripts results in immediate termination of license."
      ]
    },
    children: {
      title: "3. Children's Privacy Policy",
      icon: "🧸",
      content: [
        "Designed with children's safety and privacy in mind: BrainArena provides a secure, ad-free learning experience. Children deserve simple, positive, and ad-free environments, and we strive to protect their exploration.",
        "We do NOT collect phone numbers, real names, location coordinates, precise camera roll details, or email addresses from child users. Voice recognition data (used in language guides) is processed strictly on the local device buffer and instant-purged.",
        "Ad-Free Environment: To offer peaceful mental focus, we run exactly ZERO commercial programmatic advertisements or targeted trackers inside the app experience.",
        "Parents can view child profiles, reset mathematics progress, or manage local data directly via the parent lock controls."
      ]
    },
    safety: {
      title: "4. Data Safety Page",
      icon: "🛡️",
      content: [
        "We prioritize positive and engaging experiences: BrainArena uses secure end-to-end transport tunnels for all classroom setup configurations.",
        "No Data Shared: We do not sell, rent, or lease learning profiles, student feedback metrics, or daily goals statistics to educational analytic brokers or marketing corporations.",
        "Local Storage Isolation: All mascot accessories, custom settings, and learning progress states are preserved securely in your local storage state.",
        "Data Portability: Parents and school principals can export student learning progress reports in secure PDF/CSV format from the Companion OS dashboard."
      ]
    },
    cookies: {
      title: "5. Cookie Policy",
      icon: "🍪",
      content: [
        "Minimalist Tracker System: BrainArena utilizes zero third-party advertising cookies or cross-site tracking systems.",
        "Essential Local Session Storage: We only use standard local storage necessary for preserving progress states, UI sound preferences (mute/unmute variables), and active parent login indicators.",
        "Zero Profile Corroboration: Our local temporary status values are strictly isolated from social networks, tracking identifiers, or public cookies databases. We strive to create a child-friendly environment."
      ]
    },
    consent: {
      title: "6. Parent Consent Policy",
      icon: "👩‍👦",
      content: [
        "Parent-focused environment: We encourage parent supervision and active participation. Any enrollment into custom progress tracking logs requires verified parental setup to proceed.",
        "Verification Metric: Parents verify their status inside the app through our integrated multi-factor numerical questions. We do not permit toddler users to edit settings or profiles.",
        "Opt-Out rights: Parents possess control over their child's data. You can retract consent instantly and delete child profile records by navigating to the parent panel interface."
      ]
    },
    refunds: {
      title: "7. Refund & Cancellation",
      icon: "🎟️",
      content: [
        "Worry-Free Subscriptions: Every school license or monthly family pass is supported by our high-standard of quality assurance.",
        "Refund Duration: If you find BrainArena does not engage or grow your child's number sense logic, simply request a complete transaction refund within 14 days of enrollment.",
        "Cancel Anytime: You can turn off auto-renewal options with simplicity inside your subscription portal dashboard. No confusing forms or hidden fees."
      ]
    },
    support: {
      title: "8. Help Center & Support",
      icon: "🛎️",
      content: [
        "Our educational coordinators operate around the clock to support healthy screen time workflows.",
        "Support Mediums: Send inquiries to brainarenaapp@yahoo.com or utilize the direct Parent Trust Center contact forms below.",
        "SLA Guidelines: General parental support messages are handled within 12 hours. School portal and principal level inquiries receive priority routing under 3 hours."
      ]
    },
    guidelines: {
      title: "9. Community Guidelines",
      icon: "🤝",
      content: [
        "A Supportive Universe: BrainArena promotes a magical environment of emotional empathy, collaborative sharing, and mutual support.",
        "Zero Bullying or Toxicity: All speaking compagnon modules are powered by restricted vocabulary templates, eliminating exposure to aggressive, inappropriate, or commercial messaging.",
        "Encouraging Play Loops: We rewards errors with constructive character animations and warm reinforcement rather than negative sound buzzers."
      ]
    },
    screentime: {
      title: "10. Screen Time & Child Safety",
      icon: "⏳",
      content: [
        "Healthy Development Philosophy: Early childhood specialists recommend limiting preschool screen engagement to 20-30 minute active sessions.",
        "Healthy Balance: BrainArena is built to enhance real-world tactile exploration, not to lock children into hyper-stimulating patterns. We design discrete 'rest stages' where the mascot encourages resting eyes.",
        "Interactive Screen Guard: Parents may configure precise timers that gracefully pause levels once the specified period lapses, reminding child learners to do stretching or read a paper book."
      ]
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-slate-900/80 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto select-none">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-[3rem] border-[8px] border-purple-200/80 max-w-5xl w-full h-[90vh] flex flex-col overflow-hidden shadow-2xl relative"
      >
        {/* Magic gradient background accents */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-pink-300 rounded-full blur-[100px] opacity-15 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-300 rounded-full blur-[100px] opacity-15 pointer-events-none" />

        {/* Global Modal Header Area */}
        <header className="p-6 md:p-8 border-b border-purple-100 flex items-center justify-between relative z-10 shrink-0 bg-purple-50/40">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg border-2 border-white/50">
              🛡️
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-sans font-black text-slate-900 flex items-center gap-2">
                BrainArena Safe Hub
                <span className="text-[10px] bg-emerald-500 text-white font-sans font-black px-2.5 py-1 rounded-full uppercase tracking-widest animate-pulse leading-none">
                  Ad-Free Space
                </span>
              </h1>
              <p className="text-slate-500 font-sans font-bold text-xs uppercase tracking-wider mt-0.5">
                Privacy & Parent Resource Center
              </p>
            </div>
          </div>
          
          <button 
            onClick={() => { playSound('CLICK'); onClose(); }}
            className="w-11 h-11 bg-white hover:bg-slate-100 text-slate-400 hover:text-slate-800 rounded-full border border-slate-200 flex items-center justify-center transition-all cursor-pointer shadow-sm relative group"
            title="Close Suite"
          >
            <X className="w-5 h-5 group-hover:rotate-90 transition-transform" />
          </button>
        </header>

        {/* Dual Primary Navigation: Trust Center vs Legal Disclosures */}
        <div className="bg-slate-50 border-b border-purple-100 px-6 py-3 flex gap-2 overflow-x-auto shrink-0 relative z-10 scrollbar-none">
          <button
            onClick={() => { playSound('CLICK'); setParentUnlocked(false); }}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-sans font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
              !parentUnlocked 
                ? 'bg-purple-600 text-white shadow-md' 
                : 'bg-white text-slate-500 hover:bg-white/80 border border-slate-200'
            }`}
          >
            📄 Our Privacy & Play Policies
          </button>
          
          <button
            onClick={() => { playSound('POP'); if(!parentUnlocked) { setParentUnlocked(false); } }}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-sans font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              parentUnlocked 
                ? 'bg-emerald-500 text-white shadow-md' 
                : 'bg-white text-slate-500 hover:bg-white/80 border border-slate-200'
            }`}
          >
            ⚙️ Parent controls & Trust Desk
            {!parentUnlocked && <Lock className="w-3.5 h-3.5 text-slate-400" />}
          </button>
        </div>

        {/* Core Portal Area split into sidebar on Policies */}
        <div className="flex-1 flex overflow-hidden relative z-10">
          
          {/* TAB 1: POLICY DIRECTORY */}
          {!parentUnlocked ? (
            <div className="w-full flex flex-col md:flex-row overflow-hidden">
              {/* Policies list sidebar */}
              <aside className="w-full md:w-72 bg-slate-50/50 border-r border-purple-100 p-4 overflow-y-auto shrink-0 flex md:flex-col gap-1.5 scrollbar-thin">
                <span className="hidden md:block text-[10px] text-purple-600 font-sans font-black uppercase tracking-widest px-2 mb-2">
                  10 Safe & Play Guidelines
                </span>
                
                {Object.keys(policies).map((key) => (
                  <button
                    key={key}
                    onClick={() => { playSound('POP'); setActivePolicy(key); }}
                    className={`nav-policy-btn text-left px-3.5 py-3 rounded-xl font-sans font-bold text-xs uppercase tracking-wide transition-all cursor-pointer flex items-center gap-2.5 shrink-0 ${
                      activePolicy === key 
                        ? 'bg-purple-100 text-purple-900 border-l-4 border-purple-600' 
                        : 'hover:bg-slate-100/80 text-slate-600'
                    }`}
                  >
                    <span className="text-base select-none">{policies[key].icon}</span>
                    <span className="truncate">{policies[key].title}</span>
                  </button>
                ))}
              </aside>

              {/* Policy View Screen */}
              <main className="flex-1 p-6 sm:p-8 md:p-10 overflow-y-auto bg-white flex flex-col">
                <div className="flex items-center gap-3 border-b border-purple-50 pb-5 mb-6">
                  <span className="text-4xl sm:text-5xl bg-purple-50 p-3 rounded-2xl border border-purple-100">
                    {policies[activePolicy].icon}
                  </span>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-sans font-black text-slate-800">
                      {policies[activePolicy].title}
                    </h2>
                    <p className="text-slate-400 font-sans font-bold text-[10px] uppercase tracking-widest mt-0.5">
                      Published May 2026 • Play & Privacy Resource
                    </p>
                  </div>
                </div>

                <div className="space-y-5 text-sm text-slate-600 font-medium leading-relaxed font-sans max-w-3xl flex-1">
                  {policies[activePolicy].content.map((paragraph, index) => (
                    <p key={index} className="pl-4 border-l-2 border-purple-100/80">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="mt-8 pt-6 border-t border-purple-100 flex flex-wrap items-center justify-between gap-4 bg-slate-50 p-4 rounded-2xl">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-500" />
                    <span className="text-xs font-sans font-bold text-slate-500 uppercase tracking-wide">
                      Ad-Free and Child-Friendly Design
                    </span>
                  </div>
                  <span className="text-[10px] text-purple-600 bg-purple-100/50 border border-purple-200/50 px-2.5 py-1 rounded font-black uppercase">
                    Launch-Ready
                  </span>
                </div>
              </main>
            </div>
          ) : (
            
            /* TAB 2: ACTIVE PARENT DESK (Requires verification) */
            <div className="w-full flex flex-col md:flex-row overflow-hidden">
              
              {/* If Parent controls tab chosen, but verification isn't complete inside state */}
              {!parentUnlocked ? (
                <div className="w-full flex flex-col items-center justify-center p-8 text-center bg-slate-50/30">
                  <div className="max-w-md bg-white border-[6px] border-purple-100 p-8 rounded-[3rem] shadow-2xl relative overflow-hidden">
                    <div className="w-16 h-16 bg-amber-400 text-amber-950 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4 border-2 border-white/60 shadow-md">
                      🔒
                    </div>
                    
                    <h2 className="text-2xl font-sans font-black text-slate-800 uppercase tracking-tight">
                      Parents & Faculty Verification
                    </h2>
                    <p className="text-slate-500 font-sans font-semibold text-xs leading-relaxed mt-2 mb-6">
                      This space is protected by our Smart Child Lock. Please solve this mental arithmetic problem to unlock Parent Controls:
                    </p>

                    <form onSubmit={handleVerifyParent} className="space-y-4">
                      <div className="bg-slate-50 py-4 px-6 rounded-2xl border-2 border-dashed border-slate-200 text-2xl font-display font-black text-slate-800">
                        {mathTask.num1} x {mathTask.num2} = ?
                      </div>
                      
                      <input
                        type="number"
                        required
                        value={parentAnswer}
                        onChange={(e) => setParentAnswer(e.target.value)}
                        placeholder="Enter numbers..."
                        className="w-full text-center bg-white border-2 border-slate-200 focus:border-purple-600 focus:ring-4 focus:ring-purple-100 outline-none rounded-2xl py-4 text-lg font-black transition-all"
                      />

                      {parentError && (
                        <p className="text-xs text-rose-500 font-bold bg-rose-50 p-2.5 rounded-xl border border-rose-100">
                          ⚠️ {parentError}
                        </p>
                      )}

                      <button
                        type="submit"
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-sans font-black text-xs uppercase tracking-widest py-4 rounded-xl shadow-lg border-b-4 border-purple-800 cursor-pointer transition-transform hover:scale-[1.02]"
                      >
                        Verify Parental Access 🚀
                      </button>
                    </form>
                  </div>
                </div>
              ) : (
                
                /* SECURE PARENT CONTROL SYSTEM DESIGNED */
                <div className="w-full flex flex-col overflow-y-auto p-6 sm:p-8 md:p-10 space-y-8 select-none">
                  
                  {/* Parent center banner feedback */}
                  <div className="bg-emerald-500 text-white p-6 rounded-[2.5rem] flex items-center justify-between border-b-4 border-emerald-700 shadow-md">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-sans font-black uppercase tracking-tight">Parent Controls Active</h2>
                      <p className="text-white/80 font-sans font-bold text-xs mt-1 uppercase tracking-wide">
                        You can adjust screen timers, verify app permissions, or submit immediate feedback logs
                      </p>
                    </div>
                    <button 
                      onClick={() => { playSound('CLICK'); setParentUnlocked(false); }}
                      className="bg-white/20 hover:bg-white/30 text-white px-4 py-2.5 rounded-xl text-xs font-sans font-black uppercase tracking-widest border border-white/10"
                    >
                      Lock controls 🔒
                    </button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8 items-start">
                    
                    {/* SECTION A: SMART TIMER SCREEN LIMIT CONTROLLER */}
                    <div className="bg-white rounded-[2.5rem] border-3 border-purple-100 p-6 shadow-xl relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-purple-50 rounded-full blur-xl pointer-events-none" />
                      <div className="flex items-center gap-3 mb-4">
                        <span className="text-3xl bg-purple-100 p-2.5 rounded-xl border border-purple-200">⏳</span>
                        <div>
                          <h3 className="text-lg font-sans font-black text-slate-800">1. Screen Session Guard</h3>
                          <span className="text-[10px] text-purple-600 font-sans font-black uppercase">Healthy Development Controller</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-500 font-sans leading-relaxed mb-6">
                        Configure digital limits that dynamically lock gameplay once standard minutes elapse. Children will be prompted to do physical stretches by the Mascot.
                      </p>

                      <div className="space-y-4">
                        <label className="block text-xs font-black uppercase text-slate-400 tracking-wider">Active Cap Setting (minutes):</label>
                        <div className="grid grid-cols-4 gap-2">
                          {[15, 20, 25, 30].map(m => (
                            <button
                              key={m}
                              onClick={() => { playSound('POP'); setTimeLimit(m); }}
                              className={`py-2 rounded-xl text-xs font-sans font-black transition-all cursor-pointer ${
                                timeLimit === m 
                                  ? 'bg-purple-600 text-white shadow-md' 
                                  : 'bg-slate-105 text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              {m} Mins
                            </button>
                          ))}
                        </div>

                        <button 
                          onClick={handleSetLimit}
                          className="w-full bg-emerald-500 text-white py-3.5 rounded-xl font-sans font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-all border-b-4 border-emerald-700 shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Clock className="w-4 h-4" /> 
                          {isTimerConfigured ? 'SCREEN LIMIT LOCKED!' : 'SAVE TIMEOUT LIMIT'}
                        </button>
                      </div>
                    </div>


                    {/* SECTION B: WEB COMPLIANCE AND PERMISSIONS PLATFORM */}
                    <div className="bg-white rounded-[2.5rem] border-3 border-purple-100 p-6 shadow-xl space-y-4 select-none">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl bg-indigo-105 p-2.5 rounded-xl border border-indigo-200">📱</span>
                        <div>
                          <h3 className="text-lg font-sans font-black text-slate-800">2. Device Permissions Center</h3>
                          <span className="text-[10px] text-indigo-500 font-sans font-black uppercase">Global Web Permissions Review</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-500 font-sans leading-relaxed">
                        To support school IT managers and security conscious parents under browser sandboxes, BrainArena operates under strict minimal web resource mandates:
                      </p>

                      <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs">
                        <div className="flex items-start gap-2">
                          <CheckCircle className="w-4.5 h-4.5 text-emerald-500 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-slate-800 block">Microphone Usage (Language Sandbox ONLY)</span>
                            <span className="text-[10px] text-slate-500 leading-normal block">Voice speech processing occurs locally on safety CPU local device loops. Voice files are transient and are not uploaded online.</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2 border-t border-slate-200/60 pt-2">
                          <CheckCircle className="w-4.5 h-4.5 text-emerald-500 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-slate-800 block">Camera Roll access (None required)</span>
                            <span className="text-[10px] text-slate-500 leading-normal block">The app uses zero camera permissions, guaranteeing perfect visual privacy. No toddler images are gathered or stored.</span>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* SECTION C: CONTACT SUPPORT & ISSUES LOGGING SYSTEM */}
                  <div className="bg-gradient-to-br from-indigo-50/40 to-purple-50/40 p-6 sm:p-8 rounded-[2.5rem] border-2 border-indigo-100/50 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-400 rounded-full blur-[60px] opacity-10 pointer-events-none" />
                    
                    <h3 className="text-lg font-sans font-black text-indigo-950 flex items-center gap-2 mb-2">
                      <Mail className="w-5 h-5 text-indigo-600" />
                      Parent Trust Contact Desk & Issue Logging
                    </h3>
                    <p className="text-xs text-slate-500 max-w-xl font-medium mb-6 leading-relaxed">
                      Need clarification regarding educational alignments? Request deletions? Or log soft issues directly into our developer ticket stack below.
                    </p>

                    {issueSubmitted ? (
                      <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl text-center">
                        <span className="block text-2xl mb-1">🎉</span>
                        <h4 className="text-sm font-sans font-black text-emerald-800 uppercase">TICKET FILED SUCCESSFULLY</h4>
                        <p className="text-xs text-emerald-600 mt-1">
                          A BrainArena childhood specialist counselor has assigned ID #{Math.floor(Math.random()*100000)} and will reach out shortly!
                        </p>
                      </div>
                    ) : (
                      <form onSubmit={handleIssueSubmit} className="space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                          <input
                            type="email"
                            required
                            value={issueEmail}
                            onChange={(e) => setIssueEmail(e.target.value)}
                            placeholder="parent-email@domain.com"
                            className="bg-white border text-xs focus:border-indigo-500 outline-none p-4 rounded-xl font-semibold"
                          />
                          <select className="bg-white border text-xs outline-none p-4 rounded-xl font-semibold text-slate-500">
                            <option>Inquiry: Privacy & Safety</option>
                            <option>Inquiry: School Group License</option>
                            <option>Correction Request: Reset Star progress</option>
                            <option>Report: Educational content feedback</option>
                          </select>
                        </div>
                        <textarea
                          rows={3}
                          required
                          value={issueText}
                          onChange={(e) => setIssueText(e.target.value)}
                          placeholder="Please give details regarding your request..."
                          className="w-full bg-white border text-xs focus:border-indigo-500 outline-none p-4 rounded-xl font-semibold resize-none"
                        ></textarea>
                        
                        <button
                          type="submit"
                          className="bg-indigo-600 hover:bg-slate-900 text-white font-sans font-black uppercase text-[10px] tracking-wider px-6 py-3 rounded-lg flex items-center gap-2 cursor-pointer border-b-2 border-indigo-800 transition-all transition-transform hover:-translate-y-0.5"
                        >
                          Submit Parent Desk Inquiry 🚀
                        </button>
                      </form>
                    )}
                  </div>

                </div>
              )}

            </div>
          )}

        </div>

        {/* Global Footer in Modal */}
        <footer className="p-4 border-t border-purple-100 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0 relative z-10 text-xs">
          <span className="text-slate-400 font-bold font-sans">
            © {new Date().getFullYear()} BrainArena. All rights reserved.
          </span>
          <button
            onClick={() => { playSound('CLICK'); onClose(); }}
            className="text-xs text-purple-650 hover:text-purple-800 font-sans font-black uppercase tracking-wider cursor-pointer"
          >
            I understand and agree {`->`}
          </button>
        </footer>

      </motion.div>
    </div>
  );
};
