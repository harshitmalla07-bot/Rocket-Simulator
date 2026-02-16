
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { EngineConfig, PerformanceMetrics } from '../types';
import { Bot, Send, Sparkles, Loader2, X, ChevronDown, Terminal, Info } from 'lucide-react';

interface GeminiAssistantProps {
  config: EngineConfig;
  metrics: PerformanceMetrics;
  isOpen: boolean;
  onClose: () => void;
}

const GeminiAssistant: React.FC<GeminiAssistantProps> = ({ config, metrics, isOpen, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<string | null>(null);
  const [dragPos, setDragPos] = useState({ x: 0, y: 0 });

  const generateInsight = async () => {
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Propulsion Analyst Role: 
        Analyze current state: Mach ${metrics.machNumber.toFixed(2)}, Thrust ${metrics.thrust} lbf, EGT ${metrics.egt}C. 
        Altitude: ${config.altitude}ft.
        Give a professional 1-sentence engineering warning or optimization tip. Use technical terms like 'stagnation pressure', 'bypass ratio', or 'isentropic efficiency'.`,
      });
      setInsight(response.text);
    } catch (err) {
      setInsight("ERR_COMMS_FAILURE: Diagnostic node unreachable.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => generateInsight(), 800);
      return () => clearTimeout(timer);
    }
  }, [isOpen, config.altitude, config.afterburnerActive]);

  if (!isOpen) return null;

  return (
    <div className="fixed top-24 right-12 w-[420px] bg-slate-950/95 backdrop-blur-3xl border border-white/10 rounded-3xl shadow-[0_40px_100px_rgba(0,0,0,0.8)] z-[100] overflow-hidden animate-in zoom-in-95 duration-300">
      <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between bg-white/2">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
            <Bot className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <h2 className="text-[12px] font-black uppercase tracking-[0.3em] text-white leading-none mb-1.5">AI_ENGINEER_LAB</h2>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[8px] text-emerald-500/70 font-mono tracking-widest uppercase">Solving CFD Matrix</span>
            </div>
          </div>
        </div>
        <button onClick={onClose} className="p-2.5 hover:bg-white/5 rounded-xl text-slate-500 hover:text-white transition-all">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-8 space-y-8">
        <div className="bg-sky-500/5 border border-sky-500/20 rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute -top-2 -right-2 opacity-5">
            <Terminal className="w-24 h-24 text-sky-500" />
          </div>
          <div className="flex items-center gap-3 mb-5">
            <Info className="w-4 h-4 text-sky-400" />
            <p className="text-[10px] font-black text-sky-400 uppercase tracking-widest">Diagnostic Bulletin</p>
          </div>
          
          {loading ? (
            <div className="flex flex-col items-center gap-4 py-8">
              <Loader2 className="w-8 h-8 text-sky-500 animate-spin" />
              <span className="text-[10px] font-mono text-slate-500 tracking-[0.3em] uppercase">Processing Core Telemetry...</span>
            </div>
          ) : (
            <p className="text-[13px] text-slate-200 leading-relaxed font-mono italic">
              "{insight || 'System idling. Adjust configuration for dynamic re-analysis.'}"
            </p>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Real-time Constraints</span>
            <span className="text-[8px] font-mono text-slate-400">Node: 0xA11B</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-white/2 rounded-2xl border border-white/5">
              <p className="text-[8px] text-slate-500 font-black uppercase mb-2 tracking-widest">Thermal Limit</p>
              <p className="text-sm font-mono font-bold text-amber-500">1,540 K</p>
            </div>
            <div className="p-4 bg-white/2 rounded-2xl border border-white/5">
              <p className="text-[8px] text-slate-500 font-black uppercase mb-2 tracking-widest">RPM_MAX</p>
              <p className="text-sm font-mono font-bold text-sky-400">14,200</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 bg-white/2 border-t border-white/5">
        <div className="relative">
          <input 
            type="text" 
            placeholder="Command specific solver routine..." 
            className="w-full bg-slate-900 border border-white/5 rounded-2xl py-4 pl-6 pr-14 text-[11px] font-mono focus:ring-2 focus:ring-sky-500/50 outline-none placeholder:text-slate-700 transition-all shadow-inner"
          />
          <button className="absolute right-4 top-3.5 p-2 text-slate-500 hover:text-sky-400 transition-colors">
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default GeminiAssistant;
