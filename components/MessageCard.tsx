
import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';
import { 
  Play, Pause, ChevronDown, ChevronUp, Activity, MessageSquare, 
  AlignLeft, Lightbulb, Zap, Trash2 
} from 'lucide-react';
import InsightCard from './InsightCard';
import AnnotatedContent from './AnnotatedContent';

interface MessageCardProps {
  message: Message;
  onToggleAction?: (actionId: string) => void;
  onDelete?: (id: string) => void;
  onDeleteAction?: (actionId: string) => void;
}

const getToneEmoji = (tone: string) => {
  const t = tone.toLowerCase();
  if (t.includes('urgent') || t.includes('fast') || t.includes('rush')) return '⚡';
  if (t.includes('calm') || t.includes('relax') || t.includes('chill')) return '🍃';
  if (t.includes('frustrate') || t.includes('angry') || t.includes('annoy')) return '😤';
  if (t.includes('happy') || t.includes('excited') || t.includes('support')) return '✨';
  if (t.includes('detailed') || t.includes('constructive') || t.includes('focus')) return '🔍';
  return '💬';
};

const getToneColorClass = (tone: string) => {
  const t = tone.toLowerCase();
  if (t.includes('urgent') || t.includes('frustrate')) return 'bg-red-50 text-red-600 border-red-100';
  if (t.includes('happy') || t.includes('support')) return 'bg-emerald-50 text-emerald-600 border-emerald-100';
  if (t.includes('calm')) return 'bg-blue-50 text-blue-600 border-blue-100';
  return 'bg-stone-50 text-stone-500 border-stone-100';
};

const getActionPriorityStyles = (priority: string) => {
  switch (priority) {
    case 'high': return 'bg-red-50 border-red-100 text-red-900';
    case 'medium': return 'bg-orange-50 border-orange-100 text-orange-900';
    default: return 'bg-stone-50 border-stone-100 text-stone-900';
  }
};

const parseTimestampToSeconds = (ts: string): number => {
  const cleanTs = ts.replace(/[\[\]]/g, '');
  const parts = cleanTs.split(':').map(Number);
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
};

