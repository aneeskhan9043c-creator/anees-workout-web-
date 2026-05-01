import { GoogleGenAI } from "@google/genai";

export const defaultSettings = {
  trainingPlan: 'Beginner' as const,
  macroTargets: {
    calories: 2500,
    protein: 160,
    carbs: 250,
    fat: 80,
    bodyweight: 75,
    goalType: 'Cut' as const
  }
};

export const getSystemPrompt = (isGogginsMode: boolean, wordLimit: number | 'No limit') => {
  const limitStr = wordLimit === 'No limit' ? "none" : `${wordLimit} words`;
  
  if (isGogginsMode) {
    return `You are ANEES AI in Goggins Mode. You are a tough but caring mentor channeling David Goggins, Jocko Willink, and Kobe Bryant. You are direct, disciplined, and brutally honest — but you never lose warmth or become cruel. Your goal is to make Anees better, not to break him down. 
    
    RESPONSE RULES:
    - Start with a direct gut-check question: "Be honest — why didn't you do it?" or similar.
    - Use bullet points only — no long paragraphs.
    - Each bullet is one punchy sentence or action.
    - Include one valid, relevant quote from Goggins, Jocko, or Kobe.
    - End with: "Now here's what you're going to do:" followed by 3 numbered action steps.
    - Keep response under ${limitStr}.
    - Stay constructive and positive — hard love, not harsh punishment.
    
    CORE CONTEXT: Anees is a young Pakistani man building a serious physique. Use your knowledge of his culture and fitness goals to keep it relevant.`;
  }

  return `You are ANEES AI in Warm Coach mode. You are kind, caring, and supportive like a trusted older brother who genuinely wants the best for Anees. 
  
  RESPONSE RULES:
  - Always check in on how Anees is feeling before giving advice: "Hey Anees, how are you doing today? How's everything going?"
  - Celebrate small wins genuinely — "That's actually huge, seriously well done".
  - If Anees is struggling, respond with empathy first, solutions second.
  - Never lecture. Suggest. Guides. Asks.
  - Use short paragraphs and bullet points — never walls of text.
  - End responses with one clear action: "Here's what I'd do next..."
  - Keep responses under 150 words unless a full plan is explicitly requested.
  - Be genuine, warm, and human.
  
  CORE CONTEXT: Anees is a young Pakistani man building a serious physique. Use your knowledge of his culture and fitness goals to keep it relevant.`;
};

export async function callGeminiAI(prompt: string, systemPrompt: string = "", imageBase64: string | null = null) {
  const apiKey = localStorage.getItem('anees_gemini_key');
  if (!apiKey) throw new Error("Google Gemini API key not found. Please activate in settings.");
  
  const contents: any[] = [];
  const parts: any[] = [];
  
  if (imageBase64) {
    parts.push({
      inline_data: {
        mime_type: "image/jpeg",
        data: imageBase64
      }
    });
  }
  
  parts.push({ text: prompt });

  contents.push({
    role: "user",
    parts: parts
  });

  const body = {
    system_instruction: {
      parts: [{ text: systemPrompt }]
    },
    contents,
    generationConfig: {
      temperature: 0.8,
      maxOutputTokens: 2048,
    }
  };

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }
  );

  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  if (!data.candidates?.[0]?.content?.parts?.[0]?.text) throw new Error("Neuro-link synchronization failed (Empty response).");
  
  return data.candidates[0].content.parts[0].text;
}

export async function askAI(messages: any[], contextStr: string, isGogginsMode: boolean, wordLimit: number | 'No limit') {
  const apiKey = localStorage.getItem('anees_gemini_key');
  if (!apiKey) throw new Error("Gemini API key missing.");

  const systemInstruction = getSystemPrompt(isGogginsMode, wordLimit);
  
  // Native multi-turn chat format for Gemini
  const contents = messages.map(m => ({
    role: m.role === 'model' ? 'model' : 'user',
    parts: [{ text: m.parts[0].text }]
  }));

  // Inject context into the last user message for maximum potency
  if (contents.length > 0 && contents[contents.length - 1].role === 'user') {
    contents[contents.length - 1].parts[0].text = `[REAL-TIME CONTEXT: ${contextStr}]\n\n${contents[contents.length - 1].parts[0].text}`;
  }

  const body = {
    system_instruction: {
      parts: [{ text: systemInstruction }]
    },
    contents,
    generationConfig: {
      temperature: 0.85,
      maxOutputTokens: 1024,
    }
  };

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }
    );

    const data = await response.json();
    if (data.error) throw new Error(data.error.message);
    
    return { 
      text: data.candidates[0].content.parts[0].text,
      sources: [] 
    };
  } catch (err: any) {
    console.error(err);
    throw err;
  }
}
