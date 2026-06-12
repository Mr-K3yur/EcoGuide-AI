// ============================================================
// EcoGuide AI — Utility Constants
// ============================================================

export const APP_NAME = 'EcoGuide AI';
export const STORAGE_PREFIX = 'ecoguide_';

export const STORAGE_KEYS = {
  PROFILE: `${STORAGE_PREFIX}profile`,
  ACTIVITIES: `${STORAGE_PREFIX}activities`,
  GOALS: `${STORAGE_PREFIX}goals`,
  GAMIFICATION: `${STORAGE_PREFIX}gamification`,
  ONBOARDING_COMPLETE: `${STORAGE_PREFIX}onboarding_complete`,
  THEME: `${STORAGE_PREFIX}theme`,
} as const;

export const CATEGORY_COLORS: Record<string, string> = {
  transport: '#f59e0b',
  energy: '#3b82f6',
  food: '#10b981',
  shopping: '#8b5cf6',
  waste: '#ef4444',
};

export const CATEGORY_LABELS: Record<string, string> = {
  transport: 'Transportation',
  energy: 'Home Energy',
  food: 'Food & Diet',
  shopping: 'Shopping',
  waste: 'Waste',
};

export const DIFFICULTY_LABELS: Record<string, { label: string; color: string }> = {
  easy: { label: 'Easy', color: '#10b981' },
  medium: { label: 'Medium', color: '#f59e0b' },
  hard: { label: 'Hard', color: '#ef4444' },
};

export const DAYS_IN_WEEK = 7;
export const DAYS_IN_MONTH = 30;
export const DAYS_IN_YEAR = 365;
export const KG_PER_TONNE = 1000;
