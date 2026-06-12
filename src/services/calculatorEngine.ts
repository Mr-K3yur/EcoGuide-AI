// ============================================================
// EcoGuide AI — Carbon Calculator Engine
// Core emission calculation logic using research-backed factors
// ============================================================

import type { UserProfile, ActivityEntry, EmissionResult, CategoryEmission, GreenPersona } from '../types';
import {
  TRANSPORT_FACTORS,
  ENERGY_FACTORS,
  FOOD_DAILY_FACTORS,
  SHOPPING_FACTORS,
  WASTE_FACTORS,
  SCORE_THRESHOLDS,
  PERSONA_THRESHOLDS,
} from '../data/emissionFactors';
import { CATEGORY_COLORS, DAYS_IN_MONTH, DAYS_IN_WEEK, DAYS_IN_YEAR, KG_PER_TONNE } from '../utils/constants';
import { clamp } from '../utils/formatters';

// --- Individual Category Calculations ---

/**
 * Calculate daily transport emissions from profile
 */
export function calculateTransportEmissions(profile: UserProfile): number {
  const factor = TRANSPORT_FACTORS[profile.primaryTransport] || 0;
  return profile.dailyCommuteKm * factor;
}

/**
 * Calculate daily energy emissions from monthly usage
 */
export function calculateEnergyEmissions(profile: UserProfile): number {
  const electricityDaily = (profile.monthlyElectricityKwh / DAYS_IN_MONTH) * ENERGY_FACTORS.electricity;
  const gasDaily = (profile.monthlyGasM3 / DAYS_IN_MONTH) * ENERGY_FACTORS.gas;
  const waterDaily = (profile.monthlyWaterL / DAYS_IN_MONTH) * ENERGY_FACTORS.water;
  // Divide by household size for per-person emissions
  return (electricityDaily + gasDaily + waterDaily) / Math.max(profile.householdSize, 1);
}

/**
 * Calculate daily food emissions based on diet type
 */
export function calculateFoodEmissions(profile: UserProfile): number {
  return FOOD_DAILY_FACTORS[profile.dietType] || FOOD_DAILY_FACTORS.mixed;
}

/**
 * Calculate daily shopping emissions from monthly/yearly purchases
 */
export function calculateShoppingEmissions(profile: UserProfile): number {
  const onlineDaily = (profile.onlinePurchasesPerMonth * SHOPPING_FACTORS.onlineOrder) / DAYS_IN_MONTH;
  const fashionDaily = (profile.fashionPurchasesPerMonth * SHOPPING_FACTORS.fashionItem) / DAYS_IN_MONTH;
  const electronicsDaily = (profile.electronicsPurchasesPerYear * SHOPPING_FACTORS.electronicsItem) / DAYS_IN_YEAR;
  return onlineDaily + fashionDaily + electronicsDaily;
}

/**
 * Calculate daily waste emissions with recycling/composting reductions
 */
export function calculateWasteEmissions(profile: UserProfile): number {
  const baseWaste = WASTE_FACTORS.baseWastePerDay;
  const recyclingReduction = WASTE_FACTORS.recyclingReduction[profile.recyclingHabit] || 0;
  const compostingReduction = WASTE_FACTORS.compostingReduction[profile.compostingHabit] || 0;
  return baseWaste * (1 - recyclingReduction - compostingReduction);
}

// --- Aggregate Calculations ---

/**
 * Calculate total emission result from user profile
 */
