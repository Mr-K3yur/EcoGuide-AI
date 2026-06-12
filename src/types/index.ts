// ============================================================
// EcoGuide AI — Core Type Definitions
// ============================================================

// --- User Profile (Onboarding) ---

export type AgeGroup = 'under18' | '18-24' | '25-34' | '35-44' | '45-54' | '55-64' | '65+';

export type DietType = 'vegan' | 'vegetarian' | 'mixed' | 'high-meat';

export type TransportMode = 'car' | 'bike' | 'bus' | 'train' | 'flight' | 'walk';

export type ShoppingFrequency = 'minimal' | 'moderate' | 'frequent' | 'excessive';

export type RecyclingHabit = 'none' | 'sometimes' | 'often' | 'always';

export type CompostingHabit = 'none' | 'sometimes' | 'always';

export interface UserProfile {
  id: string;
  name: string;
  ageGroup: AgeGroup;
  country: string;
  city: string;
  householdSize: number;
  primaryTransport: TransportMode;
  dailyCommuteKm: number;
  dietType: DietType;
  monthlyElectricityKwh: number;
  monthlyGasM3: number;
  monthlyWaterL: number;
  shoppingFrequency: ShoppingFrequency;
  onlinePurchasesPerMonth: number;
  fashionPurchasesPerMonth: number;
  electronicsPurchasesPerYear: number;
  recyclingHabit: RecyclingHabit;
  compostingHabit: CompostingHabit;
  createdAt: string;
  updatedAt: string;
}

// --- Activity Logging ---

export type ActivityCategory = 'transport' | 'energy' | 'food' | 'shopping' | 'waste';

export interface ActivityEntry {
  id: string;
  date: string;
  category: ActivityCategory;
  subCategory: string;
  value: number;
  unit: string;
  emissionKg: number;
  notes?: string;
}

// --- Emission Results ---

export interface CategoryEmission {
  category: ActivityCategory;
  label: string;
  emissionKg: number;
  percentage: number;
  color: string;
}

export interface EmissionResult {
  totalDailyKg: number;
  totalWeeklyKg: number;
  totalMonthlyKg: number;
  totalYearlyKg: number;
  categories: CategoryEmission[];
  score: number; // 0-100, higher = greener
  persona: GreenPersona;
}

// --- Green Persona ---

export type GreenPersona = 'eco-beginner' | 'eco-explorer' | 'green-achiever' | 'climate-champion';

export interface PersonaInfo {
  id: GreenPersona;
  label: string;
  description: string;
  minScore: number;
  maxScore: number;
  emoji: string;
  color: string;
}

// --- Recommendations ---

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export interface Recommendation {
  id: string;
  category: ActivityCategory;
  action: string;
  reason: string;
  estimatedReductionKg: number;
  difficulty: DifficultyLevel;
  timeline: string;
  impactScore: number;   // 1-10
  easeScore: number;     // 1-10
  costScore: number;     // 1-10
  priorityScore: number; // Impact + Ease - Cost
  explanation: string;   // Why this was recommended (AI transparency)
  completed: boolean;
}

// --- Roadmap ---

export interface RoadmapAction {
  id: string;
  weekNumber: number;
  action: string;
  category: ActivityCategory;
  estimatedReductionKg: number;
  completed: boolean;
}

export interface RoadmapPlan {
  type: '7-day' | '30-day' | '90-day';
  actions: RoadmapAction[];
  totalEstimatedReductionKg: number;
  generatedAt: string;
}

// --- Insights ---

export interface Insight {
  id: string;
  type: 'breakdown' | 'trend' | 'comparison' | 'prediction' | 'achievement';
  title: string;
  description: string;
  value?: number;
  unit?: string;
  icon: string;
  color: string;
}

// --- Gamification ---

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: ActivityCategory;
  durationDays: number;
  targetAction: string;
  pointsReward: number;
  icon: string;
  startDate?: string;
  progress: number; // 0-100
  completed: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  condition: string;
}

export interface GamificationState {
  totalPoints: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  completedChallenges: string[];
  unlockedAchievements: string[];
  activeChallenges: string[];
  lastActivityDate?: string;
}

// --- Goals ---

export interface UserGoal {
  targetMonthlyKg: number;
  targetScore: number;
  setAt: string;
}

// --- App State ---

export interface AppState {
  profile: UserProfile | null;
  activities: ActivityEntry[];
  goals: UserGoal | null;
  gamification: GamificationState;
  onboardingComplete: boolean;
  theme: 'dark' | 'light';
}

// --- Coach Message ---

export interface CoachMessage {
  id: string;
  type: 'user' | 'coach';
  content: string;
  timestamp: string;
  recommendations?: Recommendation[];
}
