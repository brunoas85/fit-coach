import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../lib/auth/AuthContext';
import { ACTIVITIES } from '../lib/profile/activities';
import { formatDuration } from '../lib/routes/geo';
import {
  ACTIVITY_WORKOUTS,
  advancePlayer,
  expandWorkout,
  startPhase,
  suggestedWorkoutIndex,
  type GuidedActivity,
  type PlayerState,
  type WorkoutStep,
} from '../lib/training/activityWorkouts';
import { enableBeep, signalStepChange } from '../lib/training/beep';
import { createId, saveActivitySession } from '../lib/training/workoutStore';
import Text from './AppText';
import PrimaryButton from './PrimaryButton';

const KEEP_AWAKE_TAG = 'sesion-actividad';

type SesionActividadProps = {
  activity: GuidedActivity;
  onOpenRoute: () => void;
};

type SaveStatus = 'idle' | 'saving' | 'error' | 'done';

const describeStep = (step: WorkoutStep) =>
  step.seconds ? `${step.label} (${Math.round(step.seconds / 60)} min)` : step.label;

/** Entrenamiento guiado por pasos para las actividades que no son de series y pesos. */
export default function SesionActividad({ activity, onOpenRoute }: SesionActividadProps) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const workouts = ACTIVITY_WORKOUTS[activity];
  const [workoutIndex, setWorkoutIndex] = useState(() => suggestedWorkoutIndex(workouts.length, new Date()));
  const workout = workouts[workoutIndex];
  const phases = useMemo(() => expandWorkout(workout), [workout]);

  /** null hasta tocar Empezar. */
  const [player, setPlayer] = useState<PlayerState | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  // El id se conserva al reintentar, para no guardar dos veces la misma sesión.
  const session = useRef({ id: '', startedAt: '', endedAt: '' });

  const isStarted = player !== null;
  const isRunning = player !== null && player.endsAt !== null;
  const phaseIndex = player?.index ?? 0;
  const phase = phases[phaseIndex];
  const nextPhase = phases[phaseIndex + 1];
  const isFinished = isStarted && phase === undefined;

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      const time = Date.now();
      setNow(time);
      setPlayer((prev) => prev && advancePlayer(prev, phases, time));
    }, 250);
    return () => clearInterval(interval);
  }, [isRunning, phases]);

  // Avisa al cambiar de paso, salvo en el primero.
  useEffect(() => {
    if (phaseIndex > 0) signalStepChange();
  }, [phaseIndex]);

  const keepAwake = isStarted && !isFinished;
  useEffect(() => {
    if (!keepAwake) return;
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    return () => {
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    };
  }, [keepAwake]);

  const handleStart = () => {
    const time = Date.now();
    enableBeep();
    session.current = { id: createId(), startedAt: new Date(time).toISOString(), endedAt: '' };
    setNow(time);
    setPlayer(startPhase(phases, 0, 0, time));
  };

  const handleTogglePause = () => {
    const time = Date.now();
    enableBeep();
    setNow(time);
    setPlayer(
      (prev) =>
        prev &&
        (prev.endsAt !== null
          ? { ...prev, remainingMs: Math.max(0, prev.endsAt - time), endsAt: null }
          : { ...prev, endsAt: time + prev.remainingMs }),
    );
  };

  const handleNext = (countsAsDone: boolean) => {
    const time = Date.now();
    setNow(time);
    setPlayer((prev) => prev && startPhase(phases, prev.index + 1, prev.done + (countsAsDone ? 1 : 0), time));
  };

  const reset = () => {
    setPlayer(null);
    setSaveStatus('idle');
  };

  const handleSave = async () => {
    if (!user || !player) return;
    setPlayer({
      ...player,
      remainingMs: player.endsAt === null ? player.remainingMs : Math.max(0, player.endsAt - Date.now()),
      endsAt: null,
    });
    setSaveStatus('saving');
    session.current.endedAt ||= new Date(
      Math.max(Date.now(), Date.parse(session.current.startedAt)),
    ).toISOString();
    try {
      await saveActivitySession({
        ...session.current,
        userId: user.id,
        notes: `${ACTIVITIES[activity].label}: ${workout.title}\n${player.done} de ${phases.length} pasos`,
      });
      setSaveStatus('done');
    } catch (error) {
      console.warn('No se pudo guardar el entrenamiento.', error);
      setSaveStatus('error');
    }
  };

  if (saveStatus === 'done') {
    return (
      <View className="flex-1 justify-center bg-background px-5">
        <Text className="mb-2 text-4xl font-bold tracking-tight text-text-primary">¡Entrenamiento guardado!</Text>
        <Text className="mb-6 text-sm text-text-secondary">
          Hiciste {player?.done} de {phases.length} pasos. Lo podés ver en Historial.
        </Text>
        <PrimaryButton label="Volver a las sesiones" onPress={reset} variant="outline" />
      </View>
    );
  }

  const remainingMs = player === null ? 0 : player.endsAt === null ? player.remainingMs : player.endsAt - now;
  const isSaving = saveStatus === 'saving';

  return (
    <ScrollView
      className="flex-1 bg-background px-5"
      contentContainerStyle={{ paddingTop: 20, paddingBottom: insets.bottom + 32 }}
      showsVerticalScrollIndicator={false}
    >
      <Text className="text-sm font-semibold text-primary">{ACTIVITIES[activity].label}</Text>
      <Text className="mt-1 text-4xl font-bold tracking-tight text-text-primary">{workout.title}</Text>
      <Text className="mb-4 mt-1 text-sm text-text-secondary">
        {workout.summary} Unos {workout.minutes} minutos.
      </Text>

      {!isStarted && (
        <View className="mb-4 flex-row flex-wrap gap-2">
          {workouts.map((option, index) => {
            const isSelected = index === workoutIndex;
            return (
              <Pressable
                key={option.id}
                onPress={() => setWorkoutIndex(index)}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                className={`min-h-[44px] justify-center rounded-full border px-4 active:opacity-80 ${
                  isSelected ? 'border-primary bg-surface-alt' : 'border-border bg-surface'
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${isSelected ? 'text-text-primary' : 'text-text-secondary'}`}
                >
                  {option.title}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {phase && isStarted && (
        <View className="mb-4 rounded-2xl border border-primary bg-surface p-5">
          <Text className="text-xs font-bold text-text-secondary">{phase.block}</Text>
          <Text className="mt-1 text-3xl font-bold text-text-primary">{phase.label}</Text>
          {phase.detail && <Text className="mt-1 text-sm text-text-secondary">{phase.detail}</Text>}
          {phase.seconds !== undefined && (
            <Text className="my-3 text-center text-7xl font-bold tracking-tighter text-text-primary">
              {formatDuration(Math.ceil(Math.max(0, remainingMs) / 1000) * 1000)}
            </Text>
          )}
          <Text className="mb-4 mt-2 text-xs text-text-muted">
            Paso {phaseIndex + 1} de {phases.length}
            {nextPhase ? ` · Después: ${nextPhase.label}` : ' · Es el último'}
          </Text>
          {phase.seconds !== undefined ? (
            <View className="gap-2">
              <PrimaryButton
                label={isRunning ? 'Pausar' : 'Seguir'}
                onPress={handleTogglePause}
                disabled={isSaving}
              />
              <PrimaryButton
                label="Saltar paso"
                onPress={() => handleNext(false)}
                variant="outline"
                disabled={isSaving}
              />
            </View>
          ) : (
            <PrimaryButton label="Listo" onPress={() => handleNext(true)} disabled={isSaving} />
          )}
        </View>
      )}

      {isFinished && (
        <View className="mb-4 rounded-2xl border border-primary bg-surface p-5">
          <Text className="text-2xl font-bold text-text-primary">¡Terminaste!</Text>
          <Text className="mt-1 text-sm text-text-secondary">Guardalo para que quede en tu historial.</Text>
        </View>
      )}

      {!isStarted ? (
        <PrimaryButton label="Empezar" onPress={handleStart} />
      ) : (
        <View className="gap-2">
          <PrimaryButton
            label={isSaving ? 'Guardando...' : isFinished ? 'Guardar entrenamiento' : 'Terminar y guardar'}
            onPress={handleSave}
            variant={isFinished ? 'primary' : 'outline'}
            disabled={isSaving || player.done === 0}
          />
          {player.done === 0 && (
            <PrimaryButton label="Cancelar" onPress={reset} variant="outline" disabled={isSaving} />
          )}
        </View>
      )}
      {saveStatus === 'error' && (
        <Text className="mt-2 text-center text-sm text-danger">
          No se pudo guardar. Revisá tu conexión y probá de nuevo.
        </Text>
      )}
      {ACTIVITIES[activity].usesGps && (
        <View className="mt-2">
          <PrimaryButton label="Registrar recorrido con GPS" onPress={onOpenRoute} variant="outline" />
        </View>
      )}

      <Text className="mb-3 mt-6 text-xl font-bold text-text-primary">Plan de la sesión</Text>
      {workout.blocks.map((block) => (
        <View key={block.title} className="mb-3 rounded-2xl border border-border bg-surface px-4 py-3">
          <Text className="text-sm font-bold text-text-primary">
            {block.title}
            {block.rounds ? ` × ${block.rounds}` : ''}
          </Text>
          {block.steps.map((step) => (
            <Text key={step.label} className="mt-1 text-sm text-text-secondary">
              {describeStep(step)}
              {step.detail ? `. ${step.detail}` : ''}
            </Text>
          ))}
        </View>
      ))}
      <Text className="mt-1 text-xs text-text-muted">
        Es una guía general: adaptala a tu nivel y pará si sentís dolor o mareo. Dejá la pantalla prendida para
        escuchar los avisos.
      </Text>
    </ScrollView>
  );
}
