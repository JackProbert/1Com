
import React from 'react';
import { CommunicationInsight } from '../types';
// Added Lightbulb to the imports to fix the "Cannot find name 'Lightbulb'" error.
import { Brain, Scissors, ShieldAlert, Play, Info, Lightbulb } from 'lucide-react';

interface InsightCardProps {
  insight: CommunicationInsight;
  onPlayAtTimestamp?: (timestamp: string) => void;
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'CLARITY': return <Brain className="text-purple-500" size={18} />;
    case 'CONCISENESS': return <Scissors className="text-pink-500" size={18} />;
    case 'CONFIDENCE': return <ShieldAlert className="text-orange-500" size={18} />;
    default: return <Info className="text-blue-500" size={18} />;
  }
};

const getCategoryStyles = (category: string) => {
  switch (category) {
    case 'CLARITY': return 'bg-purple-50 text-purple-600 border-purple-100';
    case 'CONCISENESS': return 'bg-pink-50 text-pink-600 border-pink-100';
    case 'CONFIDENCE': return 'bg-orange-50 text-orange-600 border-orange-100';
    default: return 'bg-blue-50 text-blue-600 border-blue-100';
  }
};

const InsightCard: React.FC<InsightCardProps> = ({ insight, onPlayAtTimestamp }) => {
  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden animate-in fade-in duration-300">
      <div className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={`p-1.5 rounded-lg bg-opacity-10 ${getCategoryStyles(insight.category)}`}>
              {getCategoryIcon(insight.category)}
            </div>
            <div>
              <span className={`text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded border ${getCategoryStyles(insight.category)}`}>
                {insight.category}
              </span>
              <h3 className="text-sm font-bold text-stone-900 mt-0.5">{insight.title}</h3>
            </div>
          </div>
        </div>

        <p className="text-stone-600 text-xs leading-relaxed mb-4">
          {insight.description}
        </p>

        {insight.evidence.length > 0 && (
          <div className="bg-stone-50 rounded-xl p-4 mb-4 border border-stone-100">
            <div className="space-y-3">
              {insight.evidence.map((ev, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <button 
                    onClick={() => onPlayAtTimestamp?.(ev.timestamp || '0:00')}
                    className="mt-0.5 w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 hover:bg-blue-200 transition-colors shrink-0"
                  >
                    <Play size={10} fill="currentColor" />
                  </button>
                  <div className="flex-1">
                    {ev.timestamp && (
                      <span className="text-[9px] font-mono text-stone-400 block mb-0.5">{ev.timestamp}</span>
                    )}
                    <p className="text-xs text-stone-500 italic leading-snug">
                      "{ev.quote}"
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-stone-100 flex gap-2">
          <div className="shrink-0 mt-0.5"><Lightbulb size={12} className="text-blue-500" /></div>
          <p className="text-[11px] text-stone-800 font-medium leading-relaxed">
            {insight.suggestion}
          </p>
        </div>
      </div>
    </div>
  );
};

export default InsightCard;
