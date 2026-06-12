// ============================================================
// EcoGuide AI — Dashboard Page
// Main overview with score, charts, top actions, achievements
// ============================================================

import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Card, Badge, ProgressRing, StatCard, Button } from '../components/ui';
import { calculateTotalFootprint, getTrendData } from '../services/calculatorEngine';
import { getTopRecommendations } from '../services/recommendationEngine';
import { generateInsights } from '../services/insightsEngine';
import { PERSONA_THRESHOLDS } from '../data/emissionFactors';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '../utils/constants';
import { formatEmission } from '../utils/formatters';
import { TIPS } from '../data/countries';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, AreaChart, Area } from 'recharts';
import { TrendingDown, Target, Zap, ArrowRight, Sparkles } from 'lucide-react';

export default function Dashboard() {
  const { state } = useApp();
  const navigate = useNavigate();

  const footprint = useMemo(() => {
    if (!state.profile) return null;
    return calculateTotalFootprint(state.profile);
  }, [state.profile]);

  const topActions = useMemo(() => {
    if (!state.profile) return [];
    return getTopRecommendations(state.profile, 3);
  }, [state.profile]);

  const insights = useMemo(() => {
    if (!state.profile) return [];
    return generateInsights(state.profile, state.activities, footprint || undefined).slice(0, 4);
  }, [state.profile, state.activities, footprint]);

  const trendData = useMemo(() => {
    if (state.activities.length === 0 && footprint) {
      // Generate sample trend data from profile
      return Array.from({ length: 14 }, (_, i) => ({
        date: new Date(Date.now() - (13 - i) * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        emission: footprint.totalDailyKg * (0.85 + Math.random() * 0.3),
      }));
    }
    return getTrendData(state.activities, 14).map(d => ({
      ...d,
      date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    }));
  }, [state.activities, footprint]);

  const dailyTip = useMemo(() => {
    const idx = new Date().getDate() % TIPS.length;
    return TIPS[idx];
  }, []);

  if (!footprint || !state.profile) return null;

  const persona = PERSONA_THRESHOLDS[footprint.persona];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold text-text-primary">
          Welcome back, {state.profile.name} {persona.emoji}
        </h1>
        <p className="text-text-muted mt-1">Here's your sustainability overview</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Monthly Footprint"
          value={formatEmission(footprint.totalMonthlyKg)}
          icon={<TrendingDown className="w-5 h-5 text-emerald-400" />}
          color="#059669"
        />
        <StatCard
          label="Yearly Estimate"
          value={formatEmission(footprint.totalYearlyKg)}
          icon={<Target className="w-5 h-5 text-blue-400" />}
          color="#3b82f6"
        />
        <StatCard
          label="Eco Score"
          value={`${footprint.score}/100`}
          icon={<Zap className="w-5 h-5 text-amber-400" />}
          color="#f59e0b"
        />
        <StatCard
          label="Green Persona"
          value={persona.label}
          icon={<Sparkles className="w-5 h-5 text-purple-400" />}
          color="#8b5cf6"
        />
      </div>

      {/* Score Ring + Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Score Ring */}
        <Card variant="highlighted" className="flex flex-col items-center py-8 animate-slide-up delay-100">
          <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-4">Carbon Score</h2>
          <ProgressRing
            progress={footprint.score}
            size={160}
            strokeWidth={10}
            color={persona.color}
          >
            <div className="text-center">
              <span className="text-3xl font-bold text-text-primary">{footprint.score}</span>
              <p className="text-[10px] text-text-muted uppercase mt-0.5">out of 100</p>
            </div>
          </ProgressRing>
          <Badge color="emerald" size="md" className="mt-4">
            {persona.emoji} {persona.label}
          </Badge>
          <p className="text-xs text-text-muted mt-3 text-center max-w-[200px]">
            {footprint.score >= 80 ? 'Outstanding! You\'re a sustainability leader.' :
             footprint.score >= 60 ? 'Great progress! Keep pushing for Climate Champion.' :
             footprint.score >= 40 ? 'Good start! Focus on your top actions to improve.' :
             'Every step counts. Let\'s work on your biggest impact areas.'}
          </p>
        </Card>

        {/* Category Breakdown Pie */}
        <Card className="animate-slide-up delay-200">
          <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-4">Emission Breakdown</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={footprint.categories}
                dataKey="emissionKg"
                nameKey="label"
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                strokeWidth={0}
              >
                {footprint.categories.map((cat, i) => (
                  <Cell key={i} fill={cat.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: '#141f1a',
                  border: '1px solid #1e3329',
                  borderRadius: '12px',
                  color: '#e8f5f0',
                  fontSize: '12px',
                }}
                formatter={(value: number) => [`${formatEmission(value)} CO₂/mo`, '']}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {footprint.categories.map(cat => (
              <div key={cat.category} className="flex items-center gap-2 text-xs">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                <span className="text-text-secondary truncate">{cat.label}</span>
                <span className="text-text-muted ml-auto">{Math.round(cat.percentage)}%</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Trend Chart */}
        <Card className="animate-slide-up delay-300">
          <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-4">14-Day Trend</h2>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3329" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 10 }} width={35} />
              <Tooltip
                contentStyle={{
                  background: '#141f1a',
                  border: '1px solid #1e3329',
                  borderRadius: '12px',
                  color: '#e8f5f0',
                  fontSize: '12px',
                }}
                formatter={(value: number) => [`${value.toFixed(1)} kg CO₂`, 'Daily']}
              />
              <Area type="monotone" dataKey="emission" stroke="#059669" fill="url(#trendGradient)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Top Priority Actions */}
      <Card className="animate-slide-up delay-400">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider">🎯 Top Priority Actions</h2>
          <Button variant="ghost" size="sm" onClick={() => navigate('/coach')}>
            View All <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
        </div>
        <div className="space-y-3">
          {topActions.map((rec, i) => (
            <div
              key={rec.id}
              className="flex items-start gap-4 p-4 rounded-xl bg-bg-secondary border border-border hover:border-emerald-700/50 transition-all duration-200"
            >
              <div className="w-8 h-8 rounded-lg gradient-emerald flex items-center justify-center text-white text-sm font-bold shrink-0">
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text-primary">{rec.action}</p>
                <p className="text-xs text-text-muted mt-1 line-clamp-2">{rec.reason}</p>
                <div className="flex items-center gap-3 mt-2">
                  <Badge color="emerald" size="sm">↓ {formatEmission(rec.estimatedReductionKg)}/mo</Badge>
                  <Badge color={rec.difficulty === 'easy' ? 'emerald' : rec.difficulty === 'medium' ? 'amber' : 'red'} size="sm">
                    {DIFFICULTY_LABELS[rec.difficulty].label}
                  </Badge>
                  <span className="text-[10px] text-text-muted">Priority: {rec.priorityScore}/18</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Insights + Daily Tip */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Insights */}
        <Card className="animate-slide-up delay-500">
          <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-4">💡 AI Insights</h2>
          <div className="space-y-3">
            {insights.map(insight => (
              <div key={insight.id} className="flex items-start gap-3 p-3 rounded-lg bg-bg-secondary">
                <span className="text-lg" aria-hidden="true">{insight.icon}</span>
                <div>
                  <p className="text-sm font-medium text-text-primary">{insight.title}</p>
                  <p className="text-xs text-text-muted mt-0.5">{insight.description}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Daily Tip */}
        <Card variant="highlighted" className="animate-slide-up delay-500">
          <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-4">🌿 Daily Eco Tip</h2>
          <div className="flex items-start gap-4">
            <div className="text-4xl animate-float" aria-hidden="true">💡</div>
            <div>
              <p className="text-text-primary leading-relaxed">{dailyTip}</p>
              <p className="text-xs text-text-muted mt-3">Tip changes daily — come back tomorrow for more!</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border">
            <Button size="sm" onClick={() => navigate('/calculator')}>
              📊 Log Activity
            </Button>
            <Button size="sm" variant="secondary" onClick={() => navigate('/coach')}>
              🤖 Ask Coach
            </Button>
            <Button size="sm" variant="secondary" onClick={() => navigate('/challenges')}>
              🏆 Challenges
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
