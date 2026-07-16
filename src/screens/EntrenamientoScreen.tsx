import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PrimaryButton from '../components/PrimaryButton';
import RestTimer from '../components/RestTimer';
import SetRow from '../components/SetRow';
import type { GoalType } from '../lib/database.types';
import { GOAL_PROFILES, clampRestSecondsToGoal } from '../lib/goals/goalProfiles';
import { useGoal } from '../lib/goals/GoalContext';
import { getExerciseDemo } from '../lib/training/exerciseDemos';
import type { ExerciseRef } from '../lib/training/exerciseRotation';
import { getIsoWeekNumber, pickExerciseForSession } from '../lib/training/exerciseRotation';
import { GOAL_EXERCISE_PLANS } from '../lib/training/mockTrainingData';
import { suggestNextLoad } from '../lib/training/progressiveOverload';

type SetData = {
  id: string;
  previousWeightKg: number;
  /** Peso sugerido por sobrecarga progresiva al armar la sesión de hoy (no cambia si se edita weightKg). */
  suggestedWeightKg: number;
  targetReps: number;
  weightKg: number;
  reps: number;
  completed: boolean;
};

type ExerciseSession = {
  id: string;
  name: string;
  /** Slug del slot de ejercicio (ej. "bench-press"), usado para buscar su demo de técnica. */
  slug: string;
  muscleGroup: string;
  /** Duración de descanso sugerida para este ejercicio (seg), clampeada al rango del objetivo activo. */
  restSeconds: number;
  /** Explicación corta de la sobrecarga progresiva aplicada al peso sugerido de hoy. */
  rationale: string;
  /** Variantes disponibles para este slot (incluye el primario), para el selector manual. */
  options: ExerciseRef[];
  /** id del ejercicio primario del slot, para saber si la selección actual es una alternancia. */
  primaryId: string;
  sets: SetData[];
};

function buildSet(id: string, previousWeightKg: number, targetReps: number, suggestedWeightKg: number): SetData {
  return {
    id,
    previousWeightKg,
    suggestedWeightKg,
    targetReps,
    weightKg: suggestedWeightKg,
    reps: targetReps,
    completed: false,
  };
}

function buildTodaySession(goal: GoalType): ExerciseSession[] {
  const weekKey = getIsoWeekNumber(new Date());
  const goalProfile = GOAL_PROFILES[goal];

  return GOAL_EXERCISE_PLANS[goal].map((config) => {
    const { exercise } = pickExerciseForSession(config.slot, weekKey);
    const suggestion = suggestNextLoad(config.history.sets, config.history.targetReps);
    const previousWeightKg = config.history.sets[config.history.sets.length - 1].weightKg;

    return {
      id: exercise.id,
      name: exercise.name,
      slug: config.slug,
      muscleGroup: config.muscleGroup,
      restSeconds: clampRestSecondsToGoal(config.history.restSeconds, goalProfile),
      rationale: suggestion.rationale,
      options: [config.slot.primary, ...config.slot.equivalents],
      primaryId: config.slot.primary.id,
      sets: config.targetRepsPerSet.map((targetReps, index) =>
        buildSet(`${config.slug}-${index + 1}`, previousWeightKg, targetReps, suggestion.weightKg),
      ),
    };
  });
}

