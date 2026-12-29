import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Text from '../components/AppText';
import PrimaryButton from '../components/PrimaryButton';
import PerfilSesion from '../components/PerfilSesion';
import RestTimer from '../components/RestTimer';
import type { SaveState } from '../components/SetRow';
import SesionActividad from '../components/SesionActividad';
import SetRow from '../components/SetRow';
import { useAuth } from '../lib/auth/AuthContext';
import type { GoalType } from '../lib/database.types';
import { GOAL_PROFILES, clampRestSecondsToGoal } from '../lib/goals/goalProfiles';
import { useGoal } from '../lib/goals/GoalContext';
import { useProfile } from '../lib/profile/ProfileContext';
import { getExerciseDemo } from '../lib/training/exerciseDemos';
import type { ExerciseRef } from '../lib/training/exerciseRotation';
import { getIsoWeekNumber, pickExerciseForSession } from '../lib/training/exerciseRotation';
import { GOAL_EXERCISE_PLANS } from '../lib/training/mockTrainingData';
import { suggestNextLoad } from '../lib/training/progressiveOverload';
import type { NewSet, SessionRef, TrainingData } from '../lib/training/workoutStore';
import { createId, finishSession, loadTrainingData, saveSet } from '../lib/training/workoutStore';
import type { RootTabParamList } from '../navigation/RootTabNavigator';
import { useThemeColors } from '../theme/ThemeContext';

type SetData = {
  /** Es también el id de la fila en la tabla `sets`. */
  id: string;
  /** null si el ejercicio nunca se hizo. */
  previousWeightKg: number | null;
  /** Peso sugerido por sobrecarga progresiva al armar la sesión de hoy (no cambia si se edita weightKg). */
  suggestedWeightKg: number;
  targetReps: number;
  weightKg: number;
  reps: number;
  completed: boolean;
  saveState: SaveState;
  /** Datos enviados al completar la serie; se reusan tal cual al reintentar. */
  record?: NewSet;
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

/** Peso anterior, sugerido y explicación para un ejercicio, según su última sesión real. */
function planLoad(data: TrainingData, exerciseSlug: string, targetRepsPerSet: number[]) {
  const history = data.historyBySlug.get(exerciseSlug) ?? [];
  const suggestion = suggestNextLoad(history, targetRepsPerSet[0], {
    plannedSets: targetRepsPerSet.length,
  });
  return {
    previousWeightKg: history.length > 0 ? history[history.length - 1].weightKg : null,
    suggestedWeightKg: suggestion.weightKg,
    rationale: suggestion.rationale,
  };
}

function buildTodaySession(goal: GoalType, data: TrainingData): ExerciseSession[] {
  const weekKey = getIsoWeekNumber(new Date());
  const goalProfile = GOAL_PROFILES[goal];

  return GOAL_EXERCISE_PLANS[goal].map((config) => {
    const options = [config.slot.primary, ...config.slot.equivalents];
    // Series ya guardadas de este slot, si se está retomando la sesión de hoy.
    const savedSets = (data.openSession?.sets ?? []).filter((saved) =>
      options.some((option) => option.slug === saved.exerciseSlug),
    );
    const lastSavedSlug = savedSets[savedSets.length - 1]?.exerciseSlug;
    const exercise =
      options.find((option) => option.slug === lastSavedSlug) ??
      pickExerciseForSession(config.slot, weekKey).exercise;
    const { rationale, previousWeightKg, suggestedWeightKg } = planLoad(
      data,
      exercise.slug,
      config.targetRepsPerSet,
    );

    return {
      id: exercise.id,
      name: exercise.name,
      slug: config.slug,
      muscleGroup: config.muscleGroup,
      restSeconds: clampRestSecondsToGoal(config.restSeconds, goalProfile),
      rationale,
      options,
      primaryId: config.slot.primary.id,
      sets: config.targetRepsPerSet.map((targetReps, index): SetData => {
        const saved = savedSets.find((set) => set.setNumber === index + 1);
        return {
          id: createId(),
          previousWeightKg,
          suggestedWeightKg,
          targetReps,
          // Sin historial, se sigue con el último peso cargado en esta sesión.
          weightKg:
            saved?.weightKg ??
            (previousWeightKg === null ? savedSets[savedSets.length - 1]?.weightKg : undefined) ??
            suggestedWeightKg,
          reps: saved?.reps ?? targetReps,
          completed: saved !== undefined,
          saveState: saved ? 'saved' : 'idle',
        };
      }),
    };
  });
}

function planSlugs(goal: GoalType): string[] {
  return GOAL_EXERCISE_PLANS[goal].flatMap((config) =>
    [config.slot.primary, ...config.slot.equivalents].map((option) => option.slug),
  );
}

type LoadedTraining = { goal: GoalType; userId: string; data: TrainingData };

/** Muestra el entrenamiento que corresponde a la actividad elegida en Hoy. */
export default function EntrenamientoScreen({
  navigation,
}: BottomTabScreenProps<RootTabParamList, 'Entrenamiento'>) {
  const colors = useThemeColors();
  const { profile, activity: todayActivity, hasError, reload } = useProfile();
  // Al pasar la medianoche la actividad se vacía: se sigue con la última para no
  // cortar un entrenamiento en curso.
  const [activity, setActivity] = useState(todayActivity);
  if (todayActivity !== null && todayActivity !== activity) setActivity(todayActivity);

  if (activity === 'gym') return <GymWorkout />;
  if (activity !== null) {
    return (
      <SesionActividad
        key={activity}
        activity={activity}
        onOpenRoute={() => navigation.navigate('Recorrido')}
      />
    );
  }

  if (profile === null && !hasError) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View className="flex-1 justify-center bg-background px-5">
      <Text className="mb-2 text-2xl font-bold text-text-primary">
        {hasError ? 'No se pudo cargar tu actividad' : '¿Qué vas a hacer hoy?'}
      </Text>
      <Text className="mb-6 text-sm text-text-secondary">
        {hasError
          ? 'Revisá tu conexión y probá de nuevo.'
          : 'Elegí una actividad y te mostramos un entrenamiento para eso.'}
      </Text>
      {hasError ? (
        <PrimaryButton label="Reintentar" onPress={reload} />
      ) : (
        <PrimaryButton label="Elegir actividad" onPress={() => navigation.navigate('Hoy')} />
      )}
    </View>
  );
}

