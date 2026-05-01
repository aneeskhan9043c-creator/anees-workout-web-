import React, { useState, useEffect } from 'react';
import { Dashboard } from './components/Dashboard';
import { Gym } from './components/Gym';
import { AIAssistant } from './components/AIAssistant';
import { Tasks } from './components/Tasks';
import { Goals } from './components/Goals';
import { BodyProgress } from './components/BodyProgress';
import { AINewsFeed } from './components/AINewsFeed';
import { Nutrition } from './components/Nutrition';
import { Mindset } from './components/Mindset';
import { HabitStreaks } from './components/HabitStreaks';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { SettingsModal } from './components/SettingsModal';

import { AppProvider } from './context/AppContext';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Task, Goal, WorkoutSession, BodyPhoto, Meal, AppSettings, Habit } from './types';
import { defaultSettings } from './services/aiService';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // States
  const [tasks, setTasks] = useLocalStorage<Task[]>('anees_tasks', []);
  const [goals, setGoals] = useLocalStorage<Goal[]>('anees_goals', []);
  const [workouts, setWorkouts] = useLocalStorage<WorkoutSession[]>('anees_workouts', []);
  const [bodyPhotos, setBodyPhotos] = useLocalStorage<BodyPhoto[]>('anees_body_photos', []);
  const [meals, setMeals] = useLocalStorage<Meal[]>('anees_meals', []);
  const [habits, setHabits] = useLocalStorage<Habit[]>('anees_habits', []);
  const [settings, setSettings] = useLocalStorage<AppSettings>('anees_settings', defaultSettings);
  const [aiInitialPrompt, setAiInitialPrompt] = useState<string | null>(null);
  const [isGogginsMode, setIsGogginsMode] = useLocalStorage<boolean>('anees_goggins_mode', false);
  const [gogginsWordLimit, setGogginsWordLimit] = useLocalStorage<number>('anees_goggins_word_limit', 120);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'gym': return <Gym />;
      case 'ai': return <AIAssistant />;
      case 'nutrition': return <Nutrition />;
      case 'tasks': return <Tasks />;
      case 'goals': return <Goals />;
      case 'body': return <BodyProgress />;
      case 'news': return <AINewsFeed />;
      case 'mindset': return <Mindset />;
      case 'streaks': return <HabitStreaks />;
      default: return <Dashboard />;
    }
  };

  const [geminiKey, setGeminiKey] = useState(localStorage.getItem('anees_gemini_key') || '');
  const [showKeyModal, setShowKeyModal] = useState(true);

  const saveGeminiKey = (key: string) => {
    if (key.trim()) {
      localStorage.setItem('anees_gemini_key', key);
    }
    setGeminiKey(key);
    setShowKeyModal(false);
  };

  return (
    <AppProvider value={{
      tasks, setTasks,
      goals, setGoals,
      workouts, setWorkouts,
      bodyPhotos, setBodyPhotos,
      meals, setMeals,
      habits, setHabits,
      settings, setSettings,
      activeTab, setActiveTab,
      aiInitialPrompt, setAiInitialPrompt,
      isSettingsOpen, setIsSettingsOpen,
      isGogginsMode, setIsGogginsMode,
      gogginsWordLimit, setGogginsWordLimit
    }}>
      <div className="flex flex-col md:flex-row h-screen bg-[var(--color-anees-bg)] text-[var(--color-anees-text-primary)] relative overflow-hidden">
        {/* Neural Link Calibration Modal (Always shows on mount) */}
        {showKeyModal && (
          <div className="fixed inset-0 bg-black/95 backdrop-blur-3xl z-[200] flex items-center justify-center p-6 animate-in fade-in duration-700">
             <div className="premium-card p-10 md:p-16 rounded-[4rem] max-w-xl w-full border-white/10 relative overflow-hidden text-center stagger-1 shadow-[0_50px_100px_rgba(0,0,0,0.8)]">
                <div className="absolute -top-20 -right-20 w-80 h-80 bg-[var(--color-anees-green)] opacity-[0.03] blur-[120px] rounded-full" />
                <div className="w-20 h-20 bg-[var(--color-anees-green)]/10 rounded-3xl flex items-center justify-center mx-auto mb-10 border border-[var(--color-anees-green)]/20 shadow-[0_0_40px_rgba(34,197,94,0.1)]">
                   <div className="w-8 h-8 rounded-full border-4 border-[var(--color-anees-green)] flex items-center justify-center shadow-[0_0_20px_rgba(34,197,94,0.5)]">
                      <div className="w-2 h-2 rounded-full bg-[var(--color-anees-green)] animate-pulse" />
                   </div>
                </div>
                <h2 className="text-4xl font-bold text-white tracking-tighter mb-4">Welcome to ANEES OS</h2>
                <p className="text-sm text-[var(--color-anees-silver)] mb-12 font-medium">Enter your free Google Gemini API key to activate AI</p>
                
                <div className="space-y-6">
                   <input 
                     type="text" 
                     placeholder="Paste your Gemini API key here"
                     value={geminiKey}
                     onChange={(e) => setGeminiKey(e.target.value)}
                     className="w-full bg-white/5 border border-white/10 p-6 rounded-2xl text-center font-bold text-sm text-white focus:outline-none focus:border-[var(--color-anees-green)] transition-all placeholder:text-white/10 shadow-inner"
                   />
                   <div className="flex flex-col gap-3">
                      <button 
                        onClick={() => saveGeminiKey(geminiKey)}
                        className="w-full bg-white text-black py-5 rounded-2xl font-black text-[11px] uppercase tracking-[0.3em] hover:bg-[var(--color-anees-green)] hover:scale-105 active:scale-95 transition-all shadow-[0_20px_50px_rgba(255,255,255,0.1)] button-press"
                      >
                        {localStorage.getItem('anees_gemini_key') ? 'Sync Existing Link' : 'Activate Neural Link'}
                      </button>
                      <button 
                        onClick={() => setShowKeyModal(false)}
                        className="w-full py-4 text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] hover:text-white transition-all bg-white/5 rounded-2xl hover:bg-white/10"
                      >
                        Skip for now
                      </button>
                   </div>
                   <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest mt-6">
                     Get your FREE key at: <a href="https://aistudio.google.com" target="_blank" rel="noopener noreferrer" className="text-[var(--color-anees-green)] hover:underline">aistudio.google.com</a> → Get API Key
                   </p>
                </div>
             </div>
          </div>
        )}
        {/* Subtle Background Glows */}
        <div className="absolute -top-[10%] -right-[10%] w-[40%] h-[40%] bg-[var(--color-anees-green)] opacity-[0.03] blur-[120px] pointer-events-none rounded-full" />
        <div className="absolute -bottom-[10%] -left-[10%] w-[40%] h-[40%] bg-[var(--color-anees-blue)] opacity-[0.02] blur-[120px] pointer-events-none rounded-full" />

        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onOpenSettings={() => setIsSettingsOpen(true)} />
        
        {/* Main Content Area */}
        <main className="flex-1 h-screen overflow-y-auto scroll-smooth w-full p-6 md:p-10 pb-32 md:pb-10 relative main-scroll-area z-10">
          <div className="max-w-[1400px] mx-auto w-full">
            {renderContent()}
          </div>
        </main>

        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>

      {isSettingsOpen && <SettingsModal onClose={() => setIsSettingsOpen(false)} />}
    </AppProvider>
  );
}
