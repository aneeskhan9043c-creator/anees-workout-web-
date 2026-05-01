import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Shield, Brain, Zap, Target, Activity, Flame, Quote, ChevronRight, CheckCircle2 } from 'lucide-react';

const FIGURES = [
  {
    id: "goggins",
    name: "David Goggins",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/David_Goggins_2_%cropped%.jpg/220px-David_Goggins_2_%cropped%.jpg", 
    title: "Navy SEAL / Ultramarathon Runner",
    principle: "The 40% Rule",
    quote: "When your mind says stop, you're only 40% done. The other 60% is mental.",
    application: "Whatever you think your limit is today, do 10% more. Push past the initial 'no'."
  },
  {
    id: "jocko",
    name: "Jocko Willink",
    title: "Navy SEAL Commander",
    principle: "Extreme Ownership",
    quote: "Discipline equals freedom. The harder the training, the lighter the battlefield.",
    application: "Wake up at 4:30 AM tomorrow. No snooze. Take full ownership of everything in your life today."
  },
  {
    id: "kobe",
    name: "Kobe Bryant",
    title: "Black Mamba",
    principle: "Relentless Volume",
    quote: "Rest at the end, not in the middle.",
    application: "If others are working 8 hours, you work 12. Outwork everyone while they sleep."
  },
  {
    id: "batman",
    name: "Batman / Bruce Wayne",
    title: "The Dark Knight",
    principle: "Identity-Based Action",
    quote: "It's not who you are underneath, it's what you do that defines you.",
    application: "Act like the 2.0 version of yourself today. The feeling will follow the action."
  }
];

