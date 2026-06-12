// ============================================================
// EcoGuide AI — Priority Engine Tests
// ============================================================

import { describe, it, expect } from 'vitest';
import {
  calculatePriority,
  rankRecommendations,
  getTopPriority,
  explainPriority,
} from '../services/priorityEngine';
import type { Recommendation } from '../types';

const createRec = (overrides: Partial<Recommendation> = {}): Recommendation => ({
  id: 'test',
  category: 'transport',
  action: 'Test action',
  reason: 'Test reason',
  estimatedReductionKg: 10,
  difficulty: 'medium',
  timeline: '1 week',
  impactScore: 5,
  easeScore: 5,
  costScore: 5,
  priorityScore: 5, // will be recalculated
  explanation: 'Test explanation',
  completed: false,
  ...overrides,
});

describe('Priority Engine', () => {
  describe('calculatePriority', () => {
    it('should calculate Impact + Ease - Cost', () => {
      const rec = createRec({ impactScore: 8, easeScore: 7, costScore: 3 });
      expect(calculatePriority(rec)).toBe(12); // 8 + 7 - 3
    });

    it('should handle edge case of all 10s', () => {
      const rec = createRec({ impactScore: 10, easeScore: 10, costScore: 10 });
      expect(calculatePriority(rec)).toBe(10); // 10 + 10 - 10
    });

    it('should handle minimum values', () => {
      const rec = createRec({ impactScore: 1, easeScore: 1, costScore: 1 });
      expect(calculatePriority(rec)).toBe(1); // 1 + 1 - 1
    });
  });

  describe('rankRecommendations', () => {
    it('should sort by priority score descending', () => {
      const recs = [
        createRec({ id: 'low', priorityScore: 3 }),
        createRec({ id: 'high', priorityScore: 12 }),
        createRec({ id: 'mid', priorityScore: 7 }),
      ];
      const ranked = rankRecommendations(recs);
      expect(ranked[0].id).toBe('high');
      expect(ranked[1].id).toBe('mid');
      expect(ranked[2].id).toBe('low');
    });

    it('should break ties with impact score', () => {
      const recs = [
        createRec({ id: 'low-impact', priorityScore: 10, impactScore: 5 }),
        createRec({ id: 'high-impact', priorityScore: 10, impactScore: 8 }),
      ];
      const ranked = rankRecommendations(recs);
      expect(ranked[0].id).toBe('high-impact');
    });

    it('should not mutate original array', () => {
      const recs = [
        createRec({ id: 'a', priorityScore: 3 }),
        createRec({ id: 'b', priorityScore: 7 }),
      ];
      const ranked = rankRecommendations(recs);
      expect(recs[0].id).toBe('a'); // Original unchanged
      expect(ranked[0].id).toBe('b');
    });
  });

  describe('getTopPriority', () => {
    it('should return top N items', () => {
      const recs = [
        createRec({ id: '1', priorityScore: 3 }),
        createRec({ id: '2', priorityScore: 12 }),
        createRec({ id: '3', priorityScore: 7 }),
        createRec({ id: '4', priorityScore: 9 }),
        createRec({ id: '5', priorityScore: 1 }),
      ];
      const top3 = getTopPriority(recs, 3);
      expect(top3).toHaveLength(3);
      expect(top3[0].priorityScore).toBe(12);
    });

    it('should handle requesting more than available', () => {
      const recs = [createRec({ id: '1' })];
      const top5 = getTopPriority(recs, 5);
      expect(top5).toHaveLength(1);
    });
  });

  describe('explainPriority', () => {
    it('should generate text explanation', () => {
      const rec = createRec({ impactScore: 9, easeScore: 8, costScore: 2, priorityScore: 15 });
      const explanation = explainPriority(rec);
      expect(explanation).toContain('very high environmental impact');
      expect(explanation).toContain('easy to implement');
      expect(explanation).toContain('15/18');
    });

    it('should describe moderate impact', () => {
      const rec = createRec({ impactScore: 5, easeScore: 5, costScore: 5, priorityScore: 5 });
      const explanation = explainPriority(rec);
      expect(explanation).toContain('moderate environmental impact');
    });

    it('should describe high cost', () => {
      const rec = createRec({ impactScore: 5, easeScore: 5, costScore: 8, priorityScore: 2 });
      const explanation = explainPriority(rec);
      expect(explanation).toContain('significant upfront cost');
    });
  });
});
