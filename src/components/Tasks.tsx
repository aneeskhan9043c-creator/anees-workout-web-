import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Plus, Check, Trash2, ListTodo, Zap } from 'lucide-react';
import { Task, Category, Priority } from '../types';

export function Tasks() {
  const { tasks, setTasks } = useAppContext();
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<Category>('Work');
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>('Med');

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    
    const newTask: Task = {
      id: Math.random().toString(),
      title: newTaskTitle,
      category: newTaskCategory,
      priority: newTaskPriority,
      completed: false,
      createdAt: new Date().toISOString()
    };
    
    setTasks([...tasks, newTask]);
    setNewTaskTitle('');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const progressPercent = tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);

  const getPriorityColor = (p: Priority) => {
    return p === 'High' ? 'text-[var(--color-anees-red)]' : p === 'Med' ? 'text-[var(--color-anees-silver)]' : 'text-[var(--color-anees-text-secondary)]';
  };

  const getCategoryColor = (c: Category) => {
    const map: Record<Category, string> = {
      'Gym': 'bg-[rgba(34,197,94,0.3)] border-[rgba(34,197,94,0.5)]',
      'Nutrition': 'bg-[rgba(34,197,94,0.2)] border-[rgba(34,197,94,0.4)]',
      'Recovery': 'bg-white/10 border-white/20',
      'Personal': 'bg-purple-500/20 border-purple-500/30',
      'Work': 'bg-blue-500/20 border-blue-500/30',
      'Learning': 'bg-cyan-500/20 border-cyan-500/30'
    };
    return map[c] || 'bg-gray-500/20 border-gray-500/30';
  };

  return (
    <div className="space-y-10 animate-fade-in pb-20 max-w-5xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 stagger-1">
        <div>
           <p className="text-[var(--color-anees-green)] font-bold text-xs uppercase tracking-[0.2em] mb-2">Operations Center</p>
           <h1 className="text-4xl font-bold tracking-tight text-white">Daily Protocol</h1>
           <p className="text-[var(--color-anees-text-secondary)] mt-1 font-medium italic">"Execution is the only measure of success."</p>
        </div>
        <div className="flex bg-[var(--color-anees-card)] p-5 border border-[var(--color-anees-border)] rounded-2xl shadow-xl w-full md:w-80 group">
          <div className="flex-1">
             <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-bold text-white uppercase tracking-[0.2em]">Efficiency Index</span>
                <span className="text-[10px] font-bold text-[var(--color-anees-green)] group-hover:scale-110 transition-transform">{progressPercent}%</span>
             </div>
             <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
               <div className="bg-[var(--color-anees-green)] h-full transition-all duration-1000 ease-out accent-glow shadow-[0_0_15px_rgba(34,197,94,0.3)]" style={{ width: `${progressPercent}%` }}></div>
             </div>
          </div>
        </div>
      </header>

      <form onSubmit={addTask} className="premium-card p-10 flex flex-col md:flex-row gap-8 items-end stagger-2 group overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none group-hover:opacity-[0.06] transition-opacity duration-500">
           <Zap className="w-40 h-40" />
        </div>
        <div className="flex-1 w-full space-y-2 relative z-10">
          <label className="block text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-[0.3em]">Module Objective</label>
          <input 
            type="text" 
            value={newTaskTitle}
            onChange={e => setNewTaskTitle(e.target.value)}
            className="w-full bg-[rgba(255,255,255,0.03)] border border-white/5 rounded-2xl px-5 py-5 text-sm text-white focus:outline-none focus:border-[var(--color-anees-green)] transition-all placeholder:text-[rgba(255,255,255,0.1)]"
            placeholder="Define next operation..."
          />
        </div>
        <div className="w-full md:w-56 space-y-2 relative z-10">
          <label className="block text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-[0.3em]">Domain</label>
          <select 
            value={newTaskCategory}
            onChange={e => setNewTaskCategory(e.target.value as Category)}
            className="w-full bg-[rgba(255,255,255,0.03)] border border-white/5 rounded-2xl px-5 py-5 text-sm text-white focus:outline-none focus:border-[var(--color-anees-green)] transition-all cursor-pointer appearance-none"
          >
            <option value="Gym" className="bg-[#16181D]">Gym</option>
            <option value="Nutrition" className="bg-[#16181D]">Nutrition</option>
            <option value="Recovery" className="bg-[#16181D]">Recovery</option>
            <option value="Personal" className="bg-[#16181D]">Personal</option>
            <option value="Work" className="bg-[#16181D]">Work</option>
            <option value="Learning" className="bg-[#16181D]">Learning</option>
          </select>
        </div>
        <div className="w-full md:w-56 space-y-2 relative z-10">
          <label className="block text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-[0.3em]">Priority</label>
          <select 
            value={newTaskPriority}
            onChange={e => setNewTaskPriority(e.target.value as Priority)}
            className="w-full bg-[rgba(255,255,255,0.03)] border border-white/5 rounded-2xl px-5 py-5 text-sm text-white focus:outline-none focus:border-[var(--color-anees-green)] transition-all cursor-pointer appearance-none"
          >
            <option value="High" className="bg-[#16181D]">CRITICAL</option>
            <option value="Med" className="bg-[#16181D]">STANDARD</option>
            <option value="Low" className="bg-[#16181D]">SECONDARY</option>
          </select>
        </div>
        <button type="submit" className="w-full md:w-auto bg-white text-black px-10 py-5 rounded-2xl text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-[var(--color-anees-green)] hover:scale-105 active:scale-95 transition-all shadow-[0_15px_35px_rgba(255,255,255,0.15)] flex items-center justify-center button-press relative z-10">
          <Plus className="w-5 h-5 md:mr-2" /> <span className="hidden md:inline">Synchronize</span>
        </button>
      </form>

      <div className="space-y-4 stagger-3">
        {tasks.map(task => (
          <div key={task.id} className={`premium-card group flex items-center gap-6 p-6 transition-all duration-500 overflow-hidden ${task.completed ? 'opacity-40 hover:opacity-100 scale-[0.99] border-white/5 bg-transparent' : 'hover:border-white/20'}`}>
            <button 
              onClick={() => toggleTask(task.id)}
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border-2 transition-all duration-300 ${task.completed ? 'bg-[var(--color-anees-green)] border-[var(--color-anees-green)] text-black' : 'border-white/10 text-transparent hover:border-[var(--color-anees-green)]'}`}
            >
              <Check className={`w-5 h-5 transition-transform duration-300 ${task.completed ? 'scale-110' : 'scale-50'}`} />
            </button>
            <div className="flex-1 min-w-0">
              <p className={`text-lg font-bold tracking-tight mb-2 transition-all duration-500 ${task.completed ? 'line-through text-[var(--color-anees-silver)] decoration-[var(--color-anees-green)]' : 'text-white'}`}>{task.title}</p>
              <div className="flex items-center gap-3">
                <span className={`text-[10px] font-bold px-3 py-1 rounded-md border uppercase tracking-wider ${getCategoryColor(task.category)} text-white`}>{task.category}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-white/10" />
                <span className={`text-[10px] font-bold uppercase tracking-[0.2em] ${getPriorityColor(task.priority)}`}>{task.priority} Priority</span>
              </div>
            </div>
            <button onClick={() => deleteTask(task.id)} className="text-[rgba(239,68,68,0.2)] hover:text-red-500 p-3 transition-colors opacity-0 group-hover:opacity-100 bg-white/5 rounded-xl hover:bg-red-500/10">
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        ))}
        {tasks.length === 0 && (
          <div className="premium-card p-24 text-center border-dashed group hover:bg-white/5 transition-all button-press cursor-pointer">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6 border border-white/5 group-hover:border-[var(--color-anees-green)] transition-all">
                <ListTodo className="w-6 h-6 text-[var(--color-anees-silver)] group-hover:text-white transition-colors" />
            </div>
            <p className="text-[12px] font-bold text-[var(--color-anees-silver)] uppercase tracking-[0.3em] group-hover:text-white transition-colors">Daily Matrix Clear. Awaiting Objective.</p>
          </div>
        )}
      </div>
    </div>
  );
}
