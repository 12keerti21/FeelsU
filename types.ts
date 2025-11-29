
export enum View {
  AUTH = 'AUTH',
  ONBOARDING = 'ONBOARDING',
  INITIAL_SCAN = 'INITIAL_SCAN',
  CHAT = 'CHAT',
  SCAN = 'SCAN',
  GAMES = 'GAMES',
  JOURNAL = 'JOURNAL',
  HABITS = 'HABITS',
  DASHBOARD = 'DASHBOARD',
  PROFILE = 'PROFILE'
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName?: string;
  onboardingComplete: boolean;
  initialScanComplete: boolean;
  onboardingData?: OnboardingData; // Legacy support
  dailyCheckIn?: DailyCheckIn;
  createdAt: number;
}

export interface OnboardingData {
  primaryGoal: string;
  stressLevel: number;
  sleepQuality: string;
  currentMood: string;
}

export interface DailyCheckIn {
  screenTime: string; // "0-2", "2-4", "4-6", "6+"
  screenType: 'Productive' | 'Doom-scrolling' | 'Mixed';
  doomScrollEffect?: 'Yes' | 'No' | 'Maybe';
  mood: string;
  mentalTiredness: number; // 1-10
  overwhelmed: boolean;
  lonely: boolean;
  proudMoment: string;
  meaningfulInteraction: boolean;
  supportNeeded: 'Support' | 'Advice' | 'Just Talk' | 'Space';
  timestamp: number;
}

export interface CheckInAnalysis {
  status: string; // e.g. "Digital Burnout", "Thriving", "Socially Disconnected"
  color: string; // hex code for the status
  insight: string; // The main insight text
  tip: string; // A specific action item
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export type SentimentType = 'Happy' | 'Sad' | 'Anxious' | 'Neutral' | 'Angry' | 'Stressed' | 'Hopeful';

export interface SentimentData {
  sentiment: SentimentType;
  score: number; // 1-10 scale of intensity
  detected_at: number;
  note?: string; // Optional context
}

export interface AIResponseSchema {
  reply: string;
  sentiment: SentimentType;
  sentimentScore: number;
  suggestion: string;
}

export interface JournalEntry {
  id: string;
  content: string;
  timestamp: number;
  sentiment?: SentimentType;
  keywords?: string[]; // cognitive patterns
  insight?: string; // AI generated insight
}

export interface DailyWin {
  id: string;
  text: string;
  completed: boolean;
}

export interface WellnessTip {
  title: string;
  description: string;
  category: string;
  duration: string;
}

export type Persona = 'Friend' | 'Coach' | 'Therapist' | 'Minimalist';

export const MOOD_COLORS: Record<SentimentType, string> = {
  Happy: '#4ade80',    // green-400
  Sad: '#60a5fa',      // blue-400
  Anxious: '#fb923c',  // orange-400
  Neutral: '#94a3b8',  // slate-400
  Angry: '#f87171',    // red-400
  Stressed: '#a78bfa', // purple-400
  Hopeful: '#facc15',  // yellow-400
};
