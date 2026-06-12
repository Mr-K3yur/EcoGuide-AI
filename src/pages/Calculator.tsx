// ============================================================
// EcoGuide AI — Calculator Page
// Log emissions by category with real-time preview
// ============================================================

import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Card, Button, InputField, SelectField, Badge } from '../components/ui';
import { calculateSingleActivity } from '../services/calculatorEngine';
import { updateStreak, addPoints, checkAchievements } from '../services/gamificationService';
import { generateId, getToday, formatEmission } from '../utils/formatters';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '../utils/constants';
import type { ActivityEntry } from '../types';
import { Plus, Trash2, Calculator as CalcIcon } from 'lucide-react';

const SUBCATEGORIES: Record<string, { value: string; label: string; unit: string }[]> = {
  transport: [
    { value: 'car', label: 'Car', unit: 'km' },
    { value: 'bus', label: 'Bus', unit: 'km' },
    { value: 'train', label: 'Train', unit: 'km' },
    { value: 'bike', label: 'Bicycle', unit: 'km' },
    { value: 'walk', label: 'Walking', unit: 'km' },
    { value: 'flight', label: 'Flight', unit: 'km' },
  ],
  energy: [
    { value: 'electricity', label: 'Electricity', unit: 'kWh' },
    { value: 'gas', label: 'Natural Gas', unit: 'm³' },
    { value: 'water', label: 'Water', unit: 'liters' },
  ],
  food: [
    { value: 'vegan', label: 'Vegan Day', unit: 'days' },
    { value: 'vegetarian', label: 'Vegetarian Day', unit: 'days' },
    { value: 'mixed', label: 'Mixed Diet Day', unit: 'days' },
    { value: 'high-meat', label: 'High Meat Day', unit: 'days' },
  ],
  shopping: [
    { value: 'online', label: 'Online Purchase', unit: 'items' },
    { value: 'fashion', label: 'Clothing Purchase', unit: 'items' },
    { value: 'electronics', label: 'Electronics Purchase', unit: 'items' },
  ],
  waste: [
    { value: 'landfill', label: 'Landfill Waste', unit: 'days' },
  ],
};

const CATEGORIES = Object.keys(SUBCATEGORIES);

