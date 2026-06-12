// ============================================================
// EcoGuide AI — Insights Page
// AI-generated insights and monthly sustainability report
// ============================================================

import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Card, Badge, ProgressRing } from '../components/ui';
import { calculateTotalFootprint } from '../services/calculatorEngine';
import { generateInsights, generateMonthlyReport } from '../services/insightsEngine';
import { PERSONA_THRESHOLDS, COUNTRY_AVERAGES } from '../data/emissionFactors';
import { formatEmission, formatPercentage } from '../utils/formatters';
import { KG_PER_TONNE } from '../utils/constants';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Lightbulb, FileText, TrendingDown, Globe } from 'lucide-react';

export default function InsightsPage() {
  const { state } = useApp();

  const footprint = useMemo(() => {
    if (!state.profile) return null;
    return calculateTotalFootprint(state.profile);
  }, [state.profile]);

  const insights = useMemo(() => {
    if (!state.profile) return [];
    return generateInsights(state.profile, state.activities, footprint || undefined);
  }, [state.profile, state.activities, footprint]);

  const report = useMemo(() => {
    if (!state.profile) return null;
    return generateMonthlyReport(state.profile, state.activities);
  }, [state.profile, state.activities]);

  const categoryBarData = useMemo(() => {
    if (!footprint) return [];
    return footprint.categories.map(c => ({
      name: c.label,
      emission: Math.round(c.emissionKg * 10) / 10,
      fill: c.color,
    }));
  }, [footprint]);

  const radarData = useMemo(() => {
    if (!footprint) return [];
    // Invert: lower emission = higher score for radar
    const maxCategory = Math.max(...footprint.categories.map(c => c.emissionKg));
    return footprint.categories.map(c => ({
      category: c.label.split(' ')[0], // Shortened label
      score: Math.round(((maxCategory - c.emissionKg) / Math.max(maxCategory, 1)) * 100),
      fullMark: 100,
    }));
  }, [footprint]);

  if (!footprint || !state.profile || !report) return null;

  const persona = PERSONA_THRESHOLDS[footprint.persona];
  const countryAvg = COUNTRY_AVERAGES[state.profile.country] || COUNTRY_AVERAGES['Global Average'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
          <Lightbulb className="w-6 h-6 text-amber-400" />
          AI Insights & Reports
        </h1>
        <p className="text-text-muted mt-1">Understand your impact with data-driven insights</p>
      </div>

      {/* Monthly Report Card */}
      <Card variant="highlighted" className="animate-slide-up">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-semibold text-text-primary">Monthly Sustainability Report</h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-3 rounded-xl bg-bg-secondary">
            <p className="text-xs text-text-muted mb-1">Monthly Footprint</p>
            <p className="text-xl font-bold text-text-primary">{formatEmission(report.totalEmissions)}</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-bg-secondary">
            <p className="text-xs text-text-muted mb-1">Daily Average</p>
            <p className="text-xl font-bold text-text-primary">{formatEmission(report.avgDailyEmissions)}</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-bg-secondary">
            <p className="text-xs text-text-muted mb-1">Eco Score</p>
            <p className="text-xl font-bold text-emerald-400">{report.score}/100</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-bg-secondary">
            <p className="text-xs text-text-muted mb-1">vs National Avg</p>
            <p className={`text-xl font-bold ${report.comparedToAverage <= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {report.comparedToAverage <= 0 ? '↓' : '↑'} {Math.abs(report.comparedToAverage)}%
            </p>
          </div>
        </div>

        {/* Comparison Bar */}
        <div className="p-4 rounded-xl bg-bg-secondary">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-text-muted flex items-center gap-1">
              <Globe className="w-3 h-3" /> You vs {state.profile.country} Average
            </span>
          </div>
          <div className="space-y-2">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-text-secondary">Your footprint</span>
                <span className="text-emerald-400">{(footprint.totalYearlyKg / KG_PER_TONNE).toFixed(1)} t/yr</span>
              </div>
              <div className="h-3 bg-bg-primary rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-1000"
                  style={{ width: `${Math.min((footprint.totalYearlyKg / KG_PER_TONNE / 20) * 100, 100)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-text-secondary">{state.profile.country} average</span>
                <span className="text-text-muted">{countryAvg} t/yr</span>
              </div>
              <div className="h-3 bg-bg-primary rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-text-muted/50 transition-all duration-1000"
                  style={{ width: `${Math.min((countryAvg / 20) * 100, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Bar Chart */}
        <Card className="animate-slide-up delay-100">
          <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-4">Emission by Category (Monthly)</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={categoryBarData} barSize={30}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3329" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} width={40} />
              <Tooltip
                contentStyle={{
                  background: '#141f1a',
                  border: '1px solid #1e3329',
                  borderRadius: '12px',
                  color: '#e8f5f0',
                  fontSize: '12px',
                }}
                formatter={(value: number) => [`${value} kg CO₂`, 'Monthly']}
              />
              <Bar dataKey="emission" radius={[6, 6, 0, 0]}>
                {categoryBarData.map((entry, i) => (
                  <rect key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Radar Chart */}
        <Card className="animate-slide-up delay-200">
          <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-4">Sustainability Profile</h2>
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#1e3329" />
              <PolarAngleAxis dataKey="category" tick={{ fontSize: 11, fill: '#94b8a7' }} />
              <PolarRadiusAxis tick={{ fontSize: 9 }} domain={[0, 100]} />
              <Radar dataKey="score" stroke="#059669" fill="#059669" fillOpacity={0.3} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
          <p className="text-xs text-text-muted text-center mt-2">Higher = more sustainable in that category</p>
        </Card>
      </div>

      {/* Impact Forecast */}
      <Card variant="highlighted" className="animate-slide-up delay-300">
        <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-4">🔮 Impact Forecast</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-bg-secondary text-center">
            <p className="text-xs text-text-muted mb-2">If current behavior continues...</p>
            <p className="text-3xl font-bold text-red-400">{formatEmission(footprint.totalYearlyKg * 10)}</p>
            <p className="text-xs text-text-muted mt-1">CO₂ over 10 years</p>
          </div>
          <div className="p-4 rounded-xl bg-bg-secondary text-center">
            <p className="text-xs text-text-muted mb-2">With 20% reduction...</p>
            <p className="text-3xl font-bold text-amber-400">{formatEmission(footprint.totalYearlyKg * 10 * 0.8)}</p>
            <p className="text-xs text-text-muted mt-1">CO₂ over 10 years</p>
          </div>
          <div className="p-4 rounded-xl bg-bg-secondary text-center">
            <p className="text-xs text-text-muted mb-2">You'd save...</p>
            <p className="text-3xl font-bold text-emerald-400">{formatEmission(footprint.totalYearlyKg * 10 * 0.2)}</p>
            <p className="text-xs text-text-muted mt-1">That's {Math.round(footprint.totalYearlyKg * 10 * 0.2 / 22)} trees' worth!</p>
          </div>
        </div>
      </Card>

      {/* AI Insights List */}
      <Card className="animate-slide-up delay-400">
        <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-4">💡 All AI Insights</h2>
        <div className="space-y-3">
          {insights.map((insight, i) => (
            <div
              key={insight.id}
              className="flex items-start gap-4 p-4 rounded-xl bg-bg-secondary border border-border hover:border-emerald-700/30 transition-all"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <span className="text-2xl shrink-0" aria-hidden="true">{insight.icon}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-sm font-semibold text-text-primary">{insight.title}</h3>
                  <Badge color={insight.type === 'achievement' ? 'emerald' : insight.type === 'prediction' ? 'purple' : insight.type === 'comparison' ? 'blue' : 'amber'} size="sm">
                    {insight.type}
                  </Badge>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">{insight.description}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
