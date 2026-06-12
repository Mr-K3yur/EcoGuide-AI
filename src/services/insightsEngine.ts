// ============================================================
// EcoGuide AI — Insights Engine
// Generates AI-powered insights from user data
// ============================================================

import type { UserProfile, ActivityEntry, Insight, EmissionResult } from '../types';
import { calculateTotalFootprint } from './calculatorEngine';
import { COUNTRY_AVERAGES } from '../data/emissionFactors';
import { generateId, formatEmission } from '../utils/formatters';
import { KG_PER_TONNE } from '../utils/constants';

/**
 * Generate personalized insights based on user profile and activities
 */
export function generateInsights(
  profile: UserProfile,
  activities: ActivityEntry[],
  result?: EmissionResult
): Insight[] {
  const footprint = result || calculateTotalFootprint(profile);
  const insights: Insight[] = [];

  // --- Breakdown Insights ---
  const topCategory = [...footprint.categories].sort((a, b) => b.percentage - a.percentage)[0];
  if (topCategory) {
    insights.push({
      id: generateId(),
      type: 'breakdown',
      title: 'Biggest Emission Source',
      description: `${topCategory.label} contributes ${Math.round(topCategory.percentage)}% of your total emissions (${formatEmission(topCategory.emissionKg)} CO₂/month).`,
      value: topCategory.percentage,
      unit: '%',
      icon: '📊',
      color: topCategory.color,
    });
  }

  // Second biggest
  const secondCategory = [...footprint.categories].sort((a, b) => b.percentage - a.percentage)[1];
  if (secondCategory && secondCategory.percentage > 15) {
    insights.push({
      id: generateId(),
      type: 'breakdown',
      title: 'Second Largest Source',
      description: `${secondCategory.label} accounts for ${Math.round(secondCategory.percentage)}% of your footprint. Together with ${topCategory?.label}, these two make up ${Math.round((topCategory?.percentage || 0) + secondCategory.percentage)}% of your total.`,
      value: secondCategory.percentage,
      unit: '%',
      icon: '📈',
      color: secondCategory.color,
    });
  }

  // --- Comparison Insights ---
  const countryAvg = COUNTRY_AVERAGES[profile.country] || COUNTRY_AVERAGES['Global Average'];
  const userYearlyTonnes = footprint.totalYearlyKg / KG_PER_TONNE;
  const comparisonPercent = Math.round(((userYearlyTonnes - countryAvg) / countryAvg) * 100);

  if (comparisonPercent > 0) {
    insights.push({
      id: generateId(),
      type: 'comparison',
      title: 'Above National Average',
      description: `Your estimated yearly footprint of ${formatEmission(footprint.totalYearlyKg)} CO₂ is ${comparisonPercent}% higher than the ${profile.country || 'global'} average of ${countryAvg} tonnes.`,
      value: comparisonPercent,
      unit: '%',
      icon: '⚠️',
      color: '#ef4444',
    });
  } else {
    insights.push({
      id: generateId(),
      type: 'comparison',
      title: 'Below National Average',
      description: `Your estimated yearly footprint of ${formatEmission(footprint.totalYearlyKg)} CO₂ is ${Math.abs(comparisonPercent)}% lower than the ${profile.country || 'global'} average of ${countryAvg} tonnes. Great job!`,
      value: Math.abs(comparisonPercent),
      unit: '%',
      icon: '🎉',
      color: '#10b981',
    });
  }

  // --- Prediction Insight ---
  insights.push({
    id: generateId(),
    type: 'prediction',
    title: 'Impact Forecast',
    description: `If your current behavior continues, your lifetime carbon footprint (next 50 years) will be approximately ${formatEmission(footprint.totalYearlyKg * 50)} CO₂. Reducing by just 20% would save ${formatEmission(footprint.totalYearlyKg * 50 * 0.2)} over your lifetime.`,
    value: footprint.totalYearlyKg * 50,
    unit: 'kg',
    icon: '🔮',
    color: '#8b5cf6',
  });

  // --- Specific Actionable Insights ---
  if (profile.primaryTransport === 'car' && profile.dailyCommuteKm > 0) {
    const tripsReduced = 3;
    const weeklySavings = tripsReduced * profile.dailyCommuteKm * 0.21;
    const monthlySavings = weeklySavings * 4;
    insights.push({
      id: generateId(),
      type: 'trend',
      title: 'Car Trip Reduction Impact',
      description: `Reducing ${tripsReduced} car trips per week could save approximately ${formatEmission(monthlySavings)} CO₂ monthly — that's equivalent to planting ${Math.round(monthlySavings / 22)} trees.`,
      value: monthlySavings,
      unit: 'kg/month',
      icon: '🚗',
      color: '#f59e0b',
    });
  }

  // --- Activity-based insights ---
  if (activities.length > 0) {
    const last7Days = activities.filter(a => {
      const actDate = new Date(a.date);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return actDate >= weekAgo;
    });

    const prev7Days = activities.filter(a => {
      const actDate = new Date(a.date);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const twoWeeksAgo = new Date();
      twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
      return actDate >= twoWeeksAgo && actDate < weekAgo;
    });

    if (last7Days.length > 0 && prev7Days.length > 0) {
      const lastTotal = last7Days.reduce((s, a) => s + a.emissionKg, 0);
      const prevTotal = prev7Days.reduce((s, a) => s + a.emissionKg, 0);

      if (prevTotal > 0) {
        const change = ((lastTotal - prevTotal) / prevTotal) * 100;
        if (change < 0) {
          insights.push({
            id: generateId(),
            type: 'trend',
            title: 'Weekly Improvement',
            description: `You're performing ${Math.abs(Math.round(change))}% better than last week! Keep up the great work.`,
            value: Math.abs(change),
            unit: '%',
            icon: '📉',
            color: '#10b981',
          });
        } else if (change > 10) {
          insights.push({
            id: generateId(),
            type: 'trend',
            title: 'Weekly Increase',
            description: `Your emissions increased by ${Math.round(change)}% compared to last week. Consider reviewing your recent activities.`,
            value: change,
            unit: '%',
            icon: '📈',
            color: '#f59e0b',
          });
        }
      }
    }
  }

  // --- Score-based insight ---
  insights.push({
    id: generateId(),
    type: 'achievement',
    title: 'Your Eco Score',
    description: `Your carbon score is ${footprint.score}/100. ${
      footprint.score >= 80
        ? 'Outstanding! You\'re a Climate Champion.'
        : footprint.score >= 60
        ? 'Great progress! You\'re a Green Achiever on your way to Climate Champion.'
        : footprint.score >= 40
        ? 'Good start! Keep implementing changes to reach Green Achiever status.'
        : 'Every journey starts somewhere. Focus on the top 3 priority actions to improve your score.'
    }`,
    value: footprint.score,
    unit: 'pts',
    icon: '🏅',
    color: '#059669',
  });

  return insights;
}

