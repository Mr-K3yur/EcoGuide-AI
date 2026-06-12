// ============================================================
// EcoGuide AI — Roadmap Page
// Personalized 7/30/90-day sustainability plans
// ============================================================

import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Card, Button, Badge } from '../components/ui';
import { generateRoadmap } from '../services/roadmapGenerator';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '../utils/constants';
import { formatEmission } from '../utils/formatters';
import type { RoadmapPlan } from '../types';
import { Map, CheckCircle2, Circle, Leaf } from 'lucide-react';

type PlanType = '7-day' | '30-day' | '90-day';

export default function RoadmapPage() {
  const { state } = useApp();
  const [activePlan, setActivePlan] = useState<PlanType>('30-day');
  const [completedActions, setCompletedActions] = useState<Set<string>>(new Set());

  const roadmap = useMemo(() => {
    if (!state.profile) return null;
    return generateRoadmap(state.profile, activePlan);
  }, [state.profile, activePlan]);

  const toggleAction = (actionId: string) => {
    setCompletedActions(prev => {
      const next = new Set(prev);
      if (next.has(actionId)) {
        next.delete(actionId);
      } else {
        next.add(actionId);
      }
      return next;
    });
  };

  const completedCount = roadmap?.actions.filter(a => completedActions.has(a.id)).length || 0;
  const totalCount = roadmap?.actions.length || 1;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  if (!roadmap) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
          <Map className="w-6 h-6 text-emerald-400" />
          Carbon Reduction Roadmap
        </h1>
        <p className="text-text-muted mt-1">Your personalized sustainability journey</p>
      </div>

      {/* Plan Toggle */}
      <div className="flex gap-2" role="tablist" aria-label="Roadmap plan duration">
        {(['7-day', '30-day', '90-day'] as PlanType[]).map(plan => (
          <button
            key={plan}
            role="tab"
            aria-selected={activePlan === plan}
            onClick={() => { setActivePlan(plan); setCompletedActions(new Set()); }}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer
              ${activePlan === plan
                ? 'gradient-emerald text-white shadow-lg'
                : 'bg-bg-card border border-border text-text-secondary hover:text-text-primary hover:border-emerald-700/50'}`}
          >
            {plan.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase())} Plan
          </button>
        ))}
      </div>

      {/* Progress Overview */}
      <Card variant="highlighted" className="animate-slide-up">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-semibold text-text-primary">Plan Progress</h2>
            <p className="text-sm text-text-muted">{completedCount} of {totalCount} actions completed</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-emerald-400">{progressPercent}%</p>
            <p className="text-xs text-text-muted">Potential savings: {formatEmission(roadmap.totalEstimatedReductionKg)}</p>
          </div>
        </div>
        {/* Progress Bar */}
        <div className="h-3 bg-bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full gradient-emerald rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Plan progress: ${progressPercent}%`}
          />
        </div>
      </Card>

      {/* Timeline */}
      <div className="space-y-4">
        {roadmap.actions.map((action, i) => {
          const isCompleted = completedActions.has(action.id);
          const categoryColor = CATEGORY_COLORS[action.category] || '#059669';

          return (
            <div
              key={action.id}
              className="flex gap-4 animate-slide-up"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              {/* Timeline Line */}
              <div className="flex flex-col items-center">
                <button
                  onClick={() => toggleAction(action.id)}
                  className="cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-full"
                  aria-label={`Mark "${action.action}" as ${isCompleted ? 'incomplete' : 'complete'}`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                  ) : (
                    <Circle className="w-6 h-6 text-text-muted hover:text-emerald-400 transition-colors" />
                  )}
                </button>
                {i < roadmap.actions.length - 1 && (
                  <div className={`w-0.5 flex-1 mt-1 ${isCompleted ? 'bg-emerald-500' : 'bg-border'}`} />
                )}
              </div>

              {/* Action Card */}
              <Card
                className={`flex-1 mb-2 transition-all duration-200 ${isCompleted ? 'opacity-60' : ''}`}
                hover={!isCompleted}
                onClick={() => toggleAction(action.id)}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-text-muted mb-1">
                      {activePlan === '7-day' ? `Day ${action.weekNumber}` : `Week ${action.weekNumber}`}
                    </p>
                    <p className={`text-sm font-semibold ${isCompleted ? 'line-through text-text-muted' : 'text-text-primary'}`}>
                      {action.action}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge color={action.category === 'transport' ? 'amber' : action.category === 'energy' ? 'blue' : action.category === 'food' ? 'emerald' : action.category === 'shopping' ? 'purple' : 'red'} size="sm">
                        {CATEGORY_LABELS[action.category]}
                      </Badge>
                      <span className="text-xs text-emerald-400 font-medium">
                        ↓ {formatEmission(action.estimatedReductionKg)} CO₂
                      </span>
                    </div>
                  </div>
                  <Leaf className="w-4 h-4 text-emerald-600 shrink-0" />
                </div>
              </Card>
            </div>
          );
        })}
      </div>
    </div>
  );
}
