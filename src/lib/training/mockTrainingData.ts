import type { ExerciseRef, ExerciseSlot } from './exerciseRotation';
import type { SetHistoryEntry } from './progressiveOverload';

/**
 * Catálogo local + historial mock con la misma forma que `exercises` /
 * `exercise_equivalents` / `sets` del schema SQL (ver
 * supabase/migrations/20260707000001_init_schema.sql), para los 5 ejercicios
 * usados hoy en EntrenamientoScreen. Pensado para swapear por consultas reales
 * a Supabase sin tocar progressiveOverload.ts ni exerciseRotation.ts.
 */

export type LastSessionHistory = {
  targetReps: number;
  restSeconds: number;
  sets: SetHistoryEntry[];
};

export const EXERCISE_SLUGS = [
  'bench-press',
  'barbell-row',
  'squat',
  'shoulder-press',
  'bicep-curl',
] as const;

export type ExerciseSlug = (typeof EXERCISE_SLUGS)[number];

const benchPress: ExerciseRef = { id: 'bench-press', slug: 'bench-press', name: 'Press de banca' };
const barbellRow: ExerciseRef = { id: 'barbell-row', slug: 'barbell-row', name: 'Remo con barra' };
const squat: ExerciseRef = { id: 'squat', slug: 'squat', name: 'Sentadilla' };
const shoulderPress: ExerciseRef = {
  id: 'shoulder-press',
  slug: 'shoulder-press',
  name: 'Press militar',
};
const bicepCurl: ExerciseRef = { id: 'bicep-curl', slug: 'bicep-curl', name: 'Curl de bíceps' };

export const EXERCISE_SLOTS: ExerciseSlot[] = [
  {
    primary: benchPress,
    equivalents: [
      { id: 'dumbbell-bench-press', slug: 'dumbbell-bench-press', name: 'Press con mancuernas' },
      { id: 'machine-chest-press', slug: 'machine-chest-press', name: 'Press en máquina' },
    ],
  },
  {
    primary: barbellRow,
    equivalents: [{ id: 'dumbbell-row', slug: 'dumbbell-row', name: 'Remo con mancuerna' }],
  },
  {
    primary: squat,
    equivalents: [
      { id: 'goblet-squat', slug: 'goblet-squat', name: 'Sentadilla goblet' },
      { id: 'leg-press', slug: 'leg-press', name: 'Prensa de piernas' },
    ],
  },
  {
    primary: shoulderPress,
    equivalents: [{ id: 'arnold-press', slug: 'arnold-press', name: 'Press Arnold' }],
  },
  {
    primary: bicepCurl,
    equivalents: [
      { id: 'dumbbell-curl', slug: 'dumbbell-curl', name: 'Curl con mancuernas' },
      { id: 'cable-curl', slug: 'cable-curl', name: 'Curl en polea' },
    ],
  },
];

export const EXERCISE_SLOTS_BY_SLUG: Record<ExerciseSlug, ExerciseSlot> = {
  'bench-press': EXERCISE_SLOTS[0],
  'barbell-row': EXERCISE_SLOTS[1],
  squat: EXERCISE_SLOTS[2],
  'shoulder-press': EXERCISE_SLOTS[3],
  'bicep-curl': EXERCISE_SLOTS[4],
};

/**
 * Historial de la última sesión por ejercicio, listo para pasarle a
 * `suggestNextLoad(history.sets, history.targetReps)`.
 */
export const LAST_SESSION_HISTORY_BY_SLUG: Record<ExerciseSlug, LastSessionHistory> = {
  'bench-press': {
    targetReps: 8,
    restSeconds: 120,
    sets: [
      { reps: 8, weightKg: 60, rpe: 7 },
      { reps: 8, weightKg: 60, rpe: 7 },
      { reps: 9, weightKg: 60, rpe: 8 },
      { reps: 8, weightKg: 60, rpe: 7 },
    ],
  },
  'barbell-row': {
    targetReps: 10,
    restSeconds: 120,
    sets: [
      { reps: 10, weightKg: 50, rpe: 8 },
      { reps: 9, weightKg: 50, rpe: 8 },
      { reps: 8, weightKg: 50, rpe: 9 },
    ],
  },
  squat: {
    targetReps: 6,
    restSeconds: 150,
    sets: [
      { reps: 4, weightKg: 80, rpe: 9 },
      { reps: 4, weightKg: 80, rpe: 9 },
      { reps: 3, weightKg: 80, rpe: 10 },
      { reps: 4, weightKg: 80, rpe: 9 },
    ],
  },
  'shoulder-press': {
    targetReps: 10,
    restSeconds: 90,
    sets: [
      { reps: 10, weightKg: 30, rpe: 7 },
      { reps: 10, weightKg: 30, rpe: 7 },
      { reps: 10, weightKg: 30, rpe: 8 },
    ],
  },
  'bicep-curl': {
    targetReps: 12,
    restSeconds: 90,
    sets: [
      { reps: 12, weightKg: 14, rpe: 8 },
      { reps: 11, weightKg: 14, rpe: 8 },
      { reps: 10, weightKg: 14, rpe: 9 },
    ],
  },
};
