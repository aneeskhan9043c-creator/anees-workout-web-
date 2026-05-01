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
