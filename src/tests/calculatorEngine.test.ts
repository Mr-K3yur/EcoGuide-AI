// ============================================================
// EcoGuide AI — Calculator Engine Tests
// ============================================================

import { describe, it, expect } from 'vitest';
import {
  calculateTransportEmissions,
  calculateEnergyEmissions,
  calculateFoodEmissions,
  calculateShoppingEmissions,
  calculateWasteEmissions,
  calculateTotalFootprint,
  calculateFootprintScore,
  classifyGreenPersona,
  calculateSingleActivity,
} from '../services/calculatorEngine';
import type { UserProfile } from '../types';

const mockProfile: UserProfile = {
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

describe('Calculator Engine', () => {
  describe('calculateTransportEmissions', () => {
    it('should calculate car emissions correctly', () => {
      const result = calculateTransportEmissions(mockProfile);
      // 20 km * 0.21 kg/km = 4.2 kg/day
      expect(result).toBeCloseTo(4.2, 1);
    });

    it('should return 0 for bike transport', () => {
      const bikeProfile = { ...mockProfile, primaryTransport: 'bike' as const };
      expect(calculateTransportEmissions(bikeProfile)).toBe(0);
    });

    it('should return 0 for walking', () => {
      const walkProfile = { ...mockProfile, primaryTransport: 'walk' as const };
      expect(calculateTransportEmissions(walkProfile)).toBe(0);
    });

    it('should calculate flight emissions', () => {
      const flightProfile = { ...mockProfile, primaryTransport: 'flight' as const, dailyCommuteKm: 100 };
      const result = calculateTransportEmissions(flightProfile);
      // 100 km * 0.255 = 25.5
      expect(result).toBeCloseTo(25.5, 1);
    });
  });

  describe('calculateEnergyEmissions', () => {
    it('should calculate energy emissions per person', () => {
      const result = calculateEnergyEmissions(mockProfile);
      // Electricity: (300/30) * 0.36 = 3.6
      // Gas: (30/30) * 2.0 = 2.0
      // Water: (5000/30) * 0.0003 = 0.05
      // Total per person: (3.6 + 2.0 + 0.05) / 2 = 2.825
      expect(result).toBeCloseTo(2.825, 1);
    });

    it('should divide by household size', () => {
      const singleProfile = { ...mockProfile, householdSize: 1 };
      const familyProfile = { ...mockProfile, householdSize: 4 };
      const single = calculateEnergyEmissions(singleProfile);
      const family = calculateEnergyEmissions(familyProfile);
      expect(single).toBeGreaterThan(family);
    });
  });

  describe('calculateFoodEmissions', () => {
    it('should return correct values for each diet type', () => {
      expect(calculateFoodEmissions({ ...mockProfile, dietType: 'vegan' })).toBe(2.5);
      expect(calculateFoodEmissions({ ...mockProfile, dietType: 'vegetarian' })).toBe(3.8);
      expect(calculateFoodEmissions({ ...mockProfile, dietType: 'mixed' })).toBe(5.6);
      expect(calculateFoodEmissions({ ...mockProfile, dietType: 'high-meat' })).toBe(7.2);
    });
  });

  describe('calculateShoppingEmissions', () => {
    it('should calculate positive shopping emissions', () => {
      const result = calculateShoppingEmissions(mockProfile);
      expect(result).toBeGreaterThan(0);
    });

    it('should return 0 for zero purchases', () => {
      const noPurchases = {
        ...mockProfile,
        onlinePurchasesPerMonth: 0,
        fashionPurchasesPerMonth: 0,
        electronicsPurchasesPerYear: 0,
      };
      expect(calculateShoppingEmissions(noPurchases)).toBe(0);
    });
  });

  describe('calculateWasteEmissions', () => {
    it('should be lower with better recycling habits', () => {
      const noRecycle = { ...mockProfile, recyclingHabit: 'none' as const };
      const alwaysRecycle = { ...mockProfile, recyclingHabit: 'always' as const };
      expect(calculateWasteEmissions(noRecycle)).toBeGreaterThan(calculateWasteEmissions(alwaysRecycle));
    });

    it('should be lower with composting', () => {
      const noCompost = { ...mockProfile, compostingHabit: 'none' as const };
      const alwaysCompost = { ...mockProfile, compostingHabit: 'always' as const };
      expect(calculateWasteEmissions(noCompost)).toBeGreaterThan(calculateWasteEmissions(alwaysCompost));
    });
  });

  describe('calculateTotalFootprint', () => {
    it('should return positive values', () => {
      const result = calculateTotalFootprint(mockProfile);
      expect(result.totalDailyKg).toBeGreaterThan(0);
      expect(result.totalWeeklyKg).toBeGreaterThan(0);
      expect(result.totalMonthlyKg).toBeGreaterThan(0);
      expect(result.totalYearlyKg).toBeGreaterThan(0);
    });

    it('should have 5 categories', () => {
      const result = calculateTotalFootprint(mockProfile);
      expect(result.categories).toHaveLength(5);
    });

    it('should have category percentages summing to ~100', () => {
      const result = calculateTotalFootprint(mockProfile);
      const totalPercent = result.categories.reduce((sum, c) => sum + c.percentage, 0);
      expect(totalPercent).toBeCloseTo(100, 0);
    });

    it('should assign a score between 0 and 100', () => {
      const result = calculateTotalFootprint(mockProfile);
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(100);
    });

    it('should assign a valid persona', () => {
      const result = calculateTotalFootprint(mockProfile);
      expect(['eco-beginner', 'eco-explorer', 'green-achiever', 'climate-champion']).toContain(result.persona);
    });

    it('weekly should be 7x daily', () => {
      const result = calculateTotalFootprint(mockProfile);
      expect(result.totalWeeklyKg).toBeCloseTo(result.totalDailyKg * 7, 1);
    });
  });

  describe('calculateFootprintScore', () => {
    it('should give high score for low emissions', () => {
      expect(calculateFootprintScore(1000)).toBeGreaterThan(80); // 1 tonne/yr
    });

    it('should give low score for high emissions', () => {
      expect(calculateFootprintScore(20000)).toBeLessThan(30); // 20 tonnes/yr
    });
  });

  describe('classifyGreenPersona', () => {
    it('should classify correctly', () => {
      expect(classifyGreenPersona(90)).toBe('climate-champion');
      expect(classifyGreenPersona(70)).toBe('green-achiever');
      expect(classifyGreenPersona(50)).toBe('eco-explorer');
      expect(classifyGreenPersona(20)).toBe('eco-beginner');
    });
  });

  describe('calculateSingleActivity', () => {
    it('should calculate transport activity', () => {
      const result = calculateSingleActivity('transport', 'car', 10);
      expect(result).toBeCloseTo(2.1, 1); // 10 km * 0.21
    });

    it('should calculate energy activity', () => {
      const result = calculateSingleActivity('energy', 'electricity', 100);
      expect(result).toBeCloseTo(36, 0); // 100 kWh * 0.36
    });

    it('should return 0 for unknown category', () => {
      expect(calculateSingleActivity('unknown', 'test', 10)).toBe(0);
    });
  });
});
