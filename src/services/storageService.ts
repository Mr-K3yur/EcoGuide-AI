// ============================================================
// EcoGuide AI — Storage Service
// Typed localStorage wrapper with validation
// ============================================================

import { STORAGE_KEYS } from '../utils/constants';
import type { UserProfile, ActivityEntry, UserGoal, GamificationState } from '../types';

/**
 * Safe JSON parse with fallback
 */
function safeParse<T>(json: string | null, fallback: T): T {
  if (!json) return fallback;
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

/**
 * Safe localStorage get
 */
function getItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    console.warn(`Failed to read localStorage key: ${key}`);
    return null;
  }
}

/**
 * Safe localStorage set
 */
function setItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    console.error(`Failed to write localStorage key: ${key}`, e);
  }
}

/**
 * Safe localStorage remove
 */
function removeItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    console.warn(`Failed to remove localStorage key: ${key}`);
  }
}

// --- Profile ---

export function getProfile(): UserProfile | null {
  return safeParse<UserProfile | null>(getItem(STORAGE_KEYS.PROFILE), null);
}

export function saveProfile(profile: UserProfile): void {
  setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
}

export function deleteProfile(): void {
  removeItem(STORAGE_KEYS.PROFILE);
}

// --- Activities ---

export function getActivities(): ActivityEntry[] {
  return safeParse<ActivityEntry[]>(getItem(STORAGE_KEYS.ACTIVITIES), []);
}

export function saveActivities(activities: ActivityEntry[]): void {
  setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
}

export function addActivity(entry: ActivityEntry): void {
  const activities = getActivities();
  activities.push(entry);
  saveActivities(activities);
}

export function deleteActivity(id: string): void {
  const activities = getActivities().filter(a => a.id !== id);
  saveActivities(activities);
}

// --- Goals ---

export function getGoals(): UserGoal | null {
  return safeParse<UserGoal | null>(getItem(STORAGE_KEYS.GOALS), null);
}

export function saveGoals(goals: UserGoal): void {
  setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
}

// --- Gamification ---

const DEFAULT_GAMIFICATION: GamificationState = {
  totalPoints: 0,
  level: 1,
  currentStreak: 0,
  longestStreak: 0,
  completedChallenges: [],
  unlockedAchievements: [],
  activeChallenges: [],
};

export function getGamification(): GamificationState {
  return safeParse<GamificationState>(getItem(STORAGE_KEYS.GAMIFICATION), DEFAULT_GAMIFICATION);
}

export function saveGamification(state: GamificationState): void {
  setItem(STORAGE_KEYS.GAMIFICATION, JSON.stringify(state));
}

// --- Onboarding ---

export function isOnboardingComplete(): boolean {
  return getItem(STORAGE_KEYS.ONBOARDING_COMPLETE) === 'true';
}

export function setOnboardingComplete(complete: boolean): void {
  setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, String(complete));
}

// --- Theme ---

export function getTheme(): 'dark' | 'light' {
  return (getItem(STORAGE_KEYS.THEME) as 'dark' | 'light') || 'dark';
}

export function saveTheme(theme: 'dark' | 'light'): void {
  setItem(STORAGE_KEYS.THEME, theme);
}

// --- Export/Reset ---

export function exportAllData(): string {
  return JSON.stringify({
    profile: getProfile(),
    activities: getActivities(),
    goals: getGoals(),
    gamification: getGamification(),
    exportedAt: new Date().toISOString(),
  }, null, 2);
}

export function resetAllData(): void {
  Object.values(STORAGE_KEYS).forEach(key => removeItem(key));
}
