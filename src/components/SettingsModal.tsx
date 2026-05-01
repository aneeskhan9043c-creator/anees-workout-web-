import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { X, Save, Settings, Sliders, Sparkles } from 'lucide-react';
import { AppSettings, MacroTargets } from '../types';

interface SettingsModalProps {
  onClose: () => void;
}

export function SettingsModal({ onClose }: SettingsModalProps) {
  const { settings, setSettings } = useAppContext();
  
  const [trainingPlan, setTrainingPlan] = useState(settings.trainingPlan);
  const [macroTargets, setMacroTargets] = useState<MacroTargets>(settings.macroTargets);

  const handleSave = () => {
    setSettings({
      ...settings,
      trainingPlan,
      macroTargets
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-3xl z-[100] flex items-center justify-center p-6 animate-in fade-in duration-500">
      <div className="premium-card p-10 md:p-14 rounded-[3rem] max-w-2xl w-full relative shadow-[0_50px_100px_rgba(0,0,0,0.8)] border border-white/10 stagger-1 overflow-hidden">
        {/* Background glow Decor */}
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-[var(--color-anees-green)] opacity-[0.03] blur-[100px] pointer-events-none rounded-full" />
        
        <button 
          onClick={onClose}
          className="absolute top-10 right-10 p-3 bg-white/5 hover:bg-white text-[var(--color-anees-silver)] hover:text-black rounded-2xl transition-all button-press border border-white/5"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4 mb-8">
           <div className="p-4 bg-[rgba(34,197,94,0.1)] rounded-2xl border border-[rgba(34,197,94,0.1)]">
              <Settings className="w-6 h-6 text-[var(--color-anees-green)] shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
           </div>
           <div>
              <p className="text-[var(--color-anees-green)] font-bold text-[10px] uppercase tracking-[0.4em] mb-1">Configuration Matrix</p>
              <h2 className="text-3xl font-bold text-white tracking-tighter">System Parameters</h2>
           </div>
        </div>

        <div className="space-y-10">
          {/* Section: Biosignals */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 border-b border-white/5 pb-4">
              <Sliders className="w-3 h-3 text-[var(--color-anees-silver)]" />
              <p className="text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-[0.3em]">Fundamental Metrics</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-[rgba(255,255,255,0.2)] uppercase tracking-widest pl-1">Bodyweight (kg)</label>
                <input 
                  type="number" 
                  value={macroTargets.bodyweight}
                  onChange={e => setMacroTargets({...macroTargets, bodyweight: Number(e.target.value)})}
                  className="w-full bg-white/5 border border-white/5 rounded-2xl px-6 py-5 text-base font-bold text-white focus:outline-none focus:border-[var(--color-anees-green)] transition-all" 
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-[rgba(255,255,255,0.2)] uppercase tracking-widest pl-1">Primary Directive</label>
                <select 
                  value={macroTargets.goalType}
                  onChange={e => setMacroTargets({...macroTargets, goalType: e.target.value as any})}
                  className="w-full bg-white/5 border border-white/5 rounded-2xl px-6 py-5 text-base font-bold text-white focus:outline-none focus:border-[var(--color-anees-green)] appearance-none transition-all cursor-pointer"
                >
                  <option value="Cut" className="bg-[#16181D]">Aggressive Cut</option>
                  <option value="Bulk" className="bg-[#16181D]">Anabolic Bulk</option>
                  <option value="Maintain" className="bg-[#16181D]">Homeostasis</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-[rgba(255,255,255,0.2)] uppercase tracking-widest pl-1">Training Plan Complexity</label>
              <select 
                value={trainingPlan}
                onChange={e => setTrainingPlan(e.target.value as any)}
                className="w-full bg-white/5 border border-white/5 rounded-2xl px-6 py-5 text-base font-bold text-white focus:outline-none focus:border-[var(--color-anees-green)] appearance-none transition-all cursor-pointer"
              >
                <option value="Beginner" className="bg-[#16181D]">Standard protocol (Beginner)</option>
                <option value="Intermediate" className="bg-[#16181D]">Enhanced protocol (Intermediate)</option>
                <option value="Advanced" className="bg-[#16181D]">Elite protocol (Advanced)</option>
              </select>
            </div>
          </div>

          {/* Section: AI Configuration */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 border-b border-white/5 pb-4">
              <Sparkles className="w-3 h-3 text-[var(--color-anees-green)]" />
              <p className="text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-[0.3em]">Neural Interface Calibration</p>
            </div>
            
            <div className="space-y-4">
               <div>
                  <label className="block text-[10px] font-bold text-[rgba(255,255,255,0.2)] uppercase tracking-widest pl-1 mb-2">Google Gemini API Key (Free)</label>
                  <input 
                    type="password" 
                    placeholder="AIza..."
                    value={localStorage.getItem('anees_gemini_key') || ''}
                    onChange={e => localStorage.setItem('anees_gemini_key', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-sm font-medium text-white focus:outline-none focus:border-[var(--color-anees-green)] transition-all placeholder:text-white/10" 
                  />
                  <div className="mt-2 flex justify-between items-center px-1">
                     <p className="text-[8px] text-white/30 font-medium">Get free key → <a href="https://aistudio.google.com" target="_blank" rel="noopener noreferrer" className="text-[var(--color-anees-green)] hover:underline">aistudio.google.com</a></p>
                  </div>
               </div>
            </div>
          </div>

          {/* Section: Metabolic Targets */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 border-b border-white/5 pb-4">
              <Sliders className="w-3 h-3 text-[var(--color-anees-silver)]" />
              <p className="text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-[0.3em]">Metabolic Calibration</p>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
               {[
                 { label: 'Calories', key: 'calories', unit: 'KC' },
                 { label: 'Protein', key: 'protein', unit: 'GR' },
                 { label: 'Carbs', key: 'carbs', unit: 'GR' },
                 { label: 'Fat', key: 'fat', unit: 'GR' },
               ].map(m => (
                <div key={m.label} className="space-y-2">
                  <label className="block text-[9px] font-bold text-[rgba(255,255,255,0.2)] uppercase tracking-widest text-center">{m.label}</label>
                  <div className="relative group">
                    <input 
                      type="number" 
                      value={(macroTargets as any)[m.key]}
                      onChange={e => setMacroTargets({...macroTargets, [m.key]: Number(e.target.value)})}
                      className="w-full bg-white/5 border border-white/5 rounded-xl px-2 py-4 text-center text-lg font-bold text-white focus:outline-none focus:border-[var(--color-anees-green)] transition-all" 
                    />
                    <div className="absolute bottom-1 w-full text-center">
                       <span className="text-[7px] font-bold text-[var(--color-anees-green)] opacity-50">{m.unit}</span>
                    </div>
                  </div>
                </div>
               ))}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col md:flex-row gap-4">
          <button 
             onClick={onClose}
             className="flex-1 px-8 py-5 rounded-[1.5rem] bg-white/5 border border-white/5 text-white text-[11px] font-bold uppercase tracking-widest hover:bg-white/10 transition-all button-press"
          >
            Abort Changes
          </button>
          <button 
            onClick={handleSave}
            className="flex-1 bg-white text-black px-10 py-5 rounded-[1.5rem] text-[11px] font-bold uppercase tracking-widest hover:bg-[var(--color-anees-green)] hover:scale-105 active:scale-95 transition-all shadow-[0_20px_40px_rgba(255,255,255,0.15)] flex items-center justify-center button-press gap-3"
          >
            <Save className="w-5 h-5" />
            Commit Configuration
          </button>
        </div>
      </div>
    </div>
  );
}
