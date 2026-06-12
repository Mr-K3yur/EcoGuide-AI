// ============================================================
// EcoGuide AI — Onboarding Page
// Multi-step wizard collecting user profile data
// ============================================================

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Button, Card, InputField, SelectField, RadioGroup } from '../components/ui';
import { COUNTRIES } from '../data/countries';
import { validateProfile } from '../utils/validators';
import { sanitizeString } from '../utils/validators';
import { generateId, getToday } from '../utils/formatters';
import type { UserProfile, AgeGroup, DietType, TransportMode, ShoppingFrequency, RecyclingHabit, CompostingHabit } from '../types';
import { Leaf, ArrowRight, ArrowLeft, ChevronRight } from 'lucide-react';

const STEPS = [
  { title: 'Welcome', description: 'Let\'s get to know you' },
  { title: 'Location', description: 'Where are you based?' },
  { title: 'Transportation', description: 'How do you get around?' },
  { title: 'Diet & Energy', description: 'Your daily habits' },
  { title: 'Shopping & Waste', description: 'Consumption patterns' },
  { title: 'Ready!', description: 'Let\'s start your journey' },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { dispatch } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    ageGroup: '' as AgeGroup,
    country: '',
    city: '',
    householdSize: 2,
    primaryTransport: '' as TransportMode,
    dailyCommuteKm: 10,
    dietType: '' as DietType,
    monthlyElectricityKwh: 300,
    monthlyGasM3: 30,
    monthlyWaterL: 5000,
    shoppingFrequency: '' as ShoppingFrequency,
    onlinePurchasesPerMonth: 3,
    fashionPurchasesPerMonth: 1,
    electronicsPurchasesPerYear: 2,
    recyclingHabit: '' as RecyclingHabit,
    compostingHabit: '' as CompostingHabit,
  });

  const updateForm = (key: string, value: string | number) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleComplete = () => {
    const validation = validateProfile(form as unknown as Record<string, unknown>);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const profile: UserProfile = {
      id: generateId(),
      name: sanitizeString(form.name),
      ageGroup: form.ageGroup || '25-34',
      country: form.country || 'United States',
      city: sanitizeString(form.city || 'Unknown'),
      householdSize: form.householdSize,
      primaryTransport: form.primaryTransport || 'car',
      dailyCommuteKm: form.dailyCommuteKm,
      dietType: form.dietType || 'mixed',
      monthlyElectricityKwh: form.monthlyElectricityKwh,
      monthlyGasM3: form.monthlyGasM3,
      monthlyWaterL: form.monthlyWaterL,
      shoppingFrequency: form.shoppingFrequency || 'moderate',
      onlinePurchasesPerMonth: form.onlinePurchasesPerMonth,
      fashionPurchasesPerMonth: form.fashionPurchasesPerMonth,
      electronicsPurchasesPerYear: form.electronicsPurchasesPerYear,
      recyclingHabit: form.recyclingHabit || 'sometimes',
      compostingHabit: form.compostingHabit || 'none',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    dispatch({ type: 'SET_PROFILE', payload: profile });
    dispatch({ type: 'SET_ONBOARDING_COMPLETE', payload: true });
    dispatch({ type: 'SET_GOALS', payload: { targetMonthlyKg: 150, targetScore: 70, setAt: getToday() } });
    navigate('/dashboard');
  };

  const canProceed = () => {
    switch (step) {
      case 0: return form.name.trim().length > 0 && form.ageGroup;
      case 1: return form.country;
      case 2: return form.primaryTransport;
      case 3: return form.dietType;
      case 4: return form.recyclingHabit && form.compostingHabit;
      default: return true;
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-emerald mb-4 animate-float">
            <Leaf className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold gradient-text mb-2">EcoGuide AI</h1>
          <p className="text-text-muted">Your personal sustainability coach</p>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center gap-1 mb-8" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={STEPS.length} aria-label={`Step ${step + 1} of ${STEPS.length}`}>
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                i <= step ? 'bg-emerald-500' : 'bg-border'
              }`}
            />
          ))}
        </div>

        {/* Step Content */}
        <Card variant="glass" className="animate-scale-in">
          <div className="mb-6">
            <p className="text-xs text-emerald-400 font-semibold uppercase tracking-wider mb-1">
              Step {step + 1} of {STEPS.length}
            </p>
            <h2 className="text-xl font-bold text-text-primary">{STEPS[step].title}</h2>
            <p className="text-sm text-text-muted">{STEPS[step].description}</p>
          </div>

          {/* Step 0: Welcome */}
          {step === 0 && (
            <div className="space-y-4 animate-fade-in">
              <InputField
                label="What should we call you?"
                placeholder="Enter your name"
                value={form.name}
                onChange={e => updateForm('name', e.target.value)}
                error={errors.name}
                autoFocus
              />
              <RadioGroup
                label="Age Group"
                name="ageGroup"
                value={form.ageGroup}
                onChange={v => updateForm('ageGroup', v)}
                options={[
                  { value: 'under18', label: 'Under 18' },
                  { value: '18-24', label: '18-24' },
                  { value: '25-34', label: '25-34' },
                  { value: '35-44', label: '35-44' },
                  { value: '45-54', label: '45-54' },
                  { value: '55-64', label: '55-64' },
                  { value: '65+', label: '65+' },
                ]}
              />
            </div>
          )}

          {/* Step 1: Location */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <SelectField
                label="Country"
                value={form.country}
                onChange={e => updateForm('country', e.target.value)}
                options={COUNTRIES.map(c => ({ value: c, label: c }))}
              />
              <InputField
                label="City"
                placeholder="Enter your city"
                value={form.city}
                onChange={e => updateForm('city', e.target.value)}
              />
              <InputField
                label="Household Size"
                type="number"
                min={1}
                max={20}
                value={form.householdSize}
                onChange={e => updateForm('householdSize', parseInt(e.target.value) || 1)}
                error={errors.householdSize}
                helpText="Number of people living in your home"
              />
            </div>
          )}

          {/* Step 2: Transportation */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <RadioGroup
                label="Primary Transportation"
                name="transport"
                value={form.primaryTransport}
                onChange={v => updateForm('primaryTransport', v)}
                options={[
                  { value: 'car', label: '🚗 Car', description: 'Personal vehicle' },
                  { value: 'bus', label: '🚌 Bus', description: 'Public bus' },
                  { value: 'train', label: '🚆 Train', description: 'Rail transit' },
                  { value: 'bike', label: '🚲 Bicycle', description: 'Cycling' },
                  { value: 'walk', label: '🚶 Walking', description: 'On foot' },
                  { value: 'flight', label: '✈️ Frequent Flyer', description: 'Regular air travel' },
                ]}
              />
              <InputField
                label="Daily Commute Distance (km)"
                type="number"
                min={0}
                max={500}
                value={form.dailyCommuteKm}
                onChange={e => updateForm('dailyCommuteKm', parseFloat(e.target.value) || 0)}
                error={errors.dailyCommuteKm}
                helpText="Round-trip daily commute distance"
              />
            </div>
          )}

          {/* Step 3: Diet & Energy */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in">
              <RadioGroup
                label="Diet Type"
                name="diet"
                value={form.dietType}
                onChange={v => updateForm('dietType', v)}
                options={[
                  { value: 'vegan', label: '🌱 Vegan', description: 'No animal products' },
                  { value: 'vegetarian', label: '🥗 Vegetarian', description: 'No meat, includes dairy' },
                  { value: 'mixed', label: '🍽️ Mixed', description: 'Balanced diet with some meat' },
                  { value: 'high-meat', label: '🥩 High Meat', description: 'Meat in most meals' },
                ]}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <InputField
                  label="Electricity (kWh/month)"
                  type="number"
                  min={0}
                  max={10000}
                  value={form.monthlyElectricityKwh}
                  onChange={e => updateForm('monthlyElectricityKwh', parseFloat(e.target.value) || 0)}
                  error={errors.monthlyElectricityKwh}
                />
                <InputField
                  label="Gas (m³/month)"
                  type="number"
                  min={0}
                  max={5000}
                  value={form.monthlyGasM3}
                  onChange={e => updateForm('monthlyGasM3', parseFloat(e.target.value) || 0)}
                  error={errors.monthlyGasM3}
                />
                <InputField
                  label="Water (L/month)"
                  type="number"
                  min={0}
                  max={100000}
                  value={form.monthlyWaterL}
                  onChange={e => updateForm('monthlyWaterL', parseFloat(e.target.value) || 0)}
                  error={errors.monthlyWaterL}
                />
              </div>
            </div>
          )}

          {/* Step 4: Shopping & Waste */}
          {step === 4 && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <InputField
                  label="Online Orders/month"
                  type="number"
                  min={0}
                  max={200}
                  value={form.onlinePurchasesPerMonth}
                  onChange={e => updateForm('onlinePurchasesPerMonth', parseInt(e.target.value) || 0)}
                />
                <InputField
                  label="Fashion Items/month"
                  type="number"
                  min={0}
                  max={100}
                  value={form.fashionPurchasesPerMonth}
                  onChange={e => updateForm('fashionPurchasesPerMonth', parseInt(e.target.value) || 0)}
                />
                <InputField
                  label="Electronics/year"
                  type="number"
                  min={0}
                  max={50}
                  value={form.electronicsPurchasesPerYear}
                  onChange={e => updateForm('electronicsPurchasesPerYear', parseInt(e.target.value) || 0)}
                />
              </div>
              <RadioGroup
                label="Recycling Habits"
                name="recycling"
                value={form.recyclingHabit}
                onChange={v => updateForm('recyclingHabit', v)}
                options={[
                  { value: 'none', label: 'None', description: 'I don\'t recycle' },
                  { value: 'sometimes', label: 'Sometimes', description: 'When convenient' },
                  { value: 'often', label: 'Often', description: 'Most of the time' },
                  { value: 'always', label: 'Always', description: 'Everything recyclable' },
                ]}
              />
              <RadioGroup
                label="Composting Habits"
                name="composting"
                value={form.compostingHabit}
                onChange={v => updateForm('compostingHabit', v)}
                options={[
                  { value: 'none', label: 'None', description: 'I don\'t compost' },
                  { value: 'sometimes', label: 'Sometimes', description: 'Occasionally' },
                  { value: 'always', label: 'Always', description: 'All food scraps' },
                ]}
              />
            </div>
          )}

          {/* Step 5: Ready */}
          {step === 5 && (
            <div className="text-center py-8 animate-slide-up">
              <div className="text-6xl mb-4">🌍</div>
              <h3 className="text-2xl font-bold text-text-primary mb-2">
                Welcome, {form.name}!
              </h3>
              <p className="text-text-muted max-w-md mx-auto mb-6">
                Your personalized sustainability dashboard is ready. We'll calculate your carbon footprint and provide AI-powered recommendations to help you make a difference.
              </p>
              <div className="flex items-center justify-center gap-4 text-sm text-text-secondary">
                <span className="flex items-center gap-1"><ChevronRight className="w-3 h-3 text-emerald-400" /> Personalized insights</span>
                <span className="flex items-center gap-1"><ChevronRight className="w-3 h-3 text-emerald-400" /> AI coaching</span>
                <span className="flex items-center gap-1"><ChevronRight className="w-3 h-3 text-emerald-400" /> Progress tracking</span>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t border-border">
            {step > 0 ? (
              <Button variant="ghost" onClick={() => setStep(s => s - 1)} icon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
            ) : (
              <div />
            )}

            {step < STEPS.length - 1 ? (
              <Button
                onClick={() => setStep(s => s + 1)}
                disabled={!canProceed()}
                icon={<ArrowRight className="w-4 h-4" />}
              >
                Continue
              </Button>
            ) : (
              <Button onClick={handleComplete} size="lg">
                🚀 Launch My Dashboard
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
