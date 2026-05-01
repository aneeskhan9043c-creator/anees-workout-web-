import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Plus, Trash2, Crosshair, TrendingUp, Sparkles, ChefHat, Camera } from 'lucide-react';
import { Meal } from '../types';

const COMMON_FOODS = [
  { name: '2 Rotis', cals: 160, p: 5, c: 32, f: 2 },
  { name: '1 cup Daal', cals: 180, p: 12, c: 28, f: 3 },
  { name: 'Chicken Karahi (200g)', cals: 320, p: 38, c: 8, f: 16 },
  { name: '2 Eggs scrambled', cals: 180, p: 12, c: 1, f: 14 },
  { name: '1 cup Dahi', cals: 100, p: 8, c: 7, f: 4 },
  { name: 'Biryani (1 plate)', cals: 550, p: 28, c: 72, f: 18 },
  { name: 'Protein Shake (1 scoop)', cals: 120, p: 25, c: 5, f: 2 }
];

export function Nutrition() {
  const { meals, setMeals, settings, setSettings, setActiveTab, setAiInitialPrompt } = useAppContext();
  const [showAdd, setShowAdd] = useState(false);
  const [mealForm, setMealForm] = useState({ name: '', type: 'Lunch', calories: '', protein: '', carbs: '', fat: '' });

  // Filter today's meals
  const todayMeals = meals.filter(m => {
    const mealDate = new Date(m.date);
    const today = new Date();
    return mealDate.getDate() === today.getDate() &&
           mealDate.getMonth() === today.getMonth() &&
           mealDate.getFullYear() === today.getFullYear();
  });

  const handleAskAICoach = () => {
    const goalType = settings.macroTargets.goalType;
    const targets = settings.macroTargets;
    const recentMeals = todayMeals.map(m => `${m.name} (${m.calories}kcal)`).join(', ');
    
    const prompt = `Based on my current goal of "${goalType}" and my daily macro targets (Calories: ${targets.calories}, Protein: ${targets.protein}g, Carbs: ${targets.carbs}g, Fat: ${targets.fat}g), please provide a weekly Pakistani meal plan. My recent meals today were: ${recentMeals || 'None logged yet'}. Ensure the plan uses common Pakistani ingredients like Roti, Daal, Sabzi, and Lean Meats, but strictly optimized for my ${goalType} goal. Break it down into daily suggestions for Breakfast, Lunch, and Dinner.`;
    
    setAiInitialPrompt(prompt);
    setActiveTab('ai');
  };

  const dailyTotals = todayMeals.reduce((acc, curr) => ({
    calories: acc.calories + curr.calories,
    protein: acc.protein + curr.protein,
    carbs: acc.carbs + curr.carbs,
    fat: acc.fat + curr.fat
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  const targets = settings.macroTargets;

  const getProgressWidth = (current: number, target: number) => `${Math.min((current/target)*100, 100)}%`;
  const getStatusColor = (current: number, target: number) => {
     if (current > target + (target * 0.1)) return 'bg-[var(--color-anees-red)] accent-glow'; // Over
     if (current >= target * 0.9) return 'bg-[var(--color-anees-green)] accent-glow'; // On track
     return 'bg-white/40 opacity-70'; // Under
  };

  const handleQuickAdd = (food: typeof COMMON_FOODS[0]) => {
     const newMeal: Meal = {
        id: Math.random().toString(),
        date: new Date().toISOString(),
        name: food.name,
        type: 'Snack',
        calories: food.cals,
        protein: food.p,
        carbs: food.c,
        fat: food.f
     };
     setMeals([newMeal, ...meals]);
  };

  const handleManualAdd = (e: React.FormEvent) => {
     e.preventDefault();
     const newMeal: Meal = {
        id: Math.random().toString(),
        date: new Date().toISOString(),
        name: mealForm.name,
        type: mealForm.type as any,
        calories: parseInt(mealForm.calories) || 0,
        protein: parseInt(mealForm.protein) || 0,
        carbs: parseInt(mealForm.carbs) || 0,
        fat: parseInt(mealForm.fat) || 0
     };
     setMeals([newMeal, ...meals]);
     setMealForm({ name: '', type: 'Lunch', calories: '', protein: '', carbs: '', fat: '' });
     setShowAdd(false);
  };

  const handleImageLog = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      const placeholderMeal: Meal = {
         id: Math.random().toString(),
         date: new Date().toISOString(),
         name: "Neural Analysis in progress...",
         type: 'Lunch',
         calories: 0,
         protein: 0,
         carbs: 0,
         fat: 0
      };
      setMeals([placeholderMeal, ...meals]);
      
      try {
        const prompt = "Analyze this meal photo. Provide the meal name and estimated macros (calories, protein, carbs, fat). Response format: { \"name\": \"...\", \"calories\": 0, \"protein\": 0, \"carbs\": 0, \"fat\": 0 }";
        const systemPrompt = "You are ANEES AI, a nutrition expert. Analyze images of food and return accurate JSON macro estimates. Return ONLY JSON.";
        
        const { callGeminiAI } = await import('../services/aiService');
        const text = await callGeminiAI(prompt, systemPrompt, base64.split(',')[1]);
        
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
           const parsed = JSON.parse(jsonMatch[0]);
           setMeals(prev => prev.map(m => m.id === placeholderMeal.id ? { ...m, ...parsed, id: Math.random().toString() } : m));
        } else {
           throw new Error("Neural extraction failed.");
        }
      } catch (err) {
        setMeals(prev => prev.map(m => m.id === placeholderMeal.id ? { ...m, name: "Neural Link Error: Manual Input Required" } : m));
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-12 animate-fade-in pb-20 max-w-6xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 stagger-1">
        <div>
           <div className="flex items-center gap-2 mb-2">
              <ChefHat className="w-3.5 h-3.5 text-[var(--color-anees-green)]" />
              <p className="text-[var(--color-anees-green)] font-bold text-[9px] uppercase tracking-[0.4em]">Metabolic Data</p>
           </div>
           <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tighter">Fuel Protocol</h1>
        </div>
        <div className="flex gap-3">
          <div className="relative overflow-hidden group">
             <input 
               type="file" 
               accept="image/*" 
               onChange={handleImageLog}
               className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
             />
             <button className="bg-white/5 border border-white/5 p-4 rounded-xl text-white hover:bg-white hover:text-black transition-all flex items-center gap-2 group button-press">
               <Camera className="w-4 h-4 text-[var(--color-anees-silver)] group-hover:text-black" />
             </button>
          </div>
          <button 
            onClick={handleAskAICoach} 
            className="bg-white/5 border border-white/5 p-4 rounded-xl text-[10px] font-bold text-white uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-2 group button-press"
          >
            <Sparkles className="w-3.5 h-3.5 text-[var(--color-anees-green)]" />
            AI Optimized
          </button>
          <button 
            onClick={() => setShowAdd(!showAdd)} 
            className="bg-white text-black px-10 py-4 rounded-xl text-[11px] font-bold uppercase tracking-widest hover:bg-[var(--color-anees-green)] hover:scale-105 active:scale-95 shadow-[0_20px_40px_rgba(255,255,255,0.1)] transition-all flex items-center button-press"
          >
            <Plus className="w-4 h-4 mr-2" /> Log Input
          </button>
        </div>
      </header>

      {/* Macro Tracking Dashboard */}
      <div className="premium-card p-10 stagger-2 overflow-hidden relative">
         <div className="absolute top-0 right-0 p-10 opacity-[0.03] pointer-events-none">
            <ChefHat className="w-64 h-64" />
         </div>
         <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-10 mb-12">
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-[11px] font-bold text-[var(--color-anees-silver)] uppercase tracking-[0.3em] mb-4">Master Calibration</h2>
              <div className="flex items-end gap-2 justify-center md:justify-start">
                <span className="text-6xl font-bold text-white tracking-tighter leading-none">{dailyTotals.calories}</span>
                <span className="text-lg font-bold text-[var(--color-anees-silver)] mb-1">/ {targets.calories} CAL</span>
              </div>
            </div>
            
            <div className="flex-1 w-full grid grid-cols-3 gap-6">
               {[
                 { label: 'Prot', current: dailyTotals.protein, max: targets.protein },
                 { label: 'Carb', current: dailyTotals.carbs, max: targets.carbs },
                 { label: 'Fats', current: dailyTotals.fat, max: targets.fat },
               ].map(m => (
                 <div key={m.label} className="text-center">
                    <p className="text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-widest mb-2">{m.label}</p>
                    <p className="text-xl font-bold text-white">{m.current}<span className="text-[10px] ml-1 opacity-40">g</span></p>
                    <div className="mt-3 w-full h-1 bg-white/5 rounded-full overflow-hidden">
                       <div 
                         className="h-full bg-[var(--color-anees-green)] accent-glow transition-all duration-700" 
                         style={{ width: getProgressWidth(m.current, m.max) }}
                       />
                    </div>
                 </div>
               ))}
            </div>
         </div>

         <div className="relative z-10 space-y-2">
            <div className="flex justify-between items-center text-[10px] font-bold text-[var(--color-anees-silver)] uppercase tracking-[0.2em]">
               <span>Intake Gradient</span>
               <span>{Math.round((dailyTotals.calories / targets.calories) * 100)}% Consumed</span>
            </div>
            <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden">
               <div 
                   className={`h-full transition-all duration-1000 ease-out ${getStatusColor(dailyTotals.calories, targets.calories)}`}
                   style={{ width: getProgressWidth(dailyTotals.calories, targets.calories) }}
               />
            </div>
         </div>
      </div>

      {showAdd && (
         <div className="premium-card p-10 stagger-3 animate-in slide-in-from-top-4 duration-500">
            <h3 className="text-[11px] font-bold text-white uppercase tracking-widest mb-6 border-b border-white/5 pb-4">Manual Input Interface</h3>
            <form onSubmit={handleManualAdd} className="grid grid-cols-2 md:grid-cols-6 gap-6">
               <input className="col-span-2 bg-[rgba(255,255,255,0.03)] border border-white/5 p-4 rounded-xl text-sm text-white focus:border-[var(--color-anees-green)] focus:outline-none transition-all" placeholder="Resource Name" value={mealForm.name} onChange={e => setMealForm({...mealForm, name: e.target.value})} required />
               <select className="col-span-2 md:col-span-1 bg-[rgba(255,255,255,0.03)] border border-white/5 p-4 rounded-xl text-sm text-white appearance-none focus:border-[var(--color-anees-green)] focus:outline-none transition-all cursor-pointer" value={mealForm.type} onChange={e => setMealForm({...mealForm, type: e.target.value})}>
                 {['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Post-workout'].map(t => <option key={t} className="bg-[#16181D]">{t}</option>)}
               </select>
               <input type="number" className="bg-[rgba(255,255,255,0.03)] border border-white/5 p-4 rounded-xl text-sm text-white focus:border-[var(--color-anees-green)] focus:outline-none transition-all" placeholder="Cals" value={mealForm.calories} onChange={e => setMealForm({...mealForm, calories: e.target.value})} required />
               <input type="number" className="bg-[rgba(255,255,255,0.03)] border border-white/5 p-4 rounded-xl text-sm text-white focus:border-[var(--color-anees-green)] focus:outline-none transition-all" placeholder="Pro (g)" value={mealForm.protein} onChange={e => setMealForm({...mealForm, protein: e.target.value})} />
               <button type="submit" className="col-span-2 md:col-span-1 bg-white text-black rounded-xl text-[11px] font-bold tracking-widest uppercase transition-all hover:bg-[var(--color-anees-green)] hover:scale-105 button-press">Confirm</button>
            </form>

            <h3 className="text-[11px] font-bold text-[var(--color-anees-silver)] uppercase tracking-widest mt-12 mb-6 border-b border-white/5 pb-4">Protocol Presets (Quick Access)</h3>
            <div className="flex flex-wrap gap-3">
               {COMMON_FOODS.map((food, i) => (
                  <button 
                    key={i} 
                    onClick={() => handleQuickAdd(food)}
                    className="bg-[rgba(255,255,255,0.03)] border border-white/5 hover:border-[var(--color-anees-green)] px-5 py-3 rounded-xl text-[11px] text-[var(--color-anees-silver)] hover:text-white transition-all flex items-center gap-3 button-press"
                  >
                     <span className="font-medium">{food.name}</span>
                     <span className="w-1 h-1 rounded-full bg-white/10" />
                     <span className="font-bold text-[var(--color-anees-green)]">{food.cals}kcal</span>
                  </button>
               ))}
            </div>
         </div>
      )}

      {/* Fuel Log Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-4">
         {todayMeals.map(meal => (
            <div key={meal.id} className="premium-card p-8 group flex flex-col hover:border-[rgba(34,197,94,0.3)] transition-all duration-500">
               <div className="flex justify-between items-start mb-6">
                 <div>
                    <div className="text-[9px] font-bold text-[var(--color-anees-green)] uppercase tracking-[0.2em] mb-2 px-2 py-1 bg-[rgba(34,197,94,0.1)] rounded-md inline-block">{meal.type}</div>
                    <h3 className="text-xl font-bold text-white tracking-tight">{meal.name}</h3>
                 </div>
                 <button onClick={() => setMeals(prev => prev.filter(m => m.id !== meal.id))} className="text-[var(--color-anees-silver)] hover:text-[var(--color-anees-red)] opacity-0 group-hover:opacity-100 transition-all p-2 bg-white/5 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                 </button>
               </div>
               
               <div className="mt-auto grid grid-cols-4 gap-2 pt-6 border-t border-white/5">
                  {[
                    { label: 'CAL', val: meal.calories },
                    { label: 'PRO', val: `${meal.protein}g` },
                    { label: 'CRB', val: `${meal.carbs}g` },
                    { label: 'FAT', val: `${meal.fat}g` },
                  ].map(stat => (
                    <div key={stat.label} className="text-center">
                      <p className="text-[9px] font-bold text-[var(--color-anees-silver)] uppercase tracking-widest mb-1">{stat.label}</p>
                      <p className="text-xs font-bold text-white">{stat.val}</p>
                    </div>
                  ))}
               </div>
            </div>
         ))}
         {todayMeals.length === 0 && !showAdd && (
            <button 
              className="col-span-full premium-card p-20 flex flex-col items-center justify-center border-dashed group hover:bg-[rgba(255,255,255,0.01)] transition-all button-press" 
              onClick={() => setShowAdd(true)}
            >
               <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-6 border border-white/5 group-hover:border-[var(--color-anees-green)] transition-all">
                  <Plus className="w-6 h-6 text-[var(--color-anees-silver)] group-hover:text-[var(--color-anees-green)]" />
               </div>
               <p className="text-[12px] font-bold text-[var(--color-anees-silver)] uppercase tracking-[0.3em] group-hover:text-white transition-colors">Awaiting Daily Calibration</p>
            </button>
         )}
      </div>
    </div>
  );
}
