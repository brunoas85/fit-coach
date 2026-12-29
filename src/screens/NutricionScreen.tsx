import { useRef, useState } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';

import Text from '../components/AppText';
import BuscadorAlimentos from '../components/BuscadorAlimentos';
import PrimaryButton from '../components/PrimaryButton';
import VerdictCard from '../components/VerdictCard';
import Stepper from '../components/Stepper';
import { useGoal } from '../lib/goals/GoalContext';
import { GOAL_PROFILES } from '../lib/goals/goalProfiles';
import { analyzeMeal, PHOTO_ANALYSIS_ENABLED, preparePhoto, type MealAnalysis } from '../lib/nutrition/analyzeMeal';
import { dailyTarget, judgeDay, judgeMeal, mealTypeForHour } from '../lib/nutrition/calories';
import { describePlate, plateMacros, type PlateItem } from '../lib/nutrition/foods';
import { NUTRITION_PLANS } from '../lib/nutrition/nutritionPlans';
import { SUPPLEMENTS } from '../lib/nutrition/supplements';
import type { MealEntry, MealType } from '../lib/nutrition/NutritionDiaryContext';
import { useNutritionDiary } from '../lib/nutrition/NutritionDiaryContext';
import { useProfile } from '../lib/profile/ProfileContext';
import { useThemeColors } from '../theme/ThemeContext';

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
  const [items, setItems] = useState<PlateItem[]>([]);
  // A mano se corrigen los números; si no, salen de los alimentos elegidos.
  const [isManual, setIsManual] = useState(false);

  const colors = useThemeColors();
  const { profile, activity } = useProfile();
  const target = profile?.body ? dailyTarget(profile.body, activity, new Date()) : null;

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<MealAnalysis | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  // Descarta el análisis si mientras tanto se canceló o se eligió otra foto.
  const analysisId = useRef(0);

  const totals = sumMacros(entries);

  const resetForm = () => {
    analysisId.current += 1;
    setForm(EMPTY_FORM);
    setItems([]);
    setIsManual(false);
    setAnalysis(null);
    setPhotoError(null);
    setIsAnalyzing(false);
    setIsFormOpen(false);
  };

  const openForm = () => {
    setForm({ ...EMPTY_FORM, mealType: mealTypeForHour(new Date().getHours()) });
    setIsFormOpen(true);
  };

  const handleChangeItems = (nextItems: PlateItem[]) => {
    setItems(nextItems);
    setForm((prev) => ({ ...prev, ...plateMacros(nextItems) }));
  };

  const handleToggleManual = () => {
    // Al volver a los alimentos, los números se recalculan.
    if (isManual) handleChangeItems(items);
    setIsManual(!isManual);
  };

  const handlePhoto = async (source: 'camera' | 'library') => {
    setPhotoError(null);
    let photo: ImagePicker.ImagePickerAsset;
    try {
      if (source === 'camera' && Platform.OS !== 'web') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setPhotoError('Falta el permiso de la cámara. Activalo en los ajustes del teléfono.');
          return;
        }
      }
      const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'] };
      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);
      if (result.canceled || result.assets.length === 0) return;
      photo = result.assets[0];
    } catch (error) {
      console.warn('No se pudo abrir la foto.', error);
      setPhotoError('No se pudo abrir la foto. Probá de nuevo.');
      return;
    }

    const currentId = ++analysisId.current;
    setAnalysis(null);
    setItems([]);
    setIsManual(true);
    setForm({ ...EMPTY_FORM, mealType: mealTypeForHour(new Date().getHours()), photoUri: photo.uri });
    setIsFormOpen(true);
    setIsAnalyzing(true);
    try {
      const prepared = await preparePhoto(photo);
      if (currentId !== analysisId.current) return;
      setForm((prev) => ({ ...prev, photoUri: prepared.uri }));

      const { analysis: result, error } = await analyzeMeal(prepared.base64);
      if (currentId !== analysisId.current) return;
      if (error !== null) {
        setPhotoError(error);
      } else if (!result.es_comida) {
        setPhotoError('No encontramos comida en la foto. Probá con otra, más de cerca y con buena luz.');
      } else {
        setAnalysis(result);
        setForm((prev) => ({
          ...prev,
          kcal: Math.round(result.kcal),
          proteinG: Math.round(result.proteina_g),
          carbsG: Math.round(result.carbos_g),
          fatG: Math.round(result.grasa_g),
        }));
      }
    } catch (error) {
      if (currentId !== analysisId.current) return;
      console.warn('No se pudo preparar la foto.', error);
      setPhotoError('No se pudo leer la foto. Probá con otra.');
    } finally {
      if (currentId === analysisId.current) setIsAnalyzing(false);
    }
  };

  const handleSaveMeal = () => {
    addEntry({
      mealType: form.mealType,
      photoUri: form.photoUri,
      description: analysis?.nombre ?? (describePlate(items) || undefined),
      kcal: form.kcal,
      proteinG: form.proteinG,
      carbsG: form.carbsG,
      fatG: form.fatG,
    });
    resetForm();
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingTop: 20, paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-6">
          <Text className="text-sm font-semibold text-primary">Nutrición</Text>
          <Text className="mt-1 text-4xl font-bold tracking-tight text-text-primary">Plan alimentario</Text>
        </View>

        {/* Diario de comidas de hoy */}
        <View className="mb-8">
          {PHOTO_ANALYSIS_ENABLED && (
            <>
              <Text className="mb-1 text-xl font-bold text-text-primary">¿Qué vas a comer?</Text>
              <Text className="mb-3 text-sm text-text-secondary">
                Sacale una foto y te decimos cuántas calorías tiene.
              </Text>
              <PrimaryButton
                label={isAnalyzing ? 'Analizando...' : 'Sacar foto'}
                onPress={() => handlePhoto('camera')}
                disabled={isAnalyzing}
              />
              <View className="mb-4 mt-2">
                <PrimaryButton
                  label="Elegir de la galería"
                  onPress={() => handlePhoto('library')}
                  variant="outline"
                  disabled={isAnalyzing}
                />
              </View>
              {photoError && <Text className="mb-4 text-sm text-danger">{photoError}</Text>}
            </>
          )}

          <Text className="mb-3 text-xl font-bold text-text-primary">Tu día</Text>
          {target !== null ? (
            <>
              {entries.length > 0 && <VerdictCard verdict={judgeDay(totals.kcal, target)} />}
              <Text className="mb-3 text-xs text-text-muted">
                Meta estimada para mantener tu peso: {target} kcal
                {activity ? ', con 1 hora de la actividad que elegiste hoy' : ''}. Es orientativa y no
                reemplaza a un nutricionista.
              </Text>
            </>
          ) : (
            <Text className="mb-3 text-sm text-text-secondary">
              {profile?.body
                ? 'La comparación con una meta de calorías es solo para mayores de 18 años.'
                : 'Completá tus datos en la pestaña Hoy para saber si comiste de más o de menos.'}
            </Text>
          )}

          <View className="mb-4 flex-row flex-wrap gap-2 rounded-2xl border border-border bg-surface px-4 py-3">
            <View className="min-w-[70px]">
              <Text className="text-xs text-text-muted">Kcal</Text>
              <Text className="text-lg font-bold text-text-primary">{totals.kcal}</Text>
            </View>
            <View className="min-w-[70px]">
              <Text className="text-xs text-text-muted">Proteína</Text>
              <Text className="text-lg font-bold text-text-primary">{totals.proteinG}g</Text>
            </View>
            <View className="min-w-[70px]">
              <Text className="text-xs text-text-muted">Carbos</Text>
              <Text className="text-lg font-bold text-text-primary">{totals.carbsG}g</Text>
            </View>
            <View className="min-w-[70px]">
              <Text className="text-xs text-text-muted">Grasa</Text>
              <Text className="text-lg font-bold text-text-primary">{totals.fatG}g</Text>
            </View>
          </View>

          <Pressable
            onPress={() => (isFormOpen ? resetForm() : openForm())}
            className="mb-3 rounded-full border border-border bg-surface-alt px-4 py-2.5 active:opacity-70 self-start"
          >
            <Text className="text-xs font-bold text-text-secondary">
              {isFormOpen ? 'Cancelar' : PHOTO_ANALYSIS_ENABLED ? 'Cargar sin foto' : 'Cargar comida'}
            </Text>
          </Pressable>

          {isFormOpen && (
            <View className="mb-4 rounded-2xl border border-border bg-surface p-4">
              {form.photoUri && (
                <Image source={{ uri: form.photoUri }} className="mb-3 h-48 w-full rounded-xl" />
              )}

              {isAnalyzing && (
                <View className="mb-3 flex-row items-center gap-3">
                  <ActivityIndicator color={colors.primary} />
                  <Text className="text-sm text-text-secondary">Calculando las calorías...</Text>
                </View>
              )}

              {analysis && (
                <View className="mb-3">
                  <Text className="text-lg font-bold text-text-primary">{analysis.nombre}</Text>
                  <Text className="text-4xl font-bold text-primary">{form.kcal} kcal</Text>
                  {analysis.alimentos.map((food, index) => (
                    <Text key={index} className="mt-0.5 text-sm text-text-secondary">
                      {food.nombre} ({food.porcion}): {Math.round(food.kcal)} kcal
                    </Text>
                  ))}
                  <Text className="mt-2 text-xs text-text-muted">
                    {analysis.confianza === 'baja'
                      ? 'La foto no se distingue bien: revisá los valores antes de guardar.'
                      : 'Es una estimación. Podés corregir los valores antes de guardar.'}
                  </Text>
                </View>
              )}

              <Text className="mb-2 text-xs text-text-muted">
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
                        className={`text-xs font-bold ${isSelected ? 'text-text-primary' : 'text-text-secondary'}`}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {!isManual && <BuscadorAlimentos items={items} onChange={handleChangeItems} />}
              {!isManual && items.length > 0 && (
                <View className="mb-3">
                  <Text className="text-3xl font-bold text-primary">{form.kcal} kcal</Text>
                  <Text className="mt-0.5 text-sm text-text-secondary">
                    Proteína {form.proteinG}g · Carbos {form.carbsG}g · Grasa {form.fatG}g
                  </Text>
                  <Text className="mt-1 text-xs text-text-muted">
                    Son valores aproximados: cambian según la receta y el tamaño.
                  </Text>
                </View>
              )}

              {isManual && (
                <>
                  <View className="mb-3">
                    <Text className="mb-1 text-xs text-text-muted">Kcal</Text>
                    <Stepper
                      value={form.kcal}
                      onChange={(value) => setForm((prev) => ({ ...prev, kcal: value }))}
                      step={50}
                      suffix="kcal"
                    />
                  </View>

                  <View className="mb-3 flex-row flex-wrap gap-3">
                    <View>
                      <Text className="mb-1 text-xs text-text-muted">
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
                      <Text className="mb-1 text-xs text-text-muted">Carbos</Text>
                      <Stepper
                        value={form.carbsG}
                        onChange={(value) => setForm((prev) => ({ ...prev, carbsG: value }))}
                        step={5}
                        suffix="g"
                      />
                    </View>
                    <View>
                      <Text className="mb-1 text-xs text-text-muted">Grasa</Text>
                      <Stepper
                        value={form.fatG}
                        onChange={(value) => setForm((prev) => ({ ...prev, fatG: value }))}
                        step={5}
                        suffix="g"
                      />
                    </View>
                  </View>
                </>
              )}

              {target !== null && form.kcal > 0 && !isAnalyzing && (
                <VerdictCard verdict={judgeMeal(form.kcal, form.mealType, target)} />
              )}

              {form.photoUri === null && (
                <Pressable onPress={handleToggleManual} className="mb-3 self-start py-2 active:opacity-70">
                  <Text className="text-sm font-semibold text-primary">
                    {isManual ? 'Buscar por alimento' : 'Cargar los valores a mano'}
                  </Text>
                </Pressable>
              )}

              <PrimaryButton
                label="Guardar comida"
                onPress={handleSaveMeal}
                disabled={isAnalyzing || form.kcal === 0}
              />
            </View>
          )}

          {entries.length === 0 && (
            <Text className="text-sm text-text-secondary">
              Todavía no guardaste ninguna comida hoy.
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
                {entry.description && (
                  <Text className="mt-0.5 text-sm text-text-primary">{entry.description}</Text>
                )}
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

        {/* Banner de plan alimentario */}
        <View className="mb-6 rounded-2xl border border-border bg-surface px-4 py-4">
          <Text className="text-sm font-semibold text-primary">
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

          <Text className="mt-3 text-xs text-text-muted">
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
          <Text className="mb-3 text-xl font-bold text-text-primary">Guía de suplementación</Text>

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
      </ScrollView>
    </View>
  );
}
