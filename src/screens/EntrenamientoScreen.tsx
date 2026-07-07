import { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PrimaryButton from '../components/PrimaryButton';
import RestTimer from '../components/RestTimer';
import SetRow from '../components/SetRow';

type SetData = {
  id: string;
  previousWeightKg: number;
  targetReps: number;
  weightKg: number;
  reps: number;
  completed: boolean;
};

type ExerciseSession = {
  id: string;
  name: string;
  muscleGroup: string;
  /** Duración de descanso sugerida para este ejercicio (seg). Rango hipertrofia: 90-180s. */
  restSeconds: number;
  sets: SetData[];
};

/** Sobrecarga progresiva simple: +2.5kg sobre el último peso registrado. */
function suggestNextWeight(previousWeightKg: number) {
  return Math.round((previousWeightKg + 2.5) * 2) / 2;
}

function buildSet(id: string, previousWeightKg: number, targetReps: number): SetData {
  return {
    id,
    previousWeightKg,
    targetReps,
    weightKg: suggestNextWeight(previousWeightKg),
    reps: targetReps,
    completed: false,
  };
}

const INITIAL_SESSION: ExerciseSession[] = [
  {
    id: 'bench-press',
    name: 'Press de banca',
    muscleGroup: 'Pecho / Tríceps',
    restSeconds: 120,
    sets: [
      buildSet('bench-1', 60, 8),
      buildSet('bench-2', 60, 8),
      buildSet('bench-3', 57.5, 10),
      buildSet('bench-4', 57.5, 10),
    ],
  },
  {
    id: 'barbell-row',
    name: 'Remo con barra',
    muscleGroup: 'Espalda',
    restSeconds: 120,
    sets: [buildSet('row-1', 50, 10), buildSet('row-2', 50, 10), buildSet('row-3', 47.5, 12)],
  },
  {
    id: 'squat',
    name: 'Sentadilla',
    muscleGroup: 'Cuádriceps / Glúteos',
    restSeconds: 150,
    sets: [
      buildSet('squat-1', 80, 6),
      buildSet('squat-2', 80, 6),
      buildSet('squat-3', 75, 8),
      buildSet('squat-4', 75, 8),
    ],
  },
  {
    id: 'shoulder-press',
    name: 'Press militar',
    muscleGroup: 'Hombros',
    restSeconds: 90,
    sets: [buildSet('shoulder-1', 30, 10), buildSet('shoulder-2', 30, 10), buildSet('shoulder-3', 27.5, 12)],
  },
  {
    id: 'bicep-curl',
    name: 'Curl de bíceps',
    muscleGroup: 'Brazos',
    restSeconds: 90,
    sets: [buildSet('curl-1', 14, 12), buildSet('curl-2', 14, 12), buildSet('curl-3', 12, 15)],
  },
];

export default function EntrenamientoScreen() {
  const insets = useSafeAreaInsets();
  const [exercises, setExercises] = useState<ExerciseSession[]>(INITIAL_SESSION);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [restTriggerKey, setRestTriggerKey] = useState(0);

  const currentExercise = exercises[currentIndex];
  const totalExercises = exercises.length;
  const isLastExercise = currentIndex === totalExercises - 1;

  const activeSetIndex = useMemo(
    () => currentExercise.sets.findIndex((set) => !set.completed),
    [currentExercise],
  );
  const allSetsCompleted = activeSetIndex === -1;
  const activeSet = allSetsCompleted ? undefined : currentExercise.sets[activeSetIndex];

  const updateSet = (setId: string, changes: Partial<SetData>) => {
    setExercises((prev) =>
      prev.map((exercise) =>
        exercise.id !== currentExercise.id
          ? exercise
          : {
              ...exercise,
              sets: exercise.sets.map((set) => (set.id === setId ? { ...set, ...changes } : set)),
            },
      ),
    );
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
        {/* Header de sesión */}
        <View className="mb-6">
          <Text className="text-xs font-bold uppercase tracking-widest text-primary">
            Ejercicio {currentIndex + 1} de {totalExercises}
          </Text>
          <Text className="mt-1 text-3xl font-black text-text-primary">{currentExercise.name}</Text>
          <Text className="mt-1 text-sm font-medium text-text-secondary">
            {currentExercise.muscleGroup}
          </Text>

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
              suggestedWeightKg={suggestNextWeight(set.previousWeightKg)}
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

        {/* Siguiente ejercicio (solo UI, sin lógica real de alternancia) */}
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
