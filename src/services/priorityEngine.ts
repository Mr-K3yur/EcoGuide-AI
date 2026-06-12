// ============================================================
// EcoGuide AI — Priority Engine
// Calculates Impact + Ease - Cost for recommendation ranking
// ============================================================

import type { Recommendation } from '../types';

/**
 * Calculate priority score for a recommendation.
 * Priority = Impact + Ease - Cost
 * Higher score = higher priority
 */
export function calculatePriority(rec: Omit<Recommendation, 'priorityScore'>): number {
  return rec.impactScore + rec.easeScore - rec.costScore;
}

/**
 * Rank recommendations by priority score (descending)
 */
export function rankRecommendations(recommendations: Recommendation[]): Recommendation[] {
  return [...recommendations].sort((a, b) => {
    // Primary: priority score
    if (b.priorityScore !== a.priorityScore) {
      return b.priorityScore - a.priorityScore;
    }
    // Tiebreaker: impact score
    if (b.impactScore !== a.impactScore) {
      return b.impactScore - a.impactScore;
    }
    // Tiebreaker: ease score (prefer easier)
    return b.easeScore - a.easeScore;
  });
}

/**
 * Get the top N recommendations by priority
 */
export function getTopPriority(recommendations: Recommendation[], n: number = 3): Recommendation[] {
  return rankRecommendations(recommendations).slice(0, n);
}

/**
 * Group recommendations by category, each sorted by priority
 */
export function groupByCategory(recommendations: Recommendation[]): Record<string, Recommendation[]> {
  const groups: Record<string, Recommendation[]> = {};

  for (const rec of recommendations) {
    if (!groups[rec.category]) {
      groups[rec.category] = [];
    }
    groups[rec.category].push(rec);
  }

  // Sort each group by priority
  for (const cat of Object.keys(groups)) {
    groups[cat] = rankRecommendations(groups[cat]);
  }

  return groups;
}

/**
 * Get a text explanation of why a recommendation has its priority
 */
export function explainPriority(rec: Recommendation): string {
  const parts: string[] = [];

  if (rec.impactScore >= 8) {
    parts.push('This action has a **very high environmental impact**.');
  } else if (rec.impactScore >= 5) {
    parts.push('This action has a **moderate environmental impact**.');
  } else {
    parts.push('This action has a **small but meaningful impact**.');
  }

  if (rec.easeScore >= 7) {
    parts.push('It is **easy to implement** with minimal lifestyle changes.');
  } else if (rec.easeScore >= 4) {
    parts.push('It requires **some effort** but is achievable.');
  } else {
    parts.push('It is **challenging** and may require significant changes.');
  }

  if (rec.costScore <= 2) {
    parts.push('The **cost is minimal or zero**.');
  } else if (rec.costScore <= 5) {
    parts.push('There is a **moderate cost** involved.');
  } else {
    parts.push('There is a **significant upfront cost**.');
  }

  parts.push(`**Priority Score: ${rec.priorityScore}/18** (Impact: ${rec.impactScore} + Ease: ${rec.easeScore} - Cost: ${rec.costScore})`);

  return parts.join(' ');
}