const formatTime = (seconds: number) => {
  if (isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const MessageCard: React.FC<MessageCardProps> = ({ message, onDelete, onDeleteAction }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [activeView, setActiveView] = useState<'interpretation' | 'insights'>('interpretation');
  const [showTranscript, setShowTranscript] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration);
    const handleEnded = () => { setIsPlaying(false); setCurrentTime(0); };
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const toggleAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!audioRef.current) return;
    if (isPlaying) audioRef.current.pause(); else audioRef.current.play();
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) audioRef.current.currentTime = time;
  };

  const handlePlayAtTimestamp = (ts: string) => {
    if (!audioRef.current) return;
    const seconds = parseTimestampToSeconds(ts);
    audioRef.current.currentTime = seconds;
    audioRef.current.play();
    setIsPlaying(true);
    setIsExpanded(true);
  };

  const handleDeleteSelf = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onDelete) onDelete(message.id);
  };

  const handleDeleteItem = (e: React.MouseEvent, actionId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (onDeleteAction) onDeleteAction(actionId);
  };

  if (!message.interpretation) return null;
  const { interpretation } = message;

  const isSentByMe = message.senderName === "You (Sender)";
  const displayName = isSentByMe && message.recipientName 
    ? `To: ${message.recipientName}` 
    : message.senderName;

  return (
    <div className="w-full bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden mb-4 transition-all hover:border-stone-300">
      <div className="p-5 flex items-start gap-4 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="shrink-0 pt-1">
          <button onClick={toggleAudio} className="w-12 h-12 bg-stone-900 rounded-full flex items-center justify-center text-white hover:bg-stone-700 active:scale-95 shadow-md">
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} className="ml-1" fill="currentColor" />}
          </button>
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`font-bold text-sm ${isSentByMe ? 'text-stone-500' : 'text-stone-900'}`}>{displayName}</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getToneColorClass(interpretation.tone)}`}>
                {getToneEmoji(interpretation.tone)} {interpretation.tone}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex bg-stone-100 rounded-lg p-0.5 border border-stone-200" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => { setActiveView('interpretation'); setIsExpanded(true); }} className={`px-3 py-1 rounded-md text-[9px] font-bold uppercase tracking-tight transition-all ${activeView === 'interpretation' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}>Interpretation</button>
                <button onClick={() => { setActiveView('insights'); setIsExpanded(true); }} className={`px-3 py-1 rounded-md text-[9px] font-bold uppercase tracking-tight transition-all ${activeView === 'insights' ? 'bg-white text-blue-600 shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}>Insights</button>
              </div>
              
              <div className="flex items-center gap-1 ml-2">
                {onDelete && (
                  <button 
                    onClick={handleDeleteSelf} 
                    className="p-1.5 text-stone-300 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
                    title="Delete Message"
                  >
                    <Trash2 size={16} className="pointer-events-none" />
                  </button>
                )}
                <button className="p-1 text-stone-400 hover:text-stone-900 transition-colors">{isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}</button>
              </div>
            </div>
          </div>
          <p className="text-stone-900 text-lg font-bold leading-tight tracking-tight mb-3">{interpretation.summary}</p>
          <div className="flex items-center gap-3 w-full" onClick={(e) => e.stopPropagation()}>
            <span className="text-[10px] font-mono text-stone-400 w-8 text-right">{formatTime(currentTime)}</span>
            <input type="range" min="0" max={duration || 0} step="0.01" value={currentTime} onChange={handleSeek} className="w-full h-1 bg-stone-100 rounded-full appearance-none cursor-pointer accent-stone-900" />
            <span className="text-[10px] font-mono text-stone-400 w-8">{formatTime(duration || message.durationSec)}</span>
          </div>
        </div>
        <audio ref={audioRef} src={message.audioUrl} className="hidden" />
      </div>

      {isExpanded && (
        <div className="px-6 pb-6 pt-2 border-t border-stone-100 animate-in slide-in-from-top-2 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
            <div className="space-y-6">
              {activeView === 'insights' ? (
                 <section className="animate-in fade-in slide-in-from-left-4 duration-300">
                    <div className="flex items-center gap-2 text-blue-600 mb-4"><Zap size={14} /><h3 className="text-[10px] font-bold tracking-widest uppercase">Communication Coaching</h3></div>
                    <div className="space-y-4">{interpretation.communicationInsights?.map(insight => <InsightCard key={insight.id} insight={insight} onPlayAtTimestamp={handlePlayAtTimestamp} />)}</div>
                 </section>
              ) : (
                <section className="animate-in fade-in slide-in-from-left-4 duration-300">
                  <div className="flex items-center gap-2 mb-3 text-stone-400"><MessageSquare size={14} /><h3 className="text-[10px] font-bold tracking-widest uppercase">Annotated Report</h3></div>
                  <AnnotatedContent content={interpretation.annotatedContent} onPlayAtTimestamp={handlePlayAtTimestamp} />
                </section>
              )}
            </div>

            <div className="space-y-4">
              <section className="bg-white rounded-xl border border-stone-100 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4 border-b border-stone-50 pb-2">
                  <div className="flex items-center gap-2 text-stone-400"><Activity size={14} /><h3 className="text-[10px] font-bold tracking-widest uppercase">Key Actions</h3></div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-500" /><span className="text-[8px] font-bold text-stone-400 uppercase">High</span></div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-orange-500" /><span className="text-[8px] font-bold text-stone-400 uppercase">Med</span></div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-stone-300" /><span className="text-[8px] font-bold text-stone-400 uppercase">Low</span></div>
                  </div>
                </div>
                <ul className="space-y-3">
                  {interpretation.actionItems.map(item => (
                    <li key={item.id} className={`flex items-center gap-3 text-base font-bold p-4 rounded-xl border ${getActionPriorityStyles(item.priority)} hover:shadow-md transition-shadow group/action`}>
                      {item.timestamp ? (
                        <span 
                          onClick={(e) => { e.stopPropagation(); handlePlayAtTimestamp(item.timestamp!); }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-blue-100 text-blue-600 font-mono text-[11px] font-bold cursor-pointer hover:bg-blue-200 transition-colors shadow-sm ring-1 ring-blue-200/50 shrink-0"
                          title={`Play segment: ${item.timestamp}`}
                        >
                          <Play size={10} fill="currentColor" /> {item.timestamp}
                        </span>
                      ) : (
                        <div className={`w-3 h-3 rounded-full shrink-0 ${item.priority === 'high' ? 'bg-red-500' : item.priority === 'medium' ? 'bg-orange-500' : 'bg-stone-300'}`} />
                      )}
                      <span className="flex-1">{item.description}</span>
                      {onDeleteAction && (
                        <button 
                          onClick={(e) => handleDeleteItem(e, item.id)}
                          className="opacity-0 group-hover/action:opacity-100 text-stone-300 hover:text-red-500 transition-all p-1.5 rounded hover:bg-white/50"
                          title="Delete Action Item"
                        >
                          <Trash2 size={14} className="pointer-events-none" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="bg-stone-50 rounded-xl border border-stone-100 p-5">
                <div className="flex items-center gap-2 text-stone-400 mb-3"><Lightbulb size={14} /><h3 className="text-[10px] font-bold tracking-widest uppercase">Improvement Tips</h3></div>
                <ul className="space-y-2">{interpretation.tips.map((tip, idx) => <li key={idx} className="text-xs text-stone-600 flex gap-2"><div className="w-1 h-1 rounded-full bg-stone-400 mt-1.5 shrink-0" />{tip}</li>)}</ul>
              </section>

              <section className="bg-stone-50/50 rounded-xl border border-stone-100 overflow-hidden">
                <button onClick={() => setShowTranscript(!showTranscript)} className="w-full flex items-center justify-between p-4 hover:bg-stone-50 transition-colors">
                  <div className="flex items-center gap-2 text-stone-400"><AlignLeft size={14} /><h3 className="text-[10px] font-bold tracking-widest uppercase">Transcript</h3></div>
                  {showTranscript ? <ChevronUp size={16} className="text-stone-300" /> : <ChevronDown size={16} className="text-stone-300" />}
                </button>
                {showTranscript && <div className="p-5 pt-0 animate-in slide-in-from-top-1 duration-200"><div className="p-4 bg-white border border-stone-100 rounded-lg text-xs text-stone-400 italic font-mono leading-relaxed border-t">"{interpretation.verbatimTranscript}"</div></div>}
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageCard;
