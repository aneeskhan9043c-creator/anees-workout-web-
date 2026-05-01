import React, { useState, useRef, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Sparkles, Send, Flame, Link, Plus, History, Terminal, Cpu, ArrowUpRight, Settings, Check, Command } from 'lucide-react';
import { askAI } from '../services/aiService';

export function AIAssistant() {
  const { 
    tasks, goals, workouts, bodyPhotos, meals, settings, 
    aiInitialPrompt, setAiInitialPrompt,
    isGogginsMode, setIsGogginsMode,
    gogginsWordLimit, setGogginsWordLimit,
    habits
  } = useAppContext();
  
  const [messages, setMessages] = useState<any[]>(() => {
    const today = new Date().toISOString().split('T')[0];
    const lastDate = localStorage.getItem('anees_last_chat_date');
    const saved = localStorage.getItem('anees_chat');

    if (lastDate && lastDate !== today && saved) {
      // Archive session from the previous active day
      localStorage.setItem(`anees_chat_log_${lastDate}`, saved);
      
      // Update historical index
      const historyIndex = JSON.parse(localStorage.getItem('anees_chat_history_index') || '[]');
      if (!historyIndex.includes(lastDate)) {
        localStorage.setItem('anees_chat_history_index', JSON.stringify([...historyIndex, lastDate]));
      }

      localStorage.removeItem('anees_chat');
      localStorage.setItem('anees_last_chat_date', today);
      return [{ role: 'model', parts: [{ text: `System connection refreshed for ${today}. Previous logs for ${lastDate} archived to the history matrix. Standby for new input.` }] }];
    }

    if (!lastDate) {
      localStorage.setItem('anees_last_chat_date', today);
    }

    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    return [{ role: 'model', parts: [{ text: "System connection established. I am your personal OS intelligence. What is the target for today?" }] }];
  });

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [isSettingsMenuOpen, setIsSettingsMenuOpen] = useState(false);

  const wordLimitOptions = [
    { label: 'Short (60w)', value: 60 },
    { label: 'Medium (120w)', value: 120 },
    { label: 'Detailed (200w)', value: 200 },
    { label: 'Full (no limit)', value: 'No limit' }
  ];

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    localStorage.setItem('anees_chat', JSON.stringify(messages));
    localStorage.setItem('anees_last_chat_date', new Date().toISOString().split('T')[0]);
  }, [messages]);

  const loadArchive = (date: string) => {
    const archived = localStorage.getItem(`anees_chat_log_${date}`);
    if (archived) {
      try {
        const parsed = JSON.parse(archived);
        setMessages(parsed);
        setHistoryOpen(false);
      } catch (e) {
        console.error("Failed to load archive", e);
      }
    }
  };

  const archives = JSON.parse(localStorage.getItem('anees_chat_history_index') || '[]').reverse();

  const generateContext = () => {
    const pendingTasks = tasks.filter(t => !t.completed).length;
    const bodyWeight = meals.length > 0 ? settings.macroTargets.bodyweight : "Unknown";
    const workoutToday = workouts.find(w => new Date(w.date).toDateString() === new Date().toDateString()) ? "Done" : "Pending";
    const habitSummary = habits.map(h => `${h.name}: ${h.streakCount}d streak`).join(', ');
    
    return `Date: ${new Date().toLocaleDateString()}. Workout today: ${workoutToday}. Pending Tasks: ${pendingTasks}. Bodyweight: ${bodyWeight}kg. Habit Streaks: ${habitSummary}.`;
  };

  const handleSend = async (e?: React.FormEvent, explicitPrompt?: string) => {
    e?.preventDefault();
    const text = explicitPrompt || input;
    if (!text.trim()) return;

    const newMessages = [...messages, { role: 'user', parts: [{ text }] }];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);

    try {
      const response = await askAI(newMessages, generateContext(), isGogginsMode, gogginsWordLimit);
      setMessages([...newMessages, { role: 'model', parts: [{ text: response.text }], sources: response.sources }]);
    } catch (err: any) {
      setMessages([...newMessages, { role: 'model', parts: [{ text: `[SYSTEM COMMS ERROR]: ${err.message}` }] }]);
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    if (aiInitialPrompt) {
      handleSend(undefined, aiInitialPrompt);
      setAiInitialPrompt(null);
    }
  }, [aiInitialPrompt, handleSend, setAiInitialPrompt]);

  return (
    <div className="flex flex-col md:flex-row h-full gap-8 animate-fade-in pb-10">
      
      {/* Left Panel: Intelligence Matrix */}
      <div className="w-full md:w-[32%] flex flex-col gap-6 shrink-0 stagger-1 overflow-visible">
         <div className={`premium-card p-8 rounded-[2rem] relative transition-all duration-700 ${isGogginsMode ? 'border-red-500/30' : 'border-white/5'}`}>
            <div className="absolute top-0 right-0 p-8 opacity-[0.05] pointer-events-none overflow-hidden rounded-[2rem] w-full h-full flex justify-end items-start border-none">
               <div className="relative">
                  {isGogginsMode ? <Flame className="w-32 h-32 text-red-500" /> : <Cpu className="w-32 h-32 text-[var(--color-anees-green)]" />}
               </div>
            </div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-8">
                <div>
                   <p className={`font-bold text-[9px] uppercase tracking-[0.3em] mb-1 transition-colors duration-500 ${isGogginsMode ? 'text-red-500' : 'text-[var(--color-anees-green)]'}`}>
                     {isGogginsMode ? 'Stay Hard' : 'Core Intelligence'}
                   </p>
                   <h2 className="text-3xl font-bold text-white tracking-tighter">ANEES AI</h2>
                </div>
                <div className="flex gap-2">
                  <div className="relative">
                    <button 
                      onClick={() => setIsSettingsMenuOpen(!isSettingsMenuOpen)}
                      className={`p-4 bg-white/5 hover:bg-white text-[var(--color-anees-silver)] hover:text-black rounded-2xl transition-all button-press border border-white/5 ${isSettingsMenuOpen ? 'bg-white text-black' : ''}`}
                    >
                      <Settings className="w-5 h-5" />
                    </button>
                    
                    {isSettingsMenuOpen && (
                      <div className="absolute right-0 top-16 w-72 p-8 bg-[#0a0a0a] border border-white/10 rounded-3xl shadow-[0_30px_60px_rgba(0,0,0,0.8)] z-50 animate-in fade-in zoom-in-95 duration-300">
                        <div className="flex items-center gap-3 mb-6">
                           <Command className="w-4 h-4 text-[var(--color-anees-green)]" />
                           <p className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Neural Output Calibration</p>
                        </div>
                        
                        <div className="space-y-6">
                          <div>
                            <div className="flex justify-between items-center mb-4">
                               <p className="text-[9px] font-bold text-white/30 uppercase tracking-widest">Goggins Word Limit</p>
                               <span className="text-[10px] font-black text-[var(--color-anees-green)] uppercase">
                                 {gogginsWordLimit === 'No limit' ? 'Full Archive' : `${gogginsWordLimit} Words`}
                               </span>
                            </div>
                            <input 
                              type="range"
                              min="0"
                              max="3"
                              step="1"
                              value={gogginsWordLimit === 60 ? 0 : gogginsWordLimit === 120 ? 1 : gogginsWordLimit === 200 ? 2 : 3}
                              onChange={(e) => {
                                const val = parseInt(e.target.value);
                                setGogginsWordLimit([60, 120, 200, 'No limit'][val] as any);
                              }}
                              className="w-full h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer accent-[var(--color-anees-green)]"
                            />
                            <div className="flex justify-between mt-3">
                               <span className="text-[8px] font-bold text-white/20">60W</span>
                               <span className="text-[8px] font-bold text-white/20">120W</span>
                               <span className="text-[8px] font-bold text-white/20">200W</span>
                               <span className="text-[8px] font-bold text-white/20">FULL</span>
                            </div>
                          </div>

                          <div className="pt-4 border-t border-white/5">
                             <p className="text-[8px] text-white/30 leading-relaxed font-medium">Calibrating output depth affects neural processing speed and response detail density.</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <button 
                    onClick={() => setMessages([{ role: 'model', parts: [{ text: isGogginsMode ? "Be honest — why didn't you do it?" : "Hey Anees, how are you doing today? How's everything going?" }] }])}
                    className="p-4 bg-white/5 hover:bg-white text-[var(--color-anees-silver)] hover:text-black rounded-2xl transition-all button-press border border-white/5"
                    title="New Session"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>
             
              <div className="space-y-6">
                <div className="bg-white/5 border border-white/5 p-6 rounded-2xl space-y-4">
                   <div className="flex items-center gap-2 mb-2">
                      <Terminal className="w-3 h-3 text-[var(--color-anees-green)]" />
                      <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-white">Live System Context</p>
                   </div>
                   <div className="grid grid-cols-1 gap-3">
                      <div className="flex justify-between items-center p-3 bg-black/20 rounded-xl border border-white/5">
                         <span className="text-[10px] text-[var(--color-anees-silver)] font-medium">Operations Pending</span> 
                         <span className="text-xs font-bold text-white">{tasks.filter(t => !t.completed).length}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-black/20 rounded-xl border border-white/5">
                         <span className="text-[10px] text-[var(--color-anees-silver)] font-medium">Gym Protocol</span> 
                         <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${workouts.length > 0 ? 'bg-[var(--color-anees-green)]/10 text-[var(--color-anees-green)]' : 'text-[var(--color-anees-silver)]'}`}>{workouts.length > 0 ? 'ACKNOWLEDGED' : 'PENDING'}</span>
                      </div>
                   </div>
                </div>
              </div>
            </div>
         </div>

         <div className="premium-card p-8 rounded-[2rem] flex-1 md:overflow-y-auto no-scrollbar flex flex-col">
            <div className="flex items-center justify-between mb-8">
               <div className="flex items-center gap-3">
                  <History className="w-4 h-4 text-[var(--color-anees-silver)]" />
                  <h3 className="text-[10px] text-white uppercase tracking-[0.3em] font-bold">Thought Archives</h3>
               </div>
               <button 
                 onClick={() => setHistoryOpen(!historyOpen)}
                 className="text-[10px] font-bold text-[var(--color-anees-green)] hover:underline opacity-80 hover:opacity-100 transition-all uppercase tracking-widest"
               >
                 {historyOpen ? 'Back' : 'Logs'}
               </button>
            </div>
            
            <div className="flex flex-col gap-3">
              {historyOpen ? (
                 <div className="space-y-2 animate-in fade-in slide-in-from-right-4 duration-300">
                    {archives.length > 0 ? (archives as string[]).map((date: string) => (
                      <button 
                        key={date} 
                        onClick={() => loadArchive(date)}
                        className="w-full text-left bg-white/5 border border-white/5 p-4 rounded-xl text-[10px] font-bold uppercase text-white hover:border-[var(--color-anees-green)] transition-all flex justify-between items-center group button-press"
                      >
                        <span className="tracking-widest">{date}</span>
                        <Plus className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all rotate-45" />
                      </button>
                    )) : (
                      <div className="p-10 text-center border border-dashed border-white/5 rounded-2xl">
                         <p className="text-[9px] text-[var(--color-anees-silver)] uppercase tracking-widest leading-loose">Historical data<br/>not found in core.</p>
                      </div>
                    )}
                 </div>
              ) : (
                <div className="space-y-2 animate-in fade-in slide-in-from-left-4 duration-300">
                  {(isGogginsMode ? [
                    'Call me out',
                    '40% Rule check',
                    'I want to quit',
                    'No excuses plan',
                    'Goggins challenge'
                  ] : [
                    'How am I doing this week?',
                    'What should I eat?',
                    'Plan my day',
                    'I need motivation',
                    'Check my progress'
                  ]).map(p => (
                     <button 
                       key={p} 
                       onClick={() => handleSend(undefined, p)}
                       className={`w-full text-left bg-white/5 border border-white/5 p-5 rounded-xl text-[10px] font-bold uppercase transition-all button-press leading-relaxed tracking-wider ${isGogginsMode ? 'text-red-500/70 hover:text-red-500 hover:border-red-500/40' : 'text-[var(--color-anees-silver)] hover:text-white hover:border-[var(--color-anees-green)]'}`}
                     >
                       {p}
                     </button>
                  ))}
                </div>
              )}
            </div>
         </div>
      </div>

      {/* Right Panel: Neuro-Link Interface */}
      <div className={`flex-1 premium-card rounded-[2.5rem] flex flex-col relative stagger-2 h-[65vh] md:h-auto border transition-all duration-700 overflow-hidden ${isGogginsMode ? 'border-red-500/50 shadow-[0_30px_100px_rgba(239,68,68,0.1)] bg-[rgba(239,68,68,0.02)]' : 'border-white/5'}`}>
        
        {/* Mode-Specific Header */}
        <div className={`px-10 py-6 border-b transition-all duration-500 flex items-center justify-between relative z-20 ${isGogginsMode ? 'border-red-500/20 bg-red-950/10 shadow-[0_10px_40px_rgba(239,68,68,0.1)]' : 'border-white/5 bg-white/5 shadow-[0_10px_40px_rgba(255,255,255,0.05)]'}`}>
           <div className="flex items-center gap-4">
              <div className={`w-3 h-3 rounded-full transition-all duration-1000 ${isGogginsMode ? 'bg-red-500 shadow-[0_0_15px_red] animate-pulse' : 'bg-white shadow-[0_0_15px_white] opacity-50'}`} />
              <div>
                 <h3 className={`text-[10px] font-black uppercase tracking-[0.4em] ${isGogginsMode ? 'text-red-500' : 'text-white'}`}>
                    {isGogginsMode ? 'Stay Hard Protocol' : 'Warm Coach Active'}
                 </h3>
                 <p className="text-[8px] font-bold text-white/20 uppercase tracking-[0.2em] mt-1">Live Intelligence Link</p>
              </div>
           </div>

           <button 
             onClick={() => setIsGogginsMode(!isGogginsMode)}
             className={`px-4 py-3 rounded-xl font-bold text-[9px] uppercase tracking-[0.2em] transition-all flex items-center gap-3 button-press border ${isGogginsMode ? 'bg-red-500/20 border-red-500/50 text-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)]' : 'bg-white/5 border-white/10 text-white/40 hover:text-white hover:border-white/30'}`}
           >
              <Flame className={`w-3 h-3 ${isGogginsMode ? 'animate-pulse' : 'opacity-30'}`} />
              {isGogginsMode ? 'Goggins Mode: ON' : 'Goggins Mode: OFF'}
           </button>
        </div>

        {isGogginsMode && (
          <div className="absolute inset-0 pointer-events-none rounded-[2.5rem] overflow-hidden opacity-20">
            <div className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-[radial-gradient(circle,rgba(239,68,68,0.3)_0%,transparent_70%)] animate-pulse"></div>
            <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-[radial-gradient(circle,rgba(239,68,68,0.3)_0%,transparent_70%)] animate-pulse" style={{ animationDelay: '1s' }}></div>
          </div>
        )}

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 md:p-12 space-y-10 no-scrollbar scroll-smooth relative z-10">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
              <div className={`max-w-[85%] rounded-[2rem] p-8 flex gap-6 flex-col relative transition-all duration-500 ${
                 msg.role === 'user' 
                  ? 'bg-white text-black font-bold mr-4' 
                  : `${isGogginsMode ? 'bg-[#1A0000]' : 'bg-[#1A1A1A]'} border border-white/5 text-white ml-4 shadow-2xl backdrop-blur-3xl`
              }`}>
                {msg.role === 'model' && (
                  <div className={`absolute -left-3 top-8 w-1 h-12 rounded-full accent-glow transition-colors duration-500 ${isGogginsMode ? 'bg-red-500' : 'bg-[var(--color-anees-green)]'}`} />
                )}
                <div className="flex gap-6 w-full">
                  {msg.role === 'model' && (
                    <div className="flex flex-col items-center gap-2">
                      <div className={`w-10 h-10 rounded-2xl bg-black/40 flex items-center justify-center shrink-0 border border-white/10 group shadow-inner transition-colors duration-500 ${isGogginsMode ? 'border-red-500/20' : ''}`}>
                        {isGogginsMode ? (
                          <Flame className="w-5 h-5 text-red-500 animate-pulse" />
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-[var(--color-anees-green)] flex items-center justify-center animate-pulse">
                            <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-anees-green)]" />
                          </div>
                        )}
                      </div>
                      {isGogginsMode && <span className="text-[7px] font-bold text-red-500 tracking-[0.2em] whitespace-nowrap">STAY HARD</span>}
                    </div>
                  )}
                  <div className="w-full">
                    <p className={`whitespace-pre-wrap leading-relaxed ${msg.role === 'user' ? 'text-lg italic tracking-tight' : 'text-base font-medium text-white/90'}`}>
                      {msg.parts[0].text}
                    </p>
                  </div>
                </div>
                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-8 pt-8 border-t border-white/5 space-y-5">
                    <p className="text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-[0.3em]">Neural Verification Nodes</p>
                    <div className="flex flex-wrap gap-3">
                       {msg.sources.map((s: any, sIdx: number) => {
                         let label = "Intel Node";
                         let activeColor = "border-[var(--color-anees-green)] text-[var(--color-anees-green)] bg-[rgba(34,197,94,0.05)]";
                         
                         const uri = s.uri?.toLowerCase() || '';
                         if (uri.includes('reddit.com')) {
                           label = "Reddit";
                         } else if (uri.includes('pubmed') || uri.includes('nih.gov')) {
                           label = "PubMed";
                         } else if (uri.includes('twitter.com') || uri.includes('x.com')) {
                           label = "Twitter/X";
                         } else if (uri.includes('google.com')) {
                           label = "Google";
                         } else if (s.title) {
                           label = s.title.length > 20 ? s.title.substring(0, 20) + "..." : s.title;
                         }

                         return (
                           <a 
                             key={sIdx} 
                             href={s.uri} 
                             target="_blank" 
                             rel="noopener noreferrer"
                             className={`group flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-[9px] font-black text-white/50 transition-all duration-300 hover:border-[var(--color-anees-green)] hover:text-white hover:bg-white/10 shadow-lg button-press whitespace-nowrap`}
                           >
                             <Link className="w-2.5 h-2.5 group-hover:text-[var(--color-anees-green)] transition-colors" />
                             <span className="tracking-widest capitalize">{label}</span>
                             <ArrowUpRight className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-all -ml-1 text-[var(--color-anees-green)]" />
                           </a>
                         );
                       })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {isTyping && (
             <div className="flex justify-start ml-2 items-center gap-6 animate-in fade-in duration-500">
                <div className="bg-white/5 border border-white/5 rounded-2xl px-6 py-4 flex gap-2 items-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-anees-green)] animate-bounce accent-glow"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-anees-green)] animate-bounce accent-glow [animation-delay:0.2s]"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-anees-green)] animate-bounce accent-glow [animation-delay:0.4s]"></div>
                </div>
                <div className="flex flex-col">
                   <span className="text-[10px] font-bold text-[var(--color-anees-green)] uppercase tracking-[0.4em] animate-pulse">Syncing...</span>
                </div>
             </div>
          )}
        </div>

        <div className="p-8 md:p-10 border-t border-white/5 bg-black/20 backdrop-blur-3xl relative z-10">
          <form onSubmit={handleSend} className="flex gap-4 items-center">
            <div className="flex-1 relative group">
              <input 
                type="text" 
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder={isGogginsMode ? "Report status..." : "How's it going, coach?"} 
                className={`w-full bg-white/5 border border-white/5 rounded-2xl px-8 py-5 text-base font-medium text-white focus:outline-none focus:border-[var(--color-anees-green)] transition-all placeholder:text-white/10 ${isGogginsMode ? 'focus:border-red-500/50' : ''}`}
              />
              <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-3">
                 <div className={`w-2 h-2 rounded-full transition-all duration-1000 ${input.trim() ? (isGogginsMode ? 'bg-red-500 shadow-[0_0_10px_red]' : 'bg-[var(--color-anees-green)] shadow-[0_0_10px_var(--color-anees-green)]') : 'bg-white opacity-10'}`} />
              </div>
            </div>
            <button 
              type="submit" 
              disabled={isTyping || !input.trim()}
              className={`w-16 h-16 shrink-0 bg-white text-black rounded-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-20 disabled:hover:scale-100 shadow-[0_20px_40px_rgba(255,255,255,0.1)] button-press ${isGogginsMode ? 'hover:bg-red-500' : 'hover:bg-[var(--color-anees-green)]'}`}
            >
              <Send className="w-6 h-6 ml-0.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