export function calculateTotalFootprint(profile: UserProfile): EmissionResult {
  const transport = calculateTransportEmissions(profile);
  const energy = calculateEnergyEmissions(profile);
  const food = calculateFoodEmissions(profile);
  const shopping = calculateShoppingEmissions(profile);
  const waste = calculateWasteEmissions(profile);

  const totalDailyKg = transport + energy + food + shopping + waste;
  const totalWeeklyKg = totalDailyKg * DAYS_IN_WEEK;
  const totalMonthlyKg = totalDailyKg * DAYS_IN_MONTH;
  const totalYearlyKg = totalDailyKg * DAYS_IN_YEAR;

  const totalForPercentage = Math.max(totalDailyKg, 0.001); // Avoid division by zero

  const categories: CategoryEmission[] = [
    {
      category: 'transport',
      label: 'Transportation',
      emissionKg: transport * DAYS_IN_MONTH,
      percentage: (transport / totalForPercentage) * 100,
      color: CATEGORY_COLORS.transport,
    },
    {
      category: 'energy',
      label: 'Home Energy',
      emissionKg: energy * DAYS_IN_MONTH,
      percentage: (energy / totalForPercentage) * 100,
      color: CATEGORY_COLORS.energy,
    },
    {
      category: 'food',
      label: 'Food & Diet',
      emissionKg: food * DAYS_IN_MONTH,
      percentage: (food / totalForPercentage) * 100,
      color: CATEGORY_COLORS.food,
    },
    {
      category: 'shopping',
      label: 'Shopping',
      emissionKg: shopping * DAYS_IN_MONTH,
      percentage: (shopping / totalForPercentage) * 100,
      color: CATEGORY_COLORS.shopping,
    },
    {
      category: 'waste',
      label: 'Waste',
      emissionKg: waste * DAYS_IN_MONTH,
      percentage: (waste / totalForPercentage) * 100,
      color: CATEGORY_COLORS.waste,
    },
  ];

  const score = calculateFootprintScore(totalYearlyKg);
  const persona = classifyGreenPersona(score);

  return {
    totalDailyKg,
    totalWeeklyKg,
    totalMonthlyKg,
    totalYearlyKg,
    categories,
    score,
    persona,
  };
}

/**
 * Calculate emissions from logged activities for a date range
 */
export function calculateActivityEmissions(
  activities: ActivityEntry[],
  startDate: string,
  endDate: string
): number {
  return activities
    .filter(a => a.date >= startDate && a.date <= endDate)
    .reduce((total, a) => total + a.emissionKg, 0);
}

/**
 * Calculate emission for a single activity entry
 */
export function calculateSingleActivity(
  category: string,
  subCategory: string,
  value: number
): number {
  switch (category) {
    case 'transport':
      return value * (TRANSPORT_FACTORS[subCategory] || 0);
    case 'energy':
      if (subCategory === 'electricity') return value * ENERGY_FACTORS.electricity;
      if (subCategory === 'gas') return value * ENERGY_FACTORS.gas;
      if (subCategory === 'water') return value * ENERGY_FACTORS.water;
      return 0;
    case 'food':
      return FOOD_DAILY_FACTORS[subCategory] || FOOD_DAILY_FACTORS.mixed;
    case 'shopping':
      if (subCategory === 'online') return value * SHOPPING_FACTORS.onlineOrder;
      if (subCategory === 'fashion') return value * SHOPPING_FACTORS.fashionItem;
      if (subCategory === 'electronics') return value * SHOPPING_FACTORS.electronicsItem;
      return 0;
    case 'waste': {
      const base = WASTE_FACTORS.baseWastePerDay;
      // value is recycling percentage (0-100)
      const reduction = (value / 100) * 0.55;
      return base * (1 - reduction);
    }
    default:
      return 0;
  }
}

// --- Scoring ---

/**
 * Convert yearly emissions to a 0-100 score (higher = greener)
 */
export function calculateFootprintScore(yearlyKg: number): number {
  const yearlyTonnes = yearlyKg / KG_PER_TONNE;

  for (const threshold of Object.values(SCORE_THRESHOLDS)) {
    if (yearlyTonnes <= threshold.maxTonnes) {
      return clamp(threshold.score, 0, 100);
    }
  }
  return 5; // Very high emissions
}

/**
 * Classify user into a green persona based on score
 */
export function classifyGreenPersona(score: number): GreenPersona {
  if (score >= PERSONA_THRESHOLDS['climate-champion'].minScore) return 'climate-champion';
  if (score >= PERSONA_THRESHOLDS['green-achiever'].minScore) return 'green-achiever';
  if (score >= PERSONA_THRESHOLDS['eco-explorer'].minScore) return 'eco-explorer';
  return 'eco-beginner';
}

/**
 * Get trend data for the last N days from activity logs
 */
export function getTrendData(
  activities: ActivityEntry[],
  days: number
): { date: string; emission: number }[] {
  const result: { date: string; emission: number }[] = [];
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    const dayEmission = activities
      .filter(a => a.date === dateStr)
      .reduce((sum, a) => sum + a.emissionKg, 0);

    result.push({ date: dateStr, emission: dayEmission });
  }

  return result;
}
