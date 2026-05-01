import React, { useState, useEffect } from 'react';
import { askAI } from '../services/aiService';
import { useAppContext } from '../context/AppContext';
import { Sparkles, RefreshCw, ExternalLink, ShieldCheck, Zap, Globe, MessageSquare } from 'lucide-react';

interface NewsItem {
  id: string;
  headline: string;
  summary: string;
  whyItMatters: string;
  category: string;
  sentiment: 'positive' | 'negative' | 'neutral';
}

export function AINewsFeed() {
  const { settings, setActiveTab } = useAppContext();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dailyBrief, setDailyBrief] = useState('');

  const fetchNews = async () => {
    setLoading(true);
    setError('');
    
    // Gemini 2.0 News Protocol
    const prompt = `Based on your knowledge of AI developments up to your latest training,
      give me 6 of the most significant recent AI stories. Format as JSON array:
      [{headline, summary, whyItMatters, category, sentiment}]
      Categories: Models | Policy | Tools | Research | Industry | Risk
      Sentiment: positive | negative | neutral
      Return ONLY the JSON array, no other text.`;
    
    const systemPrompt = "You are ANEES AI News Terminal. Provide highly technical, accurate, and concise AI infrastructure news as JSON.";

    try {
      const { callGeminiAI } = await import('../services/aiService');
      const text = await callGeminiAI(prompt, systemPrompt);
      
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
         const stories = JSON.parse(jsonMatch[0]);
         setNews(stories || []);
         setDailyBrief(stories?.[0]?.summary || 'Neuro-link active. Feed successfully ingested.');
      } else {
         throw new Error("Neural data corruption. Response was not valid JSON.");
      }
    } catch (err: any) {
      console.error(err);
      setError(`Feed sync failed: ${err.message}. Ensure Gemini API access.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (news.length === 0) {
      fetchNews();
    }
  }, []);

  const getSentimentColor = (s: string) => {
    if (s === 'positive') return 'bg-[var(--color-anees-green)] shadow-[0_0_15px_rgba(34,197,94,0.5)]';
    if (s === 'negative') return 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]';
    return 'bg-[var(--color-anees-silver)] shadow-[0_0_10px_rgba(255,255,255,0.2)]';
  };

  return (
    <div className="space-y-10 animate-fade-in pb-20 max-w-6xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 stagger-1">
        <div>
           <div className="flex items-center gap-2 mb-2">
              <Globe className="w-3.5 h-3.5 text-[var(--color-anees-green)]" />
              <p className="text-[var(--color-anees-green)] font-bold text-[9px] uppercase tracking-[0.4em]">Live Intelligence Sync</p>
           </div>
           <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tighter">Neuro-Link Feed</h1>
        </div>
        <button 
          onClick={fetchNews} 
          disabled={loading}
          className="bg-white text-black px-8 py-4 rounded-2xl font-bold text-[11px] uppercase tracking-[0.2em] transition-all disabled:opacity-50 flex items-center justify-center w-full md:w-auto hover:bg-[var(--color-anees-green)] hover:scale-105 active:scale-95 shadow-[0_20px_40px_rgba(255,255,255,0.1)] button-press"
        >
          <RefreshCw className={`w-4 h-4 mr-3 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Interfacing...' : 'Resync Matrix'}
        </button>
      </header>

      {error ? (
         <div className="p-10 premium-card rounded-3xl border-red-500/20 text-red-500 text-sm font-bold uppercase tracking-widest text-center animate-in fade-in zoom-in duration-500">
            [SYSTEM ERROR]: {error}
         </div>
      ) : loading && news.length === 0 ? (
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6 stagger-2">
            {[1,2,3,4].map(i => (
              <div key={i} className="premium-card p-10 rounded-[2.5rem] animate-pulse h-64 border-white/5"></div>
            ))}
         </div>
      ) : (
         <div className="space-y-10">
            
            {dailyBrief && (
               <div className="premium-card p-8 md:p-12 rounded-[2.5rem] stagger-2 border-white/10 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none group-hover:opacity-[0.05] transition-opacity">
                     <ShieldCheck className="w-48 h-48 text-[var(--color-anees-green)]" />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                       <Zap className="w-4 h-4 text-[var(--color-anees-green)]" />
                       <h2 className="text-[10px] text-white uppercase tracking-[0.4em] font-bold">Today's Executive Summary</h2>
                    </div>
                    <p className="text-xl md:text-2xl font-medium text-white/90 leading-relaxed tracking-tight">{dailyBrief}</p>
                  </div>
               </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 stagger-3">
               {news.map((item, idx) => (
                  <div key={item.id || idx} className="premium-card p-8 md:p-10 rounded-[2.5rem] flex flex-col justify-between group border-white/5 hover:border-white/10 transition-all duration-500">
                     <div className="space-y-6">
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-bold px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-white uppercase tracking-[0.3em]">
                            {item.category}
                          </span>
                          <div className={`w-2.5 h-2.5 rounded-full ${getSentimentColor(item.sentiment)} accent-glow`}></div>
                        </div>
                        <h3 className="text-2xl font-bold text-white tracking-tight group-hover:text-[var(--color-anees-green)] transition-colors duration-300 leading-snug">{item.headline}</h3>
                        <p className="text-sm text-[var(--color-anees-silver)] leading-relaxed italic bg-black/40 p-6 rounded-2xl border border-white/5 shadow-inner">
                          {item.summary}
                        </p>
                     </div>
                     <div className="mt-8 pt-8 border-t border-white/5 space-y-6">
                        <div>
                          <p className="text-[9px] font-bold text-white/30 uppercase tracking-[0.3em] mb-2">Neural Impact Analysis</p>
                          <p className="text-xs font-medium text-white/70 leading-relaxed">{item.whyItMatters}</p>
                        </div>
                        <button 
                          onClick={() => setActiveTab('ai')} 
                          className="w-full bg-white/5 border border-white/5 text-white hover:bg-white hover:text-black py-4 rounded-xl text-[10px] uppercase font-bold tracking-[0.3em] transition-all flex items-center justify-center gap-2 group/btn button-press"
                        >
                          <MessageSquare className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform" />
                          Consult Protocol
                        </button>
                     </div>
                  </div>
               ))}
            </div>
         </div>
      )}
    </div>
  );
}
