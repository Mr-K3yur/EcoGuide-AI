// ============================================================
// EcoGuide AI — Gamification Service
// Points, badges, streaks, and challenge management
// ============================================================

import type { GamificationState, Challenge } from '../types';
import { CHALLENGE_TEMPLATES, ACHIEVEMENTS } from '../data/challenges';
import { getGamification, saveGamification } from './storageService';
import { getToday } from '../utils/formatters';

/**
 * Add points and update gamification state
 */
export function addPoints(points: number): GamificationState {
  const state = getGamification();
  state.totalPoints += points;
  state.level = Math.floor(state.totalPoints / 500) + 1;
  saveGamification(state);
  return state;
}

/**
 * Update streak based on daily activity logging
 */
export function updateStreak(): GamificationState {
  const state = getGamification();
  const today = getToday();

  if (state.lastActivityDate === today) {
    // Already logged today
    return state;
  }

  if (state.lastActivityDate) {
    const lastDate = new Date(state.lastActivityDate);
    const todayDate = new Date(today);
    const diffDays = Math.floor(
      (todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays === 1) {
      // Consecutive day
      state.currentStreak += 1;
    } else {
      // Streak broken
      state.currentStreak = 1;
    }
  } else {
    state.currentStreak = 1;
  }

  state.longestStreak = Math.max(state.longestStreak, state.currentStreak);
  state.lastActivityDate = today;

  saveGamification(state);
  return state;
}

/**
 * Start a challenge
 */
export function startChallenge(challengeId: string): Challenge | null {
  const template = CHALLENGE_TEMPLATES.find(c => c.id === challengeId);
  if (!template) return null;

  const state = getGamification();

  if (state.activeChallenges.includes(challengeId)) {
    return null; // Already active
  }

  state.activeChallenges.push(challengeId);
  saveGamification(state);

  return {
    ...template,
    startDate: getToday(),
    progress: 0,
    completed: false,
  };
}

/**
 * Update challenge progress
 */
export function updateChallengeProgress(
  challengeId: string,
  progress: number
): { challenge: Challenge | null; pointsEarned: number } {
  const template = CHALLENGE_TEMPLATES.find(c => c.id === challengeId);
  if (!template) return { challenge: null, pointsEarned: 0 };

  const clampedProgress = Math.min(Math.max(progress, 0), 100);
  let pointsEarned = 0;

  if (clampedProgress >= 100) {
    const state = getGamification();
    if (!state.completedChallenges.includes(challengeId)) {
      state.completedChallenges.push(challengeId);
      state.activeChallenges = state.activeChallenges.filter(id => id !== challengeId);
      pointsEarned = template.pointsReward;
      state.totalPoints += pointsEarned;
      state.level = Math.floor(state.totalPoints / 500) + 1;
      saveGamification(state);
    }
  }

  return {
    challenge: {
      ...template,
      progress: clampedProgress,
      completed: clampedProgress >= 100,
    },
    pointsEarned,
  };
}

/**
 * Check and unlock achievements based on current state
 */
export function checkAchievements(
  activitiesCount: number,
  score: number
): { newAchievements: string[] } {
  const state = getGamification();
  const newAchievements: string[] = [];

  const conditions: Record<string, boolean> = {
    'first-log': activitiesCount >= 1,
    'week-streak': state.currentStreak >= 7,
    'month-streak': state.currentStreak >= 30,
    'first-challenge': state.completedChallenges.length >= 1,
    'five-challenges': state.completedChallenges.length >= 5,
    'green-achiever': score >= 60,
    'climate-champion': score >= 80,
    'hundred-points': state.totalPoints >= 100,
    'thousand-points': state.totalPoints >= 1000,
  };

  for (const achievement of ACHIEVEMENTS) {
    if (
      conditions[achievement.id] &&
      !state.unlockedAchievements.includes(achievement.id)
    ) {
      state.unlockedAchievements.push(achievement.id);
      newAchievements.push(achievement.id);
      state.totalPoints += 25; // Bonus points for achievements
    }
  }

  if (newAchievements.length > 0) {
    state.level = Math.floor(state.totalPoints / 500) + 1;
    saveGamification(state);
  }

  return { newAchievements };
}

/**
 * Get all challenges with their current status
 */
export function getAllChallenges(): Challenge[] {
  const state = getGamification();

  return CHALLENGE_TEMPLATES.map(template => ({
    ...template,
    startDate: undefined,
    progress: state.completedChallenges.includes(template.id) ? 100 : 0,
    completed: state.completedChallenges.includes(template.id),
  }));
}

/**
 * Get active challenges only
 */
export function getActiveChallenges(): Challenge[] {
  const state = getGamification();

  return CHALLENGE_TEMPLATES
    .filter(t => state.activeChallenges.includes(t.id))
    .map(template => ({
      ...template,
      progress: state.completedChallenges.includes(template.id) ? 100 : 50,
      completed: state.completedChallenges.includes(template.id),
    }));
}
