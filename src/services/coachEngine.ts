// ============================================================
// EcoGuide AI — AI Coach Engine
// Orchestrates calculator + recommendation + priority engines
// ============================================================

import type { UserProfile, Recommendation, CoachMessage } from '../types';
import { calculateTotalFootprint } from './calculatorEngine';
import { generateRecommendations } from './recommendationEngine';
import { getTopPriority, explainPriority } from './priorityEngine';
import { generateId } from '../utils/formatters';
import { PERSONA_THRESHOLDS } from '../data/emissionFactors';
import { formatEmission } from '../utils/formatters';

/**
 * Generate a full coaching response based on user profile
 */
export function generateCoachingResponse(profile: UserProfile): CoachMessage {
  const footprint = calculateTotalFootprint(profile);
  const allRecs = generateRecommendations(profile);
  const topRecs = getTopPriority(allRecs, 5);
  const personaInfo = PERSONA_THRESHOLDS[footprint.persona];

  const greeting = getGreeting(profile.name, footprint.score, personaInfo.label);
  const summary = getFootprintSummary(footprint.totalMonthlyKg, footprint.totalYearlyKg, footprint.score);
  const topActions = formatTopActions(topRecs);

  const content = `${greeting}\n\n${summary}\n\n${topActions}`;

  return {
    id: generateId(),
    type: 'coach',
    content,
    timestamp: new Date().toISOString(),
    recommendations: topRecs,
  };
}

/**
 * Generate response for a specific category query
 */
export function generateCategoryResponse(
  profile: UserProfile,
  category: string
): CoachMessage {
  const allRecs = generateRecommendations(profile);
  const categoryRecs = allRecs.filter(r => r.category === category);

  let content: string;

  if (categoryRecs.length === 0) {
    content = `Great news! Your ${category} habits are already quite sustainable. Keep up the good work! Here are some tips to maintain your progress:\n\n• Continue your current practices\n• Look for new ways to innovate\n• Share your knowledge with others`;
  } else {
    const actions = categoryRecs
      .map((r, i) => `**${i + 1}. ${r.action}**\n   Reason: ${r.reason}\n   Estimated Reduction: ${formatEmission(r.estimatedReductionKg)} CO₂/month\n   Difficulty: ${r.difficulty}\n   Timeline: ${r.timeline}`)
      .join('\n\n');

    content = `Here are my recommendations for your **${category}** habits:\n\n${actions}`;
  }

  return {
    id: generateId(),
    type: 'coach',
    content,
    timestamp: new Date().toISOString(),
    recommendations: categoryRecs,
  };
}

/**
 * Process a user question and generate appropriate response
 */
export function processUserQuery(profile: UserProfile, query: string): CoachMessage {
  const lowerQuery = query.toLowerCase();

  // Detect intent from query
  if (lowerQuery.includes('transport') || lowerQuery.includes('car') || lowerQuery.includes('drive') || lowerQuery.includes('commute')) {
    return generateCategoryResponse(profile, 'transport');
  }
  if (lowerQuery.includes('food') || lowerQuery.includes('diet') || lowerQuery.includes('meat') || lowerQuery.includes('eat')) {
    return generateCategoryResponse(profile, 'food');
  }
  if (lowerQuery.includes('energy') || lowerQuery.includes('electric') || lowerQuery.includes('gas') || lowerQuery.includes('water')) {
    return generateCategoryResponse(profile, 'energy');
  }
  if (lowerQuery.includes('shop') || lowerQuery.includes('buy') || lowerQuery.includes('purchase') || lowerQuery.includes('fashion')) {
    return generateCategoryResponse(profile, 'shopping');
  }
  if (lowerQuery.includes('waste') || lowerQuery.includes('recycle') || lowerQuery.includes('compost') || lowerQuery.includes('trash')) {
    return generateCategoryResponse(profile, 'waste');
  }
  if (lowerQuery.includes('score') || lowerQuery.includes('how am i') || lowerQuery.includes('progress')) {
    return generateProgressResponse(profile);
  }
  if (lowerQuery.includes('tip') || lowerQuery.includes('quick') || lowerQuery.includes('easy')) {
    return generateQuickTipsResponse(profile);
  }

  // Default: general coaching
  return generateCoachingResponse(profile);
}

