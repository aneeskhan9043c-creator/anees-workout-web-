import React, { useState } from 'react';
import { Camera, Sparkles, Trash2, ArrowUpRight, ChevronDown, Activity, Plus, Image as ImageIcon } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { BodyPhoto } from '../types';

export function BodyProgress() {
  const { bodyPhotos, setBodyPhotos, settings } = useAppContext();
  const [isUploading, setIsUploading] = useState(false);
  const [weight, setWeight] = useState('');

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      
      const newPhoto: BodyPhoto = {
        id: Math.random().toString(),
        date: new Date().toISOString(),
        imageUrl: base64,
        weight: parseFloat(weight) || settings.macroTargets.bodyweight,
        analysis: "AI vision simulated for privacy. Estimate: ~15% BF. Focus on upper chest and lateral delts."
      };
      
      setBodyPhotos([...bodyPhotos, newPhoto].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
      setIsUploading(false);
      setWeight('');
    };
    reader.readAsDataURL(file);
  };

  const analyzePhoto = async (photoId: string) => {
    const photo = bodyPhotos.find(p => p.id === photoId);
    if (!photo) return;
    
    // Neural Analysis Initiation
    setBodyPhotos(prev => prev.map(p => p.id === photoId ? { ...p, analysis: "Analyzing neural markers..." } : p));
    
    try {
      const prompt = `Analyze this body progress photo. Anees is ${photo.weight}kg. Provide a bulleted report on: 
      1. Estimated Body Fat % (Range)
      2. Key visible muscle groups to focus on next
      3. Symmetry assessment
      Keep it brief and professional like a high-end personal trainer.`;
      
      const systemPrompt = "You are ANEES AI, an elite fitness biomechanics expert. Analyze images with anatomical precision and direct, actionable advice.";
      
      const { callGeminiAI } = await import('../services/aiService');
      const analysisText = await callGeminiAI(prompt, systemPrompt, photo.imageUrl.split(',')[1]);
      
      setBodyPhotos(prev => prev.map(p => p.id === photoId ? { ...p, analysis: analysisText } : p));
    } catch (err: any) {
      setBodyPhotos(prev => prev.map(p => p.id === photoId ? { ...p, analysis: `Neural sync error: ${err.message}. Ensure Gemini API Key is active in settings.` } : p));
    }
  };

  return (
    <div className="space-y-12 animate-fade-in pb-20 max-w-6xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 stagger-1">
        <div>
           <div className="flex items-center gap-2 mb-2">
              <Camera className="w-3.5 h-3.5 text-[var(--color-anees-green)]" />
              <p className="text-[var(--color-anees-green)] font-bold text-[9px] uppercase tracking-[0.4em]">Visual Identification</p>
           </div>
           <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tighter">Body Progression</h1>
        </div>
      </header>

      {/* Upload Zone */}
      <div className="premium-card p-12 md:p-20 rounded-[3rem] stagger-2 border-dashed border-2 text-center relative group overflow-hidden border-white/10 hover:border-[var(--color-anees-green)]/30 transition-all duration-700">
         <div className="absolute inset-0 bg-[var(--color-anees-green)] opacity-0 group-hover:opacity-[0.02] transition-opacity blur-3xl rounded-full scale-150"></div>
         <div className="relative z-10">
            <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-white/5 group-hover:scale-110 group-hover:bg-[var(--color-anees-green)]/10 transition-all duration-500">
               <Camera className="w-8 h-8 text-[var(--color-anees-silver)] group-hover:text-[var(--color-anees-green)] transition-colors" />
            </div>
            <h3 className="text-xl font-bold text-white tracking-tight mb-3">Sync Weekly Progression Shot</h3>
            <p className="text-sm text-[var(--color-anees-silver)] mb-10 max-w-sm mx-auto leading-relaxed">System requires visual verification for neural optimization of training parameters.</p>
            
            <div className="flex flex-col md:flex-row justify-center items-center gap-4 max-w-md mx-auto">
               <div className="w-full md:w-48 relative">
                 <input 
                   type="number" 
                   placeholder="Current Weight" 
                   value={weight}
                   onChange={e => setWeight(e.target.value)}
                   className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-center font-bold text-base text-white focus:outline-none focus:border-[var(--color-anees-green)] transition-all placeholder:text-white/10"
                 />
                 <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[var(--color-anees-green)] opacity-50">KG</div>
               </div>
               
               <div className="relative w-full md:w-auto overflow-hidden rounded-2xl">
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileUpload} 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-20" 
                    disabled={isUploading}
                  />
                  <button disabled={isUploading} className="w-full md:w-auto bg-white text-black px-12 py-5 rounded-2xl font-bold text-[11px] uppercase tracking-widest hover:bg-[var(--color-anees-green)] hover:scale-105 active:scale-95 transition-all shadow-[0_20px_40px_rgba(255,255,255,0.1)] flex items-center justify-center disabled:opacity-20 button-press">
                    {isUploading ? (
                      <div className="animate-spin w-5 h-5 border-2 border-black border-t-transparent rounded-full" />
                    ) : (
                      <>
                        <ImageIcon className="w-4 h-4 mr-3" />
                        Capture Sequence
                      </>
                    )}
                  </button>
               </div>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 stagger-3">
        {bodyPhotos.map(photo => (
           <div key={photo.id} className="premium-card rounded-[2.5rem] overflow-hidden flex flex-col group relative border-white/5 hover:border-white/10 transition-all duration-700">
              <div className="h-96 relative bg-black overflow-hidden">
                <img src={photo.imageUrl} alt="Progress" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 opacity-90 grayscale-[30%] group-hover:grayscale-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80" />
                
                <div className="absolute top-6 left-6 p-4 bg-black/60 backdrop-blur-xl rounded-2xl border border-white/10">
                   <p className="text-[9px] font-bold text-[var(--color-anees-green)] uppercase tracking-[0.2em] mb-1">STAMP</p>
                   <p className="text-sm font-bold text-white tracking-widest">{new Date(photo.date).toLocaleDateString()}</p>
                </div>

                <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
                    <div className="flex gap-2">
                       <button 
                         onClick={() => analyzePhoto(photo.id)}
                         className="p-3 bg-[var(--color-anees-green)] text-black rounded-xl transition-all button-press shadow-[0_10px_30px_rgba(34,197,94,0.3)] flex items-center gap-2 group/ana"
                       >
                          <Sparkles className="w-4 h-4 group-hover/ana:animate-pulse" />
                          <span className="text-[10px] font-black uppercase tracking-widest hidden lg:block">Analyze</span>
                       </button>
                       <button onClick={() => setBodyPhotos(prev => prev.filter(p => p.id !== photo.id))} className="p-3 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all button-press border border-red-500/20">
                          <Trash2 className="w-4 h-4" />
                       </button>
                    </div>
                    {photo.weight && (
                       <div className="flex flex-col items-end">
                          <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Weight</span>
                          <span className="text-3xl font-bold text-white tracking-tighter">{photo.weight}kg</span>
                       </div>
                    )}
                 </div>
              </div>

              <div className="p-8 md:p-10 flex-1 flex flex-col relative z-10 bg-black/40 backdrop-blur-2xl">
                <div className="flex items-center gap-3 mb-6">
                   <div className="w-2 h-2 rounded-full bg-[var(--color-anees-green)] accent-glow" />
                   <h3 className="text-[10px] tracking-[0.3em] font-bold uppercase text-white/50">Core Neural Analysis</h3>
                </div>
                <div className="bg-white/5 p-6 rounded-2xl border border-white/10 relative overflow-hidden group/review">
                   <Sparkles className="absolute -top-2 -right-2 w-12 h-12 text-[var(--color-anees-green)] opacity-[0.05] group-hover/review:opacity-[0.1] transition-opacity" />
                   <p className="text-sm font-medium text-white/90 leading-relaxed italic tracking-tight">
                      "{photo.analysis}"
                   </p>
                </div>
              </div>
           </div>
        )).reverse()}
      </div>
    </div>
  );
}
