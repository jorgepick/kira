import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Loader2, Baby } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob) => void;
  isAnalyzing: boolean;
}

export const AudioRecorder: React.FC<AudioRecorderProps> = ({ onRecordingComplete, isAnalyzing }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        onRecordingComplete(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setDuration(0);
      timerRef.current = window.setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Por favor, permite el acceso al micrófono para grabar el llanto.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) window.clearInterval(timerRef.current);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 space-y-4">
      <AnimatePresence mode="wait">
        {!isRecording && !isAnalyzing ? (
          <motion.button
            key="start"
            id="start-recording-btn"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={startRecording}
            className="w-24 h-24 rounded-full bg-orange-50 flex items-center justify-center shadow-lg hover:bg-orange-100 transition-colors group relative border border-orange-100"
          >
            <div className="absolute inset-0 rounded-full border-2 border-orange-200 animate-ping opacity-20 pointer-events-none" />
            <Mic size={36} className="text-orange-800 group-hover:scale-110 transition-transform" />
          </motion.button>
        ) : isRecording ? (
          <motion.button
            key="stop"
            id="stop-recording-btn"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={stopRecording}
            className="w-24 h-24 rounded-full bg-orange-800 flex items-center justify-center shadow-lg hover:bg-orange-900 transition-colors"
          >
            <Square size={32} className="text-white fill-white" />
          </motion.button>
        ) : (
          <motion.div
            key="analyzing"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-24 h-24 rounded-full bg-amber-50 flex items-center justify-center shadow-lg border border-amber-100"
          >
            <Loader2 size={36} className="text-amber-600 animate-spin" />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="text-center space-y-1">
        <h3 className="text-lg font-bold text-stone-800">
          {isRecording ? "Escuchando..." : isAnalyzing ? "Traduciendo..." : "Toca para Traducir"}
        </h3>
        <p className="text-stone-500 text-[10px] max-w-[180px] mx-auto font-medium uppercase tracking-wider">
          {isRecording 
            ? `Grabando: ${formatDuration(duration)}`
            : isAnalyzing 
              ? "Analizando patrones acústicos..."
              : "Acerca el móvil al bebé"}
        </p>
      </div>

      {isRecording && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex space-x-1.5"
        >
          {[1, 2, 3, 4, 5].map(i => (
            <motion.div
              key={i}
              animate={{ height: [8, 16, 8] }}
              transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
              className="w-1.5 bg-orange-700 rounded-full"
            />
          ))}
        </motion.div>
      )}
    </div>
  );
};
