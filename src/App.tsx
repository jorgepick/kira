/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Baby, Info, ShieldCheck } from 'lucide-react';
import { AudioRecorder } from './components/AudioRecorder';
import { AnalysisResultView } from './components/AnalysisResultView';
import { ReminderSystem } from './components/ReminderSystem';
import { analyzeBabyCry, AnalysisResult } from './services/geminiService';

export default function App() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRecordingComplete = async (blob: Blob) => {
    setIsAnalyzing(true);
    setError(null);
    try {
      // Convert blob to base64
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const base64data = reader.result?.toString().split(',')[1];
        if (base64data) {
          const analysis = await analyzeBabyCry(base64data, blob.type);
          setResult(analysis);
        }
        setIsAnalyzing(false);
      };
    } catch (err) {
      console.error("Analysis error:", err);
      setError("Lo sentimos, hubo un problema al analizar el llanto. Por favor, inténtalo de nuevo.");
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="h-screen flex flex-col bg-[#FDFBF7] text-stone-900 font-sans selection:bg-orange-100 selection:text-orange-900 overflow-hidden">
      {/* Soothing background decorative elements - Warm Earth Tones */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-30">
        <div className="absolute top-[-5%] left-[-5%] w-[45%] h-[45%] bg-orange-100 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-5%] right-[-5%] w-[55%] h-[55%] bg-stone-200 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col max-w-2xl mx-auto px-4 pt-3 pb-1 overflow-hidden w-full">
        {/* Compact Header */}
        <header className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-white rounded-lg shadow-sm border border-stone-100">
              <Baby className="text-orange-800" size={20} />
            </div>
            <div>
              <h1 className="text-xl font-serif font-black tracking-tight text-stone-900 leading-none">Kira</h1>
              <p className="text-stone-400 font-bold uppercase text-[7px] tracking-widest">Traductor Inteligente</p>
            </div>
          </div>
        </header>

        <main className="flex-1 flex flex-col space-y-2 overflow-hidden">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-red-50 border border-red-100 text-red-600 p-2 rounded-xl text-center text-[10px] absolute top-12 left-4 right-4 z-50 shadow-lg"
              >
                {error}
                <button onClick={handleReset} className="ml-2 underline font-bold">Reintentar</button>
              </motion.div>
            )}

            {!result ? (
              <motion.section
                key="recorder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-[0.8] flex flex-col min-h-0"
              >
                <div className="flex-1 flex flex-col justify-center bg-white/80 backdrop-blur-xl border border-stone-100 rounded-[2rem] shadow-xl shadow-stone-200/10 py-2">
                  <AudioRecorder 
                    onRecordingComplete={handleRecordingComplete} 
                    isAnalyzing={isAnalyzing} 
                  />
                </div>
              </motion.section>
            ) : (
              <motion.section
                key="result"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-[1.5] overflow-y-auto pr-1"
              >
                <AnalysisResultView result={result} onReset={handleReset} />
              </motion.section>
            )}
          </AnimatePresence>

          <section className="flex-1 min-h-0">
            <ReminderSystem />
          </section>
        </main>

        <footer className="mt-1 text-center">
          <p className="text-stone-300 text-[7px] uppercase tracking-[0.2em] font-medium leading-relaxed">
            Marta Woodall - Matrona
          </p>
        </footer>
      </div>
    </div>
  );
}

