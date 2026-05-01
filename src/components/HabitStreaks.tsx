import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  Flame, Plus, Check, X, Calendar, TrendingUp, Trophy, 
  ChevronRight, AlertTriangle, ShieldCheck, HeartPulse, 
  Zap, Brain, Settings, Share2, Info, ChevronLeft, Bot
} from 'lucide-react';
import { Habit, HabitHistory } from '../types';

const CATEGORIES = [
  { id: 'Recovery', icon: HeartPulse, color: '#22C55E' },
  { id: 'Nutrition', icon: Zap, color: '#F97316' },
  { id: 'Training', icon: Flame, color: '#EF4444' },
  { id: 'Mind', icon: Brain, color: '#8B5CF6' },
  { id: 'Sleep', icon: ShieldCheck, color: '#3B82F6' },
  { id: 'Discipline', icon: Trophy, color: '#EAB308' }
];

const DEFAULT_HABITS: Habit[] = [
  { id: '1', name: 'Cold Shower', icon: '🧊', category: 'Recovery', difficulty: 'Hard', target: 'Daily', streakCount: 21, bestStreak: 34, history: [], createdAt: new Date().toISOString() },
  { id: '2', name: 'Drink 3L Water', icon: '💧', category: 'Nutrition', difficulty: 'Easy', target: 'Daily', streakCount: 12, bestStreak: 18, history: [], createdAt: new Date().toISOString() },
  { id: '3', name: 'Hit the Gym', icon: '🏋️', category: 'Training', difficulty: 'Hard', target: 'Custom', customDays: [1,2,3,4,5], streakCount: 8, bestStreak: 22, history: [], createdAt: new Date().toISOString() },
  { id: '4', name: 'Hit Daily Protein Goal', icon: '🥩', category: 'Nutrition', difficulty: 'Medium', target: 'Daily', streakCount: 5, bestStreak: 12, history: [], createdAt: new Date().toISOString() },
  { id: '5', name: 'Sleep 7+ Hours', icon: '😴', category: 'Sleep', difficulty: 'Medium', target: 'Daily', streakCount: 3, bestStreak: 9, history: [], createdAt: new Date().toISOString() },
  { id: '6', name: 'Read/Learn 20 Min', icon: '📚', category: 'Mind', difficulty: 'Easy', target: 'Daily', streakCount: 14, bestStreak: 25, history: [], createdAt: new Date().toISOString() },
];

