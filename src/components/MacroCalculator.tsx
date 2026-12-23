import React, { useState, useEffect, useMemo } from 'react';
import {
  Flame,
  Scale,
  Ruler,
  Target,
  Activity,
  Copy,
  Check,
  MessageCircle,
  RotateCcw,
  Utensils,
  Droplets,
  User,
} from 'lucide-react';
import { GYM_DATA } from '../data/gymData';
import { copyTextSafely } from '../utils/clipboard';

type Sex = 'male' | 'female';
type WeightUnit = 'kg' | 'lbs';
type HeightUnit = 'cm' | 'ft';
type FitnessObjective = 'fat-loss' | 'recomp' | 'muscle-gain' | 'strength';
type DietPreference = 'non-veg' | 'eggetarian' | 'veg' | 'vegan';

interface ActivityOption {
  id: string;
  label: string;
  detail: string;
  multiplier: number;
  hydrationBonusL: number;
}

const ACTIVITY_LEVELS: ActivityOption[] = [
  { id: 'light', label: 'Light', detail: '1–2 days / wk', multiplier: 1.375, hydrationBonusL: 0.4 },
  { id: 'moderate', label: 'Moderate', detail: '3–4 days / wk', multiplier: 1.55, hydrationBonusL: 0.7 },
  { id: 'heavy', label: 'Heavy', detail: '5–6 days / wk', multiplier: 1.725, hydrationBonusL: 1.0 },
  { id: 'athlete', label: 'Athlete', detail: '2 sessions / day', multiplier: 1.9, hydrationBonusL: 1.3 },
];

interface ObjectiveConfig {
  id: FitnessObjective;
  label: string;
  subtitle: string;
  calorieFactor: number;
  proteinPerKg: number;
  fatCalorieShare: number;
  paceLabel: string;
}

const OBJECTIVES: ObjectiveConfig[] = [
  {
    id: 'fat-loss',
    label: 'Fat loss',
    subtitle: 'Steady deficit while keeping protein high',
    calorieFactor: 0.82,
    proteinPerKg: 2.0,
    fatCalorieShare: 0.25,
    paceLabel: '~0.4–0.5 kg / week loss',
  },
  {
    id: 'recomp',
    label: 'Recomposition',
    subtitle: 'Maintenance calories with high protein intake',
    calorieFactor: 1.0,
    proteinPerKg: 2.0,
    fatCalorieShare: 0.26,
    paceLabel: 'Maintain weight · build lean strength',
  },
  {
    id: 'muscle-gain',
    label: 'Muscle gain',
    subtitle: 'Modest surplus for steady hypertrophy',
    calorieFactor: 1.12,
    proteinPerKg: 1.9,
    fatCalorieShare: 0.24,
    paceLabel: '~0.25–0.35 kg / week lean gain',
  },
  {
    id: 'strength',
    label: 'Strength',
    subtitle: 'Higher fuel for heavy compound training',
    calorieFactor: 1.18,
    proteinPerKg: 2.1,
    fatCalorieShare: 0.25,
    paceLabel: 'Higher glycogen and recovery fuel',
  },
];

const PROTEIN_SOURCES: Record<DietPreference, { title: string; items: string[] }> = {
  'non-veg': {
    title: 'Non-vegetarian sources',
    items: ['Chicken breast / grilled fillet', 'Whole eggs & egg whites', 'Rohu / lean fish', 'Whey isolate / Greek curd'],
  },
  eggetarian: {
    title: 'Eggetarian sources',
    items: ['Whole eggs & boiled egg whites', 'Low-fat paneer / cottage cheese', 'Soya chunks & roasted chana', 'Whey protein & hung curd'],
  },
  veg: {
    title: 'Vegetarian sources',
    items: ['Low-fat paneer & milk', 'Soya chunks / besan chilla', 'Moong dal, rajma & chickpeas', 'Whey protein & Greek yogurt'],
  },
  vegan: {
    title: 'Vegan sources',
    items: ['Tofu & tempeh', 'Soya chunks & lentils (dal)', 'Pea/rice plant protein blend', 'Chickpeas, quinoa & chia seeds'],
  },
};

const STORAGE_KEY = 'muscle_garage_macro_calc_v1';

interface SavedMacroState {
  weightKg: number;
  heightCm: number;
  age: number;
  sex: Sex;
  activityId: string;
  objective: FitnessObjective;
  mealsPerDay: number;
  dietPref: DietPreference;
}

