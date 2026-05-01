import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Play, Pause, RotateCcw, Check, Plus, Trash2, ArrowRight, Activity, Dumbbell } from 'lucide-react';

interface ExerciseBlock {
  id: string;
  name: string;
  targetSets: number;
  targetReps: string;
  restSeconds: number;
  completedSets: number;
  isActive: boolean;
  isResting: boolean;
  isFinished: boolean;
  timeRemaining: number;
  isPaused: boolean;
  notes: string;
}

const BEGINNER_PLAN = [
  { name: 'Squat', sets: 3, reps: '10', rest: 90 },
  { name: 'Bench Press', sets: 3, reps: '10', rest: 90 },
  { name: 'Barbell Row', sets: 3, reps: '10', rest: 90 },
  { name: 'Overhead Press', sets: 3, reps: '8', rest: 90 },
];

const INTERMEDIATE_PUSH = [
  { name: 'Bench Press', sets: 4, reps: '8', rest: 120 },
  { name: 'Incline DB Press', sets: 3, reps: '10', rest: 90 },
  { name: 'Cable Fly', sets: 3, reps: '12', rest: 60 },
  { name: 'Lateral Raise', sets: 4, reps: '15', rest: 60 },
  { name: 'Tricep Pushdown', sets: 3, reps: '12', rest: 60 },
];

function TimerRing({ max, current, isResting }: { max: number, current: number, isResting: boolean }) {
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const fillPercentage = (current / max) * 100;
  const strokeDashoffset = circumference - (fillPercentage / 100) * circumference;
  
  return (
    <div className="relative flex items-center justify-center w-24 h-24">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={radius} stroke="rgba(255,255,255,0.06)" strokeWidth="6" fill="none" />
        <circle 
          cx="50" cy="50" r={radius} 
          stroke={isResting ? 'var(--color-anees-green)' : 'var(--color-anees-silver)'} 
          strokeWidth="6" fill="none" 
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-1000 ease-linear"
        />
      </svg>
      <div className="absolute font-mono text-[20px] font-bold text-white">
        {Math.floor(current / 60)}:{(current % 60).toString().padStart(2, '0')}
      </div>
    </div>
  );
}

