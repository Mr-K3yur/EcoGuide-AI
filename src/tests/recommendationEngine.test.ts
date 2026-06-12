// ============================================================
// EcoGuide AI — Recommendation Engine Tests
// ============================================================

import { describe, it, expect } from 'vitest';
import { generateRecommendations, getTopRecommendations } from '../services/recommendationEngine';
import type { UserProfile } from '../types';

const baseProfile: UserProfile = {
  id: 'test-1',
  name: 'Test User',
  ageGroup: '25-34',
  country: 'United States',
  city: 'New York',
  householdSize: 2,
  primaryTransport: 'car',
  dailyCommuteKm: 20,
  dietType: 'mixed',
  monthlyElectricityKwh: 300,
  monthlyGasM3: 30,
  monthlyWaterL: 5000,
  shoppingFrequency: 'moderate',
  onlinePurchasesPerMonth: 5,
  fashionPurchasesPerMonth: 2,
  electronicsPurchasesPerYear: 3,
  recyclingHabit: 'sometimes',
  compostingHabit: 'none',
  createdAt: '2024-01-01',
  updatedAt: '2024-01-01',
};

describe('Recommendation Engine', () => {
  it('should generate recommendations for a typical user', () => {
    const recs = generateRecommendations(baseProfile);
    expect(recs.length).toBeGreaterThan(0);
  });

  it('should suggest public transport for car drivers', () => {
    const recs = generateRecommendations(baseProfile);
    const transportRecs = recs.filter(r => r.category === 'transport');
    expect(transportRecs.length).toBeGreaterThan(0);
    expect(transportRecs.some(r => r.action.toLowerCase().includes('bus') || r.action.toLowerCase().includes('train'))).toBe(true);
  });

  it('should suggest diet changes for high-meat diet', () => {
    const meatProfile = { ...baseProfile, dietType: 'high-meat' as const };
    const recs = generateRecommendations(meatProfile);
    const foodRecs = recs.filter(r => r.category === 'food');
    expect(foodRecs.length).toBeGreaterThan(0);
    expect(foodRecs.some(r => r.action.toLowerCase().includes('meat') || r.action.toLowerCase().includes('vegetarian'))).toBe(true);
  });

  it('should not suggest meat reduction for vegans', () => {
    const veganProfile = { ...baseProfile, dietType: 'vegan' as const };
    const recs = generateRecommendations(veganProfile);
    const meatRecs = recs.filter(r => r.action.toLowerCase().includes('reduce meat') || r.action.toLowerCase().includes('meatless'));
    expect(meatRecs.length).toBe(0);
  });

  it('should suggest composting for non-composters', () => {
    const recs = generateRecommendations(baseProfile);
    const wasteRecs = recs.filter(r => r.category === 'waste');
    expect(wasteRecs.some(r => r.action.toLowerCase().includes('compost'))).toBe(true);
  });

  it('should have positive estimated reductions', () => {
    const recs = generateRecommendations(baseProfile);
    recs.forEach(rec => {
      expect(rec.estimatedReductionKg).toBeGreaterThan(0);
    });
  });

  it('should have valid difficulty levels', () => {
    const recs = generateRecommendations(baseProfile);
    recs.forEach(rec => {
      expect(['easy', 'medium', 'hard']).toContain(rec.difficulty);
    });
  });

  it('should sort by priority score descending', () => {
    const recs = generateRecommendations(baseProfile);
    for (let i = 1; i < recs.length; i++) {
      expect(recs[i - 1].priorityScore).toBeGreaterThanOrEqual(recs[i].priorityScore);
    }
  });

  it('should include explanations for AI transparency', () => {
    const recs = generateRecommendations(baseProfile);
    recs.forEach(rec => {
      expect(rec.explanation).toBeTruthy();
      expect(rec.explanation.length).toBeGreaterThan(10);
    });
  });

  it('getTopRecommendations should return specified count', () => {
    const top3 = getTopRecommendations(baseProfile, 3);
    expect(top3.length).toBeLessThanOrEqual(3);
    expect(top3.length).toBeGreaterThan(0);
  });

  it('should suggest electricity reduction for high usage', () => {
    const highElec = { ...baseProfile, monthlyElectricityKwh: 500 };
    const recs = generateRecommendations(highElec);
    expect(recs.some(r => r.action.toLowerCase().includes('electricity') || r.action.toLowerCase().includes('energy'))).toBe(true);
  });
});
