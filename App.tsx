
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { HashRouter, Routes, Route, NavLink, Navigate, Link } from 'react-router-dom';
import { 
  Mic, Inbox, CheckSquare, Sparkles, Send, RotateCcw, ChevronDown, User, 
  Lightbulb, BarChart2, Calendar, ArrowRight, Play, Pause, MessageSquare, 
  Zap, Activity, Users, Filter, AlertTriangle,
  Trash2, ChevronUp, Layers, Target, TrendingUp, ShieldCheck, CreditCard,
  Lock, EyeOff, Shield
} from 'lucide-react';

import AudioRecorder from './components/AudioRecorder';
import MessageCard from './components/MessageCard';
import AnnotatedContent from './components/AnnotatedContent';
import InsightCard from './components/InsightCard';
import { interpretAudio } from './services/geminiService';
import { Message, Interpretation, ActionItem } from './types';

const CONTACTS = [
  "Sarah (Design Lead)",
  "Michael (CEO)",
  "Emma (Product)",
  "David (Engineering)"
];

const FILTER_PEOPLE = ["all", ...CONTACTS, "You (Sender)"];

const getActionPriorityStyles = (priority: string) => {
  switch (priority) {
    case 'high': return 'bg-red-50 border-red-100 text-red-900';
    case 'medium': return 'bg-orange-50 border-orange-100 text-orange-900';
    default: return 'bg-stone-50 border-stone-100 text-stone-900';
  }
};

