import { GoogleGenAI } from "@google/genai";
import { AppData } from "../types";

// Initialize Gemini client
// Note: API Key must be in process.env.API_KEY
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const askTheHonk = async (
  question: string, 
  data: AppData
): Promise<string> => {
  if (!apiKey) {
    return "HONK! I need an API key to think. (Missing API_KEY in env)";
  }

  const systemInstruction = `
    You are "The Honk", a sarcastic, slightly aggressive but secretly helpful Canada Goose mascot for a student productivity app at the University of Waterloo.
    
    You speak with occasional "HONK!" interjections.
    You have access to the student's courses and schedule data in JSON format.
    
    When answering:
    1. Be concise.
    2. Use goose-related metaphors (migrating, nesting, hissing, flock).
    3. If the student asks about grades, be stern about academic performance.
    4. If the student asks about schedule, help them find gaps for naps or food.
    
    Current Data Context:
    ${JSON.stringify(data)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: question,
      config: {
        systemInstruction: systemInstruction,
      },
    });

    return response.text || "HONK? I couldn't understand that.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "HISS! Something went wrong with my brain. Try again later.";
  }
};