const DEFAULT_MACRO_STATE: SavedMacroState = {
  weightKg: 72,
  heightCm: 174,
  age: 25,
  sex: 'male',
  activityId: 'moderate',
  objective: 'muscle-gain',
  mealsPerDay: 4,
  dietPref: 'non-veg',
};

function loadSavedMacroState(): SavedMacroState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_MACRO_STATE;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return DEFAULT_MACRO_STATE;
    const data = parsed as Record<string, unknown>;

    const weightKg =
      typeof data.weightKg === 'number' && Number.isFinite(data.weightKg)
        ? Math.min(180, Math.max(35, data.weightKg))
        : DEFAULT_MACRO_STATE.weightKg;
    const heightCm =
      typeof data.heightCm === 'number' && Number.isFinite(data.heightCm)
        ? Math.min(220, Math.max(130, data.heightCm))
        : DEFAULT_MACRO_STATE.heightCm;
    const age =
      typeof data.age === 'number' && Number.isFinite(data.age)
        ? Math.min(80, Math.max(15, Math.round(data.age)))
        : DEFAULT_MACRO_STATE.age;
    const sex: Sex = data.sex === 'female' ? 'female' : 'male';
    const activityId = ACTIVITY_LEVELS.some((a) => a.id === data.activityId)
      ? String(data.activityId)
      : DEFAULT_MACRO_STATE.activityId;
    const objective = OBJECTIVES.some((o) => o.id === data.objective)
      ? (data.objective as FitnessObjective)
      : DEFAULT_MACRO_STATE.objective;
    const mealsPerDay =
      data.mealsPerDay === 3 || data.mealsPerDay === 4 || data.mealsPerDay === 5
        ? data.mealsPerDay
        : DEFAULT_MACRO_STATE.mealsPerDay;
    const dietPref: DietPreference =
      data.dietPref === 'non-veg' ||
      data.dietPref === 'eggetarian' ||
      data.dietPref === 'veg' ||
      data.dietPref === 'vegan'
        ? data.dietPref
        : DEFAULT_MACRO_STATE.dietPref;

    return { weightKg, heightCm, age, sex, activityId, objective, mealsPerDay, dietPref };
  } catch {
    return DEFAULT_MACRO_STATE;
  }
}

