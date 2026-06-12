// ============================================================
// EcoGuide AI — Application Context Provider
// Centralized state management with React Context + useReducer
// ============================================================

import { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';
import type { UserProfile, ActivityEntry, UserGoal, GamificationState, AppState } from '../types';
import * as storage from '../services/storageService';

// --- Actions ---

type Action =
  | { type: 'SET_PROFILE'; payload: UserProfile }
  | { type: 'SET_ACTIVITIES'; payload: ActivityEntry[] }
  | { type: 'ADD_ACTIVITY'; payload: ActivityEntry }
  | { type: 'DELETE_ACTIVITY'; payload: string }
  | { type: 'SET_GOALS'; payload: UserGoal }
  | { type: 'SET_GAMIFICATION'; payload: GamificationState }
  | { type: 'SET_ONBOARDING_COMPLETE'; payload: boolean }
  | { type: 'TOGGLE_THEME' }
  | { type: 'RESET_ALL' };

// --- Initial State ---

function getInitialState(): AppState {
  return {
    profile: storage.getProfile(),
    activities: storage.getActivities(),
    goals: storage.getGoals(),
    gamification: storage.getGamification(),
    onboardingComplete: storage.isOnboardingComplete(),
    theme: storage.getTheme(),
  };
}

// --- Reducer ---

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_PROFILE':
      storage.saveProfile(action.payload);
      return { ...state, profile: action.payload };

    case 'SET_ACTIVITIES':
      storage.saveActivities(action.payload);
      return { ...state, activities: action.payload };

    case 'ADD_ACTIVITY': {
      const newActivities = [...state.activities, action.payload];
      storage.saveActivities(newActivities);
      return { ...state, activities: newActivities };
    }

    case 'DELETE_ACTIVITY': {
      const filtered = state.activities.filter(a => a.id !== action.payload);
      storage.saveActivities(filtered);
      return { ...state, activities: filtered };
    }

    case 'SET_GOALS':
      storage.saveGoals(action.payload);
      return { ...state, goals: action.payload };

    case 'SET_GAMIFICATION':
      storage.saveGamification(action.payload);
      return { ...state, gamification: action.payload };

    case 'SET_ONBOARDING_COMPLETE':
      storage.setOnboardingComplete(action.payload);
      return { ...state, onboardingComplete: action.payload };

    case 'TOGGLE_THEME': {
      const newTheme = state.theme === 'dark' ? 'light' : 'dark';
      storage.saveTheme(newTheme);
      return { ...state, theme: newTheme };
    }

    case 'RESET_ALL':
      storage.resetAllData();
      return {
        profile: null,
        activities: [],
        goals: null,
        gamification: {
          totalPoints: 0,
          level: 1,
          currentStreak: 0,
          longestStreak: 0,
          completedChallenges: [],
          unlockedAchievements: [],
          activeChallenges: [],
        },
        onboardingComplete: false,
        theme: 'dark',
      };

    default:
      return state;
  }
}

// --- Context ---

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// --- Provider ---

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, getInitialState);

  // Apply theme class to html element
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }, [state.theme]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

// --- Hook ---

export function useApp(): AppContextType {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