export function HabitStreaks() {
  const { habits, setHabits } = useAppContext();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showMilestone, setShowMilestone] = useState<{ count: number, name: string } | null>(null);
  const [perfectDay, setPerfectDay] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const engageAiAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const summary = habits.map(h => `${h.name}: ${h.streakCount} day streak`).join(', ');
      const prompt = `Analyze my habit consistency matrix. My current streaks are: ${summary}. Give me a 3-bullet point "Goggins style" audit of my discipline and one specific tactical adjustment to improve my lowest streak.`;
      const systemPrompt = "You are ANEES AI in Goggins Mode. Be blunt, direct, and focused on discipline and streaks.";
      
      const { callGeminiAI } = await import('../services/aiService');
      const analysisText = await callGeminiAI(prompt, systemPrompt);
      alert(analysisText);
    } catch (err: any) {
      alert(`Neural sync error: ${err.message}. Ensure Gemini API Key is active.`);
    } finally {
      setIsAnalyzing(false);
    }
  };
  
  // Initialize default habits if empty
  useEffect(() => {
    if (habits.length === 0) {
      setHabits(DEFAULT_HABITS);
    }
  }, []);

  // Update streaks on load
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    setHabits(prev => prev.map(h => {
        const lastEntry = h.history[h.history.length - 1];
        if (!lastEntry) return h;
        
        // If the gap between last activity and today is more than 1 day (and not skipped)
        const lastDate = new Date(lastEntry.date);
        const todayDate = new Date(today);
        const diffInDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / 86400000);
        
        if (diffInDays > 1 && !lastEntry.skipped) {
            return { ...h, streakCount: 0 };
        }
        return h;
    }));
  }, []);

  const toggleHabit = (id: string, skipped: boolean = false, skipReason: string = '') => {
    const today = new Date().toISOString().split('T')[0];
    setHabits(prev => {
        const newHabits = prev.map(h => {
            if (h.id === id) {
                const historyIdx = h.history.findIndex(e => e.date === today);
                let newHistory = [...h.history];
                let newStreak = h.streakCount;
                
                if (historyIdx >= 0) {
                    // Update existing
                    const wasDone = newHistory[historyIdx].done;
                    if (skipped) {
                        newHistory[historyIdx] = { date: today, done: false, skipped: true, skipReason };
                        if (wasDone) newStreak = Math.max(0, newStreak - 1);
                    } else if (newHistory[historyIdx].done) {
                        newHistory[historyIdx].done = false;
                        newStreak = Math.max(0, newStreak - 1);
                    } else {
                        newHistory[historyIdx].done = true;
                        newHistory[historyIdx].skipped = false;
                        newStreak += 1;
                        checkMilestone(newStreak, h.name);
                    }
                } else {
                    // Add new
                    if (skipped) {
                        newHistory.push({ date: today, done: false, skipped: true, skipReason });
                        // Streak remains same for skip
                    } else {
                        newHistory.push({ date: today, done: true });
                        newStreak += 1;
                        checkMilestone(newStreak, h.name);
                    }
                }
                
                return { 
                    ...h, 
                    history: newHistory, 
                    streakCount: newStreak, 
                    bestStreak: Math.max(h.bestStreak, newStreak),
                    lastCompleted: today
                };
            }
            return h;
        });

        const allToday = newHabits.every(h => {
            const entry = h.history.find(e => e.date === today);
            return entry?.done || entry?.skipped;
        });
        if (allToday && !perfectDay) triggerPerfectDay();

        return newHabits;
    });
  };

  const checkMilestone = (count: number, name: string) => {
    const milestones = [7, 14, 21, 30, 60, 100];
    if (milestones.includes(count)) {
      setShowMilestone({ count, name });
      setTimeout(() => setShowMilestone(null), 5000);
    }
  };

  const triggerPerfectDay = () => {
    setPerfectDay(true);
    setTimeout(() => setPerfectDay(false), 5000);
  };

  // Weekly Canvas Chart
  useEffect(() => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const data = [80, 100, 70, 90, 100, 60, 40]; // Dummy completion %
    
    ctx.clearRect(0, 0, 400, 200);
    const barWidth = 30;
    const gap = 20;
    
    data.forEach((val, i) => {
        const x = 50 + i * (barWidth + gap);
        const h = (val / 100) * 150;
        
        // Bar
        ctx.fillStyle = val === 100 ? '#22C55E' : 'rgba(255,255,255,0.1)';
        ctx.beginPath();
        // Rounded top rect
        ctx.roundRect(x, 180 - h, barWidth, h, [8, 8, 0, 0]);
        ctx.fill();
        
        // Label
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.font = 'bold 10px JetBrains Mono';
        ctx.textAlign = 'center';
        ctx.fillText(days[i], x + barWidth/2, 195);
    });
  }, [habits]);

  // Heatmap generation
  const renderHeatmap = () => {
    const squares = [];
    const today = new Date();
    for (let i = 199; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        // Count completions for this day
        const doneCount = habits.filter(h => h.history.find(e => e.date === dateStr)?.done).length;
        const total = habits.length;
        const ratio = total === 0 ? 0 : doneCount / total;
        
        const color = ratio >= 1 ? '#FFFFFF' : ratio >= 0.7 ? '#22C55E' : ratio >= 0.4 ? '#F97316' : ratio > 0 ? '#1D4ED8' : '#1A1A1A';
        
        squares.push(
            <div 
              key={i} 
              className="w-3 md:w-3.5 h-3 md:h-3.5 rounded-[2px] transition-all hover:scale-150 relative group"
              style={{ backgroundColor: color }}
            >
               <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-white text-black text-[8px] font-black rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 uppercase tracking-tighter">
                 {date.toLocaleDateString()}: {doneCount}/{total} Done
               </div>
            </div>
        );
    }
    return squares;
  };

  // Stats
  const activeToday = habits.filter(h => h.history.find(e => e.date === new Date().toISOString().split('T')[0])?.done).length;
  const bestOverallStreak = Math.max(...habits.map(h => h.streakCount), 0);
  const perfectDaysCount = 12; // In real app, calculate from history matching all habits

  return (
    <div className="space-y-10 pb-20 animate-fade-in max-w-7xl mx-auto">
      
      {/* PERFECT DAY OVERLAY */}
      {perfectDay && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in zoom-in-95">
           <div className="text-center space-y-6">
              <div className="w-32 h-32 bg-[var(--color-anees-green)] rounded-full flex items-center justify-center mx-auto shadow-[0_0_50px_var(--color-anees-green)]">
                 <Flame className="w-16 h-16 text-black" />
              </div>
              <h1 className="text-6xl font-black text-white italic tracking-tighter uppercase stagger-1">Perfect Day</h1>
              <p className="text-2xl font-bold text-[var(--color-anees-green)] stagger-2">STAY HARD, ANEES.</p>
           </div>
        </div>
      )}

      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-10">
        <div>
           <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-3">Consistency is the only cheat code</p>
           <h1 className="text-7xl font-black text-white italic tracking-tighter leading-none" style={{ fontFamily: 'Bebas Neue, sans-serif' }}>HABIT STREAKS</h1>
        </div>
        <button 
           onClick={() => setShowAddModal(true)}
           className="px-8 py-4 bg-white text-black rounded-2xl text-[11px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-[0_20px_40px_rgba(255,255,255,0.1)] flex items-center gap-3"
        >
          <Plus className="w-4 h-4" /> Add Habit
        </button>
      </div>

      {/* TOP STATBOX BAR */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
         {[
           { label: 'Total Habits', value: habits.length, icon: Calendar },
           { label: 'Active Today', value: `${activeToday}/${habits.length}`, icon: Check },
           { label: 'Best Streak', value: `🔥 ${bestOverallStreak}d`, icon: Flame },
           { label: 'Perfect Days', value: `${perfectDaysCount}d`, icon: ShieldCheck },
         ].map((stat, i) => (
           <div key={stat.label} className="premium-card p-6 rounded-2xl flex items-center gap-4 group hover:border-[var(--color-anees-green)]/30 transition-all stagger-1" style={{ animationDelay: `${i*100}ms` }}>
              <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center transition-colors group-hover:bg-white group-hover:text-black">
                 <stat.icon className="w-5 h-5" />
              </div>
              <div>
                 <p className="text-[9px] font-bold text-white/30 uppercase tracking-widest mb-1">{stat.label}</p>
                 <p className="text-2xl font-black text-white" style={{ fontFamily: 'JetBrains Mono, monospace' }}>{stat.value}</p>
              </div>
           </div>
         ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: CHECKLIST */}
        <div className="lg:col-span-7 space-y-6">
           <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-black text-white uppercase tracking-[0.3em]">Today's Protocol</h2>
              <div className="flex gap-1">
                 {['M','T','W','T','F','S','S'].map((d, i) => (
                    <div key={i} className="w-5 h-5 rounded-md bg-white/5 flex items-center justify-center text-[7px] font-bold text-white/20 uppercase">{d}</div>
                 ))}
              </div>
           </div>

           <div className="space-y-4">
              {habits.map((habit) => {
                const todayDone = habit.history.find(e => e.date === new Date().toISOString().split('T')[0])?.done;
                const isMilestone = habit.streakCount >= 21;
                
                return (
                  <div 
                    key={habit.id} 
                    className={`premium-card p-8 rounded-3xl transition-all duration-500 relative group overflow-hidden ${
                      todayDone 
                        ? 'border-[var(--color-anees-green)]/30 bg-[rgba(34,197,94,0.02)]' 
                        : isMilestone ? 'border-orange-500/20' : 'border-white/5'
                    }`}
                  >
                    {todayDone && <div className="absolute top-0 left-0 w-full h-1 bg-[var(--color-anees-green)]/50 shadow-[0_0_10px_var(--color-anees-green)]" />}
                    
                    <div className="flex justify-between items-start mb-6">
                       <div className="flex items-start gap-4">
                          <div className="text-4xl">{habit.icon}</div>
                          <div>
                             <h3 className="text-2xl font-bold text-white tracking-tight leading-none mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>{habit.name}</h3>
                             <div className="flex items-center gap-3">
                                <span className="px-2 py-0.5 bg-white/5 rounded-md text-[8px] font-bold text-white/40 uppercase tracking-widest">{habit.category}</span>
                                <div className="flex gap-1">
                                   {[...Array(3)].map((_, i) => (
                                     <div key={i} className={`w-1.5 h-1.5 rounded-full ${i < (habit.difficulty === 'Easy' ? 1 : habit.difficulty === 'Medium' ? 2 : 3) ? 'bg-white/40' : 'bg-white/5'}`} />
                                   ))}
                                </div>
                             </div>
                          </div>
                       </div>
                       <div className="text-right">
                          <div className="flex items-center justify-end gap-2 text-xl font-black text-white italic" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                             <span className={todayDone ? 'text-[var(--color-anees-green)]' : 'text-orange-500'}>🔥 {habit.streakCount}</span>
                             <span className="text-white/10 text-xs">streak</span>
                          </div>
                          <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest mt-1">Best: {habit.bestStreak}d</p>
                       </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 mt-8 pt-6 border-t border-white/5">
                       <div className="flex gap-1.5">
                          {[...Array(7)].map((_, i) => (
                             <div key={i} className={`w-8 h-2 rounded-full transition-all ${i < 5 ? (todayDone ? 'bg-[var(--color-anees-green)]' : 'bg-orange-500/40') : 'bg-white/5'}`} />
                          ))}
                       </div>
                       <div className="flex gap-3">
                          <button 
                             onClick={() => toggleHabit(habit.id)}
                             className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all button-press ${
                               todayDone 
                                ? 'bg-[var(--color-anees-green)] text-black' 
                                : 'bg-white text-black hover:bg-[var(--color-anees-green)]'
                             }`}
                          >
                            {todayDone ? '✅ Completed' : '✓ Done Today'}
                          </button>
                          {!todayDone && (
                             <button className="px-6 py-3 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/40 hover:bg-white/5 transition-all">Skip</button>
                          )}
                       </div>
                    </div>
                  </div>
                );
              })}
              
              <button 
                onClick={() => setShowAddModal(true)}
                className="w-full py-10 border border-dashed border-white/10 rounded-3xl group flex flex-col items-center justify-center gap-4 hover:border-white/30 hover:bg-white/5 transition-all"
              >
                 <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center transition-all group-hover:scale-110 group-hover:bg-white group-hover:text-black">
                    <Plus className="w-6 h-6" />
                 </div>
                 <span className="text-[10px] font-bold text-white/30 uppercase tracking-[0.3em]">Engage New Habit Protocol</span>
              </button>
           </div>
        </div>

        {/* RIGHT COLUMN: ANALYTICS */}
        <div className="lg:col-span-5 space-y-8">
           
           {/* HEATMAP SECTION */}
           <div className="premium-card p-10 rounded-[2.5rem]">
              <div className="flex items-center justify-between mb-8">
                 <div>
                    <h3 className="text-xl font-bold text-white tracking-tight uppercase">Consistency Matrix</h3>
                    <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest mt-1">Last 12 Month Analysis</p>
                 </div>
                 <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                    <Info className="w-4 h-4 text-white/30" />
                 </div>
              </div>

              {/* DRAW GRID */}
              <div className="flex flex-wrap gap-1.5 justify-center overflow-x-auto no-scrollbar py-2">
                 {renderHeatmap()}
              </div>
              
              <div className="flex justify-between mt-8 pt-8 border-t border-white/5">
                 <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                       <span className="text-[9px] font-bold text-white/20 uppercase">Less</span>
                       {[0, 0.4, 0.7, 1].map(v => (
                          <div key={v} className="w-3 h-3 rounded-sm" style={{ backgroundColor: v === 0 ? '#1A1A1A' : v < 0.5 ? '#1D4ED8' : v < 0.8 ? '#F97316' : '#FFFFFF' }} />
                       ))}
                       <span className="text-[9px] font-bold text-white/20 uppercase">More</span>
                    </div>
                 </div>
                 <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Active: {habits.reduce((acc, h) => acc + h.history.filter(e => e.done).length, 0)} Logged Actions</p>
              </div>
           </div>

           {/* WEEKLY TREND CHART */}
           <div className="premium-card p-10 rounded-[2.5rem]">
              <div className="flex items-center justify-between mb-8">
                 <h3 className="text-xl font-bold text-white tracking-tight uppercase">Performance Wave</h3>
                 <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-[var(--color-anees-green)]" />
                    <span className="text-[9px] font-bold text-[var(--color-anees-green)] uppercase">Perfect Day</span>
                 </div>
              </div>
              <div className="flex justify-center">
                 <canvas ref={canvasRef} width="400" height="200" className="w-full h-auto max-w-[400px]" />
              </div>
           </div>

           {/* LEADERBOARD TABLE */}
           <div className="premium-card p-10 rounded-[2.5rem]">
              <h3 className="text-xl font-bold text-white tracking-tight uppercase mb-8">Personal Records</h3>
              <div className="space-y-4">
                 {habits.slice().sort((a,b) => b.streakCount - a.streakCount).map((h, i) => (
                    <div key={h.id} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl group hover:bg-white/10 transition-all">
                       <div className="flex items-center gap-4">
                          <span className="text-lg">{h.icon}</span>
                          <div>
                             <p className="text-xs font-bold text-white uppercase">{h.name}</p>
                             <div className="flex items-center gap-2 mt-1">
                                <div className="w-24 h-1 bg-white/5 rounded-full overflow-hidden">
                                   <div 
                                     className="h-full bg-[var(--color-anees-green)] transition-all duration-1000" 
                                     style={{ width: `${(h.streakCount / h.bestStreak) * 100}%` }}
                                   />
                                </div>
                                <span className="text-[8px] font-black text-white/20 uppercase">{Math.round((h.streakCount / h.bestStreak) * 100)}%</span>
                             </div>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-sm font-black text-white" style={{ fontFamily: 'JetBrains Mono, monospace' }}>🔥 {h.streakCount}d</p>
                          <p className="text-[8px] font-bold text-white/20 uppercase">Best: {h.bestStreak}d</p>
                       </div>
                    </div>
                 ))}
              </div>
           </div>

           {/* AI ANALYSIS PROMPT */}
           <div className="premium-card p-10 rounded-[2.5rem] bg-gradient-to-br from-[var(--color-anees-green)]/10 to-transparent border-[var(--color-anees-green)]/20">
              <div className="flex items-center gap-4 mb-6">
                 <Bot className="w-8 h-8 text-[var(--color-anees-green)]" />
                 <div>
                    <h3 className="text-lg font-bold text-white tracking-tight uppercase italic">Neural Sync</h3>
                    <p className="text-[9px] font-bold text-[var(--color-anees-green)] uppercase tracking-widest">Consistency Engine Active</p>
                 </div>
              </div>
              <p className="text-xs text-white/70 leading-relaxed mb-8">Analyze my streaks. Identify the patterns of failure. Goggins mode calibration available.</p>
              <button 
                disabled={isAnalyzing}
                className="w-full py-4 bg-[var(--color-anees-green)] text-black rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-[0_20px_40px_rgba(34,197,94,0.2)] disabled:opacity-50"
                onClick={engageAiAnalysis}
              >
                {isAnalyzing ? 'Syncing Matrix...' : 'Engage AI Analysis'}
              </button>
           </div>
        </div>

      </div>

      {showAddModal && <AddHabitModal onClose={() => setShowAddModal(false)} onAdd={(h) => setHabits([...habits, h])} />}
    </div>
  );
}

function AddHabitModal({ onClose, onAdd }: { onClose: () => void, onAdd: (h: Habit) => void }) {
  const [name, setName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('🧊');
  const [category, setCategory] = useState<Habit['category']>('Recovery');
  const [difficulty, setDifficulty] = useState<Habit['difficulty']>('Medium');
  
  const icons = ['🧊','💧','🏋️','🥩','😴','📚','🧘','🚶','🥗','💊','🎯','🧠','🏃','⚡','🌅','🙏','📖','🫁','🏊','🚴'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    
    const newHabit: Habit = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      icon: selectedIcon,
      category,
      difficulty,
      target: 'Daily',
      streakCount: 0,
      bestStreak: 0,
      history: [],
      createdAt: new Date().toISOString()
    };
    
    onAdd(newHabit);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 md:p-10 bg-black/80 backdrop-blur-3xl animate-in fade-in duration-300">
       <form onSubmit={handleSubmit} className="w-full max-w-2xl premium-card p-12 rounded-[3rem] space-y-10 animate-in zoom-in-95 duration-500 shadow-[0_0_100px_rgba(0,0,0,1)] border-white/10">
          <div className="flex justify-between items-center">
             <div>
                <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic">New Habit</h2>
                <p className="text-[10px] font-bold text-white/30 uppercase tracking-[0.3em] mt-2">Protocol Initialization</p>
             </div>
             <button type="button" onClick={onClose} className="p-4 rounded-2xl bg-white/5 hover:bg-white hover:text-black transition-all">
                <X className="w-6 h-6" />
             </button>
          </div>

          <div className="space-y-8">
             <div className="space-y-4">
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Habit Designation</label>
                <input 
                  autoFocus
                  type="text" 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. 5AM Wake Up"
                  className="w-full bg-white/5 border border-white/5 p-6 rounded-2xl text-2xl font-bold text-white focus:outline-none focus:border-[var(--color-anees-green)] transition-all placeholder:text-white/10"
                />
             </div>

             <div className="space-y-4">
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Icon Signature</label>
                <div className="grid grid-cols-5 md:grid-cols-10 gap-3">
                   {icons.map(icon => (
                      <button 
                         key={icon}
                         type="button"
                         onClick={() => setSelectedIcon(icon)}
                         className={`w-12 h-12 flex items-center justify-center text-xl rounded-xl transition-all border ${selectedIcon === icon ? 'bg-white border-white' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                      >
                         {icon}
                      </button>
                   ))}
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                   <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Category Domain</label>
                   <select 
                     value={category}
                     onChange={e => setCategory(e.target.value as any)}
                     className="w-full bg-white/5 border border-white/5 p-6 rounded-2xl text-lg font-bold text-white focus:outline-none focus:border-[var(--color-anees-green)] transition-all appearance-none"
                   >
                      {CATEGORIES.map(c => <option key={c.id} value={c.id} className="bg-[#0a0a0a]">{c.id}</option>)}
                   </select>
                </div>
                <div className="space-y-4">
                   <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Execution Intensity</label>
                   <div className="flex gap-4">
                      {['Easy', 'Medium', 'Hard'].map(d => (
                         <button 
                           key={d}
                           type="button"
                           onClick={() => setDifficulty(d as any)}
                           className={`flex-1 py-6 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all border ${difficulty === d ? 'bg-white text-black border-white' : 'bg-white/5 border-white/5 text-white/40'}`}
                         >
                            {d}
                         </button>
                      ))}
                   </div>
                </div>
             </div>
          </div>

          <button 
            type="submit"
            className="w-full py-6 bg-[var(--color-anees-green)] text-black rounded-3xl text-xs font-black uppercase tracking-[0.2em] shadow-[0_20px_50px_rgba(34,197,94,0.3)] hover:scale-105 transition-all"
          >
            Deploy Habit Matrix
          </button>
       </form>
    </div>
  );
}