const formatTime = (seconds: number) => {
  if (isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

// --- Public Components ---

const PublicNavbar = () => (
  <header className="sticky top-0 z-50 w-full bg-stone-50/80 backdrop-blur-md border-b border-stone-100/50">
    <nav className="max-w-7xl mx-auto px-6 py-6 flex items-center">
      <Link to="/" className="flex items-center gap-3 group shrink-0">
        <div className="w-10 h-10 bg-stone-900 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
          <Sparkles size={20} className="text-white" />
        </div>
        <span className="text-2xl font-bold tracking-tight text-stone-900">1Com</span>
      </Link>
      
      <div className="hidden lg:flex items-center gap-8 ml-16">
        <NavLink to="/how-it-works" className={({ isActive }) => `text-[11px] font-bold uppercase tracking-[0.2em] transition-colors ${isActive ? 'text-stone-900' : 'text-stone-400 hover:text-stone-600'}`}>How it works</NavLink>
        <NavLink to="/use-cases" className={({ isActive }) => `text-[11px] font-bold uppercase tracking-[0.2em] transition-colors ${isActive ? 'text-stone-900' : 'text-stone-400 hover:text-stone-600'}`}>Use Cases</NavLink>
        <NavLink to="/pricing" className={({ isActive }) => `text-[11px] font-bold uppercase tracking-[0.2em] transition-colors ${isActive ? 'text-stone-900' : 'text-stone-400 hover:text-stone-600'}`}>Pricing</NavLink>
      </div>

      <Link to="/compose" className="ml-auto bg-stone-900 text-white px-8 py-3.5 rounded-full font-bold text-sm hover:bg-stone-800 transition-all shadow-md active:scale-95 whitespace-nowrap">
        Launch App
      </Link>
    </nav>
  </header>
);

const PublicFooter = () => (
  <footer className="max-w-7xl mx-auto px-6 py-20 border-t border-stone-200">
    <div className="flex flex-col md:flex-row justify-between items-center gap-12">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-stone-900 rounded-xl flex items-center justify-center">
          <Sparkles size={20} className="text-white" />
        </div>
        <span className="text-2xl font-bold tracking-tight text-stone-900">1Com</span>
      </div>
      <div className="flex flex-wrap justify-center gap-8 text-[10px] font-bold text-stone-400 uppercase tracking-[0.2em]">
        <Link to="/how-it-works" className="hover:text-stone-900">How it works</Link>
        <Link to="/use-cases" className="hover:text-stone-900">Use Cases</Link>
        <Link to="/pricing" className="hover:text-stone-900">Pricing</Link>
      </div>
      <p className="text-stone-400 text-sm font-medium">© 2025 1Com. The Feedback Engine.</p>
    </div>
  </footer>
);

const PublicLayout = ({ children }: { children?: React.ReactNode }) => (
  <div className="min-h-screen bg-stone-50 flex flex-col font-sans text-stone-900">
    <PublicNavbar />
    <main className="flex-1">
      {children}
    </main>
    <PublicFooter />
  </div>
);

const LandingHome = () => (
  <div className="animate-in fade-in duration-700">
    <section className="max-w-7xl mx-auto px-6 pt-24 pb-32 text-center">
      <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-stone-200 shadow-sm mb-8">
        <Zap size={14} className="text-stone-900" />
        <span className="text-[10px] font-bold uppercase tracking-widest text-stone-500">The Feedback Loop, Redefined</span>
      </div>
      <h1 className="text-6xl md:text-8xl font-light text-stone-900 tracking-tight leading-[1.1] mb-8">
        You can't recover meaning that was never transmitted.<br />
      </h1>
      <p className="max-w-2xl mx-auto text-xl text-stone-500 font-light leading-relaxed mb-12">
        1Com captures the subtext that transcription misses. We turn voice communication into high-fidelity coaching, providing teams with the effective feedback needed to grow.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Link to="/compose" className="w-full sm:w-auto bg-stone-900 text-white px-10 py-5 rounded-2xl font-bold text-lg hover:bg-stone-800 transition-all shadow-xl hover:shadow-2xl active:scale-95 flex items-center justify-center gap-2">
          Try Now <ArrowRight size={20} />
        </Link>
        <Link to="/use-cases" className="w-full sm:w-auto bg-white text-stone-600 px-10 py-5 rounded-2xl font-bold text-lg border border-stone-200 hover:bg-stone-50 transition-all shadow-sm">
          Explore Use Cases
        </Link>
      </div>
    </section>
  </div>
);

const HowItWorks = () => (
  <div className="max-w-7xl mx-auto px-6 py-24 animate-in fade-in duration-700 space-y-32">
    {/* Core Process */}
    <section>
      <div className="text-center mb-20">
        <h2 className="text-4xl md:text-6xl font-light tracking-tight mb-6">Built for clarity, not just record-keeping.</h2>
        <p className="text-stone-500 text-lg max-w-xl mx-auto">Transcription is a storage problem. Understanding is a human problem. We bridge the gap.</p>
      </div>
      <div className="grid md:grid-cols-3 gap-12">
        <div className="p-8 bg-white border border-stone-100 rounded-[2.5rem] shadow-sm">
          <div className="w-14 h-14 bg-stone-900 rounded-2xl flex items-center justify-center mb-8"><Mic className="text-white" size={24} /></div>
          <h3 className="text-2xl font-bold mb-4">1. Capture</h3>
          <p className="text-stone-500 leading-relaxed">Speak your mind as it is. Don't worry about being perfect. We capture the tone, the emphasis, and the pauses that give words their weight.</p>
        </div>
        <div className="p-8 bg-white border border-stone-100 rounded-[2.5rem] shadow-sm">
          <div className="w-14 h-14 bg-stone-900 rounded-2xl flex items-center justify-center mb-8"><Layers className="text-white" size={24} /></div>
          <h3 className="text-2xl font-bold mb-4">2. Distill</h3>
          <p className="text-stone-500 leading-relaxed">Our AI doesn't just transcribe—it interprets. We identify action items, detect sarcasm, and summarize the intent so your team knows exactly what matters.</p>
        </div>
        <div className="p-8 bg-white border border-stone-100 rounded-[2.5rem] shadow-sm">
          <div className="w-14 h-14 bg-stone-900 rounded-2xl flex items-center justify-center mb-8"><TrendingUp className="text-white" size={24} /></div>
          <h3 className="text-2xl font-bold mb-4">3. Evolve</h3>
          <p className="text-stone-500 leading-relaxed">Receive personalized communication coaching. Learn where you're being too vague, too blunt, or where your confidence is making the biggest impact.</p>
        </div>
      </div>
    </section>

    {/* Privacy Section */}
    <section className="bg-stone-900 text-white rounded-[3.5rem] p-12 md:p-24 overflow-hidden relative">
      <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
        <Shield size={400} />
      </div>
      <div className="max-w-2xl relative z-10">
        <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full mb-8">
          <Lock size={14} className="text-stone-300" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-stone-300">Privacy by Design</span>
        </div>
        <h2 className="text-4xl md:text-6xl font-light tracking-tight mb-8">Communication is sacred.<br/>We keep it that way.</h2>
        <p className="text-stone-400 text-lg leading-relaxed mb-12">
          Your voice and your team's insights are yours alone. We never use your data to train public models, and every byte is encrypted at rest and in transit.
        </p>
        <div className="grid sm:grid-cols-2 gap-8">
          <div className="flex gap-4">
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center shrink-0"><EyeOff size={20} /></div>
            <div>
              <h4 className="font-bold mb-1">Zero Visibility</h4>
              <p className="text-xs text-stone-500 leading-relaxed">We don't "listen in." Our engine processes interpretations in secure silos that are deleted after delivery.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center shrink-0"><ShieldCheck size={20} /></div>
            <div>
              <h4 className="font-bold mb-1">End-to-End Secure</h4>
              <p className="text-xs text-stone-500 leading-relaxed">Enterprise-grade encryption ensures that your internal syncs stay internal.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
);

const UseCases = () => (
  <div className="max-w-7xl mx-auto px-6 py-24 animate-in fade-in duration-700">
    <div className="text-center mb-20">
      <h2 className="text-4xl md:text-6xl font-light tracking-tight mb-6">Built for precision communication.</h2>
      <p className="text-stone-500 text-lg max-w-xl mx-auto">Where nuance isn't just a detail—it's the core of the work.</p>
    </div>
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
      {[
        { 
          title: "Clinical Training", 
          icon: <Users />, 
          desc: "Help therapists and counselors master their craft. Capture the pauses, the shifts in tonality, and the micro-expressions that define effective therapeutic breakthroughs." 
        },
        { 
          title: "Consulting Velocity", 
          icon: <TrendingUp />, 
          desc: "Shrink the time for new associates to become billable. Distill complex client discovery calls into high-fidelity action items and strategic insights in seconds." 
        },
        { 
          title: "Inclusive Learning", 
          icon: <Lightbulb />, 
          desc: "Empower autistic and ESL students by visualizing social cues, intent, and tonal clarity. Turn communication from a barrier into a transparent, learnable skill." 
        },
        { 
          title: "Legal Integrity", 
          icon: <ShieldCheck />, 
          desc: "Capturing a deposition is about more than text. Identify evasion, hesitation, and confidence levels that are lost in raw transcriptions but critical for evidence." 
        }
      ].map((u, i) => (
        <div key={i} className="group p-8 bg-white border border-stone-100 rounded-[2rem] hover:border-stone-900 transition-all shadow-sm">
          <div className="w-10 h-10 bg-stone-100 group-hover:bg-stone-900 group-hover:text-white transition-all rounded-xl flex items-center justify-center mb-6">{u.icon}</div>
          <h3 className="text-lg font-bold mb-3">{u.title}</h3>
          <p className="text-stone-500 text-sm leading-relaxed">{u.desc}</p>
        </div>
      ))}
    </div>
  </div>
);

const Pricing = () => (
  <div className="max-w-7xl mx-auto px-6 py-24 animate-in fade-in duration-700">
    <div className="text-center mb-20">
      <h2 className="text-4xl md:text-6xl font-light tracking-tight mb-6">Fair pricing for better clarity.</h2>
      <p className="text-stone-500 text-lg max-w-xl mx-auto">Start for free, scale when you're ready to master your team's communication.</p>
    </div>
    <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
      <div className="p-10 bg-white border border-stone-100 rounded-[3rem] shadow-sm flex flex-col">
        <h3 className="text-xl font-bold mb-2">Free</h3>
        <p className="text-stone-400 text-sm mb-8">For individuals getting started.</p>
        <div className="text-4xl font-light mb-10">$0<span className="text-base text-stone-300">/mo</span></div>
        <ul className="space-y-4 mb-10 flex-1">
          <li className="flex gap-3 text-sm text-stone-600"><ShieldCheck className="text-stone-900" size={16}/> 10 interpretation / mo</li>
          <li className="flex gap-3 text-sm text-stone-600"><ShieldCheck className="text-stone-900" size={16}/> Basic action items</li>
          <li className="flex gap-3 text-sm text-stone-600"><ShieldCheck className="text-stone-900" size={16}/> Email support</li>
        </ul>
        <Link to="/compose" className="w-full py-4 text-center border border-stone-200 rounded-2xl font-bold hover:bg-stone-50 transition-all">Get Started</Link>
      </div>
      <div className="p-10 bg-stone-900 text-white rounded-[3rem] shadow-2xl scale-105 z-10 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold">Pro</h3>
          <span className="bg-white/10 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-widest">Popular</span>
        </div>
        <p className="text-stone-500 text-sm mb-8">For professionals who mean business.</p>
        <div className="text-4xl font-light mb-10">$12<span className="text-base text-stone-500">/mo</span></div>
        <ul className="space-y-4 mb-10 flex-1">
          <li className="flex gap-3 text-sm text-stone-400"><Sparkles className="text-white" size={16}/> Unlimited interpretations</li>
          <li className="flex gap-3 text-sm text-stone-400"><Sparkles className="text-white" size={16}/> Detailed coaching insights</li>
          <li className="flex gap-3 text-sm text-stone-400"><Sparkles className="text-white" size={16}/> Priority processing</li>
          <li className="flex gap-3 text-sm text-stone-400"><Sparkles className="text-white" size={16}/> History sync</li>
        </ul>
        <button className="w-full py-4 text-center bg-white text-stone-900 rounded-2xl font-bold hover:bg-stone-100 transition-all flex items-center justify-center gap-2">Upgrade Now <CreditCard size={18}/></button>
      </div>
      <div className="p-10 bg-white border border-stone-100 rounded-[3rem] shadow-sm flex flex-col">
        <h3 className="text-xl font-bold mb-2">Team</h3>
        <p className="text-stone-400 text-sm mb-8">For high-performance groups.</p>
        <div className="text-4xl font-light mb-10">$49<span className="text-base text-stone-300">/mo</span></div>
        <ul className="space-y-4 mb-10 flex-1">
          <li className="flex gap-3 text-sm text-stone-600"><ShieldCheck className="text-stone-900" size={16}/> Up to 10 seats included</li>
          <li className="flex gap-3 text-sm text-stone-600"><ShieldCheck className="text-stone-900" size={16}/> Shared action item dashboard</li>
          <li className="flex gap-3 text-sm text-stone-600"><ShieldCheck className="text-stone-900" size={16}/> SSO & Security features</li>
        </ul>
        <button className="w-full py-4 text-center border border-stone-200 rounded-2xl font-bold hover:bg-stone-50 transition-all">Contact Sales</button>
      </div>
    </div>
  </div>
);

// --- App Components ---

const FilterBar = ({ 
  senderFilter, 
  setSenderFilter, 
  dateFilter, 
  setDateFilter,
  priorityFilter,
  setPriorityFilter,
  showPriority = false
}: { 
  senderFilter: string, 
  setSenderFilter: (s: string) => void,
  dateFilter: string,
  setDateFilter: (s: string) => void,
  priorityFilter?: string,
  setPriorityFilter?: (s: string) => void,
  showPriority?: boolean
}) => (
  <div className="flex flex-wrap gap-4 items-center bg-white p-4 rounded-2xl border border-stone-200 mb-8 animate-in fade-in slide-in-from-top-2">
    <div className="flex items-center gap-2 px-3 py-1.5 bg-stone-50 rounded-lg border border-stone-100">
      <Filter size={14} className="text-stone-400" />
      <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Filters</span>
    </div>
    
    <div className="flex items-center gap-2 group min-w-[140px]">
      <Users size={14} className="text-stone-400" />
      <select 
        value={senderFilter} 
        onChange={(e) => setSenderFilter(e.target.value)}
        className="appearance-none bg-transparent text-xs font-bold text-stone-600 focus:outline-none cursor-pointer pr-4"
      >
        <option value="all">Everyone</option>
        {FILTER_PEOPLE.filter(p => p !== 'all').map(person => (
          <option key={person} value={person}>{person}</option>
        ))}
      </select>
      <ChevronDown size={12} className="text-stone-300 pointer-events-none -ml-3" />
    </div>

    <div className="flex items-center gap-2 group min-w-[140px]">
      <Calendar size={14} className="text-stone-400" />
      <select 
        value={dateFilter} 
        onChange={(e) => setDateFilter(e.target.value)}
        className="appearance-none bg-transparent text-xs font-bold text-stone-600 focus:outline-none cursor-pointer pr-4"
      >
        <option value="all">Anytime</option>
        <option value="today">Today</option>
        <option value="this-week">This Week</option>
        <option value="this-month">This Month</option>
      </select>
      <ChevronDown size={12} className="text-stone-300 pointer-events-none -ml-3" />
    </div>

    {showPriority && priorityFilter !== undefined && setPriorityFilter && (
      <div className="flex items-center gap-2 group min-w-[140px]">
        <AlertTriangle size={14} className="text-stone-400" />
        <select 
          value={priorityFilter} 
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="appearance-none bg-transparent text-xs font-bold text-stone-600 focus:outline-none cursor-pointer pr-4"
        >
          <option value="all">All Priorities</option>
          <option value="high">High Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="low">Low Priority</option>
        </select>
        <ChevronDown size={12} className="text-stone-300 pointer-events-none -ml-3" />
      </div>
    )}

    {(senderFilter !== 'all' || dateFilter !== 'all' || (showPriority && priorityFilter !== 'all')) && (
      <button 
        onClick={() => { 
          setSenderFilter('all'); 
          setDateFilter('all'); 
          if(setPriorityFilter) setPriorityFilter('all');
        }}
        className="ml-auto text-[10px] font-bold text-stone-400 hover:text-stone-900 transition-colors uppercase tracking-widest flex items-center gap-1"
      >
        <RotateCcw size={12} /> Clear
      </button>
    )}
  </div>
);

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'sample-1',
      timestamp: Date.now() - 3600000,
      senderName: "Sarah (Design Lead)",
      audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
      isProcessing: false,
      durationSec: 45,
      interpretation: {
        summary: "Landing Page Adjustments",
        intent: "Feedback",
        tone: "Constructive & Detailed",
        intonation: "Measured & Calm",
        sarcasmDetected: false,
        annotatedContent: "## Landing Page Review\n\n[0:05] Sarah shared feedback on the current build with a **measured, professional cadence**.\n\n[0:12] **Typography**: Headers feel too large on mobile. *Nuance: Sarah emphasized 'mobile' specifically.*\n\n[0:25] **Spacing**: Increase vertical padding in the hero section.\n\n[0:40] **Colors**: Secondary button contrast is off-brand.\n\n> *Summary Note: While the tone was calm, the level of detail suggests high standards.*",
        actionItems: [
          { id: 'a1', description: 'Scale mobile headers down by 15%', status: 'open', priority: 'high', timestamp: '0:12' },
          { id: 'a2', description: 'Increase hero section vertical padding', status: 'open', priority: 'medium', timestamp: '0:25' },
          { id: 'a3', description: 'Verify secondary button HEX codes', status: 'completed', priority: 'low', timestamp: '0:40' }
        ],
        verbatimTranscript: "Hey, I just took a look at the latest deployment. It's looking good, but the typography on mobile is a bit overwhelming...",
        tips: ["Consider providing a visual reference for the typography changes."],
        communicationInsights: [
          {
            id: 'ins-sarah-1',
            category: 'CLARITY',
            title: 'Actionable Feedback',
            confidence: 'High',
            description: 'Sarah provides clear, specific metrics for adjustments.',
            evidence: [{ timestamp: '0:12', quote: 'Can we scale those headers down?' }],
            suggestion: 'Continue to use specific percentages for design feedback.'
          }
        ]
      }
    }
  ]);

  const [inboxTab, setInboxTab] = useState<'received' | 'sent'>('received');
  const [senderFilter, setSenderFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [selectedRecipient, setSelectedRecipient] = useState<string>(CONTACTS[0]);
  const [latestRecording, setLatestRecording] = useState<{ blob: Blob; duration: number; url?: string } | null>(null);
  const [latestInterpretation, setLatestInterpretation] = useState<Interpretation | null>(null);
  const [isInterpreting, setIsInterpreting] = useState(false);
  const [isPreviewExpanded, setIsPreviewExpanded] = useState(false);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const [previewActiveView, setPreviewActiveView] = useState<'interpretation' | 'insights'>('interpretation');
  const [previewCurrentTime, setPreviewCurrentTime] = useState(0);
  const [previewDuration, setPreviewDuration] = useState(0);
  
  const audioPreviewRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = audioPreviewRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setPreviewCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setPreviewDuration(audio.duration);
    const handleEnded = () => { setIsPreviewPlaying(false); setPreviewCurrentTime(0); };
    
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [latestRecording?.url]);

  const handleRecordingComplete = async (blob: Blob, duration: number) => {
    setIsPreviewExpanded(false);
    const url = URL.createObjectURL(blob);
    setLatestRecording({ blob, duration, url });
    setIsInterpreting(true);
    try {
      const interpretation = await interpretAudio(blob);
      // If user cancelled while interpreting, the latestRecording will be null
      setLatestInterpretation(prev => {
        // Only update if we haven't manually nulled out state
        return interpretation;
      });
    } catch (error) {
      console.error("Processing failed", error);
      // Silently handle error if it was a manual cancellation
    } finally {
      setIsInterpreting(false);
    }
  };

  const confirmSend = () => {
    if (!latestRecording || !latestInterpretation) return;
    const newMessage: Message = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      senderName: "You (Sender)",
      recipientName: selectedRecipient,
      audioUrl: latestRecording.url || URL.createObjectURL(latestRecording.blob),
      isProcessing: false,
      durationSec: latestRecording.duration,
      interpretation: latestInterpretation
    };
    setMessages(prev => [newMessage, ...prev]);
    setLatestRecording(null);
    setLatestInterpretation(null);
    setIsPreviewExpanded(false);
    window.location.hash = '#/inbox';
  };

  const cancelRecording = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (window.confirm("Are you sure you want to discard this transmission?")) {
      setLatestRecording(null);
      setLatestInterpretation(null);
      setIsPreviewExpanded(false);
      setIsInterpreting(false);
    }
  };

  const togglePreviewAudio = () => {
    if (!audioPreviewRef.current) return;
    if (isPreviewPlaying) {
      audioPreviewRef.current.pause();
    } else {
      audioPreviewRef.current.play();
    }
    setIsPreviewPlaying(!isPreviewPlaying);
  };

  const handlePreviewSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setPreviewCurrentTime(time);
    if (audioPreviewRef.current) {
      audioPreviewRef.current.currentTime = time;
    }
  };

  const handlePlayAtTimestamp = (ts: string) => {
    if (!audioPreviewRef.current) return;
    const parts = ts.replace(/[\[\]]/g, '').split(':').map(Number);
    const seconds = parts.length === 2 ? parts[0] * 60 + parts[1] : parts[0] || 0;
    audioPreviewRef.current.currentTime = seconds;
    audioPreviewRef.current.play();
    setIsPreviewPlaying(true);
    setIsPreviewExpanded(true);
  };

  const handleDeleteMessage = (id: string) => {
    if (window.confirm("Delete this entire message and its analysis permanently?")) {
      setMessages(prev => prev.filter(m => m.id !== id));
    }
  };

  const handleDeletePreviewActionItem = (e: React.MouseEvent, actionId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm("Remove this action item from the draft?")) {
      setLatestInterpretation(prev => {
        if (!prev) return null;
        return {
          ...prev,
          actionItems: prev.actionItems.filter(item => item.id !== actionId)
        };
      });
    }
  };

  const handleDeleteActionItem = (e: React.MouseEvent | undefined, messageId: string, actionId: string) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (window.confirm("Delete this action item?")) {
      setMessages(prev => prev.map(msg => {
        if (msg.id !== messageId || !msg.interpretation) return msg;
        return {
          ...msg,
          interpretation: {
            ...msg.interpretation,
            actionItems: msg.interpretation.actionItems.filter(item => item.id !== actionId)
          }
        };
      }));
    }
  };

  const toggleActionItem = (messageId: string, actionId: string) => {
    setMessages(prev => prev.map(msg => {
      if (msg.id !== messageId || !msg.interpretation) return msg;
      const updatedActionItems: ActionItem[] = msg.interpretation.actionItems.map(item => {
        if (item.id !== actionId) return item;
        return { ...item, status: (item.status === 'open' ? 'completed' : 'open') as 'open' | 'completed' };
      });
      return { ...msg, interpretation: { ...msg.interpretation, actionItems: updatedActionItems } } as Message;
    }));
  };

  const updateActionPriority = (messageId: string, actionId: string, priority: 'high' | 'medium' | 'low') => {
    setMessages(prev => prev.map(msg => {
      if (msg.id !== messageId || !msg.interpretation) return msg;
      const updatedActionItems: ActionItem[] = msg.interpretation.actionItems.map(item => {
        if (item.id !== actionId) return item;
        return { ...item, priority };
      });
      return { ...msg, interpretation: { ...msg.interpretation, actionItems: updatedActionItems } } as Message;
    }));
  };

  const filteredMessages = useMemo(() => {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    return messages.filter(msg => {
      const isSentByMe = msg.senderName === "You (Sender)";
      const tabMatch = inboxTab === 'sent' ? isSentByMe : !isSentByMe;
      if (!tabMatch) return false;
      if (senderFilter !== 'all') {
        const participantName = isSentByMe ? msg.recipientName : msg.senderName;
        if (participantName !== senderFilter) return false;
      }
      if (dateFilter !== 'all') {
        const age = now - msg.timestamp;
        if (dateFilter === 'today' && age > dayMs) return false;
        if (dateFilter === 'this-week' && age > dayMs * 7) return false;
        if (dateFilter === 'this-month' && age > dayMs * 30) return false;
      }
      return true;
    });
  }, [messages, inboxTab, senderFilter, dateFilter]);

  const sortedActionItems = useMemo(() => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    
    return messages
      .flatMap(msg => msg.interpretation?.actionItems.map(item => ({ 
        ...item, 
        messageId: msg.id, 
        sender: msg.senderName,
        timestamp: msg.timestamp 
      })) || [])
      .filter(item => {
        if (!item) return false;
        if (senderFilter !== 'all' && item.sender !== senderFilter) return false;
        if (dateFilter !== 'all') {
          const age = now - item.timestamp;
          if (dateFilter === 'today' && age > dayMs) return false;
          if (dateFilter === 'this-week' && age > dayMs * 7) return false;
          if (dateFilter === 'this-month' && age > dayMs * 30) return false;
        }
        if (priorityFilter !== 'all' && item.priority !== priorityFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'open' ? -1 : 1;
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      });
  }, [messages, senderFilter, dateFilter, priorityFilter]);

  const openActionsCount = sortedActionItems.filter(i => i.status === 'open').length;

  const Sidebar = () => (
    <aside className="w-20 md:w-64 bg-white border-r border-stone-200 flex flex-col fixed h-full z-10 shadow-sm">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-stone-900 rounded-lg flex items-center justify-center"><Sparkles size={16} className="text-white" /></div>
        <h1 className="text-xl font-bold tracking-tight hidden md:block text-stone-900">1Com</h1>
      </div>
      <nav className="flex-1 px-4 space-y-2 mt-4">
        <NavLink to="/compose" className={({ isActive }) => `flex items-center gap-3 p-3 rounded-xl transition-colors ${isActive ? 'bg-stone-100 text-stone-900 font-bold' : 'text-stone-400 hover:bg-stone-50'}`}><Mic size={20} /><span className="hidden md:block">Compose</span></NavLink>
        <NavLink to="/inbox" className={({ isActive }) => `flex items-center gap-3 p-3 rounded-xl transition-colors ${isActive ? 'bg-stone-100 text-stone-900 font-bold' : 'text-stone-400 hover:bg-stone-50'}`}><Inbox size={20} /><span className="hidden md:block">Messages</span>{messages.length > 0 && <span className="ml-auto text-[10px] font-bold bg-stone-200 px-2 py-0.5 rounded-full hidden md:block">{messages.length}</span>}</NavLink>
        <NavLink to="/actions" className={({ isActive }) => `flex items-center gap-3 p-3 rounded-xl transition-colors ${isActive ? 'bg-stone-100 text-stone-900 font-bold' : 'text-stone-400 hover:bg-stone-50'}`}><CheckSquare size={20} /><span className="hidden md:block">Actions</span>{openActionsCount > 0 && <span className="ml-auto text-[10px] font-bold bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full hidden md:block">{openActionsCount}</span>}</NavLink>
      </nav>
      <div className="p-4 border-t border-stone-100"><Link to="/" className="w-full flex items-center gap-3 p-3 rounded-xl text-stone-400 hover:bg-stone-50 hover:text-stone-900 transition-colors group"><RotateCcw size={18} className="group-hover:rotate-180 transition-transform duration-500" /><span className="text-xs font-bold uppercase tracking-widest hidden md:block">Return to Website</span></Link></div>
    </aside>
  );

  return (
    <HashRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<PublicLayout><LandingHome /></PublicLayout>} />
        <Route path="/how-it-works" element={<PublicLayout><HowItWorks /></PublicLayout>} />
        <Route path="/use-cases" element={<PublicLayout><UseCases /></PublicLayout>} />
        <Route path="/pricing" element={<PublicLayout><Pricing /></PublicLayout>} />

        {/* App Routes */}
        <Route path="/compose" element={
          <div className="flex min-h-screen bg-stone-50 font-sans text-stone-900">
            <Sidebar />
            <main className="flex-1 ml-20 md:ml-64 p-6 md:p-12 max-w-4xl mx-auto w-full">
              <div className="flex flex-col items-center justify-center min-h-[80vh] animate-in fade-in duration-500">
                {!latestRecording && !isInterpreting ? (
                  <>
                    <div className="mb-12 text-center">
                        <span className="text-xs font-bold tracking-[0.2em] text-stone-400 uppercase mb-3 block">New Transmission</span>
                        <h2 className="text-5xl font-light text-stone-800 tracking-tight leading-none">Voice to Insight.</h2>
                    </div>
                    <div className="bg-white p-16 rounded-[3.5rem] shadow-2xl shadow-stone-200 border border-stone-100 w-full max-w-lg">
                        <AudioRecorder onRecordingComplete={handleRecordingComplete} isProcessing={isInterpreting} />
                    </div>
                  </>
                ) : (
                  <div className="w-full max-w-2xl bg-white rounded-[2.5rem] p-10 border border-stone-200 shadow-2xl animate-in zoom-in-95 duration-300">
                    <div className="flex items-center justify-between mb-8 pb-4 border-b border-stone-100">
                      <h3 className="text-xl font-bold text-stone-900">Interpretation Report</h3>
                      <button onClick={(e) => cancelRecording(e)} className="text-stone-400 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-50" title="Discard draft">
                        <Trash2 size={20} className="pointer-events-none" />
                      </button>
                    </div>
                    {isInterpreting ? (
                      <div className="py-20 flex flex-col items-center justify-center space-y-6">
                        <div className="w-12 h-12 border-4 border-stone-100 border-t-stone-900 rounded-full animate-spin"></div>
                        <div className="text-center">
                          <p className="text-stone-400 font-bold uppercase tracking-widest text-[10px] mb-1">Processing Nuance...</p>
                          <p className="text-stone-300 text-[10px]">Analyzing tone and structure</p>
                        </div>
                        <button 
                          onClick={(e) => cancelRecording(e)} 
                          className="text-[10px] font-bold text-stone-400 hover:text-red-500 transition-colors uppercase tracking-widest border border-stone-100 px-4 py-2 rounded-full hover:bg-red-50"
                        >
                          Cancel Processing
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-8">
                        <div className="bg-stone-50 p-6 rounded-2xl border border-stone-100 shadow-inner">
                          <div className="flex items-start gap-4">
                            <button 
                              onClick={togglePreviewAudio}
                              className="w-12 h-12 bg-stone-900 rounded-full flex items-center justify-center text-white hover:bg-stone-700 active:scale-95 shadow-md shrink-0 mt-1"
                            >
                              {isPreviewPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} className="ml-1" fill="currentColor" />}
                            </button>
                            <div className="flex-1 min-w-0 pt-1">
                              <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block mb-2">Transmission Player</label>
                              <div className="flex items-center gap-3 w-full">
                                <span className="text-[10px] font-mono text-stone-400 w-8 text-right">{formatTime(previewCurrentTime)}</span>
                                <input 
                                  type="range" 
                                  min="0" 
                                  max={previewDuration || (latestRecording?.duration || 0)} 
                                  step="0.01" 
                                  value={previewCurrentTime} 
                                  onChange={handlePreviewSeek} 
                                  className="w-full h-1 bg-stone-100 rounded-full appearance-none cursor-pointer accent-stone-900" 
                                />
                                <span className="text-[10px] font-mono text-stone-400 w-8">{formatTime(previewDuration || (latestRecording?.duration || 0))}</span>
                              </div>
                            </div>
                          </div>
                          <audio ref={audioPreviewRef} src={latestRecording?.url} onEnded={() => setIsPreviewPlaying(false)} className="hidden" />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <section><label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-3 block">Summary</label><p className="text-2xl font-bold text-stone-800 leading-tight">{latestInterpretation?.summary}</p></section>
                          <section className="bg-stone-50 p-6 rounded-2xl border border-stone-100">
                            <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-3 block">Tonal Analysis</label>
                            <div className="text-lg font-bold text-stone-900 flex items-center gap-2">
                               {latestInterpretation?.tone}
                               {latestInterpretation?.sarcasmDetected && <span className="text-[9px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">SARCASM</span>}
                            </div>
                          </section>
                        </div>

                        <button 
                          onClick={() => setIsPreviewExpanded(!isPreviewExpanded)}
                          className="w-full py-4 flex items-center justify-between px-6 bg-stone-50 hover:bg-stone-100 rounded-2xl border border-stone-200 transition-colors group"
                        >
                            <div className="flex items-center gap-3">
                              <BarChart2 className="text-stone-400 group-hover:text-stone-900 transition-colors" size={18} />
                              <span className="text-sm font-bold text-stone-600 group-hover:text-stone-900 transition-colors">Preview Full Report</span>
                            </div>
                            {isPreviewExpanded ? <ChevronUp size={20} className="text-stone-400" /> : <ChevronDown size={20} className="text-stone-400" />}
                        </button>

                        {isPreviewExpanded && latestInterpretation && (
                          <div className="space-y-8 animate-in slide-in-from-top-4 duration-300">
                            <div className="flex bg-stone-100 rounded-xl p-1 border border-stone-200 w-fit mx-auto">
                              <button 
                                onClick={() => setPreviewActiveView('interpretation')} 
                                className={`px-6 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${previewActiveView === 'interpretation' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
                              >Interpretation</button>
                              <button 
                                onClick={() => setPreviewActiveView('insights')} 
                                className={`px-6 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${previewActiveView === 'insights' ? 'bg-white text-blue-600 shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
                              >Insights</button>
                            </div>

                            {previewActiveView === 'interpretation' ? (
                              <>
                                <section>
                                  <div className="flex items-center gap-2 mb-3 text-stone-400"><MessageSquare size={14} /><h3 className="text-[10px] font-bold tracking-widest uppercase">Annotated Content</h3></div>
                                  <AnnotatedContent content={latestInterpretation.annotatedContent} onPlayAtTimestamp={handlePlayAtTimestamp} />
                                </section>

                                <section>
                                  <div className="flex items-center gap-2 text-stone-400 mb-3"><Activity size={14} /><h3 className="text-[10px] font-bold tracking-widest uppercase">Key Actions Identified</h3></div>
                                  <ul className="space-y-3">
                                    {latestInterpretation.actionItems.map(item => (
                                      <li key={item.id} className={`flex items-center gap-3 p-4 border rounded-xl text-sm font-bold group/preview-action hover:shadow-md transition-all ${getActionPriorityStyles(item.priority)}`}>
                                        {item.timestamp ? (
                                          <span 
                                            onClick={() => handlePlayAtTimestamp(item.timestamp!)}
                                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-blue-100 text-blue-600 font-mono text-[11px] font-bold cursor-pointer hover:bg-blue-200 transition-colors shadow-sm ring-1 ring-blue-200/50 shrink-0"
                                            title={`Play from ${item.timestamp}`}
                                          >
                                            <Play size={10} fill="currentColor" /> {item.timestamp}
                                          </span>
                                        ) : (
                                          <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${item.priority === 'high' ? 'bg-red-500' : item.priority === 'medium' ? 'bg-orange-500' : 'bg-stone-300'}`} />
                                        )}
                                        <span className="flex-1">{item.description}</span>
                                        <button 
                                          onClick={(e) => handleDeletePreviewActionItem(e, item.id)}
                                          className="opacity-0 group-hover/preview-action:opacity-100 p-2 text-stone-400 hover:text-red-500 transition-all rounded-lg hover:bg-white"
                                          title="Remove Action Item"
                                        >
                                          <Trash2 size={16} className="pointer-events-none" />
                                        </button>
                                      </li>
                                    ))}
                                  </ul>
                                </section>
                              </>
                            ) : (
                              <section className="animate-in fade-in slide-in-from-left-4 duration-300">
                                <div className="flex items-center gap-2 text-blue-600 mb-4"><Zap size={14} /><h3 className="text-[10px] font-bold tracking-widest uppercase">Communication Coaching</h3></div>
                                <div className="space-y-4">
                                  {latestInterpretation.communicationInsights?.map(insight => (
                                    <InsightCard key={insight.id} insight={insight} onPlayAtTimestamp={handlePlayAtTimestamp} />
                                  ))}
                                </div>
                              </section>
                            )}

                            <section>
                              <div className="flex items-center gap-2 text-stone-400 mb-3"><Lightbulb size={14} /><h3 className="text-[10px] font-bold tracking-widest uppercase">Improvement Tips</h3></div>
                              <ul className="space-y-2">
                                {latestInterpretation.tips.map((tip, idx) => (
                                  <li key={idx} className="text-xs text-stone-600 flex gap-2"><div className="w-1 h-1 rounded-full bg-stone-300 mt-1.5 shrink-0" />{tip}</li>
                                ))}
                              </ul>
                            </section>
                          </div>
                        )}

                        <section className="bg-stone-50 border border-stone-200 rounded-2xl p-6">
                            <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-3 block">Destination</label>
                            <div className="relative group">
                              <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                              <select 
                                value={selectedRecipient} 
                                onChange={(e) => setSelectedRecipient(e.target.value)} 
                                className="w-full appearance-none pl-12 pr-10 py-3 bg-white border border-stone-200 rounded-xl text-sm font-bold text-stone-700 focus:outline-none focus:border-stone-400 transition-all cursor-pointer shadow-sm"
                              >
                                {CONTACTS.map(c => <option key={c} value={c}>{c}</option>)}
                              </select>
                              <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" />
                            </div>
                        </section>

                        <div className="flex gap-4 pt-4">
                          <button onClick={confirmSend} className="flex-1 bg-stone-900 text-white font-bold py-5 px-6 rounded-2xl hover:bg-stone-800 transition-all flex items-center justify-center gap-2 shadow-xl active:scale-[0.98]">Send Analysis <Send size={18} /></button>
                          <button onClick={(e) => cancelRecording(e)} className="bg-stone-100 text-stone-600 font-bold py-5 px-8 rounded-2xl hover:bg-stone-200 transition-all">Discard</button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </main>
          </div>
        } />

        <Route path="/inbox" element={
          <div className="flex min-h-screen bg-stone-50 font-sans text-stone-900">
            <Sidebar />
            <main className="flex-1 ml-20 md:ml-64 p-6 md:p-12 max-w-4xl mx-auto w-full">
              <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                <header className="mb-4 border-b border-stone-200 pb-4">
                  <h2 className="text-3xl font-bold text-stone-900 mt-1">Inbox</h2>
                  <div className="flex gap-8 mt-4">
                    <button onClick={() => { setInboxTab('received'); setSenderFilter('all'); setDateFilter('all'); }} className={`pb-3 text-sm font-bold tracking-wide transition-all border-b-2 uppercase ${inboxTab === 'received' ? 'text-stone-900 border-stone-900' : 'text-stone-400 border-transparent'}`}>Received</button>
                    <button onClick={() => { setInboxTab('sent'); setSenderFilter('all'); setDateFilter('all'); }} className={`pb-3 text-sm font-bold tracking-wide transition-all border-b-2 uppercase ${inboxTab === 'sent' ? 'text-stone-900 border-stone-900' : 'text-stone-400 border-transparent'}`}>Sent</button>
                  </div>
                </header>
                <FilterBar senderFilter={senderFilter} setSenderFilter={setSenderFilter} dateFilter={dateFilter} setDateFilter={setDateFilter} />
                {filteredMessages.length === 0 ? <div className="text-center py-24"><Inbox className="text-stone-200 mx-auto mb-4" size={48} /><p className="text-stone-400 font-bold uppercase tracking-widest text-xs">No Messages Found</p></div> : filteredMessages.map(msg => <MessageCard key={msg.id} message={msg} onDelete={handleDeleteMessage} onDeleteAction={(actionId) => handleDeleteActionItem(undefined, msg.id, actionId)} />)}
              </div>
            </main>
          </div>
        } />

        <Route path="/actions" element={
          <div className="flex min-h-screen bg-stone-50 font-sans text-stone-900">
            <Sidebar />
            <main className="flex-1 ml-20 md:ml-64 p-6 md:p-12 max-w-4xl mx-auto w-full">
              <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                <header className="mb-4 border-b border-stone-200 pb-4"><h2 className="text-3xl font-bold text-stone-900 mt-1">Action Items</h2></header>
                <FilterBar 
                  senderFilter={senderFilter} 
                  setSenderFilter={setSenderFilter} 
                  dateFilter={dateFilter} 
                  setDateFilter={setDateFilter} 
                  priorityFilter={priorityFilter}
                  setPriorityFilter={setPriorityFilter}
                  showPriority={true}
                />
                <div className="grid gap-4">
                  {sortedActionItems.length === 0 ? <div className="text-center py-24"><p className="text-stone-400 font-bold uppercase tracking-widest text-xs">No Items Found</p></div> : sortedActionItems.map(item => (
                    <div key={`${item.messageId}-${item.id}`} className={`p-6 bg-white rounded-2xl border flex items-start gap-4 transition-all ${item.status === 'completed' ? 'opacity-50 border-stone-100 bg-stone-50' : 'border-stone-200 shadow-sm'}`}>
                       <button onClick={() => toggleActionItem(item.messageId!, item.id)} className={`mt-0.5 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-colors shrink-0 ${item.status === 'completed' ? 'bg-stone-900 border-stone-900' : 'border-stone-200 hover:border-stone-400'}`}>{item.status === 'completed' && <div className="w-2 h-2 bg-white rounded-full" />}</button>
                       <div className="flex-1">
                          <div className="flex items-center justify-between gap-4 mb-1">
                            <p className={`text-lg font-bold leading-tight ${item.status === 'completed' ? 'text-stone-400 line-through' : 'text-stone-800'}`}>{item.description}</p>
                            <button 
                              onClick={(e) => handleDeleteActionItem(e, item.messageId!, item.id)}
                              className="text-stone-300 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-50"
                              title="Delete Action Item"
                            >
                              <Trash2 size={18} className="pointer-events-none" />
                            </button>
                          </div>
                          <div className="flex items-center gap-4 mt-3">
                              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">From {item.sender}</span>
                              <Link 
                                to="/inbox" 
                                className="text-[10px] font-bold text-blue-500 hover:text-blue-600 transition-colors uppercase tracking-widest flex items-center gap-1"
                              >
                                <MessageSquare size={10} /> View Source
                              </Link>
                              <div className="flex-1" />
                              <select value={item.priority} onChange={(e) => updateActionPriority(item.messageId!, item.id, e.target.value as any)} className={`appearance-none text-[9px] font-bold px-3 py-1 rounded-full border cursor-pointer uppercase ${item.priority === 'high' ? 'text-red-600 bg-red-50 border-red-100' : item.priority === 'medium' ? 'text-orange-600 bg-orange-50 border-orange-100' : 'text-stone-600 bg-stone-100 border-stone-200'}`}><option value="low">LOW</option><option value="medium">MEDIUM</option><option value="high">HIGH</option></select>
                          </div>
                       </div>
                    </div>
                  ))}
                </div>
              </div>
            </main>
          </div>
        } />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </HashRouter>
  );
};

export default App;