/** Carga el historial y la sesión en curso; el entrenamiento en sí está en ActiveWorkout. */
function GymWorkout() {
  const colors = useThemeColors();
  const { user } = useAuth();
  const userId = user?.id;
  const { goal, isLoading: isGoalLoading } = useGoal();
  const [loaded, setLoaded] = useState<LoadedTraining | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!userId || isGoalLoading) return;
    let isCurrent = true;
    setLoaded(null);
    setErrorMessage(null);

    loadTrainingData(userId, goal, planSlugs(goal))
      .then((data) => {
        if (isCurrent) setLoaded({ goal, userId, data });
      })
      .catch((error: { message?: string }) => {
        if (isCurrent) setErrorMessage(error.message ?? 'Revisá tu conexión.');
      });

    return () => {
      isCurrent = false;
    };
  }, [userId, goal, isGoalLoading, reloadKey]);

  const reload = useCallback(() => setReloadKey((prev) => prev + 1), []);

  if (errorMessage) {
    return (
      <View className="flex-1 justify-center bg-background px-5">
        <Text className="mb-2 text-lg font-bold text-text-primary">
          No se pudo cargar tu entrenamiento
        </Text>
        <Text className="mb-6 text-sm text-text-secondary">{errorMessage}</Text>
        <PrimaryButton label="Reintentar" onPress={reload} />
      </View>
    );
  }

  if (!loaded) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return <ActiveWorkout {...loaded} onRestart={reload} />;
}

