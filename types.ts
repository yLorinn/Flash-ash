
export type MentorLevel = 'liso' | 'trocado' | 'pix';
export type MentorTone = 'funny' | 'neutral' | 'serious' | 'motivational';
export type PlanType = 'free' | 'monthly' | 'quarterly' | 'annual';

export interface User {
  id: string; // Unique ID for persistence
  email?: string; // For auth
  password?: string; // For auth (simulated)
  
  name: string;
  avatar: string;
  age: number;
  income: number;
  monthlySpend: number;
  goal: string;
  goalDetails?: {
    target: number;
    current: number;
    deadline: string; // ISO Date
  };
  knowledgeLevel: 'beginner' | 'intermediate' | 'advanced';
  persona: 'young' | 'adult' | 'mature';
  joinedAt: number; // Timestamp
  
  // Trial & Subscription
  trialStartedAt: number; // Timestamp of when the trial began
  isPremium: boolean;
  plan: PlanType; // New field to control tiers
  
  tutorialSeen: boolean;
  
  // New Mentor System Fields
  mentorLevel: MentorLevel;
  xp: number; // Experience points to level up
  simpleMode: boolean; // Toggle for "Zen Mode" vs "Gamified"
  
  // Mentor Customization
  mentorName?: string; // Nome personalizado do mentor
  mentorAvatar?: string; // URL ou Avatar ID
  mentorTone?: MentorTone; // Tom da personalidade
  
  // Customization
  customMentorInstruction?: string; // Legacy
  themeColor?: string; // Hex code or ID for the chosen app theme
  themeMode?: 'light' | 'dark'; // New: Light/Dark mode preference
  
  // State Sync - CRITICAL FIX
  lastUpdated?: number; // Timestamp to force UI refreshes/cache invalidation
}

export interface Transaction {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: string;
  type: 'expense' | 'income';
}

export interface Bill {
  id: string;
  title: string;
  amount: number;
  dueDay: number; // 1-31
  isPaid: boolean;
  category: string;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlocked: boolean;
  category: 'savings' | 'streak' | 'learning';
  unlockedAt?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export type ViewState = 'auth' | 'onboarding' | 'dashboard' | 'chat' | 'goals' | 'gamification' | 'education' | 'settings' | 'paywall' | 'profile' | 'calendar';
