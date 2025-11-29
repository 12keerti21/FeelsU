
import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_INSTRUCTION_BASE, PERSONA_INSTRUCTIONS, VENT_MODE_INSTRUCTION, CHECKIN_ANALYSIS_INSTRUCTION } from "../constants";
import { AIResponseSchema, Persona, DailyCheckIn, CheckInAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: { type: Type.STRING },
    sentiment: { 
      type: Type.STRING, 
      enum: ['Happy', 'Sad', 'Anxious', 'Neutral', 'Angry', 'Stressed', 'Hopeful'] 
    },
    sentimentScore: { type: Type.INTEGER },
    suggestion: { type: Type.STRING }
  },
  required: ["reply", "sentiment", "sentimentScore", "suggestion"]
};

// Helper to strip markdown code blocks if present
const cleanJsonString = (str: string) => {
  if (!str) return "{}";
  let cleaned = str.trim();
  // Remove ```json ... ``` or ``` ... ``` wrappers
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }
  return cleaned;
};

export const sendMessageToGemini = async (
  history: { role: 'user' | 'model'; text: string }[],
  currentMessage: string,
  persona: Persona,
  isVentMode: boolean
): Promise<AIResponseSchema> => {
  try {
    const model = "gemini-2.5-flash";
    
    let instructions = SYSTEM_INSTRUCTION_BASE + "\n" + PERSONA_INSTRUCTIONS[persona];
    if (isVentMode) {
      instructions += "\n" + VENT_MODE_INSTRUCTION;
    }

    const response = await ai.models.generateContent({
      model: model,
      contents: [
        ...history.map(msg => ({
          role: msg.role,
          parts: [{ text: msg.text }]
        })),
        { role: 'user', parts: [{ text: currentMessage }] }
      ],
      config: {
        systemInstruction: instructions,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA
      }
    });

    const textResponse = response.text;
    if (!textResponse) throw new Error("Empty response");

    return JSON.parse(cleanJsonString(textResponse));

  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      reply: "I'm having trouble connecting. I'm here though. Take a breath.",
      sentiment: "Neutral",
      sentimentScore: 5,
      suggestion: "Breathe in."
    };
  }
};

export const analyzeImageSentiment = async (base64Image: string): Promise<AIResponseSchema> => {
  try {
    const model = "gemini-2.5-flash";
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType: "image/jpeg" } },
          { text: "Analyze the facial expression. Determine mood. Provide supportive comment." }
        ]
      },
      config: {
        systemInstruction: "You are an empathetic mood detector. Return JSON only.",
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA
      }
    });
    const textResponse = response.text;
    if (!textResponse) throw new Error("Empty response");
    
    return JSON.parse(cleanJsonString(textResponse));
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    throw error;
  }
};

export const analyzeJournalEntry = async (text: string): Promise<{sentiment: string, insight: string, keywords: string[]}> => {
  try {
     const model = "gemini-2.5-flash";
     const response = await ai.models.generateContent({
      model: model,
      contents: { parts: [{ text: `Analyze this journal entry: "${text}".` }] },
      config: {
        systemInstruction: `Analyze the journal entry for:
        1. Dominant sentiment.
        2. A short, deep psychological insight or pattern recognition (max 1 sentence).
        3. Extract 3 key emotional keywords.
        Return JSON.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentiment: { type: Type.STRING },
            insight: { type: Type.STRING },
            keywords: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });
    const textResponse = response.text;
    if (!textResponse) throw new Error("Empty response");
    
    return JSON.parse(cleanJsonString(textResponse));
  } catch (e) {
    return { sentiment: 'Neutral', insight: 'Keep writing, it helps clarify thoughts.', keywords: [] };
  }
};

export const analyzeDailyCheckIn = async (data: DailyCheckIn): Promise<CheckInAnalysis> => {
  try {
    const model = "gemini-2.5-flash";
    const response = await ai.models.generateContent({
      model: model,
      contents: { parts: [{ text: JSON.stringify(data) }] },
      config: {
        systemInstruction: CHECKIN_ANALYSIS_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
           type: Type.OBJECT,
           properties: {
             status: { type: Type.STRING },
             color: { type: Type.STRING },
             insight: { type: Type.STRING },
             tip: { type: Type.STRING }
           },
           required: ["status", "color", "insight", "tip"]
        }
      }
    });
    const textResponse = response.text;
    if (!textResponse) throw new Error("Empty response");
    return JSON.parse(cleanJsonString(textResponse));
  } catch (e) {
    console.error(e);
    return {
      status: "Check-in Complete",
      color: "#818cf8",
      insight: "You've taken a great step by reflecting today.",
      tip: "Take a deep breath and start your session."
    };
  }
}