// --- Helper Functions ---

function getGreeting(name: string, score: number, persona: string): string {
  if (score >= 80) {
    return `🏆 Amazing work, ${name}! As a **${persona}**, you're leading the way in sustainability!`;
  }
  if (score >= 60) {
    return `🌿 Great progress, ${name}! As a **${persona}**, you're making a real difference!`;
  }
  if (score >= 40) {
    return `🌱 Good start, ${name}! As an **${persona}**, you have exciting opportunities to grow!`;
  }
  return `🌍 Welcome, ${name}! Every journey begins with a single step. Let me help you find the most impactful actions to reduce your footprint.`;
}

function getFootprintSummary(monthlyKg: number, yearlyKg: number, score: number): string {
  return `📊 **Your Carbon Snapshot**\n• Monthly: ~${formatEmission(monthlyKg)} CO₂\n• Yearly: ~${formatEmission(yearlyKg)} CO₂\n• Eco Score: **${score}/100**`;
}

function formatTopActions(recs: Recommendation[]): string {
  if (recs.length === 0) return '✅ No urgent actions needed — you\'re doing great!';

  const header = '🎯 **Top Priority Actions**\n';
  const actions = recs
    .slice(0, 3)
    .map((r, i) => {
      const priorityExplanation = explainPriority(r);
      return `**${i + 1}. ${r.action}**\n   📌 ${r.reason}\n   🌿 Saves: ~${formatEmission(r.estimatedReductionKg)} CO₂/month\n   ⚡ Difficulty: ${r.difficulty} | ⏱️ ${r.timeline}\n   💡 _Why this?_ ${r.explanation}`;
    })
    .join('\n\n');

  return `${header}\n${actions}`;
}

function generateProgressResponse(profile: UserProfile): CoachMessage {
  const footprint = calculateTotalFootprint(profile);
  const personaInfo = PERSONA_THRESHOLDS[footprint.persona];

  const content = `📊 **Your Progress Report**\n\n• **Eco Score**: ${footprint.score}/100 ${personaInfo.emoji}\n• **Persona**: ${personaInfo.label}\n• **Monthly Footprint**: ~${formatEmission(footprint.totalMonthlyKg)} CO₂\n• **Yearly Estimate**: ~${formatEmission(footprint.totalYearlyKg)} CO₂\n\n${
    footprint.score < 80
      ? `To reach **Climate Champion** status (80+ score), you need to reduce your yearly emissions to under 2 tonnes. Focus on your top emission categories!`
      : `You've reached **Climate Champion** status! 🏆 Continue your excellent habits and inspire others.`
  }`;

  return {
    id: generateId(),
    type: 'coach',
    content,
    timestamp: new Date().toISOString(),
  };
}

function generateQuickTipsResponse(profile: UserProfile): CoachMessage {
  const recs = generateRecommendations(profile);
  const easyRecs = recs.filter(r => r.difficulty === 'easy').slice(0, 5);

  const tips = easyRecs.length > 0
    ? easyRecs.map((r, i) => `${i + 1}. **${r.action}** — saves ~${formatEmission(r.estimatedReductionKg)} CO₂/month`).join('\n')
    : '1. **Switch off standby devices** — saves energy\n2. **Take shorter showers** — saves water\n3. **Walk short distances** — zero emissions\n4. **Eat one meatless meal today** — significant impact\n5. **Bring a reusable bag** — reduces waste';

  const content = `⚡ **Quick & Easy Tips for Today**\n\n${tips}\n\nThese are low-effort, high-impact actions you can start right now!`;

  return {
    id: generateId(),
    type: 'coach',
    content,
    timestamp: new Date().toISOString(),
    recommendations: easyRecs,
  };
}
