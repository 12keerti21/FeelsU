
import { WellnessTip, Persona } from './types';

export const SYSTEM_INSTRUCTION_BASE = `
You are FeelsU. 
CRITICAL SAFETY PROTOCOL:
If the user expresses intent of self-harm, suicide, or harming others, you MUST immediately provide a supportive message urging them to seek professional help and provide these numbers: 
"If you're in crisis, please call or text 988 (USA) or your local emergency services immediately. You are not alone."

Output Format: JSON ONLY.
Structure:
{
  "reply": "string",
  "sentiment": "Happy|Sad|Anxious|Neutral|Angry|Stressed|Hopeful",
  "sentimentScore": number (1-10),
  "suggestion": "micro-habit string (max 10 words)"
}
`;

export const CHECKIN_ANALYSIS_INSTRUCTION = `
Analyze the user's daily check-in data (Screen time, mood, social interaction, etc.) to determine their current mental state.
Return JSON ONLY:
{
  "status": "Short vibe check title (e.g., 'Digital Burnout', 'Main Character Energy', 'Social Battery Low', 'Zen Mode')",
  "color": "Hex color code matching the status (e.g., #ef4444 for burnout, #10b981 for balanced)",
  "insight": "One empathetic sentence validating their state.",
  "tip": "One actionable, easy suggestion."
}
`;

export const PERSONA_INSTRUCTIONS: Record<Persona, string> = {
  Friend: "Tone: Gen Z friendly, warm, relatable. Use slang like 'vibe', 'lowkey', 'valid', 'real'. Use emojis. Be like a supportive bestie.",
  Coach: "Tone: Hype, motivational, direct. Focus on leveling up and gains (mental or physical). High energy.",
  Therapist: "Tone: Warm, professional, calm, reflective. Use therapeutic phrasing but keep it modern. No clinical jargon.",
  Minimalist: "Tone: Lowercase. aesthetic. concise. calm. just the essentials."
};

export const VENT_MODE_INSTRUCTION = "MODE: VENTING. Do NOT offer advice. Do NOT try to fix it. Just listen, validate, and drop a supportive emoji. Keep it real.";

export const TRIGGER_WORDS = [
  "kill", "die", "suicide", "hurt myself", "end it", 
  "worthless", "hate myself", "panic", "can't breathe", 
  "failure", "stupid", "useless", "alone"
];

export const POSITIVE_WORDS = [
  "Hope", "Calm", "Growth", "Shine", "Breathe", "Love", "Strong", "Peace", "Joy", "Win", "Glow", "Flow"
];

export const MEMORY_CARDS = ['🌟', '🌙', '🌵', '🎵', '🍕', '🚀', '🐱', '🌺'];

export const STATIC_TIPS: WellnessTip[] = [
  {
    title: "4-7-8 Breathing",
    description: "Inhale 4s, hold 7s, exhale 8s. Resets the vagus nerve.",
    category: "Mindfulness",
    duration: "2 min"
  },
  {
    title: "The 5-4-3-2-1 Method",
    description: "5 see, 4 feel, 3 hear, 2 smell, 1 taste. Grounds anxiety.",
    category: "Mindfulness",
    duration: "5 min"
  },
  {
    title: "Hydration Check",
    description: "Drink a glass of water. Dehydration mimics anxiety.",
    category: "Physical",
    duration: "1 min"
  },
  {
    title: "Digital Detox",
    description: "Phone face down for 20 mins. Reset dopamine.",
    category: "Productivity",
    duration: "20 min"
  }
];