/**
 * Generate a monthly sustainability report summary
 */
export function generateMonthlyReport(
  profile: UserProfile,
  activities: ActivityEntry[]
): {
  totalEmissions: number;
  avgDailyEmissions: number;
  topCategory: string;
  topCategoryPercent: number;
  activitiesLogged: number;
  score: number;
  comparedToAverage: number;
} {
  const footprint = calculateTotalFootprint(profile);
  const monthActivities = activities.filter(a => {
    const date = new Date(a.date);
    const monthAgo = new Date();
    monthAgo.setDate(monthAgo.getDate() - 30);
    return date >= monthAgo;
  });

  const topCat = [...footprint.categories].sort((a, b) => b.percentage - a.percentage)[0];
  const countryAvg = COUNTRY_AVERAGES[profile.country] || COUNTRY_AVERAGES['Global Average'];
  const yearlyTonnes = footprint.totalYearlyKg / KG_PER_TONNE;

  return {
    totalEmissions: footprint.totalMonthlyKg,
    avgDailyEmissions: footprint.totalDailyKg,
    topCategory: topCat?.label || 'Unknown',
    topCategoryPercent: topCat?.percentage || 0,
    activitiesLogged: monthActivities.length,
    score: footprint.score,
    comparedToAverage: Math.round(((yearlyTonnes - countryAvg) / countryAvg) * 100),
  };
}