export const MacroCalculator: React.FC = () => {
  const [initialState] = useState<SavedMacroState>(() => loadSavedMacroState());

  const [weightKg, setWeightKg] = useState<number>(initialState.weightKg);
  const [heightCm, setHeightCm] = useState<number>(initialState.heightCm);
  const [age, setAge] = useState<number>(initialState.age);
  const [sex, setSex] = useState<Sex>(initialState.sex);
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg');
  const [heightUnit, setHeightUnit] = useState<HeightUnit>('cm');
  const [activityId, setActivityId] = useState<string>(initialState.activityId);
  const [objective, setObjective] = useState<FitnessObjective>(initialState.objective);
  const [mealsPerDay, setMealsPerDay] = useState<number>(initialState.mealsPerDay);
  const [dietPref, setDietPref] = useState<DietPreference>(initialState.dietPref);
  const [copied, setCopied] = useState<boolean>(false);

  const [weightDraft, setWeightDraft] = useState<string>(String(Math.round(initialState.weightKg)));
  const [heightDraft, setHeightDraft] = useState<string>(String(Math.round(initialState.heightCm)));
  const [ageDraft, setAgeDraft] = useState<string>(String(initialState.age));

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ weightKg, heightCm, age, sex, activityId, objective, mealsPerDay, dietPref })
      );
    } catch {
      /* ignore */
    }
  }, [weightKg, heightCm, age, sex, activityId, objective, mealsPerDay, dietPref]);

  const activeObjective = OBJECTIVES.find((o) => o.id === objective) || OBJECTIVES[2];
  const activeActivity = ACTIVITY_LEVELS.find((a) => a.id === activityId) || ACTIVITY_LEVELS[1];

  const metrics = useMemo(() => {
    const safeWeight = Math.min(180, Math.max(35, weightKg));
    const safeHeight = Math.min(220, Math.max(130, heightCm));
    const safeAge = Math.min(80, Math.max(15, age));

    const sexOffset = sex === 'male' ? 5 : -161;
    const bmr = Math.round(10 * safeWeight + 6.25 * safeHeight - 5 * safeAge + sexOffset);
    const maintenanceCalories = Math.round(bmr * activeActivity.multiplier);

    const rawTarget = Math.round(maintenanceCalories * activeObjective.calorieFactor);
    const minSafeCalories = sex === 'male' ? 1450 : 1200;
    const targetCalories = Math.max(minSafeCalories, rawTarget);

    const proteinGrams = Math.round(safeWeight * activeObjective.proteinPerKg);
    const proteinCalories = proteinGrams * 4;

    const fatCalories = Math.round(targetCalories * activeObjective.fatCalorieShare);
    const fatGrams = Math.max(35, Math.round(fatCalories / 9));
    const actualFatCalories = fatGrams * 9;

    const remainingForCarbs = Math.max(200, targetCalories - proteinCalories - actualFatCalories);
    const carbGrams = Math.round(remainingForCarbs / 4);
    const actualCarbCalories = carbGrams * 4;

    const totalMacroCalories = proteinCalories + actualFatCalories + actualCarbCalories;
    const proteinPct = Math.round((proteinCalories / totalMacroCalories) * 100);
    const fatPct = Math.round((actualFatCalories / totalMacroCalories) * 100);
    const carbPct = Math.max(0, 100 - proteinPct - fatPct);

    const bmi = Number((safeWeight / Math.pow(safeHeight / 100, 2)).toFixed(1));
    const waterLiters = Number((safeWeight * 0.035 + activeActivity.hydrationBonusL).toFixed(1));
    const fiberGrams = Math.round((targetCalories / 1000) * 14);

    return {
      bmr,
      maintenanceCalories,
      targetCalories,
      calorieDelta: targetCalories - maintenanceCalories,
      proteinGrams,
      carbGrams,
      fatGrams,
      proteinPct,
      carbPct,
      fatPct,
      bmi,
      waterLiters,
      fiberGrams,
      perMeal: {
        calories: Math.round(targetCalories / mealsPerDay),
        protein: Math.round(proteinGrams / mealsPerDay),
        carbs: Math.round(carbGrams / mealsPerDay),
        fats: Math.round(fatGrams / mealsPerDay),
      },
    };
  }, [weightKg, heightCm, age, sex, activeActivity, activeObjective, mealsPerDay]);

  const handleWeightUnitSwitch = (unit: WeightUnit) => {
    setWeightUnit(unit);
    setWeightDraft(
      unit === 'kg' ? String(Math.round(weightKg)) : String(Math.round(weightKg * 2.20462))
    );
  };

  const commitWeightDraft = (raw: string) => {
    const val = parseFloat(raw);
    if (!Number.isFinite(val)) {
      setWeightDraft(
        weightUnit === 'kg' ? String(Math.round(weightKg)) : String(Math.round(weightKg * 2.20462))
      );
      return;
    }
    const kg = weightUnit === 'kg' ? val : val / 2.20462;
    const clampedKg = Math.min(180, Math.max(35, kg));
    setWeightKg(clampedKg);
    setWeightDraft(
      weightUnit === 'kg'
        ? String(Math.round(clampedKg))
        : String(Math.round(clampedKg * 2.20462))
    );
  };

  const handleHeightUnitSwitch = (unit: HeightUnit) => {
    setHeightUnit(unit);
    if (unit === 'cm') {
      setHeightDraft(String(Math.round(heightCm)));
    }
  };

  const commitHeightDraft = (raw: string) => {
    const val = parseFloat(raw);
    if (!Number.isFinite(val)) {
      setHeightDraft(String(Math.round(heightCm)));
      return;
    }
    const clamped = Math.min(220, Math.max(130, Math.round(val)));
    setHeightCm(clamped);
    setHeightDraft(String(clamped));
  };

  const commitAgeDraft = (raw: string) => {
    const val = parseInt(raw, 10);
    if (!Number.isFinite(val)) {
      setAgeDraft(String(age));
      return;
    }
    const clamped = Math.min(80, Math.max(15, val));
    setAge(clamped);
    setAgeDraft(String(clamped));
  };

  const feetValue = Math.floor(heightCm / 30.48);
  const inchesValue = Math.round((heightCm % 30.48) / 2.54);
  const normalizedFeet = inchesValue === 12 ? feetValue + 1 : feetValue;
  const normalizedInches = inchesValue === 12 ? 0 : inchesValue;

  const handleFeetInchesChange = (ft: number, inch: number) => {
    const clampedFt = Math.min(7, Math.max(4, ft));
    const clampedInch = Math.min(11, Math.max(0, inch));
    const cm = Math.round((clampedFt * 12 + clampedInch) * 2.54);
    const bounded = Math.min(220, Math.max(130, cm));
    setHeightCm(bounded);
    setHeightDraft(String(bounded));
  };

  const handleReset = () => {
    setWeightKg(DEFAULT_MACRO_STATE.weightKg);
    setHeightCm(DEFAULT_MACRO_STATE.heightCm);
    setAge(DEFAULT_MACRO_STATE.age);
    setWeightDraft(String(DEFAULT_MACRO_STATE.weightKg));
    setHeightDraft(String(DEFAULT_MACRO_STATE.heightCm));
    setAgeDraft(String(DEFAULT_MACRO_STATE.age));
    setSex(DEFAULT_MACRO_STATE.sex);
    setWeightUnit('kg');
    setHeightUnit('cm');
    setActivityId(DEFAULT_MACRO_STATE.activityId);
    setObjective(DEFAULT_MACRO_STATE.objective);
    setMealsPerDay(DEFAULT_MACRO_STATE.mealsPerDay);
    setDietPref(DEFAULT_MACRO_STATE.dietPref);
  };

  const summaryText = `Muscle Garage Korba — Daily Nutrition Plan
Goal: ${activeObjective.label} (${activeActivity.label} training)
Stats: ${Math.round(weightKg)} kg · ${Math.round(heightCm)} cm · ${age} yrs
Daily Calories: ${metrics.targetCalories} kcal (Maintenance: ${metrics.maintenanceCalories} kcal)
Protein: ${metrics.proteinGrams}g (${metrics.proteinPct}%)
Carbs: ${metrics.carbGrams}g (${metrics.carbPct}%)
Fats: ${metrics.fatGrams}g (${metrics.fatPct}%)
Hydration: ${metrics.waterLiters} L/day · Fiber: ${metrics.fiberGrams}g
Per Meal (${mealsPerDay} meals): ${metrics.perMeal.calories} kcal · ${metrics.perMeal.protein}g P · ${metrics.perMeal.carbs}g C · ${metrics.perMeal.fats}g F`;

  const handleCopyPlan = async () => {
    const ok = await copyTextSafely(summaryText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const whatsappCoachUrl = `https://wa.me/${GYM_DATA.contact.rawPhone}?text=${encodeURIComponent(
    `Hello Muscle Garage Korba coach, here is my daily macro target:\n\n` +
      `Goal: ${activeObjective.label}\n` +
      `Stats: ${Math.round(weightKg)} kg, ${Math.round(heightCm)} cm, ${age} yrs\n` +
      `Daily Target: ${metrics.targetCalories} kcal\n` +
      `Macros: ${metrics.proteinGrams}g protein / ${metrics.carbGrams}g carbs / ${metrics.fatGrams}g fats\n` +
      `Diet preference: ${dietPref}\n\n` +
      `Could you help pair this with a training split?`
  )}`;

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const proteinArc = (metrics.proteinPct / 100) * circumference;
  const carbArc = (metrics.carbPct / 100) * circumference;
  const fatArc = Math.max(0, circumference - proteinArc - carbArc);

  const mealLabels =
    mealsPerDay === 3
      ? ['Breakfast', 'Lunch / pre-workout', 'Post-workout dinner']
      : mealsPerDay === 5
      ? ['Breakfast', 'Mid-morning snack', 'Lunch', 'Pre-workout meal', 'Post-workout dinner']
      : ['Breakfast', 'Lunch', 'Pre-workout meal', 'Post-workout dinner'];

  return (
    <section id="macro-calculator" className="bg-[#F7F6F2] text-slate-900 py-8 sm:py-10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="space-y-2">
            <span className="inline-block text-xs font-semibold text-lime-800 bg-lime-100/90 border border-lime-300 px-2.5 py-0.5 rounded-full">
              Sports Nutrition
            </span>
            <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-slate-900">
              Daily calorie &amp; macro calculator
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
              Mifflin-St Jeor calorie and protein estimator tailored to your height, weight, training days, and meal count.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4 text-slate-500" strokeWidth={1.75} />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={handleCopyPlan}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C6E600] hover:bg-[#D4F018] border border-[#A4BF00] text-xs font-semibold text-[#14161A] transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <Check className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <Copy className="w-4 h-4" strokeWidth={1.75} />
              )}
              <span>{copied ? 'Plan copied' : 'Copy plan'}</span>
            </button>
          </div>
        </div>

        {/* Inputs + Targets Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Controls */}
          <div className="lg:col-span-5 mg-card rounded-2xl p-6 space-y-6">
            {/* Weight */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="calc-weight"
                  className="text-xs font-semibold text-slate-800 flex items-center gap-2"
                >
                  <Scale className="w-4 h-4 text-lime-700" strokeWidth={1.75} />
                  <span>Body weight</span>
                </label>

                <div className="flex items-center gap-2">
                  <div className="inline-flex p-0.5 rounded-md bg-slate-100 border border-slate-200">
                    {(['kg', 'lbs'] as const).map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => handleWeightUnitSwitch(unit)}
                        className={`px-2.5 py-0.5 rounded text-xs font-mono cursor-pointer transition-colors ${
                          weightUnit === unit
                            ? 'bg-[#FCFBF8] text-slate-900 font-semibold shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {unit}
                      </button>
                    ))}
                  </div>
                  <input
                    id="calc-weight"
                    type="number"
                    min={weightUnit === 'kg' ? 35 : 77}
                    max={weightUnit === 'kg' ? 180 : 397}
                    value={weightDraft}
                    onChange={(e) => {
                      setWeightDraft(e.target.value);
                      const v = parseFloat(e.target.value);
                      if (Number.isFinite(v)) {
                        const kg = weightUnit === 'kg' ? v : v / 2.20462;
                        if (kg >= 35 && kg <= 180) setWeightKg(kg);
                      }
                    }}
                    onBlur={(e) => commitWeightDraft(e.target.value)}
                    className="w-20 px-2.5 py-1 rounded-lg bg-[#FCFBF8] border border-slate-300 text-right text-sm font-mono font-semibold text-slate-900 tabular-nums focus:outline-none focus:border-lime-600"
                  />
                </div>
              </div>

              <input
                type="range"
                min={35}
                max={160}
                step={1}
                value={Math.round(weightKg)}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setWeightKg(v);
                  setWeightDraft(
                    weightUnit === 'kg' ? String(v) : String(Math.round(v * 2.20462))
                  );
                }}
                aria-label="Weight slider in kilograms"
                className="w-full accent-lime-600 cursor-pointer h-1.5 rounded-lg bg-stone-200"
              />
              <div className="flex justify-between text-xs font-mono text-slate-500 tabular-nums">
                <span>{weightUnit === 'kg' ? '35 kg' : '77 lbs'}</span>
                <span className="text-slate-800 font-medium">
                  {Math.round(weightKg)} kg · {Math.round(weightKg * 2.20462)} lbs
                </span>
                <span>{weightUnit === 'kg' ? '160 kg' : '353 lbs'}</span>
              </div>
            </div>

            {/* Height */}
            <div className="space-y-2.5 pt-4 border-t border-slate-200">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={heightUnit === 'cm' ? 'calc-height-cm' : 'calc-height-ft'}
                  className="text-xs font-semibold text-slate-800 flex items-center gap-2"
                >
                  <Ruler className="w-4 h-4 text-amber-700" strokeWidth={1.75} />
                  <span>Height</span>
                </label>

                <div className="flex items-center gap-2">
                  <div className="inline-flex p-0.5 rounded-md bg-slate-100 border border-slate-200">
                    {(['cm', 'ft'] as const).map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => handleHeightUnitSwitch(unit)}
                        className={`px-2.5 py-0.5 rounded text-xs font-mono cursor-pointer transition-colors ${
                          heightUnit === unit
                            ? 'bg-[#FCFBF8] text-slate-900 font-semibold shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {unit === 'ft' ? 'ft/in' : 'cm'}
                      </button>
                    ))}
                  </div>

                  {heightUnit === 'cm' ? (
                    <input
                      id="calc-height-cm"
                      type="number"
                      min={130}
                      max={220}
                      value={heightDraft}
                      onChange={(e) => {
                        setHeightDraft(e.target.value);
                        const v = parseFloat(e.target.value);
                        if (Number.isFinite(v) && v >= 130 && v <= 220) {
                          setHeightCm(v);
                        }
                      }}
                      onBlur={(e) => commitHeightDraft(e.target.value)}
                      className="w-20 px-2.5 py-1 rounded-lg bg-[#FCFBF8] border border-slate-300 text-right text-sm font-mono font-semibold text-slate-900 tabular-nums focus:outline-none focus:border-amber-600"
                    />
                  ) : (
                    <div className="flex items-center gap-1">
                      <input
                        id="calc-height-ft"
                        type="number"
                        min={4}
                        max={7}
                        value={normalizedFeet}
                        onChange={(e) =>
                          handleFeetInchesChange(Number(e.target.value), normalizedInches)
                        }
                        aria-label="Height feet"
                        className="w-12 px-1.5 py-1 rounded-lg bg-[#FCFBF8] border border-slate-300 text-center text-sm font-mono font-semibold text-slate-900 tabular-nums focus:outline-none focus:border-amber-600"
                      />
                      <span className="text-xs font-mono text-slate-500">ft</span>
                      <input
                        type="number"
                        min={0}
                        max={11}
                        value={normalizedInches}
                        onChange={(e) =>
                          handleFeetInchesChange(normalizedFeet, Number(e.target.value))
                        }
                        aria-label="Height inches"
                        className="w-12 px-1.5 py-1 rounded-lg bg-[#FCFBF8] border border-slate-300 text-center text-sm font-mono font-semibold text-slate-900 tabular-nums focus:outline-none focus:border-amber-600"
                      />
                      <span className="text-xs font-mono text-slate-500">in</span>
                    </div>
                  )}
                </div>
              </div>

              <input
                type="range"
                min={135}
                max={215}
                step={1}
                value={Math.round(heightCm)}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setHeightCm(v);
                  setHeightDraft(String(v));
                }}
                aria-label="Height slider in centimeters"
                className="w-full accent-amber-600 cursor-pointer h-1.5 rounded-lg bg-stone-200"
              />
              <div className="flex justify-between text-xs font-mono text-slate-500 tabular-nums">
                <span>135 cm</span>
                <span className="text-slate-800 font-medium">
                  {Math.round(heightCm)} cm · {normalizedFeet}&apos;{normalizedInches}&quot;
                </span>
                <span>215 cm</span>
              </div>
            </div>

            {/* Age & Sex */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200">
              <div>
                <label
                  htmlFor="calc-age"
                  className="text-xs font-semibold text-slate-800 mb-1.5 flex items-center gap-1.5"
                >
                  <User className="w-4 h-4 text-slate-700" strokeWidth={1.75} />
                  <span>Age (years)</span>
                </label>
                <input
                  id="calc-age"
                  type="number"
                  min={15}
                  max={80}
                  value={ageDraft}
                  onChange={(e) => {
                    setAgeDraft(e.target.value);
                    const v = parseInt(e.target.value, 10);
                    if (Number.isFinite(v) && v >= 15 && v <= 80) setAge(v);
                  }}
                  onBlur={(e) => commitAgeDraft(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#FCFBF8] border border-slate-300 text-sm font-mono font-semibold text-slate-900 tabular-nums focus:outline-none focus:border-lime-600"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-800 mb-1.5">
                  Sex (BMR equation)
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200">
                  {(['male', 'female'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSex(s)}
                      className={`py-1.5 rounded text-xs font-semibold capitalize cursor-pointer transition-colors ${
                        sex === s
                          ? 'bg-[#FCFBF8] text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Objective */}
            <div className="space-y-2.5 pt-4 border-t border-slate-200">
              <div className="text-xs font-semibold text-slate-800 flex items-center gap-2">
                <Target className="w-4 h-4 text-lime-700" strokeWidth={1.75} />
                <span>Goal</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {OBJECTIVES.map((obj) => {
                  const isActive = objective === obj.id;
                  return (
                    <button
                      key={obj.id}
                      type="button"
                      onClick={() => setObjective(obj.id)}
                      className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#14161A] text-white border-[#14161A] shadow-xs'
                          : 'bg-stone-50 border-[#DFDBD0] hover:border-stone-400 text-slate-900'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold">{obj.label}</span>
                        <span
                          className={`text-[11px] font-mono tabular-nums ${
                            isActive ? 'text-[#D4F018]' : 'text-lime-800 font-semibold'
                          }`}
                        >
                          {obj.proteinPerKg}g/kg
                        </span>
                      </div>
                      <p
                        className={`text-[11px] mt-0.5 leading-snug ${
                          isActive ? 'text-stone-300' : 'text-slate-600'
                        }`}
                      >
                        {obj.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Activity Level */}
            <div className="space-y-2.5 pt-4 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-amber-700" strokeWidth={1.75} />
                  <span>Weekly training</span>
                </span>
                <span className="text-xs font-mono text-slate-500">{activeActivity.detail}</span>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {ACTIVITY_LEVELS.map((lvl) => {
                  const active = activityId === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setActivityId(lvl.id)}
                      className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#C6E600] text-[#14161A]'
                          : 'bg-stone-100 text-slate-700 hover:bg-stone-200'
                      }`}
                    >
                      {lvl.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="mg-card rounded-2xl p-6 sm:p-7">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Flame className="w-4 h-4 text-lime-700" strokeWidth={1.75} />
                    <span className="font-medium">Daily calorie target</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-lime-800">{activeObjective.label}</span>
                  </div>

                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono font-bold text-4xl sm:text-5xl tracking-tight tabular-nums text-slate-900">
                      {metrics.targetCalories.toLocaleString()}
                    </span>
                    <span className="text-sm font-mono text-slate-500">kcal / day</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-slate-600 tabular-nums">
                    <span>
                      Maintenance:{' '}
                      <strong className="font-semibold text-slate-900">
                        {metrics.maintenanceCalories.toLocaleString()} kcal
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      BMR:{' '}
                      <strong className="font-semibold text-slate-900">
                        {metrics.bmr.toLocaleString()} kcal
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-amber-800">
                      {metrics.calorieDelta >= 0
                        ? `+${metrics.calorieDelta}`
                        : metrics.calorieDelta}{' '}
                      kcal/day
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{activeObjective.paceLabel}</p>
                </div>

                {/* Photo-Palette SVG Macro Ring */}
                <div className="relative w-32 h-32 flex items-center justify-center shrink-0 self-start md:self-center">
                  <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" aria-hidden="true">
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="transparent"
                      stroke="#EAE7DD"
                      strokeWidth="12"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="transparent"
                      stroke="#65A30D"
                      strokeWidth="12"
                      strokeDasharray={`${proteinArc} ${circumference}`}
                      strokeDashoffset={0}
                      strokeLinecap="butt"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="transparent"
                      stroke="#D97706"
                      strokeWidth="12"
                      strokeDasharray={`${carbArc} ${circumference}`}
                      strokeDashoffset={-proteinArc}
                      strokeLinecap="butt"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="transparent"
                      stroke="#14161A"
                      strokeWidth="12"
                      strokeDasharray={`${fatArc} ${circumference}`}
                      strokeDashoffset={-(proteinArc + carbArc)}
                      strokeLinecap="butt"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[11px] font-mono text-slate-500">BMI</span>
                    <span className="font-mono font-bold text-xl text-slate-900 tabular-nums">
                      {metrics.bmi}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stacked Ratio Bar */}
              <div className="mt-6 pt-5 border-t border-slate-200 space-y-2">
                <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-stone-100">
                  <div className="h-full bg-lime-600" style={{ width: `${metrics.proteinPct}%` }} />
                  <div className="h-full bg-amber-500" style={{ width: `${metrics.carbPct}%` }} />
                  <div className="h-full bg-[#14161A]" style={{ width: `${metrics.fatPct}%` }} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono font-semibold tabular-nums">
                  <span className="text-lime-800">Protein {metrics.proteinPct}%</span>
                  <span className="text-amber-800">Carbs {metrics.carbPct}%</span>
                  <span className="text-[#14161A]">Fats {metrics.fatPct}%</span>
                </div>
              </div>
            </div>

            {/* 3 Macro Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl p-5 bg-lime-100/70 border border-lime-300">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-lime-900 font-semibold">Protein</span>
                  <span className="font-mono text-lime-800 tabular-nums">{metrics.proteinPct}%</span>
                </div>
                <div className="font-mono font-bold text-3xl text-slate-900 mt-1.5 tabular-nums">
                  {metrics.proteinGrams} <span className="text-sm text-slate-500">g</span>
                </div>
                <p className="text-xs font-mono text-slate-600 mt-1 tabular-nums">
                  {(metrics.proteinGrams * 4).toLocaleString()} kcal · {activeObjective.proteinPerKg} g/kg
                </p>
              </div>

              <div className="rounded-xl p-5 bg-amber-100/70 border border-amber-300">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-amber-900 font-semibold">Carbohydrates</span>
                  <span className="font-mono text-amber-800 tabular-nums">{metrics.carbPct}%</span>
                </div>
                <div className="font-mono font-bold text-3xl text-slate-900 mt-1.5 tabular-nums">
                  {metrics.carbGrams} <span className="text-sm text-slate-500">g</span>
                </div>
                <p className="text-xs font-mono text-slate-600 mt-1 tabular-nums">
                  {(metrics.carbGrams * 4).toLocaleString()} kcal · Training fuel
                </p>
              </div>

              <div className="rounded-xl p-5 bg-stone-100 border border-stone-300">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#14161A] font-semibold">Healthy fats</span>
                  <span className="font-mono text-stone-700 tabular-nums">{metrics.fatPct}%</span>
                </div>
                <div className="font-mono font-bold text-3xl text-slate-900 mt-1.5 tabular-nums">
                  {metrics.fatGrams} <span className="text-sm text-slate-500">g</span>
                </div>
                <p className="text-xs font-mono text-slate-600 mt-1 tabular-nums">
                  {(metrics.fatGrams * 9).toLocaleString()} kcal · Recovery
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Meal Split Table & Food Sources */}
        <div className="mg-card rounded-2xl p-6 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Utensils className="w-4 h-4 text-lime-700" strokeWidth={1.75} />
                <span>Meal split &amp; food sources</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {mealsPerDay} meals per day · {metrics.waterLiters} L water · {metrics.fiberGrams} g fiber
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {[3, 4, 5].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setMealsPerDay(count)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold cursor-pointer transition-colors ${
                    mealsPerDay === count
                      ? 'bg-[#14161A] text-[#D4F018]'
                      : 'bg-stone-100 text-slate-700 hover:bg-stone-200'
                  }`}
                >
                  {count} meals
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 pr-4 font-semibold">Meal</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Calories</th>
                  <th className="py-2.5 px-3 font-semibold text-right text-lime-800">Protein</th>
                  <th className="py-2.5 px-3 font-semibold text-right text-amber-800">Carbs</th>
                  <th className="py-2.5 pl-3 font-semibold text-right text-[#14161A]">Fats</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mealLabels.map((mealName) => (
                  <tr key={mealName} className="hover:bg-stone-50 transition-colors">
                    <td className="py-2.5 pr-4 text-slate-900 font-sans font-semibold">{mealName}</td>
                    <td className="py-2.5 px-3 text-right text-slate-600">
                      {metrics.perMeal.calories} kcal
                    </td>
                    <td className="py-2.5 px-3 text-right text-lime-800 font-semibold">
                      {metrics.perMeal.protein}g
                    </td>
                    <td className="py-2.5 px-3 text-right text-amber-800 font-medium">
                      {metrics.perMeal.carbs}g
                    </td>
                    <td className="py-2.5 pl-3 text-right text-[#14161A] font-medium">
                      {metrics.perMeal.fats}g
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800">
                {PROTEIN_SOURCES[dietPref].title}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'non-veg', label: 'Non-veg' },
                    { id: 'eggetarian', label: 'Eggetarian' },
                    { id: 'veg', label: 'Veg' },
                    { id: 'vegan', label: 'Vegan' },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDietPref(d.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                      dietPref === d.id
                        ? 'bg-[#C6E600] text-[#14161A]'
                        : 'bg-stone-100 text-slate-700 hover:bg-stone-200'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PROTEIN_SOURCES[dietPref].items.map((item) => (
                <div
                  key={item}
                  className="px-3.5 py-2.5 rounded-lg bg-stone-50 border border-[#DFDBD0] text-xs font-medium text-slate-800"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Droplets className="w-4 h-4 text-amber-700 shrink-0" strokeWidth={1.75} />
              <span>
                Target <strong className="font-mono text-slate-900 tabular-nums">{metrics.waterLiters} L</strong>{' '}
                water and{' '}
                <strong className="font-mono text-slate-900 tabular-nums">{metrics.fiberGrams} g</strong> fiber daily
              </span>
            </div>

            <a
              href={whatsappCoachUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#14161A] hover:bg-[#23272E] text-[#D4F018] text-xs font-semibold transition-colors shrink-0"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
              <span>Send macros to coach</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