function ActiveWorkout({ goal, userId, data, onRestart }: LoadedTraining & { onRestart: () => void }) {
  const insets = useSafeAreaInsets();
  const goalProfile = GOAL_PROFILES[goal];
  const [exercises, setExercises] = useState<ExerciseSession[]>(() => buildTodaySession(goal, data));
  const [currentIndex, setCurrentIndex] = useState(() => {
    if (!data.openSession) return 0;
    const pending = exercises.findIndex((exercise) => exercise.sets.some((set) => !set.completed));
    return pending === -1 ? exercises.length - 1 : pending;
  });
  const [restTriggerKey, setRestTriggerKey] = useState(0);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [finishState, setFinishState] = useState<'idle' | 'saving' | 'error' | 'done'>('idle');
  const sessionRef = useRef<SessionRef | null>(
    data.openSession
      ? { id: data.openSession.id, startedAt: data.openSession.startedAt, userId, goal }
      : null,
  );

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
  const setsProgress =
    currentExercise.sets.filter((set) => set.completed).length / currentExercise.sets.length;
  const activeSet = allSetsCompleted ? undefined : currentExercise.sets[activeSetIndex];

  const allSets = exercises.flatMap((exercise) => exercise.sets);
  const completedCount = allSets.filter((set) => set.completed).length;
  const failedSets = allSets.filter((set) => set.saveState === 'error');
  const isSaving = allSets.some((set) => set.saveState === 'saving');

  // Busca por id en toda la sesión: el guardado puede terminar cuando ya se pasó
  // a otro ejercicio.
  const updateSet = (setId: string, changes: Partial<SetData>) => {
    setExercises((prev) =>
      prev.map((exercise) => ({
        ...exercise,
        sets: exercise.sets.map((set) => (set.id === setId ? { ...set, ...changes } : set)),
      })),
    );
  };

  const persistSet = async (record: NewSet) => {
    const session = sessionRef.current;
    if (!session) return;
    updateSet(record.id, { saveState: 'saving' });
    try {
      await saveSet(session, record);
      updateSet(record.id, { saveState: 'saved' });
    } catch (error) {
      console.warn('No se pudo guardar la serie.', error);
      updateSet(record.id, { saveState: 'error' });
    }
  };

  const handleRetryFailed = () => {
    failedSets.forEach((set) => {
      if (set.record) persistSet(set.record);
    });
  };

  const handleSelectExercise = (option: ExerciseRef) => {
    setExercises((prev) =>
      prev.map((exercise, index) => {
        if (index !== currentIndex || exercise.id === option.id) return exercise;
        const targetRepsPerSet = exercise.sets.map((set) => set.targetReps);
        const { rationale, previousWeightKg, suggestedWeightKg } = planLoad(
          data,
          option.slug,
          targetRepsPerSet,
        );
        return {
          ...exercise,
          id: option.id,
          name: option.name,
          rationale,
          sets: exercise.sets.map((set) =>
            set.completed
              ? set
              : { ...set, previousWeightKg, suggestedWeightKg, weightKg: suggestedWeightKg },
          ),
        };
      }),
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
    const now = new Date().toISOString();
    sessionRef.current ??= { id: createId(), startedAt: now, userId, goal };
    const record: NewSet = {
      id: activeSet.id,
      exerciseId: data.exerciseIds.get(currentExercise.id)!,
      setNumber: activeSetIndex + 1,
      reps: activeSet.reps,
      weightKg: activeSet.weightKg,
      restSeconds: currentExercise.restSeconds,
      completedAt: now,
    };
    setExercises((prev) =>
      prev.map((exercise, index) =>
        index !== currentIndex
          ? exercise
          : {
              ...exercise,
              sets: exercise.sets.map((set) => {
                if (set.id === activeSet.id) return { ...set, completed: true, record };
                // La primera vez no hay sugerencia: las series que faltan toman este peso.
                return set.completed || set.previousWeightKg !== null
                  ? set
                  : { ...set, weightKg: activeSet.weightKg };
              }),
            },
      ),
    );
    persistSet(record);
    setRestTriggerKey((prev) => prev + 1);
  };

  const handleNextExercise = () => {
    if (isLastExercise) return;
    setCurrentIndex((prev) => prev + 1);
  };

  const handleFinish = async () => {
    if (!sessionRef.current) return;
    setFinishState('saving');
    try {
      await finishSession(sessionRef.current);
      setFinishState('done');
    } catch (error) {
      console.warn('No se pudo terminar la sesión.', error);
      setFinishState('error');
    }
  };

  if (finishState === 'done') {
    return (
      <View className="flex-1 justify-center bg-background px-5">
        <Text className="mb-2 text-4xl font-bold tracking-tight text-text-primary">¡Entrenamiento guardado!</Text>
        <Text className="mb-6 text-sm text-text-secondary">
          Hiciste {completedCount} de {allSets.length} series. Lo podés ver en Historial.
        </Text>
        <PrimaryButton label="Empezar otra sesión" onPress={onRestart} variant="outline" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingTop: 20, paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
        // Con el teclado abierto: que "Completar serie" responda al primer toque y
        // que el campo de peso no quede tapado (iOS).
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        {/* Banner de objetivo activo */}
        <View className="mb-4 rounded-2xl border border-border bg-surface px-4 py-3">
          <Text className="text-sm font-semibold text-primary">
            Objetivo: {goalProfile.displayName}
          </Text>
          <Text className="mt-0.5 text-xs text-text-secondary">{goalProfile.focus}</Text>
        </View>

        {/* Header de sesión */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-primary">
            Ejercicio {currentIndex + 1} de {totalExercises}
          </Text>

          <View className="mt-1">
            <Text className="text-4xl font-bold tracking-tight text-text-primary">{currentExercise.name}</Text>
            <View className="mb-1 mt-3 flex-row gap-2">
              <Pressable
                onPress={handleToggleDemo}
                className="min-h-[44px] justify-center rounded-full border border-border bg-surface px-4 active:opacity-70"
              >
                <Text className="text-sm font-semibold text-text-primary">
                  Ver demo
                </Text>
              </Pressable>
              <Pressable
                onPress={handleTogglePicker}
                className="min-h-[44px] justify-center rounded-full border border-border bg-surface px-4 active:opacity-70"
              >
                <Text className="text-sm font-semibold text-text-primary">
                  Cambiar ejercicio
                </Text>
              </Pressable>
            </View>
          </View>

          <View className="mt-1 flex-row items-center gap-2">
            <Text className="text-sm font-medium text-text-secondary">{currentExercise.muscleGroup}</Text>
            {isRotated && (
              <View className="rounded-full bg-surface-alt px-2 py-0.5">
                <Text className="text-xs font-bold text-secondary">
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
                        isSelected ? 'text-text-primary' : 'text-text-secondary'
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

              <Text className="mb-2 mt-4 text-xs font-bold text-text-secondary">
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

              <Text className="mb-2 mt-4 text-xs font-bold text-text-secondary">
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

          <View className="mt-4">
            <PerfilSesion total={totalExercises} currentIndex={currentIndex} progress={setsProgress} />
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
              saveState={set.saveState}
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

        {failedSets.length > 0 && (
          <View className="mb-6 rounded-2xl border border-secondary bg-surface p-4">
            <Text className="mb-3 text-sm text-text-primary">
              {failedSets.length === 1
                ? 'Hay 1 serie sin guardar.'
                : `Hay ${failedSets.length} series sin guardar.`}{' '}
              No cierres la app hasta reintentar.
            </Text>
            <PrimaryButton label="Reintentar guardado" onPress={handleRetryFailed} variant="outline" />
          </View>
        )}

        {/* Cronómetro de descanso */}
        <View className="mb-6">
          <RestTimer durationSeconds={currentExercise.restSeconds} triggerKey={restTriggerKey} />
        </View>

        {/* Siguiente ejercicio de la sesión */}
        {!isLastExercise && (
          <View className="mb-3">
            <PrimaryButton label="Siguiente ejercicio" onPress={handleNextExercise} variant="outline" />
          </View>
        )}

        {/* Se puede terminar antes, pero no con series pendientes de guardar. */}
        <PrimaryButton
          label={finishState === 'saving' ? 'Guardando...' : 'Terminar entrenamiento'}
          onPress={handleFinish}
          variant="outline"
          disabled={
            completedCount === 0 || isSaving || failedSets.length > 0 || finishState === 'saving'
          }
        />
        {finishState === 'error' && (
          <Text className="mt-2 text-center text-xs text-secondary">
            No se pudo terminar la sesión. Tus series están guardadas; probá de nuevo.
          </Text>
        )}
      </ScrollView>
    </View>
  );
}
