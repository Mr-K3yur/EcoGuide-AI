// ============================================================
// EcoGuide AI — Emission Factor Database
// Research-backed CO₂e emission factors per unit
// Sources: EPA, DEFRA, Our World in Data, University of Michigan
// ============================================================

// Transport emissions in kg CO₂e per km
export const TRANSPORT_FACTORS: Record<string, number> = {
  car: 0.21,        // Average passenger car
  bus: 0.089,        // Public bus per passenger
  train: 0.041,      // Electric/diesel train per passenger
  bike: 0.0,         // Zero emissions
  walk: 0.0,         // Zero emissions
  flight: 0.255,     // Average flight per passenger-km (includes radiative forcing)
};

// Energy emissions
export const ENERGY_FACTORS = {
  electricity: 0.36,   // kg CO₂e per kWh (global average grid)
  gas: 2.0,            // kg CO₂e per m³ natural gas
  water: 0.0003,       // kg CO₂e per liter (treatment + pumping)
};

// Food emissions in kg CO₂e per person per day (based on diet type)
export const FOOD_DAILY_FACTORS: Record<string, number> = {
  vegan: 2.5,
  vegetarian: 3.8,
  mixed: 5.6,
  'high-meat': 7.2,
};

// Shopping emissions in kg CO₂e per item (lifecycle average)
export const SHOPPING_FACTORS = {
  onlineOrder: 4.5,       // Average online purchase (production + shipping)
  fashionItem: 15.0,      // Average clothing item (fast fashion)
  electronicsItem: 50.0,  // Average electronics purchase
};

// Waste emissions/savings in kg CO₂e per person per day
export const WASTE_FACTORS = {
  baseWastePerDay: 1.2,            // Average landfill waste emissions
  recyclingReduction: {
    none: 0,
    sometimes: 0.15,  // 15% reduction
    often: 0.35,       // 35% reduction
    always: 0.55,      // 55% reduction
  },
  compostingReduction: {
    none: 0,
    sometimes: 0.10,   // 10% additional reduction
    always: 0.25,      // 25% additional reduction
  },
};

// Average national per-capita emissions (tonnes CO₂e per year)
export const COUNTRY_AVERAGES: Record<string, number> = {
  'United States': 14.7,
  'Canada': 14.3,
  'Australia': 15.0,
  'United Kingdom': 5.2,
  'Germany': 7.7,
  'France': 4.5,
  'Japan': 8.5,
  'China': 8.0,
  'India': 1.9,
  'Brazil': 2.1,
  'South Korea': 11.6,
  'Russia': 11.4,
  'Mexico': 3.6,
  'Indonesia': 2.3,
  'South Africa': 7.5,
  'Nigeria': 0.6,
  'Global Average': 4.7,
};

// Score thresholds (yearly tonnes CO₂e → 0-100 score)
// Lower emissions = higher score
export const SCORE_THRESHOLDS = {
  excellent: { maxTonnes: 2.0, score: 95 },
  great: { maxTonnes: 4.0, score: 80 },
  good: { maxTonnes: 6.0, score: 65 },
  average: { maxTonnes: 8.0, score: 50 },
  belowAverage: { maxTonnes: 12.0, score: 35 },
  poor: { maxTonnes: 16.0, score: 20 },
  veryPoor: { maxTonnes: Infinity, score: 10 },
};

// Persona thresholds based on score
export const PERSONA_THRESHOLDS = {
  'climate-champion': { minScore: 80, label: 'Climate Champion', emoji: '🏆', color: '#059669' },
  'green-achiever': { minScore: 60, label: 'Green Achiever', emoji: '🌿', color: '#10b981' },
  'eco-explorer': { minScore: 40, label: 'Eco Explorer', emoji: '🌱', color: '#34d399' },
  'eco-beginner': { minScore: 0, label: 'Eco Beginner', emoji: '🌍', color: '#6ee7b7' },
};
