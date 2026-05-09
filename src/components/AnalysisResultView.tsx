import React from 'react';
import { CheckCircle2, Lightbulb, Heart, Info, RefreshCw, MapPin, Clock, Baby } from 'lucide-react';
import { motion } from 'motion/react';
import { AnalysisResult } from '../services/geminiService';

interface AnalysisResultViewProps {
  result: AnalysisResult;
  onReset: () => void;
}

export const AnalysisResultView: React.FC<AnalysisResultViewProps> = ({ result, onReset }) => {
  const needsPediatrician = result.translation.toLowerCase().includes('pediatra') || 
                           result.message.toLowerCase().includes('pediatra') ||
                           result.actions.some(a => a.toLowerCase().includes('pediatra'));

  const handleScheduleReminder = () => {
    if (result.suggestedReminder) {
      window.dispatchEvent(new CustomEvent('add-kira-reminder', { 
        detail: result.suggestedReminder 
      }));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full flex flex-col space-y-3 pb-2"
    >
      {/* Consolidated Results Card */}
      <div className="bg-white/80 backdrop-blur-xl border border-stone-100 rounded-[2rem] shadow-sm overflow-hidden">
        {/* Translation Header */}
        <div className="bg-orange-50/30 p-4 border-b border-orange-100/50">
          <div className="flex items-center space-x-3">
            <div className="bg-white p-2 rounded-xl shadow-sm">
              <Baby className="text-orange-800" size={18} />
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-widest font-black text-orange-800/40">Traducción</p>
              <h2 className="text-lg font-serif font-black text-stone-800 leading-tight">{result.translation}</h2>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Why */}
          <div className="flex items-start space-x-3">
            <CheckCircle2 className="text-amber-600 shrink-0 mt-0.5" size={16} />
            <p className="text-xs text-stone-600 italic leading-relaxed">"{result.reason}"</p>
          </div>

          {/* Actions */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Lightbulb className="text-emerald-600" size={14} />
              <p className="text-[10px] font-black uppercase text-stone-400 tracking-widest">Consejos</p>
            </div>
            <div className="grid grid-cols-1 gap-1.5 pl-5">
              {result.actions.slice(0, 3).map((action, index) => (
                <div key={index} className="relative text-[11px] text-stone-700 font-medium">
                  <div className="absolute left-[-12px] top-1.5 w-1 h-1 rounded-full bg-emerald-500" />
                  {action}
                </div>
              ))}
            </div>
          </div>

          {/* Suggested Reminder */}
          {result.suggestedReminder && (
            <div className="bg-orange-50/50 p-3 rounded-2xl border border-orange-100/50 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="text-orange-800" size={14} />
                <span className="text-[10px] font-bold text-stone-700">Programar: {result.suggestedReminder.label}</span>
              </div>
              <button 
                onClick={handleScheduleReminder}
                className="bg-white px-3 py-1.5 rounded-lg text-[10px] font-black text-orange-800 border border-orange-200 shadow-sm transition-colors active:bg-orange-50"
              >
                RECORDAR
              </button>
            </div>
          )}

          {/* Calma Message */}
          <div className="bg-stone-50 p-3 rounded-2xl flex items-start space-x-3 border border-stone-100">
            <Heart className="text-orange-800/40 fill-orange-800/40 shrink-0 mt-0.5" size={14} />
            <p className="text-[11px] text-stone-500 italic leading-snug">{result.message}</p>
          </div>
        </div>
      </div>

      {/* Pediatrician Alert if needed */}
      {needsPediatrician && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-red-50 border border-red-100 rounded-2xl p-3"
        >
          <a 
            href="https://www.google.com/maps/search/pediatras+cerca+de+mi/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center justify-center space-x-2 bg-red-600 text-white py-3 px-4 rounded-xl font-bold text-xs shadow-md shadow-red-200 transition-transform active:scale-[0.98]"
          >
            <MapPin size={16} />
            <span>Buscar Pediatras Cercanos</span>
          </a>
        </motion.div>
      )}

      <div className="flex justify-center flex-col items-center">
        <button
          onClick={onReset}
          className="flex items-center space-x-2 text-orange-800 font-bold hover:text-orange-900 py-1 px-4 text-xs tracking-wider"
        >
          <RefreshCw size={14} />
          <span>REPETIR ANÁLISIS</span>
        </button>
        <p className="text-[7px] text-stone-300 font-bold mt-1 uppercase tracking-widest">
          No sustituye consejo médico
        </p>
      </div>
    </motion.div>
  );
};
