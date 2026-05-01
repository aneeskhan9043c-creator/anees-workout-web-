import React, { createContext, useContext, ReactNode } from 'react';
import { Task, Goal, WorkoutSession, BodyPhoto, Meal, AppSettings, Habit } from '../types';

interface AppContextType {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  tasks: Task[];
  setTasks: (tasks: Task[] | ((prev: Task[]) => Task[])) => void;
  goals: Goal[];
  setGoals: (goals: Goal[] | ((prev: Goal[]) => Goal[])) => void;
  workouts: WorkoutSession[];
  setWorkouts: (workouts: WorkoutSession[] | ((prev: WorkoutSession[]) => WorkoutSession[])) => void;
  bodyPhotos: BodyPhoto[];
  setBodyPhotos: (photos: BodyPhoto[] | ((prev: BodyPhoto[]) => BodyPhoto[])) => void;
  meals: Meal[];
  setMeals: (meals: Meal[] | ((prev: Meal[]) => Meal[])) => void;
  habits: Habit[];
  setHabits: (habits: Habit[] | ((prev: Habit[]) => Habit[])) => void;
  settings: AppSettings;
  setSettings: (settings: AppSettings | ((prev: AppSettings) => AppSettings)) => void;
  aiInitialPrompt: string | null;
  setAiInitialPrompt: (prompt: string | null) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  isGogginsMode: boolean;
  setIsGogginsMode: (mode: boolean) => void;
  gogginsWordLimit: number;
  setGogginsWordLimit: (limit: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children, value }: { children: ReactNode; value: AppContextType }) {
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