export function Mindset() {
  const { setTasks } = useAppContext();
  const [effort, setEffort] = useState(5);
  const [deployedProtocols, setDeployedProtocols] = useState<string[]>([]);

  const handleDeployProtocol = (figure: typeof FIGURES[0]) => {
    if (deployedProtocols.includes(figure.id)) return;

    setTasks(prev => [{
      id: Math.random().toString(),
      title: `PROTOCOL: ${figure.principle} (${figure.name})`,
      category: 'Personal',
      priority: 'High',
      completed: false,
      createdAt: new Date().toISOString()
    }, ...prev]);

    setDeployedProtocols(prev => [...prev, figure.id]);
    
    // Smooth reset after animation
    setTimeout(() => {
      setDeployedProtocols(prev => prev.filter(id => id !== figure.id));
    }, 3000);
  };

  return (
    <div className="space-y-12 animate-fade-in pb-20 max-w-6xl mx-auto">
      <header className="premium-card overflow-hidden relative rounded-[3rem] p-12 md:p-20 stagger-1 border-white/5 flex flex-col items-center text-center shadow-[0_50px_100px_rgba(0,0,0,0.5)]">
         <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent"></div>
         <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-full bg-[radial-gradient(circle,rgba(34,197,94,0.15)_0%,transparent_70%)] blur-3xl animate-pulse"></div>
         </div>
         <div className="relative z-10">
           <div className="p-6 bg-white rounded-[2rem] border border-white/10 mb-10 w-fit mx-auto shadow-2xl">
              <Shield className="w-10 h-10 text-black shadow-[0_0_20px_rgba(255,255,255,0.8)]" />
           </div>
           <p className="text-[var(--color-anees-green)] font-bold text-[10px] uppercase tracking-[0.5em] mb-4">Psychological Warfare</p>
           <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tighter">THE TRENCHES</h1>
           <p className="text-sm md:text-base text-[var(--color-anees-silver)] font-medium max-w-xl mx-auto leading-relaxed group">
              This is where wars are won. Borrow strength from the <span className="text-white font-bold group-hover:text-[var(--color-anees-green)] transition-all">legends</span> until you build your own.
           </p>
         </div>
      </header>

      {/* 40% Rule Calculator */}
      <div className="premium-card p-10 md:p-14 rounded-[3rem] stagger-2 flex flex-col lg:flex-row gap-12 items-center border-white/5 relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-14 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity duration-1000 rotate-12">
            <Activity className="w-64 h-64 text-[var(--color-anees-green)]" />
         </div>
         <div className="flex-1 space-y-8 text-center lg:text-left relative z-10">
           <div>
              <p className="text-[var(--color-anees-green)] font-bold text-[9px] uppercase tracking-[0.3em] mb-2">Neuro-Quantification</p>
              <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight leading-none">Goggins 40% Matrix</h2>
           </div>
           <p className="text-white/40 text-sm font-medium leading-relaxed max-w-md">How hard is your brain telling you today is? (1 = Zero Strain, 10 = Terminal Failure)</p>
           <div className="space-y-4">
              <input 
                type="range" min="1" max="10" 
                value={effort} onChange={(e) => setEffort(parseInt(e.target.value))}
                className="w-full h-3 bg-white/5 rounded-full appearance-none cursor-pointer accent-white hover:accent-[var(--color-anees-green)] transition-all"
              />
              <div className="flex justify-between text-[10px] font-bold text-white/20 uppercase tracking-[0.2em]">
                <span>Homeostatic (1)</span>
                <span className="text-[var(--color-anees-green)]">{effort}/10</span>
                <span>Critical (10)</span>
              </div>
           </div>
         </div>
         <div className="w-full lg:w-[40%] bg-black/40 border border-white/5 rounded-[2.5rem] p-10 text-center shadow-inner relative overflow-hidden group/box transition-all hover:border-[var(--color-anees-green)]/30">
            <div className="absolute inset-0 bg-[var(--color-anees-green)] opacity-0 group-hover/box:opacity-5 transition-opacity blur-[80px]"></div>
            <p className="text-[10px] uppercase text-white/30 tracking-[0.3em] mb-4 font-bold">Neural Potential</p>
            <div className="flex items-center justify-center gap-2 mb-4">
               <p className="text-7xl font-bold text-white tracking-tighter animate-pulse">{Math.round((10 - effort) * 1.5 + 4)}</p>
               <span className="text-3xl font-bold text-[var(--color-anees-green)] accent-glow items-start flex">x</span>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/5 inline-flex items-center gap-2">
               <Flame className="w-3.5 h-3.5 text-orange-500 animate-bounce" />
               <p className="text-[9px] font-bold text-white/50 uppercase tracking-widest leading-none">Vast surplus remaining</p>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 stagger-3">
        {FIGURES.map((figure, i) => {
           const isDeployed = deployedProtocols.includes(figure.id);
           return (
            <div key={figure.name} className={`premium-card p-10 md:p-12 rounded-[2.5rem] flex flex-col justify-between group hover:border-white/20 transition-all duration-500 stagger-${(i%4)+1}`}>
                <div className="space-y-10">
                  <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-3xl font-bold text-white tracking-tight mb-2 group-hover:text-[var(--color-anees-green)] transition-colors duration-500">{figure.name}</h3>
                        <p className="text-[9px] text-[var(--color-anees-green)] uppercase tracking-[0.3em] font-bold">{figure.title}</p>
                    </div>
                    <div className="p-3 bg-white/5 rounded-xl border border-white/5 group-hover:bg-white group-hover:text-black transition-all">
                        <Brain className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/5 rounded-full text-[10px] font-bold uppercase tracking-widest text-white/50 group-hover:text-white transition-colors">
                      <Zap className="w-3 h-3 text-[var(--color-anees-green)]" />
                      {figure.principle}
                    </div>
                    <div className="relative">
                        <Quote className="absolute -top-4 -left-4 w-10 h-10 text-white/5 pointer-events-none group-hover:text-[var(--color-anees-green)]/10 transition-all" />
                        <p className="text-xl font-medium text-white/90 italic leading-[1.6] tracking-tight relative z-10">
                          "{figure.quote}"
                        </p>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => handleDeployProtocol(figure)}
                  className={`mt-10 pt-10 border-t border-white/5 group/app text-left w-full transition-all ${isDeployed ? 'opacity-50' : 'hover:opacity-100'}`}
                >
                  <div className="flex items-center justify-between mb-4">
                      <p className={`text-[10px] uppercase ${isDeployed ? 'text-[var(--color-anees-green)]' : 'text-white/30'} tracking-[0.3em] font-bold flex items-center gap-2 transition-all`}>
                        {isDeployed ? <CheckCircle2 className="w-3 h-3" /> : <Target className="w-3 h-3 text-[var(--color-anees-green)]" />}
                        {isDeployed ? 'MISSION ACTIVE' : 'Implementation Protocol'}
                      </p>
                      {!isDeployed && <ChevronRight className="w-4 h-4 text-white/20 group-hover/app:translate-x-1 group-hover/app:text-[var(--color-anees-green)] transition-all" />}
                  </div>
                  <p className={`text-sm font-medium leading-relaxed transition-colors ${isDeployed ? 'text-[var(--color-anees-green)]' : 'text-white/70 group-hover/app:text-white'}`}>
                    {figure.application}
                  </p>
                </button>
            </div>
           );
        })}
      </div>
    </div>
  );
}
