
import React, { useState, useRef, useCallback } from 'react';
import { Mic, Square, Loader2, X } from 'lucide-react';

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob, duration: number) => void;
  isProcessing: boolean;
}

const AudioRecorder: React.FC<AudioRecorderProps> = ({ onRecordingComplete, isProcessing }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        // Only trigger completion if we didn't manually cancel
        if (chunksRef.current.length > 0) {
          const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
          onRecordingComplete(blob, recordingTime);
        }
        stream.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone. Please allow permissions.");
    }
  }, [onRecordingComplete, recordingTime]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  }, [isRecording]);

  const cancelRecording = useCallback(() => {
    if (isRecording) {
      if (window.confirm("Discard this recording?")) {
        setIsRecording(false);
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        // Clear chunks so onstop doesn't trigger completion
        chunksRef.current = [];
        if (mediaRecorderRef.current) {
          mediaRecorderRef.current.stop();
        }
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }
        setRecordingTime(0);
      }
    }
  }, [isRecording]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-8">
      <div className={`text-5xl font-extralight tracking-[0.2em] transition-colors duration-300 ${isRecording ? 'text-red-500' : 'text-stone-300'}`}>
        {formatTime(recordingTime)}
      </div>

      <div className="relative flex items-center justify-center gap-6">
        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={isProcessing}
          className={`
            relative w-32 h-32 rounded-full flex items-center justify-center transition-all duration-300
            shadow-[0_20px_50px_rgba(0,0,0,0.1)]
            ${isProcessing ? 'bg-stone-100 cursor-not-allowed' : ''}
            ${!isProcessing && !isRecording ? 'bg-stone-900 hover:bg-stone-800 hover:scale-105 active:scale-95' : ''}
            ${isRecording ? 'bg-red-500 animate-pulse scale-110 shadow-red-100 shadow-[0_20px_80px_rgba(239,68,68,0.2)]' : ''}
          `}
        >
          {isProcessing ? (
            <Loader2 className="w-10 h-10 text-stone-400 animate-spin" />
          ) : isRecording ? (
            <Square className="w-10 h-10 text-white fill-current" />
          ) : (
            <Mic className="w-10 h-10 text-white" />
          )}
        </button>

        {isRecording && (
          <button
            onClick={cancelRecording}
            className="w-12 h-12 bg-stone-100 text-stone-400 rounded-full flex items-center justify-center hover:bg-stone-200 hover:text-stone-900 transition-all animate-in fade-in slide-in-from-left-4 duration-300"
            title="Cancel Recording"
          >
            <X size={24} />
          </button>
        )}
      </div>

      <div className="h-8 flex items-center">
        {isRecording && (
          <div className="flex gap-1 items-center">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>
            <span className="text-xs font-bold text-red-500 uppercase tracking-widest ml-1">Live Capture</span>
          </div>
        )}
        {!isRecording && !isProcessing && (
           <p className="text-stone-400 text-xs font-bold uppercase tracking-widest">Hold to speak or tap</p>
        )}
      </div>
    </div>
  );
};

export default AudioRecorder;
