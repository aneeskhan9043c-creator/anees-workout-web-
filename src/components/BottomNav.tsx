import React from 'react';
import { LayoutDashboard, Dumbbell, Bot, Utensils, ListTodo, Flame } from 'lucide-react';

export function BottomNav({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) {
  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard },
    { id: 'gym', icon: Dumbbell },
    { id: 'ai', icon: Bot },
    { id: 'streaks', icon: Flame },
    { id: 'nutrition', icon: Utensils },
    { id: 'tasks', icon: ListTodo },
  ];

  return (
    <div className="md:hidden fixed bottom-8 left-1/2 -translate-x-1/2 w-[92%] max-w-[420px] bg-black/40 backdrop-blur-3xl border border-white/5 z-50 px-4 py-4 flex justify-between items-center rounded-3xl shadow-[0_40px_80px_rgba(0,0,0,0.8)]">
      {navItems.map(item => {
        const isActive = activeTab === item.id;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`
              relative w-14 h-14 flex flex-col items-center justify-center rounded-2xl transition-all duration-500 button-press
              ${isActive 
                ? 'bg-[var(--color-anees-green)] text-black shadow-[0_10px_25px_rgba(182,255,51,0.2)]' 
                : 'text-[var(--color-anees-silver)] hover:bg-white/5 hover:text-white'}
            `}
          >
            <Icon className={`w-5 h-5 transition-transform duration-500 ${isActive ? 'scale-110' : ''}`} />
          </button>
        )
      })}
    </div>
  );
}
