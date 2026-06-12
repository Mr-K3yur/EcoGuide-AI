// ============================================================
// EcoGuide AI — Recommendation Engine
// Rule-based personalized sustainability recommendations
// ============================================================

import type { UserProfile, Recommendation, ActivityCategory } from '../types';
import { TRANSPORT_FACTORS, FOOD_DAILY_FACTORS } from '../data/emissionFactors';
import { generateId } from '../utils/formatters';

interface RecommendationRule {
  id: string;
  category: ActivityCategory;
  condition: (profile: UserProfile) => boolean;
  generate: (profile: UserProfile) => Omit<Recommendation, 'id' | 'completed'>;
}

// --- Rule Definitions ---

const RULES: RecommendationRule[] = [
  // --- Transport Rules ---
  {
    id: 'switch-to-bus',
    category: 'transport',
    condition: (p) => p.primaryTransport === 'car' && p.dailyCommuteKm > 0,
    generate: (p) => {
      const carEmission = p.dailyCommuteKm * TRANSPORT_FACTORS.car;
      const busEmission = p.dailyCommuteKm * TRANSPORT_FACTORS.bus;
      const savings = (carEmission - busEmission) * 30;
      return {
        category: 'transport',
        action: 'Switch your daily commute from car to public bus',
        reason: `Your car commute of ${p.dailyCommuteKm} km/day generates significant emissions. Public buses emit 58% less CO₂ per passenger-km.`,
        estimatedReductionKg: Math.round(savings * 10) / 10,
        difficulty: 'medium',
        timeline: '1-2 weeks to adjust',
        impactScore: 8,
        easeScore: 5,
        costScore: 3,
        priorityScore: 10,
        explanation: `This recommendation was generated because you drive ${p.dailyCommuteKm} km daily. Switching to bus could save ~${Math.round(savings)} kg CO₂ per month.`,
      };
    },
  },
  {
    id: 'switch-to-train',
    category: 'transport',
    condition: (p) => p.primaryTransport === 'car' && p.dailyCommuteKm > 10,
    generate: (p) => {
      const carEmission = p.dailyCommuteKm * TRANSPORT_FACTORS.car;
      const trainEmission = p.dailyCommuteKm * TRANSPORT_FACTORS.train;
      const savings = (carEmission - trainEmission) * 30;
      return {
        category: 'transport',
        action: 'Take the train for your daily commute',
        reason: `Trains emit 80% less CO₂ per passenger-km than cars. Your longer commute makes this especially impactful.`,
        estimatedReductionKg: Math.round(savings * 10) / 10,
        difficulty: 'medium',
        timeline: '1-2 weeks',
        impactScore: 9,
        easeScore: 4,
        costScore: 4,
        priorityScore: 9,
        explanation: `Your ${p.dailyCommuteKm} km car commute makes train transit a high-impact switch with ~80% emissions reduction per trip.`,
      };
    },
  },
  {
    id: 'bike-short-trips',
    category: 'transport',
    condition: (p) => p.primaryTransport === 'car' && p.dailyCommuteKm <= 10 && p.dailyCommuteKm > 0,
    generate: (p) => {
      const savings = p.dailyCommuteKm * TRANSPORT_FACTORS.car * 30;
      return {
        category: 'transport',
        action: 'Bike or walk for your short daily commute',
        reason: `Your commute is ${p.dailyCommuteKm} km — easily bikeable! This eliminates all commute emissions and improves health.`,
        estimatedReductionKg: Math.round(savings * 10) / 10,
        difficulty: 'easy',
        timeline: 'Start this week',
        impactScore: 7,
        easeScore: 7,
        costScore: 2,
        priorityScore: 12,
        explanation: `Short commutes under 10 km are ideal for cycling. This eliminates 100% of your daily commute emissions.`,
      };
    },
  },
  {
    id: 'reduce-flights',
    category: 'transport',
    condition: (p) => p.primaryTransport === 'flight',
    generate: () => ({
      category: 'transport',
      action: 'Reduce air travel and prefer trains for trips under 800 km',
      reason: 'Aviation has the highest per-km emissions of any transport mode. One round-trip flight can equal months of driving.',
      estimatedReductionKg: 500,
      difficulty: 'hard',
      timeline: 'Next trip planning',
      impactScore: 10,
      easeScore: 3,
      costScore: 5,
      priorityScore: 8,
      explanation: 'Flying is your primary transport mode. Aviation produces 0.255 kg CO₂/km — 6x more than trains. Reducing flights is the single highest-impact action.',
    }),
  },

  // --- Diet Rules ---
  {
    id: 'reduce-meat',
    category: 'food',
    condition: (p) => p.dietType === 'high-meat',
    generate: () => {
      const savings = (FOOD_DAILY_FACTORS['high-meat'] - FOOD_DAILY_FACTORS.mixed) * 30;
      return {
        category: 'food',
        action: 'Reduce meat consumption to 3-4 meals per week',
        reason: 'High-meat diets produce nearly 3x the emissions of plant-based diets. Even moderate reduction makes a big difference.',
        estimatedReductionKg: Math.round(savings * 10) / 10,
        difficulty: 'medium',
        timeline: '2-4 weeks to adjust',
        impactScore: 8,
        easeScore: 5,
        costScore: 2,
        priorityScore: 11,
        explanation: 'Your high-meat diet generates ~7.2 kg CO₂/day from food alone. Switching to a mixed diet saves ~48 kg CO₂/month.',
      };
    },
  },
  {
    id: 'try-vegetarian',
    category: 'food',
    condition: (p) => p.dietType === 'mixed' || p.dietType === 'high-meat',
    generate: (p) => {
      const currentDaily = FOOD_DAILY_FACTORS[p.dietType];
      const savings = (currentDaily - FOOD_DAILY_FACTORS.vegetarian) * 30;
      return {
        category: 'food',
        action: 'Try 2-3 vegetarian days per week',
        reason: 'Vegetarian meals produce 32% less emissions than mixed diets. Start with Meatless Mondays.',
        estimatedReductionKg: Math.round(savings * 0.4 * 10) / 10,
        difficulty: 'easy',
        timeline: 'Start this week',
        impactScore: 6,
        easeScore: 7,
        costScore: 1,
        priorityScore: 12,
        explanation: `Your ${p.dietType} diet could benefit from more plant-based meals. Even 2-3 vegetarian days/week makes a measurable impact.`,
      };
    },
  },
  {
    id: 'explore-vegan',
    category: 'food',
    condition: (p) => p.dietType === 'vegetarian',
    generate: () => {
      const savings = (FOOD_DAILY_FACTORS.vegetarian - FOOD_DAILY_FACTORS.vegan) * 30;
      return {
        category: 'food',
        action: 'Explore vegan meals a few days per week',
        reason: 'Vegan diets produce 34% less emissions than vegetarian ones by eliminating dairy emissions.',
        estimatedReductionKg: Math.round(savings * 0.4 * 10) / 10,
        difficulty: 'medium',
        timeline: '2-3 weeks',
        impactScore: 5,
        easeScore: 5,
        costScore: 2,
        priorityScore: 8,
        explanation: 'You\'re already vegetarian — great! Adding vegan days further reduces dairy-related emissions.',
      };
    },
  },

  // --- Energy Rules ---
  {
    id: 'reduce-electricity',
    category: 'energy',
    condition: (p) => p.monthlyElectricityKwh > 300,
    generate: (p) => {
      const savings = (p.monthlyElectricityKwh * 0.2) * 0.36;
      return {
        category: 'energy',
        action: 'Reduce electricity usage by 20% with energy-saving habits',
        reason: `Your monthly usage of ${p.monthlyElectricityKwh} kWh is above average. LED lights, smart power strips, and turning off idle devices can easily save 20%.`,
        estimatedReductionKg: Math.round(savings * 10) / 10,
        difficulty: 'easy',
        timeline: '1-2 weeks',
        impactScore: 6,
        easeScore: 8,
        costScore: 2,
        priorityScore: 12,
        explanation: `Your ${p.monthlyElectricityKwh} kWh/month electricity usage is above the efficient threshold. Simple habits can cut this by 20%.`,
      };
    },
  },
  {
    id: 'reduce-gas',
    category: 'energy',
    condition: (p) => p.monthlyGasM3 > 50,
    generate: (p) => {
      const savings = (p.monthlyGasM3 * 0.15) * 2.0;
      return {
        category: 'energy',
        action: 'Reduce gas usage through better insulation and thermostat management',
        reason: 'Lowering your thermostat by 1-2°C and improving insulation can reduce gas usage by 15%.',
        estimatedReductionKg: Math.round(savings * 10) / 10,
        difficulty: 'medium',
        timeline: '1-4 weeks',
        impactScore: 7,
        easeScore: 5,
        costScore: 4,
        priorityScore: 8,
        explanation: `Your gas usage of ${p.monthlyGasM3} m³/month indicates room for heating efficiency improvements.`,
      };
    },
  },
  {
    id: 'reduce-water',
    category: 'energy',
    condition: (p) => p.monthlyWaterL > 5000,
    generate: (p) => {
      const savings = (p.monthlyWaterL * 0.25) * 0.0003;
      return {
        category: 'energy',
        action: 'Reduce water consumption with shorter showers and efficient fixtures',
        reason: 'Shorter showers and low-flow fixtures can cut water usage by 25%.',
        estimatedReductionKg: Math.round(savings * 10) / 10,
        difficulty: 'easy',
        timeline: 'Immediate',
        impactScore: 3,
        easeScore: 8,
        costScore: 2,
        priorityScore: 9,
        explanation: `Your water usage of ${p.monthlyWaterL} L/month is above average. Water itself has low emissions but reducing it helps conserve resources.`,
      };
    },
  },

  // --- Shopping Rules ---
  {
    id: 'reduce-online-shopping',
    category: 'shopping',
    condition: (p) => p.onlinePurchasesPerMonth > 5,
    generate: (p) => {
      const reduction = Math.floor(p.onlinePurchasesPerMonth * 0.4);
      const savings = reduction * 4.5;
      return {
        category: 'shopping',
        action: `Reduce online purchases by ${reduction} items per month`,
        reason: 'Each online order generates ~4.5 kg CO₂ from packaging, shipping, and production. Consolidating orders and buying less helps.',
        estimatedReductionKg: Math.round(savings * 10) / 10,
        difficulty: 'medium',
        timeline: 'This month',
        impactScore: 5,
        easeScore: 5,
        costScore: 1,
        priorityScore: 9,
        explanation: `You make ${p.onlinePurchasesPerMonth} online purchases/month. Reducing by 40% saves ~${Math.round(savings)} kg CO₂/month.`,
      };
    },
  },
  {
    id: 'reduce-fashion',
    category: 'shopping',
    condition: (p) => p.fashionPurchasesPerMonth > 2,
    generate: (p) => {
      const reduction = Math.floor(p.fashionPurchasesPerMonth * 0.5);
      const savings = reduction * 15;
      return {
        category: 'shopping',
        action: 'Buy fewer new clothes — try thrifting or repairing instead',
        reason: 'Fast fashion is a major emissions source. Each clothing item generates ~15 kg CO₂ across its lifecycle.',
        estimatedReductionKg: Math.round(savings * 10) / 10,
        difficulty: 'easy',
        timeline: 'This month',
        impactScore: 6,
        easeScore: 6,
        costScore: 1,
        priorityScore: 11,
        explanation: `Your ${p.fashionPurchasesPerMonth} fashion purchases/month indicate high fast-fashion consumption. Buying second-hand reduces emissions by ~82%.`,
      };
    },
  },

  // --- Waste Rules ---
  {
    id: 'start-recycling',
    category: 'waste',
    condition: (p) => p.recyclingHabit === 'none' || p.recyclingHabit === 'sometimes',
    generate: () => ({
      category: 'waste',
      action: 'Set up proper recycling stations at home',
      reason: 'Consistent recycling can reduce waste emissions by up to 55%. Set up labeled bins for paper, plastic, glass, and metal.',
      estimatedReductionKg: Math.round(1.2 * 0.35 * 30 * 10) / 10,
      difficulty: 'easy',
      timeline: '1 week setup',
      impactScore: 5,
      easeScore: 8,
      costScore: 1,
      priorityScore: 12,
      explanation: 'Your recycling habits have room for improvement. Consistent recycling is one of the easiest ways to reduce waste emissions.',
    }),
  },
  {
    id: 'start-composting',
    category: 'waste',
    condition: (p) => p.compostingHabit === 'none',
    generate: () => ({
      category: 'waste',
      action: 'Start composting food scraps',
      reason: 'Composting diverts organic waste from landfills where it produces methane. Home composting can reduce waste emissions by 25%.',
      estimatedReductionKg: Math.round(1.2 * 0.25 * 30 * 10) / 10,
      difficulty: 'medium',
      timeline: '2-3 weeks to set up',
      impactScore: 5,
      easeScore: 5,
      costScore: 3,
      priorityScore: 7,
      explanation: 'You don\'t currently compost. Food scraps in landfills produce methane (28x stronger than CO₂). Composting eliminates this.',
    }),
  },
];

// --- Engine ---

/**
 * Generate personalized recommendations for a user profile
 */
export function generateRecommendations(profile: UserProfile): Recommendation[] {
  return RULES
    .filter(rule => rule.condition(profile))
    .map(rule => ({
      id: generateId(),
      ...rule.generate(profile),
      completed: false,
    }))
    .sort((a, b) => b.priorityScore - a.priorityScore);
}

/**
 * Get top N highest-impact recommendations
 */
export function getTopRecommendations(profile: UserProfile, n: number = 3): Recommendation[] {
  return generateRecommendations(profile).slice(0, n);
}
