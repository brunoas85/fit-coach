import type { GoalType } from '../database.types';
import type { ExerciseRef, ExerciseSlot } from './exerciseRotation';
import type { SetHistoryEntry } from './progressiveOverload';

/**
 * Catálogo local + historial mock con la misma forma que `exercises` /
 * `exercise_equivalents` / `sets` del schema SQL (ver
 * supabase/migrations/20260707000001_init_schema.sql), un plan de 5 ejercicios
 * por cada perfil de objetivo (`GoalType`). Pensado para swapear por consultas
 * reales a Supabase sin tocar progressiveOverload.ts ni exerciseRotation.ts.
 */

export type LastSessionHistory = {
  targetReps: number;
  restSeconds: number;
  sets: SetHistoryEntry[];
};

export type ExerciseSlotConfig = {
  slug: string;
  muscleGroup: string;
  slot: ExerciseSlot;
  targetRepsPerSet: number[];
  history: LastSessionHistory;
};

function ref(slug: string, name: string): ExerciseRef {
  return { id: slug, slug, name };
}

export const GOAL_EXERCISE_PLANS: Record<GoalType, ExerciseSlotConfig[]> = {
  hipertrofia: [
    {
      slug: 'bench-press',
      muscleGroup: 'Pecho / Tríceps',
      slot: {
        primary: ref('bench-press', 'Press de banca'),
        equivalents: [
          ref('dumbbell-bench-press', 'Press con mancuernas'),
          ref('machine-chest-press', 'Press en máquina'),
        ],
      },
      targetRepsPerSet: [8, 8, 8, 8],
      history: {
        targetReps: 8,
        restSeconds: 120,
        sets: [
          { reps: 8, weightKg: 60, rpe: 7 },
          { reps: 8, weightKg: 60, rpe: 7 },
          { reps: 9, weightKg: 60, rpe: 8 },
          { reps: 8, weightKg: 60, rpe: 7 },
        ],
      },
    },
    {
      slug: 'barbell-row',
      muscleGroup: 'Espalda',
      slot: {
        primary: ref('barbell-row', 'Remo con barra'),
        equivalents: [ref('dumbbell-row', 'Remo con mancuerna')],
      },
      targetRepsPerSet: [10, 10, 10],
      history: {
        targetReps: 10,
        restSeconds: 120,
        sets: [
          { reps: 10, weightKg: 50, rpe: 8 },
          { reps: 9, weightKg: 50, rpe: 8 },
          { reps: 8, weightKg: 50, rpe: 9 },
        ],
      },
    },
    {
      slug: 'squat',
      muscleGroup: 'Cuádriceps / Glúteos',
      slot: {
        primary: ref('squat', 'Sentadilla'),
        equivalents: [ref('goblet-squat', 'Sentadilla goblet'), ref('leg-press', 'Prensa de piernas')],
      },
      targetRepsPerSet: [6, 6, 6, 6],
      history: {
        targetReps: 6,
        restSeconds: 150,
        sets: [
          { reps: 4, weightKg: 80, rpe: 9 },
          { reps: 4, weightKg: 80, rpe: 9 },
          { reps: 3, weightKg: 80, rpe: 10 },
          { reps: 4, weightKg: 80, rpe: 9 },
        ],
      },
    },
    {
      slug: 'shoulder-press',
      muscleGroup: 'Hombros',
      slot: {
        primary: ref('shoulder-press', 'Press militar'),
        equivalents: [ref('arnold-press', 'Press Arnold')],
      },
      targetRepsPerSet: [10, 10, 10],
      history: {
        targetReps: 10,
        restSeconds: 90,
        sets: [
          { reps: 10, weightKg: 30, rpe: 7 },
          { reps: 10, weightKg: 30, rpe: 7 },
          { reps: 10, weightKg: 30, rpe: 8 },
        ],
      },
    },
    {
      slug: 'bicep-curl',
      muscleGroup: 'Bíceps',
      slot: {
        primary: ref('bicep-curl', 'Curl de bíceps'),
        equivalents: [ref('dumbbell-curl', 'Curl con mancuernas'), ref('cable-curl', 'Curl en polea')],
      },
      targetRepsPerSet: [12, 12, 12],
      history: {
        targetReps: 12,
        restSeconds: 90,
        sets: [
          { reps: 12, weightKg: 14, rpe: 8 },
          { reps: 11, weightKg: 14, rpe: 8 },
          { reps: 10, weightKg: 14, rpe: 9 },
        ],
      },
    },
  ],

  runner: [
    {
      slug: 'plank',
      muscleGroup: 'Core',
      slot: {
        primary: ref('plank', 'Plancha'),
        equivalents: [ref('side-plank', 'Plancha lateral'), ref('ab-wheel-rollout', 'Rueda abdominal')],
      },
      targetRepsPerSet: [45, 45, 45],
      history: {
        targetReps: 45,
        restSeconds: 45,
        sets: [
          { reps: 40, weightKg: 0, rpe: 9 },
          { reps: 38, weightKg: 0, rpe: 9 },
          { reps: 35, weightKg: 0, rpe: 10 },
        ],
      },
    },
    {
      slug: 'walking-lunge',
      muscleGroup: 'Tren inferior',
      slot: {
        primary: ref('walking-lunge', 'Zancadas'),
        equivalents: [ref('jump-lunge', 'Zancada con salto'), ref('step-up', 'Step-up')],
      },
      targetRepsPerSet: [12, 12, 12],
      history: {
        targetReps: 12,
        restSeconds: 75,
        sets: [
          { reps: 12, weightKg: 12, rpe: 7 },
          { reps: 12, weightKg: 12, rpe: 7 },
          { reps: 13, weightKg: 12, rpe: 7 },
        ],
      },
    },
    {
      slug: 'glute-bridge',
      muscleGroup: 'Glúteos / Isquiotibiales',
      slot: {
        primary: ref('glute-bridge', 'Puente de glúteo'),
        equivalents: [
          ref('single-leg-rdl', 'Peso muerto rumano a una pierna'),
          ref('hip-thrust', 'Hip thrust'),
        ],
      },
      targetRepsPerSet: [15, 15, 15],
      history: {
        targetReps: 15,
        restSeconds: 60,
        sets: [
          { reps: 15, weightKg: 15, rpe: 7 },
          { reps: 14, weightKg: 15, rpe: 8 },
          { reps: 13, weightKg: 15, rpe: 8 },
        ],
      },
    },
    {
      slug: 'bodyweight-squat',
      muscleGroup: 'Cuádriceps / Glúteos',
      slot: {
        primary: ref('bodyweight-squat', 'Sentadilla'),
        equivalents: [
          ref('bulgarian-split-squat', 'Sentadilla búlgara'),
          ref('leg-press', 'Prensa de piernas'),
        ],
      },
      targetRepsPerSet: [20, 20, 20],
      history: {
        targetReps: 20,
        restSeconds: 60,
        sets: [
          { reps: 20, weightKg: 0, rpe: 6 },
          { reps: 20, weightKg: 0, rpe: 6 },
          { reps: 21, weightKg: 0, rpe: 7 },
        ],
      },
    },
    {
      slug: 'calf-raise',
      muscleGroup: 'Gemelos / Tobillo',
      slot: {
        primary: ref('calf-raise', 'Elevación de talones'),
        equivalents: [
          ref('single-leg-calf-raise', 'Elevación de talones a una pierna'),
          ref('short-jump-rope', 'Saltos de cuerda cortos'),
        ],
      },
      targetRepsPerSet: [15, 15, 15],
      history: {
        targetReps: 15,
        restSeconds: 45,
        sets: [
          { reps: 10, weightKg: 20, rpe: 9 },
          { reps: 9, weightKg: 20, rpe: 9 },
          { reps: 8, weightKg: 20, rpe: 10 },
        ],
      },
    },
  ],

  ciclista: [
    {
      slug: 'squat',
      muscleGroup: 'Cuádriceps',
      slot: {
        primary: ref('squat', 'Sentadilla'),
        equivalents: [ref('front-squat', 'Sentadilla frontal'), ref('leg-press', 'Prensa de piernas')],
      },
      targetRepsPerSet: [8, 8, 8, 8],
      history: {
        targetReps: 8,
        restSeconds: 150,
        sets: [
          { reps: 8, weightKg: 90, rpe: 8 },
          { reps: 8, weightKg: 90, rpe: 8 },
          { reps: 7, weightKg: 90, rpe: 9 },
          { reps: 8, weightKg: 90, rpe: 8 },
        ],
      },
    },
    {
      slug: 'bulgarian-split-squat',
      muscleGroup: 'Cuádriceps / Glúteos',
      slot: {
        primary: ref('bulgarian-split-squat', 'Zancada búlgara'),
        equivalents: [
          ref('weighted-step-up', 'Step-up con peso'),
          ref('walking-lunge', 'Zancada caminando'),
        ],
      },
      targetRepsPerSet: [10, 10, 10],
      history: {
        targetReps: 10,
        restSeconds: 90,
        sets: [
          { reps: 10, weightKg: 16, rpe: 7 },
          { reps: 10, weightKg: 16, rpe: 7 },
          { reps: 11, weightKg: 16, rpe: 7 },
        ],
      },
    },
    {
      slug: 'romanian-deadlift',
      muscleGroup: 'Cadena posterior / Lumbares',
      slot: {
        primary: ref('romanian-deadlift', 'Peso muerto rumano'),
        equivalents: [ref('hip-thrust', 'Hip thrust'), ref('good-morning', 'Buenos días')],
      },
      targetRepsPerSet: [8, 8, 8],
      history: {
        targetReps: 8,
        restSeconds: 120,
        sets: [
          { reps: 6, weightKg: 70, rpe: 9 },
          { reps: 5, weightKg: 70, rpe: 9 },
          { reps: 5, weightKg: 70, rpe: 10 },
        ],
      },
    },
    {
      slug: 'leg-extension',
      muscleGroup: 'Cuádriceps',
      slot: {
        primary: ref('leg-extension', 'Extensión de cuádriceps'),
        equivalents: [
          ref('sissy-squat', 'Sentadilla sissy'),
          ref('single-leg-press', 'Prensa unilateral'),
        ],
      },
      targetRepsPerSet: [12, 12, 12],
      history: {
        targetReps: 12,
        restSeconds: 75,
        sets: [
          { reps: 12, weightKg: 45, rpe: 7 },
          { reps: 11, weightKg: 45, rpe: 8 },
          { reps: 10, weightKg: 45, rpe: 9 },
        ],
      },
    },
    {
      slug: 'lumbar-plank',
      muscleGroup: 'Lumbares / Core',
      slot: {
        primary: ref('lumbar-plank', 'Plancha lumbar'),
        equivalents: [ref('superman', 'Superman'), ref('bird-dog', 'Pájaro-perro')],
      },
      targetRepsPerSet: [12, 12, 12],
      history: {
        targetReps: 12,
        restSeconds: 45,
        sets: [
          { reps: 12, weightKg: 0, rpe: 6 },
          { reps: 12, weightKg: 0, rpe: 6 },
          { reps: 13, weightKg: 0, rpe: 7 },
        ],
      },
    },
  ],

  futbolista: [
    {
      slug: 'bulgarian-split-squat',
      muscleGroup: 'Tren inferior / Unilateral',
      slot: {
        primary: ref('bulgarian-split-squat', 'Sentadilla búlgara'),
        equivalents: [
          ref('jump-lunge', 'Zancada con salto'),
          ref('jump-step-up', 'Step-up con salto'),
        ],
      },
      targetRepsPerSet: [10, 10, 10],
      history: {
        targetReps: 10,
        restSeconds: 90,
        sets: [
          { reps: 10, weightKg: 14, rpe: 8 },
          { reps: 9, weightKg: 14, rpe: 9 },
          { reps: 8, weightKg: 14, rpe: 9 },
        ],
      },
    },
    {
      slug: 'box-jump',
      muscleGroup: 'Potencia / Pliometría',
      slot: {
        primary: ref('box-jump', 'Salto al cajón'),
        equivalents: [ref('depth-jump', 'Salto en profundidad'), ref('lateral-jump', 'Saltos laterales')],
      },
      targetRepsPerSet: [8, 8, 8],
      history: {
        targetReps: 8,
        restSeconds: 120,
        sets: [
          { reps: 8, weightKg: 0, rpe: 7 },
          { reps: 8, weightKg: 0, rpe: 7 },
          { reps: 9, weightKg: 0, rpe: 8 },
        ],
      },
    },
    {
      slug: 'single-leg-deadlift',
      muscleGroup: 'Unilateral / Estabilidad',
      slot: {
        primary: ref('single-leg-deadlift', 'Peso muerto a una pierna'),
        equivalents: [
          ref('single-leg-hip-thrust', 'Hip thrust a una pierna'),
          ref('single-leg-glute-bridge', 'Puente de glúteo a una pierna'),
        ],
      },
      targetRepsPerSet: [10, 10, 10],
      history: {
        targetReps: 10,
        restSeconds: 90,
        sets: [
          { reps: 8, weightKg: 12, rpe: 9 },
          { reps: 7, weightKg: 12, rpe: 9 },
          { reps: 7, weightKg: 12, rpe: 10 },
        ],
      },
    },
    {
      slug: 'russian-twist',
      muscleGroup: 'Core rotacional',
      slot: {
        primary: ref('russian-twist', 'Giro ruso'),
        equivalents: [
          ref('cable-woodchopper', 'Leñador con polea'),
          ref('plank-shoulder-tap', 'Plancha con toque de hombro'),
        ],
      },
      targetRepsPerSet: [20, 20, 20],
      history: {
        targetReps: 20,
        restSeconds: 60,
        sets: [
          { reps: 20, weightKg: 8, rpe: 7 },
          { reps: 18, weightKg: 8, rpe: 8 },
          { reps: 17, weightKg: 8, rpe: 9 },
        ],
      },
    },
    {
      slug: 'high-knee-skipping',
      muscleGroup: 'Velocidad / Agilidad',
      slot: {
        primary: ref('high-knee-skipping', 'Skipping'),
        equivalents: [ref('agility-ladder', 'Escalera de agilidad'), ref('burpees', 'Burpees')],
      },
      targetRepsPerSet: [30, 30, 30],
      history: {
        targetReps: 30,
        restSeconds: 90,
        sets: [
          { reps: 24, weightKg: 0, rpe: 9 },
          { reps: 22, weightKg: 0, rpe: 9 },
          { reps: 20, weightKg: 0, rpe: 10 },
        ],
      },
    },
  ],

  pruebas_combinadas: [
    {
      slug: 'squat',
      muscleGroup: 'Cuádriceps / Glúteos',
      slot: {
        primary: ref('squat', 'Sentadilla'),
        equivalents: [ref('front-squat', 'Sentadilla frontal'), ref('leg-press', 'Prensa de piernas')],
      },
      targetRepsPerSet: [5, 5, 5, 5],
      history: {
        targetReps: 5,
        restSeconds: 180,
        sets: [
          { reps: 5, weightKg: 100, rpe: 8 },
          { reps: 5, weightKg: 100, rpe: 8 },
          { reps: 5, weightKg: 100, rpe: 8 },
          { reps: 5, weightKg: 100, rpe: 8 },
        ],
      },
    },
    {
      slug: 'bench-press',
      muscleGroup: 'Pecho / Tríceps',
      slot: {
        primary: ref('bench-press', 'Press de banca'),
        equivalents: [
          ref('dumbbell-bench-press', 'Press con mancuernas'),
          ref('machine-chest-press', 'Press en máquina'),
        ],
      },
      targetRepsPerSet: [6, 6, 6],
      history: {
        targetReps: 6,
        restSeconds: 150,
        sets: [
          { reps: 6, weightKg: 70, rpe: 8 },
          { reps: 5, weightKg: 70, rpe: 9 },
          { reps: 5, weightKg: 70, rpe: 9 },
        ],
      },
    },
    {
      slug: 'deadlift',
      muscleGroup: 'Cadena posterior',
      slot: {
        primary: ref('deadlift', 'Peso muerto'),
        equivalents: [
          ref('romanian-deadlift', 'Peso muerto rumano'),
          ref('hip-thrust', 'Hip thrust'),
        ],
      },
      targetRepsPerSet: [5, 5, 5],
      history: {
        targetReps: 5,
        restSeconds: 180,
        sets: [
          { reps: 3, weightKg: 120, rpe: 9 },
          { reps: 3, weightKg: 120, rpe: 10 },
          { reps: 2, weightKg: 120, rpe: 10 },
        ],
      },
    },
    {
      slug: 'barbell-row',
      muscleGroup: 'Espalda',
      slot: {
        primary: ref('barbell-row', 'Remo con barra'),
        equivalents: [ref('dumbbell-row', 'Remo con mancuerna'), ref('machine-row', 'Remo en máquina')],
      },
      targetRepsPerSet: [8, 8, 8],
      history: {
        targetReps: 8,
        restSeconds: 120,
        sets: [
          { reps: 8, weightKg: 60, rpe: 7 },
          { reps: 8, weightKg: 60, rpe: 7 },
          { reps: 9, weightKg: 60, rpe: 7 },
        ],
      },
    },
    {
      slug: 'burpees',
      muscleGroup: 'Fondo / Core',
      slot: {
        primary: ref('burpees', 'Burpees'),
        equivalents: [
          ref('mountain-climbers', 'Mountain climbers'),
          ref('agility-ladder', 'Escalera de agilidad'),
        ],
      },
      targetRepsPerSet: [15, 15, 15],
      history: {
        targetReps: 15,
        restSeconds: 60,
        sets: [
          { reps: 15, weightKg: 0, rpe: 8 },
          { reps: 13, weightKg: 0, rpe: 9 },
          { reps: 12, weightKg: 0, rpe: 9 },
        ],
      },
    },
  ],
};
