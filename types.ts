
export enum MessageLayer {
  SUMMARY = 'SUMMARY',
  ANNOTATED = 'ANNOTATED',
  RAW = 'RAW'
}

export interface ActionItem {
  id: string;
  description: string;
  status: 'open' | 'completed';
  priority: 'high' | 'medium' | 'low';
  timestamp?: string; // e.g. "0:12"
}

export interface InsightEvidence {
  timestamp?: string; // e.g. "0:02"
  quote: string;
}

export interface CommunicationInsight {
  id: string;
  category: 'CLARITY' | 'CONCISENESS' | 'CONFIDENCE' | 'TONE';
  title: string;
  confidence: 'Low' | 'Medium' | 'High';
  description: string;
  evidence: InsightEvidence[];
  suggestion: string;
}

export interface Interpretation {
  summary: string;
  intent: string;
  tone: string;
  intonation: string; 
  sarcasmDetected: boolean;
  annotatedContent: string; 
  actionItems: ActionItem[];
  verbatimTranscript: string;
  tips: string[]; 
  communicationInsights?: CommunicationInsight[]; 
}

export interface Message {
  id: string;
  timestamp: number;
  senderName: string; 
  recipientName?: string; 
  audioUrl: string; 
  interpretation?: Interpretation;
  isProcessing: boolean;
  durationSec: number;
}
