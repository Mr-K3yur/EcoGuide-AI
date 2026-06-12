// ============================================================
// EcoGuide AI — Validator Tests
// ============================================================

import { describe, it, expect } from 'vitest';
import {
  validateNumber,
  validateString,
  validateEnum,
  validateProfile,
  validateActivityEntry,
} from '../utils/validators';

describe('Validators', () => {
  describe('validateNumber', () => {
    it('should accept valid numbers', () => {
      expect(validateNumber(5, 0, 10).valid).toBe(true);
      expect(validateNumber(0, 0, 10).valid).toBe(true);
      expect(validateNumber(10, 0, 10).valid).toBe(true);
    });

    it('should reject NaN', () => {
      expect(validateNumber('abc').valid).toBe(false);
      expect(validateNumber(undefined).valid).toBe(false);
    });

    it('should reject out of range', () => {
      expect(validateNumber(-1, 0, 10).valid).toBe(false);
      expect(validateNumber(11, 0, 10).valid).toBe(false);
    });

    it('should return error messages', () => {
      const result = validateNumber(-1, 0, 10);
      expect(result.error).toContain('at least 0');
    });

    it('should return parsed value', () => {
      expect(validateNumber('5').value).toBe(5);
    });
  });

  describe('validateString', () => {
    it('should accept valid strings', () => {
      expect(validateString('hello').valid).toBe(true);
    });

    it('should reject empty strings', () => {
      expect(validateString('').valid).toBe(false);
      expect(validateString('  ').valid).toBe(false);
    });

    it('should reject too long strings', () => {
      const longStr = 'a'.repeat(201);
      expect(validateString(longStr, 1, 200).valid).toBe(false);
    });

    it('should reject non-strings', () => {
      expect(validateString(123).valid).toBe(false);
      expect(validateString(null).valid).toBe(false);
    });

    it('should trim whitespace', () => {
      const result = validateString('  hello  ');
      expect(result.value).not.toContain('  hello  ');
    });
  });

  describe('validateEnum', () => {
    it('should accept valid enum values', () => {
      const validValues = ['a', 'b', 'c'] as const;
      expect(validateEnum('a', validValues).valid).toBe(true);
      expect(validateEnum('b', validValues).valid).toBe(true);
    });

    it('should reject invalid enum values', () => {
      const validValues = ['a', 'b', 'c'] as const;
      expect(validateEnum('d', validValues).valid).toBe(false);
      expect(validateEnum('', validValues).valid).toBe(false);
    });

    it('should return first value as default', () => {
      const validValues = ['x', 'y', 'z'] as const;
      const result = validateEnum('invalid', validValues);
      expect(result.value).toBe('x');
    });
  });

  describe('validateProfile', () => {
    it('should accept valid profile data', () => {
      const data = {
        name: 'John',
        householdSize: 3,
        dailyCommuteKm: 15,
        monthlyElectricityKwh: 300,
        monthlyGasM3: 30,
        monthlyWaterL: 5000,
        onlinePurchasesPerMonth: 5,
        fashionPurchasesPerMonth: 2,
        electronicsPurchasesPerYear: 3,
      };
      const result = validateProfile(data);
      expect(result.valid).toBe(true);
      expect(Object.keys(result.errors)).toHaveLength(0);
    });

    it('should reject invalid household size', () => {
      const data = {
        name: 'John',
        householdSize: -1,
        dailyCommuteKm: 15,
        monthlyElectricityKwh: 300,
        monthlyGasM3: 30,
        monthlyWaterL: 5000,
        onlinePurchasesPerMonth: 5,
        fashionPurchasesPerMonth: 2,
        electronicsPurchasesPerYear: 3,
      };
      const result = validateProfile(data);
      expect(result.valid).toBe(false);
      expect(result.errors.householdSize).toBeTruthy();
    });

    it('should reject empty name', () => {
      const data = {
        name: '',
        householdSize: 2,
        dailyCommuteKm: 15,
        monthlyElectricityKwh: 300,
        monthlyGasM3: 30,
        monthlyWaterL: 5000,
        onlinePurchasesPerMonth: 5,
        fashionPurchasesPerMonth: 2,
        electronicsPurchasesPerYear: 3,
      };
      const result = validateProfile(data);
      expect(result.valid).toBe(false);
      expect(result.errors.name).toBeTruthy();
    });
  });

  describe('validateActivityEntry', () => {
    it('should accept valid activity data', () => {
      const result = validateActivityEntry({
        category: 'transport',
        value: 10,
      });
      expect(result.valid).toBe(true);
    });

    it('should reject invalid category', () => {
      const result = validateActivityEntry({
        category: 'invalid',
        value: 10,
      });
      expect(result.valid).toBe(false);
    });

    it('should reject negative value', () => {
      const result = validateActivityEntry({
        category: 'transport',
        value: -5,
      });
      expect(result.valid).toBe(false);
    });
  });
});