export function Gym() {
  const { workouts, setWorkouts, settings, setSettings } = useAppContext();
  const [activePlan, setActivePlan] = useState<'Beginner'|'Intermediate'|'Advanced'>(settings.trainingPlan);
  const [sessionActive, setSessionActive] = useState(false);
  const [exercises, setExercises] = useState<ExerciseBlock[]>([]);
  const [globalTime, setGlobalTime] = useState(0);
  const [globalTimerActive, setGlobalTimerActive] = useState(false);

  // Global Session Timer
  useEffect(() => {
    let interval: any;
    if (globalTimerActive) {
      interval = setInterval(() => setGlobalTime(prev => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [globalTimerActive]);

  const [isAddingBlock, setIsAddingBlock] = useState(false);
  const [newBlockName, setNewBlockName] = useState('');
  const [newBlockSets, setNewBlockSets] = useState(3);
  const [newBlockReps, setNewBlockReps] = useState('10');

  // Block Timers: Independent for each exercise
  useEffect(() => {
    let interval: any;
    if (sessionActive) {
      interval = setInterval(() => {
        setExercises(prev => prev.map(ex => {
          if (ex.isResting && !ex.isPaused && ex.timeRemaining > 0) {
            return { ...ex, timeRemaining: ex.timeRemaining - 1 };
          } else if (ex.isResting && ex.timeRemaining === 0) {
             // Rest finished
             return { ...ex, isResting: false };
          }
          return ex;
        }));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [sessionActive]);

  const toggleTimer = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExercises(prev => prev.map(ex => ex.id === id ? { ...ex, isPaused: !ex.isPaused } : ex));
  };

  const resetTimer = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExercises(prev => prev.map(ex => ex.id === id ? { ...ex, timeRemaining: ex.restSeconds, isPaused: true } : ex));
  };

  const loadPlan = (planData: any[], planName: string) => {
    setActivePlan(planName as any);
    setSettings(prev => ({...prev, trainingPlan: planName as any}));
    const loaded = planData.map((e, i) => ({
      id: Math.random().toString(),
      name: e.name,
      targetSets: e.sets,
      targetReps: e.reps,
      restSeconds: e.rest,
      completedSets: 0,
      isActive: i === 0, // First active
      isResting: false,
      isFinished: false,
      timeRemaining: e.rest,
      isPaused: true,
      notes: ''
    }));
    setExercises(loaded);
    setGlobalTime(0);
    setSessionActive(true);
    setGlobalTimerActive(true);
  };

  const handleSetComplete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExercises(prev => prev.map(ex => {
      if (ex.id === id) {
        const newCompleted = Math.min(ex.completedSets + 1, ex.targetSets);
        const isNowFinished = newCompleted >= ex.targetSets;
        return {
          ...ex,
          completedSets: newCompleted,
          isResting: true, 
          isPaused: false, // Auto-start rest timer
          timeRemaining: ex.restSeconds, 
          isFinished: isNowFinished,
        };
      }
      return ex;
    }));
  };

  const manuallyActivate = (id: string) => {
    setExercises(prev => prev.map(ex => ({
      ...ex,
      isActive: ex.id === id
    })));
  };

  const skipRest = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExercises(prev => prev.map(ex => {
       if (ex.id === id) {
          if (ex.completedSets >= ex.targetSets) {
            // activate next
            let newlyFinished = [...prev];
            const idx = newlyFinished.findIndex(x => x.id === id);
            newlyFinished[idx].isFinished = true;
            newlyFinished[idx].isResting = false;
            newlyFinished[idx].isActive = false;
            if (idx + 1 < newlyFinished.length) {
              newlyFinished[idx + 1].isActive = true;
            }
            return newlyFinished[idx];
          } else {
             return { ...ex, isResting: false, timeRemaining: 0 };
          }
       }
       return ex;
    }));
  };

  const handleRestChange = (id: string, value: string) => {
    const num = parseInt(value) || 0;
    setExercises(prev => prev.map(ex => ex.id === id ? { ...ex, restSeconds: num } : ex));
  };
  
  const handleFieldChange = (id: string, field: keyof ExerciseBlock, value: any) => {
    setExercises(prev => prev.map(ex => ex.id === id ? { ...ex, [field]: value } : ex));
  };

  const addCustomBlock = () => {
    if (!newBlockName.trim()) return;
    const newEx: ExerciseBlock = {
      id: Math.random().toString(),
      name: newBlockName,
      targetSets: newBlockSets,
      targetReps: newBlockReps,
      restSeconds: 60,
      completedSets: 0,
      isActive: exercises.length === 0,
      isResting: false,
      isFinished: false,
      timeRemaining: 60,
      isPaused: true,
      notes: ''
    };
    setExercises([...exercises, newEx]);
    setIsAddingBlock(false);
    setNewBlockName('');
  };

  const endSession = () => {
    setGlobalTimerActive(false);
    const newWorkout = {
      id: Math.random().toString(),
      date: new Date().toISOString(),
      type: activePlan,
      duration: Math.floor(globalTime / 60),
      totalSets: exercises.reduce((acc, curr) => acc + curr.completedSets, 0),
      exercises: exercises.map(e => e.name),
      notes: '',
      completed: true
    };
    setWorkouts([newWorkout, ...workouts]);
    setSessionActive(false);
    
    // Neural Celebration Sequence
    const celebration = document.createElement('div');
    celebration.className = 'fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-3xl animate-in fade-in duration-700';
    celebration.innerHTML = `
      <div class="text-center space-y-8 scale-90 animate-in zoom-in-95 duration-700">
        <div class="w-28 h-28 bg-[var(--color-anees-green)] rounded-full flex items-center justify-center mx-auto shadow-[0_0_80px_rgba(34,197,94,0.6)] accent-glow">
          <svg class="w-14 h-14 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path></svg>
        </div>
        <div class="space-y-4">
           <h2 class="text-6xl font-black text-white tracking-tighter uppercase italic">PROTOCOL ACCOMPLISHED</h2>
           <p class="text-[var(--color-anees-green)] font-bold tracking-[0.6em] uppercase text-[10px] animate-pulse">MISSION DATA LOGGED TO CORE ARCHIVE</p>
        </div>
      </div>
    `;
    document.body.appendChild(celebration);
    setTimeout(() => {
       celebration.style.opacity = '0';
       celebration.style.transition = 'opacity 1s ease';
    }, 2500);
    setTimeout(() => document.body.removeChild(celebration), 3500);
  };

  const completedCount = exercises.filter(e => e.isFinished).length;
  const progressPercent = exercises.length > 0 ? (completedCount / exercises.length) * 100 : 0;

  return (
    <div className="space-y-12 animate-fade-in pb-20 max-w-6xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 stagger-1">
        <div>
           <div className="flex items-center gap-2 mb-2">
              <Dumbbell className="w-3.5 h-3.5 text-[var(--color-anees-green)]" />
              <p className="text-[var(--color-anees-green)] font-bold text-[9px] uppercase tracking-[0.4em]">Neuromuscular Data</p>
           </div>
           <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tighter">Training Protocol</h1>
        </div>
        {!sessionActive && (
          <div className="flex bg-white/5 p-1.5 rounded-2xl border border-white/5 shadow-2xl backdrop-blur-xl">
             {['Beginner', 'Intermediate', 'Advanced'].map(t => (
               <button 
                  key={t}
                  onClick={() => setActivePlan(t as any)}
                  className={`px-6 py-3 text-[11px] font-bold uppercase tracking-widest rounded-xl transition-all ${activePlan === t ? 'bg-[var(--color-anees-green)] text-black shadow-[0_10px_25px_rgba(182,255,51,0.2)]' : 'text-[var(--color-anees-silver)] hover:text-white'}`}
               >
                  {t}
               </button>
             ))}
          </div>
        )}
      </header>

      {!sessionActive ? (
        <div className="stagger-2 space-y-6">
          <div className="premium-card p-10 flex flex-col md:flex-row gap-8 items-center justify-between group overflow-hidden">
             <div className="absolute top-0 right-0 p-8 opacity-5">
               <Activity className="w-40 h-40" />
             </div>
             <div className="relative z-10 text-center md:text-left">
               <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">Active Protocol: {activePlan}</h2>
               <p className="text-sm font-medium text-[var(--color-anees-silver)] leading-relaxed max-w-md">
                 Ready to execute the {activePlan} training matrix. All systems calibrated for maximum output.
               </p>
             </div>
             <button 
               onClick={() => loadPlan(activePlan === 'Beginner' ? BEGINNER_PLAN : INTERMEDIATE_PUSH, activePlan)}
               className="relative z-10 w-full md:w-auto bg-[var(--color-anees-green)] text-black px-10 py-5 rounded-2xl font-bold uppercase tracking-widest text-xs hover:scale-105 active:scale-95 transition-all shadow-[0_10px_30px_rgba(34,197,94,0.3)] accent-glow button-press"
             >
               Initialize Training
             </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="premium-card p-8 group">
               <h3 className="text-xs font-bold text-[var(--color-anees-silver)] uppercase tracking-widest mb-6 flex items-center justify-between">
                 <span>Protocol Map</span>
                 <span className="text-[var(--color-anees-green)] opacity-50 group-hover:opacity-100 transition-opacity">Active Preview</span>
               </h3>
               <div className="space-y-4">
                 {(activePlan === 'Beginner' ? BEGINNER_PLAN : INTERMEDIATE_PUSH).map((e, i) => (
                   <div key={i} className="flex justify-between items-center bg-[rgba(255,255,255,0.02)] p-4 rounded-xl border border-transparent hover:border-[var(--color-anees-border)] transition-all">
                     <span className="text-white font-semibold text-sm">{e.name}</span>
                     <div className="flex items-center gap-4">
                        <span className="text-xs font-bold text-[var(--color-anees-silver)] uppercase tracking-tighter">{e.sets} SETS</span>
                        <span className="w-1 h-1 rounded-full bg-[var(--color-anees-border)]" />
                        <span className="text-xs font-bold text-[var(--color-anees-green)] uppercase tracking-tighter">{e.reps} REPS</span>
                     </div>
                   </div>
                 ))}
               </div>
             </div>

             <div className="premium-card p-8 flex flex-col justify-between">
                <div>
                   <h3 className="text-xs font-bold text-[var(--color-anees-silver)] uppercase tracking-widest mb-4">Manual Override</h3>
                   <p className="text-sm font-medium text-[var(--color-anees-silver)] mb-6 leading-relaxed">
                     Switch to manual execution mode. Create blocks dynamically during your session. Optimal for adaptive training.
                   </p>
                </div>
                <button 
                  onClick={() => { setExercises([]); setSessionActive(true); setGlobalTime(0); setGlobalTimerActive(true); }}
                  className="w-full flex items-center justify-center gap-2 py-4 px-6 border border-[var(--color-anees-border)] hover:bg-[rgba(255,255,255,0.04)] rounded-2xl text-xs font-bold text-white uppercase tracking-widest transition-all button-press"
                >
                  <Plus className="w-4 h-4" /> Start Blank Matrix
                </button>
             </div>
          </div>
        </div>
      ) : (
        <div className="stagger-2 space-y-8">
          {/* Active Session HUD */}
          <div className="premium-card p-6 flex flex-col md:flex-row justify-between items-center gap-6 sticky top-6 z-40 shadow-2xl backdrop-blur-xl bg-[rgba(22,24,29,0.85)] border-[rgba(255,255,255,0.1)]">
             <div className="flex items-center gap-8 w-full md:w-auto">
               <div>
                 <p className="text-[10px] text-[var(--color-anees-silver)] font-bold uppercase tracking-widest mb-1">Time Elapsed</p>
                 <p className="font-mono text-3xl font-bold text-white leading-none">
                   {Math.floor(globalTime / 60).toString().padStart(2, '0')}:{(globalTime % 60).toString().padStart(2, '0')}
                 </p>
               </div>
               <div className="h-10 w-px bg-[var(--color-anees-border)]" />
               <div className="flex-1">
                 <div className="flex justify-between items-center mb-2">
                   <span className="text-[10px] text-[var(--color-anees-silver)] font-bold uppercase tracking-widest">Training Progress</span>
                   <span className="text-[10px] font-bold text-[var(--color-anees-green)]">{completedCount}/{exercises.length}</span>
                 </div>
                 <div className="w-full md:w-56 h-1.5 bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden">
                   <div 
                     className="h-full bg-[var(--color-anees-green)] transition-all duration-700 ease-out accent-glow" 
                     style={{ width: `${progressPercent}%` }} 
                   />
                 </div>
               </div>
             </div>
             
             <button 
               onClick={endSession}
               className="w-full md:w-auto bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.2)] text-[var(--color-anees-red)] px-8 py-4 rounded-2xl text-[11px] font-bold uppercase tracking-widest hover:bg-[var(--color-anees-red)] hover:text-white transition-all button-press"
             >
               Finalize Session
             </button>
          </div>

          {/* Exercise HUDs */}
          <div className="space-y-6">
             {isAddingBlock && (
               <div className="premium-card p-10 animate-in fade-in slide-in-from-top-4 duration-500 border-[var(--color-anees-green)]/30">
                  <div className="flex items-center gap-3 mb-8">
                     <Plus className="w-5 h-5 text-[var(--color-anees-green)]" />
                     <h3 className="text-xl font-bold text-white uppercase tracking-tighter">Add Custom Block</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                     <div className="space-y-2">
                        <label className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">Exercise Name</label>
                        <input 
                          type="text" 
                          value={newBlockName}
                          onChange={e => setNewBlockName(e.target.value)}
                          placeholder="e.g. Hammer Curls"
                          className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white font-bold focus:outline-none focus:border-[var(--color-anees-green)] transition-all"
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">Target Sets</label>
                        <input 
                          type="number" 
                          value={newBlockSets}
                          onChange={e => setNewBlockSets(parseInt(e.target.value) || 0)}
                          className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white font-bold focus:outline-none focus:border-[var(--color-anees-green)] transition-all"
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">Target Reps</label>
                        <input 
                          type="text" 
                          value={newBlockReps}
                          onChange={e => setNewBlockReps(e.target.value)}
                          placeholder="e.g. 10-12"
                          className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white font-bold focus:outline-none focus:border-[var(--color-anees-green)] transition-all"
                        />
                     </div>
                  </div>
                  <div className="flex gap-4">
                     <button onClick={addCustomBlock} className="flex-1 bg-[var(--color-anees-green)] text-black py-5 rounded-2xl text-xs font-bold uppercase tracking-widest button-press">Add to Matrix</button>
                     <button onClick={() => setIsAddingBlock(false)} className="flex-1 bg-white/5 text-white py-5 rounded-2xl text-xs font-bold uppercase tracking-widest button-press">Cancel</button>
                  </div>
               </div>
             )}

             {exercises.map((ex) => (
                <div 
                  key={ex.id} 
                  onClick={() => !ex.isActive && !ex.isFinished && manuallyActivate(ex.id)}
                  className={`
                    premium-card group transition-all duration-500 overflow-hidden
                    ${ex.isFinished ? 'opacity-40 scale-[0.98]' : 
                      ex.isActive ? 'border-[var(--color-anees-green)] bg-[rgba(34,197,94,0.02)] shadow-[0_12px_40px_-12px_rgba(34,197,94,0.15)] ring-1 ring-[var(--color-anees-green)]/20' : 
                      'cursor-pointer hover:border-[rgba(255,255,255,0.15)]'}
                  `}
                >
                  <div className="p-8">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                      <div>
                        <div className="flex items-center gap-3">
                           {ex.isActive && !ex.isResting && !ex.isFinished ? (
                             <input 
                               type="text" 
                               value={ex.name}
                               onChange={(e) => handleFieldChange(ex.id, 'name', e.target.value)}
                               className="text-2xl font-bold text-white tracking-tight bg-transparent border-b border-white/10 focus:outline-none focus:border-[var(--color-anees-green)]"
                             />
                           ) : (
                             <h3 className="text-2xl font-bold text-white tracking-tight">{ex.name}</h3>
                           )}
                           {ex.isFinished && <div className="p-1 rounded-full bg-[var(--color-anees-green)]"><Check className="w-3 h-3 text-black" /></div>}
                        </div>
                        <div className="mt-2 flex items-center gap-4">
                           <div className="flex items-center gap-1">
                              <span className="text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-widest">Protocol:</span>
                              {ex.isActive && !ex.isResting && !ex.isFinished ? (
                                <div className="flex items-center gap-1">
                                  <input 
                                    type="number" 
                                    value={ex.targetSets}
                                    onChange={(e) => handleFieldChange(ex.id, 'targetSets', parseInt(e.target.value) || 0)}
                                    className="w-8 bg-transparent border-b border-white/10 text-white text-[10px] font-bold text-center focus:outline-none focus:border-[var(--color-anees-green)]"
                                  />
                                  <span className="text-[10px] font-bold text-white/20">x</span>
                                  <input 
                                    type="text" 
                                    value={ex.targetReps}
                                    onChange={(e) => handleFieldChange(ex.id, 'targetReps', e.target.value)}
                                    className="w-12 bg-transparent border-b border-white/10 text-white text-[10px] font-bold text-center focus:outline-none focus:border-[var(--color-anees-green)]"
                                  />
                                </div>
                              ) : (
                                <span className="text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-widest">{ex.targetSets}x{ex.targetReps}</span>
                              )}
                           </div>
                           <div className="w-1 h-1 rounded-full bg-[rgba(255,255,255,0.1)]" />
                           <div className="text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-widest flex items-center gap-2">
                             Rest: {ex.isActive && !ex.isResting && !ex.isFinished ? (
                               <input 
                                 type="number" 
                                 value={ex.restSeconds} 
                                 onChange={(e) => handleRestChange(ex.id, e.target.value)}
                                 className="w-12 bg-transparent border-b border-[rgba(255,255,255,0.1)] text-[var(--color-anees-green)] text-center focus:outline-none focus:border-[var(--color-anees-green)]"
                               />
                             ) : <span>{ex.restSeconds}s</span>}
                           </div>
                        </div>
                      </div>
                      
                      {ex.isActive && !ex.isFinished && (
                        <div className="mt-6">
                           <p className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] mb-2">Neural Notes / Observations</p>
                           <textarea 
                             value={ex.notes}
                             onChange={(e) => handleFieldChange(ex.id, 'notes', e.target.value)}
                             placeholder="e.g. Slower eccentric on last set..."
                             className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white text-xs focus:outline-none focus:border-[var(--color-anees-green)] transition-all resize-none h-20"
                           />
                        </div>
                      )}

                      <div className="flex gap-2">
                        {[...Array(ex.targetSets)].map((_, i) => (
                          <div 
                            key={i} 
                            className={`w-10 h-1.5 rounded-full transition-all duration-500 ${i < ex.completedSets ? 'bg-[var(--color-anees-green)] accent-glow' : 'bg-[rgba(255,255,255,0.05)]'}`}
                          />
                        ))}
                      </div>
                    </div>

                    {ex.isActive && !ex.isFinished && (
                      <div className="flex flex-col md:flex-row items-center justify-between gap-10 pt-10 border-t border-[rgba(255,255,255,0.06)] animate-in fade-in slide-in-from-top-4 duration-500">
                        <div className="flex flex-col items-center gap-4 flex-1 md:flex-none">
                           <p className="text-[11px] font-bold text-[var(--color-anees-silver)] uppercase tracking-tighter">PHASE TIMER</p>
                           <div className="flex flex-col items-center gap-4">
                              <TimerRing max={ex.restSeconds} current={ex.timeRemaining} isResting={ex.isResting} />
                              <div className="flex gap-2">
                                 <button onClick={(e) => toggleTimer(ex.id, e)} className="p-2 bg-white/5 hover:bg-white rounded-lg text-white hover:text-black transition-all">
                                    {ex.isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                                 </button>
                                 <button onClick={(e) => resetTimer(ex.id, e)} className="p-2 bg-white/5 hover:bg-white rounded-lg text-white hover:text-black transition-all">
                                    <RotateCcw className="w-3.5 h-3.5" />
                                 </button>
                              </div>
                           </div>
                        </div>
                        
                        <div className="flex flex-col items-center flex-1">
                           <p className="text-[11px] font-bold text-[var(--color-anees-silver)] uppercase tracking-widest mb-2">CURRENT STATE</p>
                           <div className="flex items-end gap-1">
                              <span className="text-5xl font-bold text-white leading-none">{ex.completedSets + 1}</span>
                              <span className="text-xl font-bold text-[rgba(255,255,255,0.2)] mb-1">/ {ex.targetSets}</span>
                           </div>
                        </div>

                        <div className="flex-1 flex justify-center md:justify-end gap-3 w-full md:w-auto">
                           {ex.isResting ? (
                             <button onClick={(e) => skipRest(ex.id, e)} className="group flex-1 md:flex-none flex items-center justify-center gap-2 border border-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.04)] px-8 py-5 rounded-2xl text-[11px] font-bold uppercase tracking-widest transition-all button-press">
                               <span>Skip Rest</span>
                               <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                             </button>
                           ) : (
                             <button onClick={(e) => handleSetComplete(ex.id, e)} className="flex-1 md:flex-none bg-white text-black px-10 py-5 rounded-2xl text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-white/90 hover:scale-[1.02] active:scale-95 transition-all shadow-[0_15px_35px_rgba(255,255,255,0.15)] flex items-center justify-center">
                               <Check className="w-5 h-5 mr-3" /> SET COMPLETED
                             </button>
                           )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
             ))}
          </div>
          
          <button 
             onClick={() => setIsAddingBlock(true)}
             className="w-full border border-dashed border-[rgba(255,255,255,0.1)] hover:border-[rgba(255,255,255,0.3)] hover:bg-[rgba(255,255,255,0.02)] p-6 rounded-2xl text-[11px] font-bold uppercase tracking-widest text-[rgba(255,255,255,0.3)] hover:text-white transition-all flex items-center justify-center gap-4"
          >
            <div className="w-8 h-8 rounded-full bg-[rgba(255,255,255,0.02)] flex items-center justify-center"><Plus className="w-4 h-4" /></div>
            Add Modular Block
          </button>
        </div>
      )}

      {/* HISTORICAL DATA */}
      {!sessionActive && workouts.length > 0 && (
         <div className="premium-card p-10 stagger-4 mt-20">
            <div className="flex items-center justify-between mb-10">
               <h3 className="text-xs font-bold text-white uppercase tracking-[0.3em]">Historical Archive</h3>
               <div className="text-[10px] font-bold text-[rgba(255,255,255,0.3)] uppercase tracking-widest">Sync Active</div>
            </div>
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[rgba(34,197,94,0.1)] text-[10px] text-[var(--color-anees-silver)] uppercase tracking-widest font-bold">
                    <th className="pb-5 px-4">Timestamp</th>
                    <th className="pb-5 px-4 tracking-tighter">Protocol Type</th>
                    <th className="pb-5 px-4 tracking-tighter">Duration (Min)</th>
                    <th className="pb-5 px-4 tracking-tighter">Total Load (Sets)</th>
                    <th className="pb-5 px-4 text-center">Protocol Integrity</th>
                  </tr>
                </thead>
                <tbody className="text-[13px]">
                  {workouts.map(w => (
                     <tr key={w.id} className="border-b border-[rgba(255,255,255,0.03)] hover:bg-[rgba(255,255,255,0.01)] group transition-all">
                       <td className="py-6 px-4 font-mono text-[11px] text-[var(--color-anees-silver)]">{new Date(w.date).toLocaleDateString(undefined, {month: '2-digit', day: '2-digit', year: '2-digit'})}</td>
                       <td className="py-6 px-4 text-white font-bold tracking-tight">{w.type}</td>
                       <td className="py-6 px-4 font-semibold text-[rgba(255,255,255,0.6)]">{w.duration}M</td>
                       <td className="py-6 px-4 font-semibold text-[rgba(255,255,255,0.6)]">{w.totalSets}S</td>
                       <td className="py-6 px-4">
                         <div className="flex items-center justify-center">
                            <button onClick={() => setWorkouts(prev => prev.filter(x => x.id !== w.id))} className="text-[rgba(239,68,68,0.2)] hover:text-red-500 transition-colors p-2 hover:bg-[rgba(239,68,68,0.05)] rounded-lg">
                              <Trash2 className="w-4 h-4" />
                            </button>
                         </div>
                       </td>
                     </tr>
                  ))}
                </tbody>
              </table>
            </div>
         </div>
      )}
    </div>
  );
}
