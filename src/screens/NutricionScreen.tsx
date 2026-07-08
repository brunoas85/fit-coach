import { useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';

import PrimaryButton from '../components/PrimaryButton';
import Stepper from '../components/Stepper';
import { useGoal } from '../lib/goals/GoalContext';
import { GOAL_PROFILES } from '../lib/goals/goalProfiles';
import { NUTRITION_PLANS } from '../lib/nutrition/nutritionPlans';
import { SUPPLEMENTS } from '../lib/nutrition/supplements';
import type { MealEntry, MealType } from '../lib/nutrition/NutritionDiaryContext';
import { useNutritionDiary } from '../lib/nutrition/NutritionDiaryContext';

const MEAL_TYPE_OPTIONS: { key: MealType; label: string }[] = [
  { key: 'desayuno', label: 'Desayuno' },
  { key: 'almuerzo', label: 'Almuerzo' },
  { key: 'merienda', label: 'Merienda' },
  { key: 'cena', label: 'Cena' },
  { key: 'snack', label: 'Snack' },
];

const MEAL_TYPE_LABELS: Record<MealType, string> = {
  desayuno: 'Desayuno',
  almuerzo: 'Almuerzo',
  merienda: 'Merienda',
  cena: 'Cena',
  snack: 'Snack',
};

type MealForm = {
  mealType: MealType;
  photoUri: string | null;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

const EMPTY_FORM: MealForm = {
  mealType: 'desayuno',
  photoUri: null,
  kcal: 0,
  proteinG: 0,
  carbsG: 0,
  fatG: 0,
};

function sumMacros(entries: MealEntry[]) {
  return entries.reduce(
    (totals, entry) => ({
      kcal: totals.kcal + entry.kcal,
      proteinG: totals.proteinG + entry.proteinG,
      carbsG: totals.carbsG + entry.carbsG,
      fatG: totals.fatG + entry.fatG,
    }),
    { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  );
}

export default function NutricionScreen() {
  const insets = useSafeAreaInsets();
  const { goal } = useGoal();
  const plan = NUTRITION_PLANS[goal];
  const { entries, addEntry, removeEntry } = useNutritionDiary();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<MealForm>(EMPTY_FORM);

  const totals = sumMacros(entries);

  const handlePickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.6,
    });
    if (!result.canceled && result.assets.length > 0) {
      setForm((prev) => ({ ...prev, photoUri: result.assets[0].uri }));
    }
  };

  const handleSaveMeal = () => {
    addEntry({
      mealType: form.mealType,
      photoUri: form.photoUri,
      kcal: form.kcal,
      proteinG: form.proteinG,
      carbsG: form.carbsG,
      fatG: form.fatG,
    });
    setForm(EMPTY_FORM);
    setIsFormOpen(false);
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingTop: 20, paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-6">
          <Text className="text-xs font-bold uppercase tracking-widest text-primary">Nutrición</Text>
          <Text className="mt-1 text-3xl font-black text-text-primary">Plan alimentario</Text>
        </View>

        {/* Banner de plan alimentario */}
        <View className="mb-6 rounded-2xl border border-border bg-surface px-4 py-4">
          <Text className="text-xs font-bold uppercase tracking-widest text-primary">
            Objetivo: {GOAL_PROFILES[goal].displayName}
          </Text>
          <Text className="mt-0.5 text-sm text-text-secondary">{plan.focus}</Text>

          <View className="mt-3 flex-row gap-1 overflow-hidden rounded-full">
            <View
              className="h-2 rounded-full bg-primary"
              style={{ flexGrow: plan.carbsPercent, flexBasis: 0 }}
            />
            <View
              className="h-2 rounded-full bg-secondary"
              style={{ flexGrow: plan.proteinPercent, flexBasis: 0 }}
            />
            <View
              className="h-2 rounded-full bg-text-muted"
              style={{ flexGrow: plan.fatPercent, flexBasis: 0 }}
            />
          </View>
          <Text className="mt-2 text-xs text-text-secondary">
            Carbos {plan.carbsPercent}% · Proteína {plan.proteinPercent}% · Grasa {plan.fatPercent}%
          </Text>

          <Text className="mt-3 text-[11px] uppercase tracking-wide text-text-muted">
            Alimentos sugeridos
          </Text>
          <View className="mt-1 flex-row flex-wrap gap-1.5">
            {plan.exampleFoods.map((food) => (
              <View key={food} className="rounded-full bg-surface-alt px-2.5 py-1">
                <Text className="text-xs text-text-secondary">{food}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Guía de suplementación */}
        <View className="mb-6">
          <Text className="mb-3 text-xl font-extrabold text-text-primary">Guía de suplementación</Text>

          {SUPPLEMENTS.map((supplement) => {
            const isRelevant = supplement.relevantGoals.includes(goal);

            return (
              <View
                key={supplement.slug}
                className={`mb-3 rounded-2xl border px-4 py-3 ${
                  isRelevant ? 'border-primary bg-surface' : 'border-border bg-surface'
                }`}
              >
                <Text className={`text-base font-bold ${isRelevant ? 'text-primary' : 'text-text-primary'}`}>
                  {supplement.name}
                </Text>
                <Text className="mt-1 text-xs text-text-secondary">
                  Dosis: <Text className="text-text-primary">{supplement.dosage}</Text>
                </Text>
                <Text className="mt-0.5 text-xs text-text-secondary">
                  Momento: <Text className="text-text-primary">{supplement.timing}</Text>
                </Text>
                <Text className="mt-2 text-xs text-text-muted">{supplement.description}</Text>
              </View>
            );
          })}
        </View>

        {/* Diario de comidas de hoy */}
        <View className="mb-4">
          <Text className="mb-3 text-xl font-extrabold text-text-primary">Diario de comidas de hoy</Text>

          <View className="mb-4 flex-row flex-wrap gap-2 rounded-2xl border border-border bg-surface px-4 py-3">
            <View className="min-w-[70px]">
              <Text className="text-[11px] uppercase tracking-wide text-text-muted">Kcal</Text>
              <Text className="text-lg font-extrabold text-text-primary">{totals.kcal}</Text>
            </View>
            <View className="min-w-[70px]">
              <Text className="text-[11px] uppercase tracking-wide text-text-muted">Proteína</Text>
              <Text className="text-lg font-extrabold text-text-primary">{totals.proteinG}g</Text>
            </View>
            <View className="min-w-[70px]">
              <Text className="text-[11px] uppercase tracking-wide text-text-muted">Carbos</Text>
              <Text className="text-lg font-extrabold text-text-primary">{totals.carbsG}g</Text>
            </View>
            <View className="min-w-[70px]">
              <Text className="text-[11px] uppercase tracking-wide text-text-muted">Grasa</Text>
              <Text className="text-lg font-extrabold text-text-primary">{totals.fatG}g</Text>
            </View>
          </View>

          <Pressable
            onPress={() => setIsFormOpen((prev) => !prev)}
            className="mb-3 rounded-full border border-border bg-surface-alt px-4 py-2.5 active:opacity-70 self-start"
          >
            <Text className="text-xs font-bold uppercase tracking-wide text-text-secondary">
              {isFormOpen ? 'Cancelar' : 'Agregar comida'}
            </Text>
          </Pressable>

          {isFormOpen && (
            <View className="mb-4 rounded-2xl border border-border bg-surface p-4">
              <Text className="mb-2 text-[11px] uppercase tracking-wide text-text-muted">
                Tipo de comida
              </Text>
              <View className="mb-3 flex-row flex-wrap gap-2">
                {MEAL_TYPE_OPTIONS.map((option) => {
                  const isSelected = option.key === form.mealType;

                  return (
                    <Pressable
                      key={option.key}
                      onPress={() => setForm((prev) => ({ ...prev, mealType: option.key }))}
                      className={`rounded-full border px-3 py-1.5 active:opacity-80 ${
                        isSelected ? 'border-primary bg-surface-alt' : 'border-border bg-surface-alt'
                      }`}
                    >
                      <Text
                        className={`text-xs font-bold ${isSelected ? 'text-primary' : 'text-text-secondary'}`}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text className="mb-2 text-[11px] uppercase tracking-wide text-text-muted">Foto</Text>
              {form.photoUri ? (
                <View className="mb-3 flex-row items-center gap-3">
                  <Image source={{ uri: form.photoUri }} className="h-16 w-16 rounded-xl" />
                  <Pressable
                    onPress={() => setForm((prev) => ({ ...prev, photoUri: null }))}
                    className="rounded-full border border-border bg-surface-alt px-3 py-1.5 active:opacity-70"
                  >
                    <Text className="text-xs font-bold text-text-secondary">Quitar foto</Text>
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  onPress={handlePickPhoto}
                  className="mb-3 self-start rounded-full border border-border bg-surface-alt px-3 py-1.5 active:opacity-70"
                >
                  <Text className="text-xs font-bold text-text-secondary">Agregar foto</Text>
                </Pressable>
              )}

              <View className="mb-3">
                <Text className="mb-1 text-[11px] uppercase tracking-wide text-text-muted">Kcal</Text>
                <Stepper
                  value={form.kcal}
                  onChange={(value) => setForm((prev) => ({ ...prev, kcal: value }))}
                  step={50}
                  suffix="kcal"
                />
              </View>

              <View className="mb-3 flex-row flex-wrap gap-3">
                <View>
                  <Text className="mb-1 text-[11px] uppercase tracking-wide text-text-muted">
                    Proteína
                  </Text>
                  <Stepper
                    value={form.proteinG}
                    onChange={(value) => setForm((prev) => ({ ...prev, proteinG: value }))}
                    step={5}
                    suffix="g"
                  />
                </View>
                <View>
                  <Text className="mb-1 text-[11px] uppercase tracking-wide text-text-muted">Carbos</Text>
                  <Stepper
                    value={form.carbsG}
                    onChange={(value) => setForm((prev) => ({ ...prev, carbsG: value }))}
                    step={5}
                    suffix="g"
                  />
                </View>
                <View>
                  <Text className="mb-1 text-[11px] uppercase tracking-wide text-text-muted">Grasa</Text>
                  <Stepper
                    value={form.fatG}
                    onChange={(value) => setForm((prev) => ({ ...prev, fatG: value }))}
                    step={5}
                    suffix="g"
                  />
                </View>
              </View>

              <PrimaryButton label="Guardar comida" onPress={handleSaveMeal} />
            </View>
          )}

          {entries.length === 0 && (
            <Text className="text-sm text-text-secondary">
              Todavía no cargaste ninguna comida hoy.
            </Text>
          )}

          {entries.map((entry) => (
            <View
              key={entry.id}
              className="mb-3 flex-row items-center rounded-2xl border border-border bg-surface px-4 py-3"
            >
              {entry.photoUri && (
                <Image source={{ uri: entry.photoUri }} className="mr-3 h-12 w-12 rounded-xl" />
              )}
              <View className="flex-1">
                <Text className="text-sm font-bold text-text-primary">
                  {MEAL_TYPE_LABELS[entry.mealType]}
                </Text>
                <Text className="mt-0.5 text-xs text-text-secondary">
                  {entry.kcal} kcal · P {entry.proteinG}g · C {entry.carbsG}g · G {entry.fatG}g
                </Text>
              </View>
              <Pressable
                onPress={() => removeEntry(entry.id)}
                className="ml-2 rounded-full border border-border bg-surface-alt px-3 py-1.5 active:opacity-70"
              >
                <Text className="text-xs font-bold text-danger">Borrar</Text>
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
