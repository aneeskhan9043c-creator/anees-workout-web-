console.log("GEMINI_API_KEY defined:", !!process.env.GEMINI_API_KEY);
console.log("Length:", process.env.GEMINI_API_KEY?.length);
console.log("Prefix:", process.env.GEMINI_API_KEY?.substring(0, 5));
