export type Priority = 'High' | 'Med' | 'Low';
export type Category = 'Gym' | 'Nutrition' | 'Recovery' | 'Personal' | 'Work' | 'Learning';

export interface Task {
  id: string;
  title: string;
  category: Category;
  priority: Priority;
  completed: boolean;
  createdAt: string;
}

export interface Goal {
  id: string;
  category: string;
  title: string;
  target: string;
  progress: number;
  startDate: string;
  targetDate: string;
  notes: string;
}

export interface WorkoutSession {
  id: string;
  date: string;
  type: string;
  duration: number;
  totalSets: number;
  exercises: string[];
  notes: string;
  completed: boolean;
}

export interface BodyPhoto {
  id: string;
  date: string;
  imageUrl: string;
  weight?: number;
  chest?: number;
  waist?: number;
  arms?: number;
  analysis?: string;
}

export interface Meal {
  id: string;
  date: string;
  name: string;
  type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' | 'Pre-workout' | 'Post-workout';
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface MacroTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  bodyweight: number;
  goalType: 'Cut' | 'Bulk' | 'Maintain';
}

export interface HabitHistory {
  date: string;
  done: boolean;
  skipReason?: 'Sick' | 'Travelling' | 'Emergency' | 'Rest day' | 'Other';
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  category: 'Recovery' | 'Nutrition' | 'Training' | 'Mind' | 'Sleep' | 'Discipline';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  target: 'Daily' | 'Weekdays' | 'Custom';
  customDays?: number[]; // 0-6
  streakCount: number;
  bestStreak: number;
  lastCompleted?: string;
  history: HabitHistory[];
  createdAt: string;
}

export interface AppSettings {
  macroTargets: MacroTargets;
  trainingPlan: 'Beginner' | 'Intermediate' | 'Advanced';
}