export default function CalculatorPage() {
  const { state, dispatch } = useApp();
  const [activeCategory, setActiveCategory] = useState('transport');
  const [subCategory, setSubCategory] = useState('');
  const [value, setValue] = useState<number>(0);
  const [date, setDate] = useState(getToday());
  const [showSuccess, setShowSuccess] = useState(false);

  const preview = useMemo(() => {
    if (!subCategory || value <= 0) return 0;
    return calculateSingleActivity(activeCategory, subCategory, value);
  }, [activeCategory, subCategory, value]);

  const handleLog = () => {
    if (!subCategory || value <= 0) return;

    const emission = calculateSingleActivity(activeCategory, subCategory, value);
    const subCatInfo = SUBCATEGORIES[activeCategory]?.find(s => s.value === subCategory);

    const entry: ActivityEntry = {
      id: generateId(),
      date,
      category: activeCategory as ActivityEntry['category'],
      subCategory,
      value,
      unit: subCatInfo?.unit || '',
      emissionKg: emission,
    };

    dispatch({ type: 'ADD_ACTIVITY', payload: entry });

    // Gamification
    updateStreak();
    addPoints(10);
    if (state.profile) {
      const footprintScore = 50; // simplified
      checkAchievements(state.activities.length + 1, footprintScore);
    }

    // Reset
    setSubCategory('');
    setValue(0);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const recentActivities = useMemo(() => {
    return [...state.activities].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  }, [state.activities]);

  return (
    <div className="space-y-6">
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
          <CalcIcon className="w-6 h-6 text-emerald-400" />
          Carbon Calculator
        </h1>
        <p className="text-text-muted mt-1">Log your daily activities and track emissions</p>
      </div>

      {/* Success Toast */}
      {showSuccess && (
        <div className="fixed top-4 right-4 z-50 px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-medium shadow-lg animate-slide-in-right" role="alert">
          ✅ Activity logged! +10 points
        </div>
      )}

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Activity categories">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            role="tab"
            aria-selected={activeCategory === cat}
            onClick={() => { setActiveCategory(cat); setSubCategory(''); }}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 cursor-pointer
              ${activeCategory === cat
                ? 'text-white shadow-lg'
                : 'bg-bg-card border border-border text-text-secondary hover:text-text-primary hover:border-emerald-700/50'}`}
            style={activeCategory === cat ? { backgroundColor: CATEGORY_COLORS[cat] } : {}}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input Form */}
        <Card className="lg:col-span-2 animate-slide-up">
          <h2 className="text-lg font-semibold text-text-primary mb-4">Log {CATEGORY_LABELS[activeCategory]} Activity</h2>

          <div className="space-y-4">
            <SelectField
              label="Activity Type"
              value={subCategory}
              onChange={e => setSubCategory(e.target.value)}
              options={SUBCATEGORIES[activeCategory]?.map(s => ({ value: s.value, label: s.label })) || []}
            />

            <div className="grid grid-cols-2 gap-4">
              <InputField
                label={`Amount (${SUBCATEGORIES[activeCategory]?.find(s => s.value === subCategory)?.unit || 'units'})`}
                type="number"
                min={0}
                value={value || ''}
                onChange={e => setValue(parseFloat(e.target.value) || 0)}
                placeholder="Enter amount"
              />
              <InputField
                label="Date"
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                max={getToday()}
              />
            </div>

            {/* Live Preview */}
            {preview > 0 && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 animate-scale-in">
                <p className="text-sm text-text-secondary">Estimated Emission</p>
                <p className="text-2xl font-bold text-emerald-400">{formatEmission(preview)} CO₂</p>
              </div>
            )}

            <Button onClick={handleLog} disabled={!subCategory || value <= 0} icon={<Plus className="w-4 h-4" />} className="w-full">
              Log Activity
            </Button>
          </div>
        </Card>

        {/* Quick Reference */}
        <Card className="animate-slide-up delay-200">
          <h2 className="text-lg font-semibold text-text-primary mb-4">📊 Quick Reference</h2>
          <div className="space-y-3">
            {SUBCATEGORIES[activeCategory]?.map(sub => {
              const sampleEmission = calculateSingleActivity(activeCategory, sub.value, 10);
              return (
                <div key={sub.value} className="flex items-center justify-between p-2 rounded-lg bg-bg-secondary">
                  <span className="text-sm text-text-secondary">{sub.label}</span>
                  <span className="text-xs text-text-muted">
                    10 {sub.unit} = {formatEmission(sampleEmission)}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Recent Activity Log */}
      {recentActivities.length > 0 && (
        <Card className="animate-slide-up delay-300">
          <h2 className="text-lg font-semibold text-text-primary mb-4">Recent Activity Log</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-3 text-text-muted font-medium" scope="col">Date</th>
                  <th className="text-left py-2 px-3 text-text-muted font-medium" scope="col">Category</th>
                  <th className="text-left py-2 px-3 text-text-muted font-medium" scope="col">Activity</th>
                  <th className="text-left py-2 px-3 text-text-muted font-medium" scope="col">Amount</th>
                  <th className="text-left py-2 px-3 text-text-muted font-medium" scope="col">Emission</th>
                  <th className="text-right py-2 px-3 text-text-muted font-medium" scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentActivities.map(activity => (
                  <tr key={activity.id} className="border-b border-border/50 hover:bg-bg-card-hover transition-colors">
                    <td className="py-2 px-3 text-text-secondary">{activity.date}</td>
                    <td className="py-2 px-3">
                      <Badge color={activity.category === 'transport' ? 'amber' : activity.category === 'energy' ? 'blue' : activity.category === 'food' ? 'emerald' : activity.category === 'shopping' ? 'purple' : 'red'} size="sm">
                        {CATEGORY_LABELS[activity.category]}
                      </Badge>
                    </td>
                    <td className="py-2 px-3 text-text-primary">{activity.subCategory}</td>
                    <td className="py-2 px-3 text-text-secondary">{activity.value} {activity.unit}</td>
                    <td className="py-2 px-3 text-emerald-400 font-medium">{formatEmission(activity.emissionKg)}</td>
                    <td className="py-2 px-3 text-right">
                      <button
                        onClick={() => dispatch({ type: 'DELETE_ACTIVITY', payload: activity.id })}
                        className="p-1 rounded-lg text-text-muted hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                        aria-label={`Delete ${activity.subCategory} activity`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
