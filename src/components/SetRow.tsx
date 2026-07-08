import { Text, View } from 'react-native';

import Stepper from './Stepper';

type SetRowProps = {
  setNumber: number;
  /** Peso registrado la última vez que se hizo este ejercicio. */
  previousWeightKg: number;
  /** Peso sugerido por sobrecarga progresiva (levemente mayor al anterior). */
  suggestedWeightKg: number;
  targetReps: number;
  weightKg: number;
  reps: number;
  completed: boolean;
  onChangeWeight: (value: number) => void;
  onChangeReps: (value: number) => void;
};

/**
 * Fila que representa una serie dentro del ejercicio activo. Muestra la
 * referencia de sobrecarga progresiva (peso anterior -> sugerido) y permite
 * ajustar el peso/reps reales antes de completar la serie.
 */
export default function SetRow({
  setNumber,
  previousWeightKg,
  suggestedWeightKg,
  targetReps,
  weightKg,
  reps,
  completed,
  onChangeWeight,
  onChangeReps,
}: SetRowProps) {
  return (
    <View
      className={`mb-3 rounded-2xl border px-4 py-4 ${
        completed ? 'border-success/40 bg-surface' : 'border-border bg-surface'
      }`}
    >
      <View className="mb-3 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View
            className={`mr-3 h-7 w-7 items-center justify-center rounded-full ${
              completed ? 'bg-success' : 'bg-surface-alt'
            }`}
          >
            <Text
              className={`text-xs font-bold ${completed ? 'text-background' : 'text-text-secondary'}`}
            >
              {completed ? '✓' : setNumber}
            </Text>
          </View>
          <Text className="text-sm font-semibold text-text-secondary">Serie {setNumber}</Text>
        </View>

        <Text className="text-xs font-medium text-text-secondary">
          Anterior: <Text className="text-text-primary">{previousWeightKg}kg</Text>
          {'  →  '}
          Hoy: <Text className="font-bold text-primary">{suggestedWeightKg}kg</Text>
        </Text>
      </View>

      <View className="flex-row items-center justify-between">
        <View>
          <Text className="mb-1 text-[11px] uppercase tracking-wide text-text-muted">
            Objetivo: {targetReps} reps
          </Text>
          <View className="flex-row gap-2">
            <Stepper
              value={weightKg}
              onChange={onChangeWeight}
              step={2.5}
              suffix="kg"
              disabled={completed}
            />
            <Stepper
              value={reps}
              onChange={onChangeReps}
              step={1}
              suffix="reps"
              disabled={completed}
            />
          </View>
        </View>
      </View>
    </View>
  );
}
