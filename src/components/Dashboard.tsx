import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Target, Zap, Clock, ArrowRight, TrendingUp, Activity, Plus, Bot, Utensils, Camera, Check } from 'lucide-react';

const MINDSET_QUOTES = [
  { text: "When your mind says stop, you're only 40% done. The other 60% is mental.", author: "David Goggins" },
  { text: "Discipline equals freedom. The harder the training, the lighter the battlefield.", author: "Jocko Willink" },
  { text: "Rest at the end, not in the middle.", author: "Kobe Bryant" },
  { text: "It's not who you are underneath, it's what you do that defines you.", author: "Batman" },
  { text: "Everyone has a plan until they get punched in the mouth. Adapt or die.", author: "Mike Tyson" },
  { text: "The only limit to our realization of tomorrow will be our doubts of today.", author: "Franklin D. Roosevelt" },
  { text: "Don't count the days, make the days count.", author: "Muhammad Ali" },
  { text: "Suffer now and live the rest of your life as a champion.", author: "Muhammad Ali" },
  { text: "Obsessed is just a word the lazy use to describe the dedicated.", author: "Unknown" },
  { text: "The pain of discipline is far less than the pain of regret.", author: "Unknown" },
  { text: "Greatness is not a function of circumstance. Greatness is a matter of conscious choice.", author: "Jim Collins" },
  { text: "Strength does not come from winning. Your struggles develop your strengths.", author: "Arnold Schwarzenegger" },
  { text: "Be curious, not judgmental.", author: "Walt Whitman" },
  { text: "You don't find willpower, you create it.", author: "Unknown" },
  { text: "If you want to be the best, you have to do things that other people aren't willing to do.", author: "Michael Phelps" }
];

