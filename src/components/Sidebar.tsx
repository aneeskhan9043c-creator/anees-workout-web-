import React from 'react';
import { 
  Settings, 
  LayoutDashboard, 
  Dumbbell, 
  Utensils, 
  Bot, 
  ListTodo, 
  Target, 
  Camera, 
  Rss,
  Trophy,
  Activity,
  Flame
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenSettings?: () => void;
}

export function Sidebar({ activeTab, setActiveTab, onOpenSettings }: SidebarProps) {
  const mainNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'gym', label: 'Training', icon: Dumbbell },
    { id: 'nutrition', label: 'Nutrition', icon: Utensils },
    { id: 'ai', label: 'Neural Intelligence', icon: Bot },
    { id: 'tasks', label: 'Operation Tasks', icon: ListTodo },
    { id: 'streaks', label: 'Habit Streaks', icon: Flame },
    { id: 'mindset', label: 'Mindset Protocol', icon: Trophy },
    { id: 'news', label: 'Pulse Feed', icon: Rss },
  ];

  const subNav = [
    { id: 'goals', label: 'Personal Targets', icon: Target },
    { id: 'body', label: 'Body Progression', icon: Camera },
  ];

  return (
    <aside className="hidden md:flex inset-y-0 left-0 z-50 w-[260px] bg-[var(--color-anees-sidebar)] border-r border-white/5 flex-col flex-shrink-0 h-screen sticky top-0 overflow-hidden">
      {/* Header */}
      <div className="p-8 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--color-anees-green)] flex items-center justify-center accent-glow">
            <Activity className="w-6 h-6 text-black" />
          </div>
          <span className="font-bold text-2xl tracking-tighter text-white">ANEES</span>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-4 space-y-8 overflow-y-auto no-scrollbar scroll-smooth">
        
        {/* MAIN Section */}
        <div className="space-y-4">
          <p className="px-4 text-[10px] font-black uppercase text-white/20 tracking-[0.3em]">Main Protocol</p>
          <div className="space-y-1">
            {mainNav.map((item) => {
              const isActive = activeTab === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`
                    w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl transition-all duration-500 group button-press
                    ${isActive 
                      ? 'bg-[var(--color-anees-green)] text-black font-bold shadow-[0_10px_30px_rgba(182,255,51,0.15)]' 
                      : 'text-[var(--color-anees-silver)] hover:bg-white/5 hover:text-white'
                    }
                  `}
                >
                  <Icon className={`w-5 h-5 transition-transform duration-500 group-hover:scale-110`} />
                  <span className="text-[13px] tracking-tight">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ANALYTICS Section */}
        <div className="space-y-4">
          <p className="px-4 text-[10px] font-black uppercase text-white/20 tracking-[0.3em]">Analytics</p>
          <div className="space-y-1">
            {subNav.map((item) => {
              const isActive = activeTab === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`
                    w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl transition-all duration-500 group button-press
                    ${isActive 
                      ? 'bg-[var(--color-anees-green)] text-black font-bold shadow-[0_10px_30px_rgba(182,255,51,0.15)]' 
                      : 'text-[var(--color-anees-silver)] hover:bg-white/5 hover:text-white'
                    }
                  `}
                >
                  <Icon className={`w-5 h-5 transition-transform duration-500 group-hover:scale-110`} />
                  <span className="text-[13px] tracking-tight">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-8 space-y-4 mt-auto">
        <button 
           onClick={onOpenSettings}
           className="w-full flex items-center gap-3 px-4 py-3 text-[var(--color-anees-silver)] hover:text-white transition-all group"
        >
          <Settings className="w-4 h-4 transition-transform group-hover:rotate-90" />
          <span className="text-xs font-bold uppercase tracking-widest">Settings</span>
        </button>
         <div className="pt-4 border-t border-white/5">
            <div className="flex items-center gap-3 px-1 text-[var(--color-anees-silver)] opacity-50 hover:opacity-100 transition-opacity cursor-pointer">
               <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                  <Trophy className="w-4 h-4" />
               </div>
               <span className="text-[10px] font-bold uppercase tracking-widest">Session Beta</span>
            </div>
         </div>
      </div>
    </aside>
  );
}