export default function EntrenamientoScreen() {
  const insets = useSafeAreaInsets();
  const { goal } = useGoal();
  const goalProfile = GOAL_PROFILES[goal];
  // Cambiar de objetivo a mitad de sesión recalcula toda la sesión del día;
  // no se preserva el progreso de series ya completadas (caso borde aceptado).
  const [exercises, setExercises] = useState<ExerciseSession[]>(() => buildTodaySession(goal));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [restTriggerKey, setRestTriggerKey] = useState(0);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  const isFirstGoalRender = useRef(true);
  useEffect(() => {
    if (isFirstGoalRender.current) {
      isFirstGoalRender.current = false;
      return;
    }
    setExercises(buildTodaySession(goal));
    setCurrentIndex(0);
    setRestTriggerKey(0);
    setIsPickerOpen(false);
    setIsDemoOpen(false);
  }, [goal]);

  useEffect(() => {
    setIsPickerOpen(false);
    setIsDemoOpen(false);
  }, [currentIndex]);

  const currentExercise = exercises[currentIndex];
  const totalExercises = exercises.length;
  const isLastExercise = currentIndex === totalExercises - 1;
  const demo = getExerciseDemo(currentExercise.slug);

  // El ejercicio "activo" puede ser el primario o una alternancia elegida manualmente
  // (o por rotación automática), así que se recalcula contra el primario del slot en vez
  // de depender de un flag fijo calculado una sola vez.
  const isRotated = currentExercise.id !== currentExercise.primaryId;

  const activeSetIndex = useMemo(
    () => currentExercise.sets.findIndex((set) => !set.completed),
    [currentExercise],
  );
  const allSetsCompleted = activeSetIndex === -1;
  const activeSet = allSetsCompleted ? undefined : currentExercise.sets[activeSetIndex];

  const updateSet = (setId: string, changes: Partial<SetData>) => {
    setExercises((prev) =>
      prev.map((exercise, index) =>
        index !== currentIndex
          ? exercise
          : {
              ...exercise,
              sets: exercise.sets.map((set) => (set.id === setId ? { ...set, ...changes } : set)),
            },
      ),
    );
  };

  const handleSelectExercise = (option: ExerciseRef) => {
    setExercises((prev) =>
      prev.map((exercise, index) =>
        index !== currentIndex ? exercise : { ...exercise, id: option.id, name: option.name },
      ),
    );
    setIsPickerOpen(false);
  };

  const handleTogglePicker = () => {
    setIsPickerOpen((prev) => !prev);
    setIsDemoOpen(false);
  };

  const handleToggleDemo = () => {
    setIsDemoOpen((prev) => !prev);
    setIsPickerOpen(false);
  };

  const handleCompleteActiveSet = () => {
    if (!activeSet) return;
    updateSet(activeSet.id, { completed: true });
    setRestTriggerKey((prev) => prev + 1);
  };

  const handleNextExercise = () => {
    if (isLastExercise) return;
    setCurrentIndex((prev) => prev + 1);
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingTop: 20, paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner de objetivo activo */}
        <View className="mb-4 rounded-2xl border border-border bg-surface px-4 py-3">
          <Text className="text-xs font-bold uppercase tracking-widest text-primary">
            Objetivo: {goalProfile.displayName}
          </Text>
          <Text className="mt-0.5 text-xs text-text-secondary">{goalProfile.focus}</Text>
        </View>

        {/* Header de sesión */}
        <View className="mb-6">
          <Text className="text-xs font-bold uppercase tracking-widest text-primary">
            Ejercicio {currentIndex + 1} de {totalExercises}
          </Text>

          <View className="mt-1 flex-row items-start justify-between">
            <Text className="flex-1 text-3xl font-black text-text-primary">{currentExercise.name}</Text>
            <View className="ml-2 mt-1 flex-row gap-2">
              <Pressable
                onPress={handleToggleDemo}
                className="rounded-full border border-border bg-surface-alt px-3 py-1.5 active:opacity-70"
              >
                <Text className="text-[11px] font-bold uppercase tracking-wide text-text-secondary">
                  Ver demo
                </Text>
              </Pressable>
              <Pressable
                onPress={handleTogglePicker}
                className="rounded-full border border-border bg-surface-alt px-3 py-1.5 active:opacity-70"
              >
                <Text className="text-[11px] font-bold uppercase tracking-wide text-text-secondary">
                  Cambiar ejercicio
                </Text>
              </Pressable>
            </View>
          </View>

          <View className="mt-1 flex-row items-center gap-2">
            <Text className="text-sm font-medium text-text-secondary">{currentExercise.muscleGroup}</Text>
            {isRotated && (
              <View className="rounded-full bg-surface-alt px-2 py-0.5">
                <Text className="text-[10px] font-bold uppercase tracking-wide text-secondary">
                  Alternado esta semana
                </Text>
              </View>
            )}
          </View>
          <Text className="mt-1 text-xs text-text-muted">{currentExercise.rationale}</Text>

          {isPickerOpen && (
            <View className="mt-3 rounded-2xl border border-border bg-surface p-2">
              {currentExercise.options.map((option) => {
                const isSelected = option.id === currentExercise.id;

                return (
                  <Pressable
                    key={option.id}
                    onPress={() => handleSelectExercise(option)}
                    className={`mb-1 rounded-xl border px-3 py-2.5 active:opacity-80 ${
                      isSelected ? 'border-primary bg-surface-alt' : 'border-border bg-surface'
                    }`}
                  >
                    <Text
                      className={`text-sm font-semibold ${
                        isSelected ? 'text-primary' : 'text-text-primary'
                      }`}
                    >
                      {option.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          {isDemoOpen && (
            <View className="mt-3 rounded-2xl border border-border bg-surface p-4">
              <Text className="text-sm text-text-secondary">{demo.summary}</Text>

              <Text className="mb-2 mt-4 text-xs font-bold uppercase tracking-widest text-text-secondary">
                Pasos
              </Text>
              {demo.steps.map((step, index) => (
                <View key={step} className="mb-2 flex-row items-start">
                  <View className="mr-3 h-7 w-7 items-center justify-center rounded-full bg-surface-alt">
                    <Text className="text-xs font-bold text-text-secondary">{index + 1}</Text>
                  </View>
                  <Text className="flex-1 pt-1 text-sm text-text-primary">{step}</Text>
                </View>
              ))}

              <Text className="mb-2 mt-4 text-xs font-bold uppercase tracking-widest text-text-secondary">
                Errores comunes
              </Text>
              {demo.commonMistakes.map((mistake) => (
                <Text key={mistake} className="mb-1 text-xs text-secondary">
                  {'— '}
                  {mistake}
                </Text>
              ))}
            </View>
          )}

          <View className="mt-4 h-1.5 flex-row gap-1 overflow-hidden rounded-full">
            {exercises.map((exercise, index) => (
              <View
                key={exercise.id}
                className={`h-1.5 flex-1 rounded-full ${
                  index <= currentIndex ? 'bg-primary' : 'bg-surface-alt'
                }`}
              />
            ))}
          </View>
        </View>

        {/* Series del ejercicio actual */}
        <View className="mb-6">
          {currentExercise.sets.map((set, index) => (
            <SetRow
              key={set.id}
              setNumber={index + 1}
              previousWeightKg={set.previousWeightKg}
              suggestedWeightKg={set.suggestedWeightKg}
              targetReps={set.targetReps}
              weightKg={set.weightKg}
              reps={set.reps}
              completed={set.completed}
              onChangeWeight={(value) => updateSet(set.id, { weightKg: value })}
              onChangeReps={(value) => updateSet(set.id, { reps: value })}
            />
          ))}
        </View>

        <View className="mb-6">
          <PrimaryButton
            label={allSetsCompleted ? 'Series completadas' : `Completar serie ${activeSetIndex + 1}`}
            onPress={handleCompleteActiveSet}
            disabled={allSetsCompleted}
          />
        </View>

        {/* Cronómetro de descanso */}
        <View className="mb-6">
          <RestTimer durationSeconds={currentExercise.restSeconds} triggerKey={restTriggerKey} />
        </View>

        {/* Siguiente ejercicio de la sesión */}
        <PrimaryButton
          label={isLastExercise ? 'Sesión completa' : 'Siguiente ejercicio'}
          onPress={handleNextExercise}
          variant="outline"
          disabled={isLastExercise}
        />
      </ScrollView>
    </View>
  );
}