export function Dashboard() {
  const { tasks, goals, workouts, bodyPhotos, setActiveTab, settings, setIsSettingsOpen } = useAppContext();
  const [quoteIdx, setQuoteIdx] = useState(0);

  useEffect(() => {
    const qTimer = setInterval(() => {
      setQuoteIdx(prev => (prev + 1) % MINDSET_QUOTES.length);
    }, 30000);
    return () => clearInterval(qTimer);
  }, []);

  const pendingTasks = tasks.filter(t => !t.completed).length;
  const topGoal = goals.length > 0 ? goals.reduce((prev, current) => (prev.progress > current.progress) ? prev : current) : null;
  const daysSincePhoto = bodyPhotos.length > 0 
    ? Math.floor((new Date().getTime() - new Date(bodyPhotos[bodyPhotos.length - 1].date).getTime()) / (1000 * 3600 * 24))
    : '--';

  const todayStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

  return (
    <div className="space-y-8 animate-fade-in pb-10 max-w-6xl mx-auto">
      
      {/* Hero Section with Rotating Quote */}
      <header className="space-y-6 stagger-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tighter text-white">Good Morning, Anees</h1>
            <p className="text-[11px] font-bold text-[var(--color-anees-green)] uppercase tracking-[0.4em] mt-3">Metabolic State: Optimized</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-[var(--color-anees-bg)] bg-[var(--color-anees-card-elevated)] flex items-center justify-center overflow-hidden">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 14}`} alt="avatar" />
                </div>
              ))}
            </div>
            <button onClick={() => setIsSettingsOpen(true)} className="bg-white/5 hover:bg-white text-white hover:text-black p-3 rounded-2xl border border-white/5 transition-all button-press">
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Rotating Quote Card */}
        <div className="premium-card p-10 md:p-14 rounded-[3rem] bg-gradient-to-br from-[#121212] to-[#0a0a0a] border-white/10 relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none group-hover:opacity-[0.06] transition-all duration-1000">
              <Zap className="w-64 h-64 text-[var(--color-anees-green)]" />
           </div>
           <div className="relative z-10 space-y-6 max-w-2xl">
              <div className="flex items-center gap-3">
                 <div className="w-2 h-2 rounded-full bg-[var(--color-anees-green)] accent-glow" />
                 <span className="text-[10px] font-bold text-white/40 uppercase tracking-[0.3em]">Directive {quoteIdx + 1}</span>
              </div>
              <h2 className="text-2xl md:text-4xl font-bold text-white tracking-tight italic leading-tight transition-all duration-500 animate-in fade-in slide-in-from-bottom-2">
                "{MINDSET_QUOTES[quoteIdx].text}"
              </h2>
              <p className="text-[10px] font-black text-[var(--color-anees-green)] uppercase tracking-[0.4em]">— {MINDSET_QUOTES[quoteIdx].author}</p>
           </div>
        </div>
      </header>

      {/* Weekly Grid Activity */}
      <section className="stagger-2">
         <div className="flex items-center justify-between mb-6">
            <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-[var(--color-anees-silver)]">Weekly Consistency Grid</h2>
            <div className="flex gap-2">
               {['M','T','W','T','F','S','S'].map((d, i) => (
                 <div key={`${d}-${i}`} className="text-[8px] font-bold text-white/20 w-8 text-center uppercase">{d}</div>
               ))}
            </div>
         </div>
         <div className="premium-card p-6 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
            {[...Array(7)].map((_, i) => {
              const active = i < 5;
              return (
                <div key={i} className="flex-1 min-w-[40px] flex flex-col gap-2">
                   <div className={`h-24 rounded-2xl transition-all duration-500 border ${active ? 'bg-[var(--color-anees-green)]/10 border-[var(--color-anees-green)]/30' : 'bg-white/5 border-white/5 opacity-30'} flex flex-col items-center justify-center gap-2 group hover:scale-105`}>
                      {active ? <Check className="w-4 h-4 text-[var(--color-anees-green)]" /> : <Clock className="w-4 h-4 text-white/10" />}
                   </div>
                </div>
              );
            })}
         </div>
      </section>

      {/* Main Bento Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 stagger-2">
        
        {/* Left Column: Metrics & Charts */}
        <div className="md:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--color-anees-silver)]">Activities</h2>
            <button 
              onClick={() => setActiveTab('body')}
              className="p-2 bg-[var(--color-anees-green)] rounded-full text-black accent-glow button-press"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { label: 'Active Steps', value: '9720', icon: '👟', color: 'bg-lime-500/20' },
              { label: 'Weight', value: '78.3kg', icon: '⚖️', color: 'bg-pink-500/20' },
              { label: 'Water Intake', value: '3.5L', icon: '💧', color: 'bg-blue-500/20' },
              { label: 'Calories', value: '1750kcal', icon: '🍎', color: 'bg-orange-500/20' },
              { label: 'Sleep', value: '8hr 53min', icon: '🌙', color: 'bg-purple-500/20' },
            ].map((stat, i) => (
              <div key={i} className="premium-card p-6 flex flex-col justify-between group">
                <div className="flex justify-between items-start mb-4">
                  <p className="text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-wider">{stat.label}</p>
                  <span className="text-xl">{stat.icon}</span>
                </div>
                <p className="text-2xl font-bold text-white tracking-tight">{stat.value}</p>
              </div>
            ))}
            {/* Small Chart Mockup card */}
            <div className="premium-card p-6 flex flex-col justify-between group overflow-hidden bg-gradient-to-br from-[#121212] to-[#1a1a1a]">
               <div className="flex justify-between items-start">
                  <p className="text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-wider">Metrics</p>
                  <TrendingUp className="w-4 h-4 text-[var(--color-anees-green)]" />
               </div>
               <div className="h-10 flex items-end gap-1">
                  {[40, 70, 45, 90, 65, 80, 50].map((h, i) => (
                    <div key={i} className="flex-1 bg-[var(--color-anees-green)]/20 rounded-t-sm" style={{ height: `${h}%` }} />
                  ))}
               </div>
            </div>
          </div>

          {/* Body Weight Chart Card */}
          <div className="premium-card p-8 min-h-[300px] relative overflow-hidden">
            <div className="flex justify-between items-center mb-10">
               <div>
                  <p className="text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-wider mb-1">Body Weight Projection</p>
                  <h3 className="text-2xl font-bold text-white">78.3<span className="text-sm font-medium text-[var(--color-anees-silver)] ml-2">kg Current</span></h3>
               </div>
               <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-[var(--color-anees-green)]" />
                     <span className="text-[10px] font-bold text-[var(--color-anees-silver)]">Muscle</span>
                  </div>
                  <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-pink-500" />
                     <span className="text-[10px] font-bold text-[var(--color-anees-silver)]">Body Fat</span>
                  </div>
               </div>
            </div>
            
            <div className="flex items-end justify-between h-40 gap-2 mb-4">
              {[
                { m: 'Jan', v: 80, b: 20 },
                { m: 'Feb', v: 75, b: 25 },
                { m: 'Mar', v: 90, b: 30 },
                { m: 'Apr', v: 60, b: 40 },
                { m: 'May', v: 70, b: 35 },
                { m: 'Jun', v: 85, b: 45 },
                { m: 'Jul', v: 40, b: 55 },
                { m: 'Aug', v: 60, b: 50 },
                { m: 'Sep', v: 95, b: 60 },
              ].map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                   <div className="w-full flex flex-col gap-0.5">
                      <div className="w-full bg-pink-500/20 rounded-t-lg transition-all group-hover:bg-pink-500/40" style={{ height: `${d.b * 0.8}px` }} />
                      <div className="w-full bg-[var(--color-anees-green)]/20 rounded-b-lg transition-all group-hover:bg-[var(--color-anees-green)]/40" style={{ height: `${d.v * 0.8}px` }} />
                   </div>
                   <span className="text-[9px] font-bold text-[var(--color-anees-silver)] mt-2">{d.m}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Schedule & Tasks */}
        <div className="md:col-span-4 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--color-anees-silver)]">Schedule</h2>
            <button className="p-2 bg-white/5 border border-white/10 rounded-full text-white button-press">
              <Clock className="w-4 h-4" />
            </button>
          </div>

          <div className="premium-card p-8 min-h-[500px] flex flex-col">
            <div className="space-y-8 flex-1">
              {[
                { time: '09:00', label: 'Meal Prep', color: 'bg-purple-500' },
                { time: '11:00', label: 'Take Creatine', color: 'bg-blue-500' },
                { time: '13:00', label: 'Arms Day', color: 'bg-orange-500' },
                { time: '15:00', label: 'Rest', color: 'bg-blue-400' },
                { time: '17:00', label: 'Take Pre-Workout', color: 'bg-pink-500' },
              ].map((item, i) => (
                <div key={i} className="flex gap-6 items-center">
                  <span className="text-[10px] font-bold text-[var(--color-anees-silver)] w-10">{item.time}</span>
                  <div className={`p-4 ${item.color} rounded-2xl flex-1 text-white text-xs font-bold shadow-lg shadow-${item.color.split('-')[1]}-500/20`}>
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick AI Advisor */}
          <div className="premium-card p-8 bg-[var(--color-anees-green)] text-black accent-glow button-press group" onClick={() => setActiveTab('ai')}>
             <div className="flex items-center gap-3 mb-4">
                <Bot className="w-5 h-5" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">Neural Intelligence</span>
             </div>
             <p className="text-lg font-bold leading-tight group-hover:underline">Consult your daily optimization plan &rarr;</p>
          </div>
        </div>

      </div>

      {/* Quick Access Actions */}
      <section className="stagger-3">
        <h3 className="text-xs font-bold text-[var(--color-anees-silver)] uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
          <span>Quick Access</span>
          <div className="flex-1 h-px bg-[var(--color-anees-border)]" />
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Start Workout', icon: Plus, tab: 'gym', active: true },
            { label: 'Coach AI', icon: Bot, tab: 'ai', active: false },
            { label: 'Track Meal', icon: Utensils, tab: 'nutrition', active: false },
            { label: 'Progress Shot', icon: Camera, tab: 'body', active: false },
          ].map((action) => {
            const Icon = action.icon || Zap;
            return (
              <button 
                key={action.label}
                onClick={() => setActiveTab(action.tab)}
                className={`flex items-center justify-between p-5 rounded-2xl transition-all group button-press border ${
                  action.active 
                    ? 'bg-[var(--color-anees-green)] border-[var(--color-anees-green)] text-black accent-glow' 
                    : 'bg-[var(--color-anees-card)] border-[var(--color-anees-border)] text-white hover:bg-[rgba(255,255,255,0.04)]'
                }`}
              >
                <div className="flex items-center gap-3 text-sm font-bold tracking-tight">
                  <Icon className="w-4 h-4" />
                  {action.label}
                </div>
                <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </button>
            );
          })}
        </div>
      </section>

    </div>
  );
}
