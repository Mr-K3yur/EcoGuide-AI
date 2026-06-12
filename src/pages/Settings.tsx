// ============================================================
// EcoGuide AI — Settings Page
// Profile editing, data export, and app reset
// ============================================================

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Card, Button, InputField, SelectField, RadioGroup } from '../components/ui';
import { exportAllData } from '../services/storageService';
import { COUNTRIES } from '../data/countries';
import type { UserProfile } from '../types';
import { Settings as SettingsIcon, Download, Trash2, User, RefreshCw } from 'lucide-react';

export default function SettingsPage() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    name: state.profile?.name || '',
    country: state.profile?.country || '',
    city: state.profile?.city || '',
    householdSize: state.profile?.householdSize || 2,
    primaryTransport: state.profile?.primaryTransport || 'car',
    dailyCommuteKm: state.profile?.dailyCommuteKm || 10,
    dietType: state.profile?.dietType || 'mixed',
    monthlyElectricityKwh: state.profile?.monthlyElectricityKwh || 300,
    monthlyGasM3: state.profile?.monthlyGasM3 || 30,
    monthlyWaterL: state.profile?.monthlyWaterL || 5000,
    onlinePurchasesPerMonth: state.profile?.onlinePurchasesPerMonth || 3,
    fashionPurchasesPerMonth: state.profile?.fashionPurchasesPerMonth || 1,
    electronicsPurchasesPerYear: state.profile?.electronicsPurchasesPerYear || 2,
    recyclingHabit: state.profile?.recyclingHabit || 'sometimes',
    compostingHabit: state.profile?.compostingHabit || 'none',
  });

  const updateForm = (key: string, value: string | number) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    if (!state.profile) return;

    const updated: UserProfile = {
      ...state.profile,
      ...form,
      updatedAt: new Date().toISOString(),
    };

    dispatch({ type: 'SET_PROFILE', payload: updated });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleExport = () => {
    const data = exportAllData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ecoguide-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    dispatch({ type: 'RESET_ALL' });
    navigate('/');
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-text-muted" />
          Settings
        </h1>
        <p className="text-text-muted mt-1">Manage your profile and preferences</p>
      </div>

      {/* Save Toast */}
      {saved && (
        <div className="fixed top-4 right-4 z-50 px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-medium shadow-lg animate-slide-in-right" role="alert">
          ✅ Profile updated successfully!
        </div>
      )}

      {/* Profile Edit */}
      <Card className="animate-slide-up">
        <div className="flex items-center gap-2 mb-4">
          <User className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-semibold text-text-primary">Edit Profile</h2>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Name"
              value={form.name}
              onChange={e => updateForm('name', e.target.value)}
            />
            <SelectField
              label="Country"
              value={form.country}
              onChange={e => updateForm('country', e.target.value)}
              options={COUNTRIES.map(c => ({ value: c, label: c }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <InputField
              label="City"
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
            />
            <InputField
              label="Daily Commute (km)"
              type="number"
              min={0}
              max={500}
              value={form.dailyCommuteKm}
              onChange={e => updateForm('dailyCommuteKm', parseFloat(e.target.value) || 0)}
            />
          </div>

          <RadioGroup
            label="Diet Type"
            name="diet-settings"
            value={form.dietType}
            onChange={v => updateForm('dietType', v)}
            options={[
              { value: 'vegan', label: '🌱 Vegan' },
              { value: 'vegetarian', label: '🥗 Vegetarian' },
              { value: 'mixed', label: '🍽️ Mixed' },
              { value: 'high-meat', label: '🥩 High Meat' },
            ]}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <InputField
              label="Electricity (kWh/mo)"
              type="number"
              min={0}
              value={form.monthlyElectricityKwh}
              onChange={e => updateForm('monthlyElectricityKwh', parseFloat(e.target.value) || 0)}
            />
            <InputField
              label="Gas (m³/mo)"
              type="number"
              min={0}
              value={form.monthlyGasM3}
              onChange={e => updateForm('monthlyGasM3', parseFloat(e.target.value) || 0)}
            />
            <InputField
              label="Water (L/mo)"
              type="number"
              min={0}
              value={form.monthlyWaterL}
              onChange={e => updateForm('monthlyWaterL', parseFloat(e.target.value) || 0)}
            />
          </div>

          <Button onClick={handleSave} icon={<RefreshCw className="w-4 h-4" />}>
            Save Changes
          </Button>
        </div>
      </Card>

      {/* Data Management */}
      <Card className="animate-slide-up delay-200">
        <h2 className="text-lg font-semibold text-text-primary mb-4">Data Management</h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-bg-secondary">
            <div>
              <p className="text-sm font-medium text-text-primary">Export Data</p>
              <p className="text-xs text-text-muted">Download all your data as JSON</p>
            </div>
            <Button variant="secondary" size="sm" onClick={handleExport} icon={<Download className="w-4 h-4" />}>
              Export
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-red-500/5 border border-red-500/10">
            <div>
              <p className="text-sm font-medium text-red-400">Reset All Data</p>
              <p className="text-xs text-text-muted">Permanently delete all data and start over</p>
            </div>
            {showResetConfirm ? (
              <div className="flex gap-2">
                <Button variant="danger" size="sm" onClick={handleReset}>
                  Confirm Reset
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setShowResetConfirm(false)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <Button variant="danger" size="sm" onClick={() => setShowResetConfirm(true)} icon={<Trash2 className="w-4 h-4" />}>
                Reset
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* App Info */}
      <Card className="animate-slide-up delay-300">
        <h2 className="text-lg font-semibold text-text-primary mb-2">About EcoGuide AI</h2>
        <p className="text-sm text-text-muted">
          EcoGuide AI is your personal sustainability assistant. It uses research-backed emission factors
          from EPA, DEFRA, and Our World in Data to calculate your carbon footprint and provide personalized
          recommendations to reduce your environmental impact.
        </p>
        <p className="text-xs text-text-muted mt-3">Version 1.0.0 • Built with ♻️ for a greener future</p>
      </Card>
    </div>
  );
}
