import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Plus, Target, Trash2, ArrowUpRight, Compass } from 'lucide-react';
import { Goal } from '../types';

export function Goals() {
  const { goals, setGoals, setActiveTab } = useAppContext();
  const [showAdd, setShowAdd] = useState(false);
  
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Career');
  const [target, setTarget] = useState('');
  const [targetDate, setTargetDate] = useState('');

  const addGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const newGoal: Goal = {
      id: Math.random().toString(),
      title, category, target, targetDate,
      startDate: new Date().toISOString(),
      progress: 0,
      notes: ''
    };
    setGoals([...goals, newGoal]);
    setTitle(''); setTarget(''); setTargetDate('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-10 animate-fade-in pb-20 max-w-5xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 stagger-1">
        <div>
           <p className="text-[var(--color-anees-green)] font-bold text-xs uppercase tracking-[0.2em] mb-2">strategic intent</p>
           <h1 className="text-4xl font-bold tracking-tight text-white">Project Directives</h1>
           <p className="text-[var(--color-anees-text-secondary)] mt-1 font-medium italic">"Vision without execution is hallucination."</p>
        </div>
        <button 
          onClick={() => setShowAdd(!showAdd)} 
          className="bg-white text-black px-8 py-4 rounded-2xl text-[11px] font-bold uppercase tracking-widest hover:scale-105 active:scale-95 shadow-[0_15px_35px_rgba(255,255,255,0.15)] transition-all flex items-center justify-center button-press"
        >
          <Plus className="w-5 h-5 mr-3" /> Initialize Directive
        </button>
      </header>

      {showAdd && (
        <form onSubmit={addGoal} className="premium-card p-10 space-y-8 stagger-2 animate-in slide-in-from-top-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-[0.3em]">Directive Label</label>
              <input type="text" required value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-[rgba(255,255,255,0.03)] border border-white/5 rounded-2xl p-5 text-sm text-white focus:outline-none focus:border-[var(--color-anees-green)] transition-all" placeholder="e.g. Master the Blade" />
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-[0.3em]">System Domain</label>
              <select value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-[rgba(255,255,255,0.03)] border border-white/5 rounded-2xl p-5 text-sm text-white focus:outline-none focus:border-[var(--color-anees-green)] cursor-pointer appearance-none">
                <option className="bg-[#16181D]">Fitness</option>
                <option className="bg-[#16181D]">Career</option>
                <option className="bg-[#16181D]">Finance</option>
                <option className="bg-[#16181D]">Personal Growth</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-[0.3em]">End-state Objective</label>
              <input type="text" required value={target} onChange={e => setTarget(e.target.value)} className="w-full bg-[rgba(255,255,255,0.03)] border border-white/5 rounded-2xl p-5 text-sm text-white focus:outline-none focus:border-[var(--color-anees-green)] transition-all" placeholder="e.g. 75kg lean body mass" />
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-[0.3em]">Target Horizon</label>
              <input type="date" required value={targetDate} onChange={e => setTargetDate(e.target.value)} className="w-full bg-[rgba(255,255,255,0.03)] border border-white/5 rounded-2xl p-5 text-sm text-white focus:outline-none focus:border-[var(--color-anees-green)] text-white" style={{colorScheme:'dark'}} />
            </div>
          </div>
          <button type="submit" className="bg-[var(--color-anees-green)] text-black px-8 py-5 rounded-2xl text-[11px] font-bold uppercase tracking-widest hover:scale-105 transition-all w-full accent-glow button-press">
            Commit to Protocol
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 stagger-3">
        {goals.map(goal => (
          <div key={goal.id} className={`premium-card p-10 flex flex-col justify-between group transition-all duration-500 overflow-hidden ${goal.progress >= 100 ? 'border-[var(--color-anees-green)] bg-[rgba(34,197,94,0.02)]' : 'hover:border-white/20'}`}>
            <div className="flex justify-between items-start mb-10">
              <div>
                <span className="text-[10px] font-bold text-[var(--color-anees-green)] uppercase tracking-[0.25em] bg-[rgba(34,197,94,0.08)] px-3 py-1.5 rounded-lg mb-4 inline-block">{goal.category}</span>
                <h3 className="text-3xl font-bold text-white tracking-tight leading-tight">{goal.title}</h3>
              </div>
              <div className="text-right">
                <span className="text-4xl font-bold text-white tracking-tighter">{goal.progress}<span className="text-sm ml-0.5 opacity-40">%</span></span>
              </div>
            </div>
            
            <div className="space-y-2 mb-8">
               <div className="flex justify-between text-[10px] font-bold text-[rgba(255,255,255,0.2)] uppercase tracking-widest">
                  <span>Directive Progress</span>
                  <span className={goal.progress >= 100 ? 'text-[var(--color-anees-green)]' : ''}>{goal.progress >= 100 ? 'COMPLETE' : 'IN PROGRESS'}</span>
               </div>
               <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden shadow-inner">
                 <div 
                   className={`h-full transition-all duration-1000 ease-out accent-glow ${goal.progress >= 100 ? 'bg-[var(--color-anees-green)]' : 'bg-white'}`} 
                   style={{ width: `${Math.min(goal.progress, 100)}%` }} 
                 />
               </div>
            </div>
            
            <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl mb-8 group-hover:bg-white/10 transition-colors">
              <div className="flex items-center gap-3">
                 <div className="p-2 rounded-lg bg-black/40"><Target className="w-4 h-4 text-[var(--color-anees-green)]"/></div>
                 <div>
                    <p className="text-[9px] font-bold text-[var(--color-anees-silver)] uppercase tracking-widest leading-none mb-1">Target</p>
                    <p className="text-xs font-bold text-white leading-none">{goal.target}</p>
                 </div>
              </div>
              <div className="text-right">
                <p className="text-[9px] font-bold text-[var(--color-anees-silver)] uppercase tracking-widest leading-none mb-1">Horizon</p>
                <p className="text-xs font-bold text-white leading-none">{new Date(goal.targetDate).toLocaleDateString()}</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <button onClick={() => {
                const newProg = prompt('Update execution status (0-100):', goal.progress.toString());
                if (newProg !== null && !isNaN(parseInt(newProg))) {
                  setGoals(goals.map(g => g.id === goal.id ? { ...g, progress: parseInt(newProg) } : g));
                }
              }} className="flex-1 bg-white/5 border border-white/10 px-4 py-4 rounded-2xl text-[11px] font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-all button-press">
                Update
              </button>
              <button 
                onClick={() => setActiveTab('ai')}
                className="flex-[2] bg-[rgba(34,197,94,0.05)] border border-[rgba(34,197,94,0.1)] text-[var(--color-anees-green)] px-4 py-4 rounded-2xl text-[11px] font-bold uppercase tracking-widest hover:bg-[var(--color-anees-green)] hover:text-black transition-all flex items-center justify-center gap-2 group/btn button-press">
                <ArrowUpRight className="w-4 h-4 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                Strategic Plan
              </button>
              <button onClick={() => setGoals(goals.filter(g => g.id !== goal.id))} className="p-4 rounded-2xl border border-white/5 text-[rgba(239,68,68,0.3)] hover:bg-red-500/10 hover:text-red-500 transition-all button-press">
                 <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
        {goals.length === 0 && (
          <div className="col-span-full premium-card p-24 text-center border-dashed group hover:bg-white/5 transition-all button-press cursor-pointer" onClick={() => setShowAdd(true)}>
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6 border border-white/5 group-hover:border-[var(--color-anees-green)] transition-all">
                <Compass className="w-6 h-6 text-[var(--color-anees-silver)] group-hover:text-white transition-colors" />
            </div>
            <p className="text-[12px] font-bold text-[var(--color-anees-silver)] uppercase tracking-[0.3em] group-hover:text-white transition-colors">No Directives Logged. Define your Path.</p>
          </div>
        )}
      </div>
    </div>
  );
}
