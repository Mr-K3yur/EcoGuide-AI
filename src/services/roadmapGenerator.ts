// ============================================================
// EcoGuide AI — Roadmap Generator
// Generates personalized 7/30/90-day sustainability plans
// ============================================================

import type { UserProfile, RoadmapPlan, RoadmapAction, Recommendation } from '../types';
import { generateRecommendations } from './recommendationEngine';
import { generateId } from '../utils/formatters';

// Action templates for each week progression
const WEEKLY_ACTION_TEMPLATES: Record<string, { action: string; category: string; reductionKg: number }[]> = {
  transport: [
    { action: 'Replace 2 short car trips with walking or cycling', category: 'transport', reductionKg: 3.0 },
    { action: 'Use public transport for your commute 3 days this week', category: 'transport', reductionKg: 5.5 },
    { action: 'Try carpooling with a colleague', category: 'transport', reductionKg: 4.0 },
    { action: 'Plan a car-free weekend', category: 'transport', reductionKg: 3.5 },
  ],
  food: [
    { action: 'Have 2 meatless meals this week', category: 'food', reductionKg: 4.8 },
    { action: 'Reduce meat meals by 3 this week', category: 'food', reductionKg: 7.2 },
    { action: 'Try cooking a fully vegan day', category: 'food', reductionKg: 4.7 },
    { action: 'Buy only local produce this week', category: 'food', reductionKg: 2.0 },
  ],
  energy: [
    { action: 'Switch off standby devices and unplug chargers', category: 'energy', reductionKg: 2.0 },
    { action: 'Lower thermostat by 1°C this week', category: 'energy', reductionKg: 3.5 },
    { action: 'Use natural light during daytime hours', category: 'energy', reductionKg: 1.5 },
    { action: 'Air-dry laundry instead of using the dryer', category: 'energy', reductionKg: 2.4 },
  ],
  shopping: [
    { action: 'Postpone one non-essential purchase this week', category: 'shopping', reductionKg: 4.5 },
    { action: 'Buy one item second-hand instead of new', category: 'shopping', reductionKg: 12.0 },
    { action: 'Consolidate online orders into one delivery', category: 'shopping', reductionKg: 3.0 },
    { action: 'Repair something instead of replacing it', category: 'shopping', reductionKg: 8.0 },
  ],
  waste: [
    { action: 'Set up recycling bins for paper, plastic, and glass', category: 'waste', reductionKg: 3.5 },
    { action: 'Start composting food scraps', category: 'waste', reductionKg: 2.5 },
    { action: 'Bring reusable bags and containers for all shopping', category: 'waste', reductionKg: 1.0 },
    { action: 'Aim for a zero-waste day', category: 'waste', reductionKg: 1.2 },
  ],
};

/**
 * Determine which categories to prioritize based on recommendations
 */
function getPrioritizedCategories(recommendations: Recommendation[]): string[] {
  const categoryScores: Record<string, number> = {};

  for (const rec of recommendations) {
    if (!categoryScores[rec.category]) {
      categoryScores[rec.category] = 0;
    }
    categoryScores[rec.category] += rec.priorityScore;
  }

  return Object.entries(categoryScores)
    .sort((a, b) => b[1] - a[1])
    .map(([cat]) => cat);
}

/**
 * Generate a roadmap plan
 */
export function generateRoadmap(
  profile: UserProfile,
  type: '7-day' | '30-day' | '90-day'
): RoadmapPlan {
  const recommendations = generateRecommendations(profile);
  const prioritizedCategories = getPrioritizedCategories(recommendations);

  const totalWeeks = type === '7-day' ? 1 : type === '30-day' ? 4 : 13;
  const actions: RoadmapAction[] = [];
  let totalReduction = 0;

  for (let week = 1; week <= totalWeeks; week++) {
    // Rotate through prioritized categories
    const categoryIndex = (week - 1) % prioritizedCategories.length;
    const category = prioritizedCategories[categoryIndex] || 'energy';
    const templates = WEEKLY_ACTION_TEMPLATES[category] || WEEKLY_ACTION_TEMPLATES.energy;

    // Pick action based on week progression
    const templateIndex = Math.min(
      Math.floor((week - 1) / prioritizedCategories.length),
      templates.length - 1
    );
    const template = templates[templateIndex];

    const action: RoadmapAction = {
      id: generateId(),
      weekNumber: week,
      action: template.action,
      category: template.category as RoadmapAction['category'],
      estimatedReductionKg: template.reductionKg,
      completed: false,
    };

    actions.push(action);
    totalReduction += template.reductionKg;
  }

  return {
    type,
    actions,
    totalEstimatedReductionKg: Math.round(totalReduction * 10) / 10,
    generatedAt: new Date().toISOString(),
  };
}
