import type { GoalType } from '../database.types';
import type { ExerciseRef, ExerciseSlot } from './exerciseRotation';

/**
 * Catálogo local: un plan de 5 ejercicios por cada perfil de objetivo
 * (`GoalType`). El historial de series es real y sale de Supabase (ver
 * workoutStore.ts). Si se agrega un ejercicio acá, hay que agregarlo también a
 * la tabla `exercises` con una migración nueva (ver
 * supabase/migrations/20261228000001_seed_exercises.sql).
 */

export type ExerciseSlotConfig = {
  slug: string;
  muscleGroup: string;
  slot: ExerciseSlot;
  targetRepsPerSet: number[];
  restSeconds: number;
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
      restSeconds: 120,
    },
    {
      slug: 'barbell-row',
      muscleGroup: 'Espalda',
      slot: {
        primary: ref('barbell-row', 'Remo con barra'),
        equivalents: [ref('dumbbell-row', 'Remo con mancuerna')],
      },
      targetRepsPerSet: [10, 10, 10],
      restSeconds: 120,
    },
    {
      slug: 'squat',
      muscleGroup: 'Cuádriceps / Glúteos',
      slot: {
        primary: ref('squat', 'Sentadilla'),
        equivalents: [ref('goblet-squat', 'Sentadilla goblet'), ref('leg-press', 'Prensa de piernas')],
      },
      targetRepsPerSet: [6, 6, 6, 6],
      restSeconds: 150,
    },
    {
      slug: 'shoulder-press',
      muscleGroup: 'Hombros',
      slot: {
        primary: ref('shoulder-press', 'Press militar'),
        equivalents: [ref('arnold-press', 'Press Arnold')],
      },
      targetRepsPerSet: [10, 10, 10],
      restSeconds: 90,
    },
    {
      slug: 'bicep-curl',
      muscleGroup: 'Bíceps',
      slot: {
        primary: ref('bicep-curl', 'Curl de bíceps'),
        equivalents: [ref('dumbbell-curl', 'Curl con mancuernas'), ref('cable-curl', 'Curl en polea')],
      },
      targetRepsPerSet: [12, 12, 12],
      restSeconds: 90,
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
      restSeconds: 45,
    },
    {
      slug: 'walking-lunge',
      muscleGroup: 'Tren inferior',
      slot: {
        primary: ref('walking-lunge', 'Zancadas'),
        equivalents: [ref('jump-lunge', 'Zancada con salto'), ref('step-up', 'Step-up')],
      },
      targetRepsPerSet: [12, 12, 12],
      restSeconds: 75,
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
      restSeconds: 60,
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
      restSeconds: 60,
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
      restSeconds: 45,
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
      restSeconds: 150,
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
      restSeconds: 90,
    },
    {
      slug: 'romanian-deadlift',
      muscleGroup: 'Cadena posterior / Lumbares',
      slot: {
        primary: ref('romanian-deadlift', 'Peso muerto rumano'),
        equivalents: [ref('hip-thrust', 'Hip thrust'), ref('good-morning', 'Buenos días')],
      },
      targetRepsPerSet: [8, 8, 8],
      restSeconds: 120,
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
      restSeconds: 75,
    },
    {
      slug: 'lumbar-plank',
      muscleGroup: 'Lumbares / Core',
      slot: {
        primary: ref('lumbar-plank', 'Plancha lumbar'),
        equivalents: [ref('superman', 'Superman'), ref('bird-dog', 'Pájaro-perro')],
      },
      targetRepsPerSet: [12, 12, 12],
      restSeconds: 45,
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
      restSeconds: 90,
    },
    {
      slug: 'box-jump',
      muscleGroup: 'Potencia / Pliometría',
      slot: {
        primary: ref('box-jump', 'Salto al cajón'),
        equivalents: [ref('depth-jump', 'Salto en profundidad'), ref('lateral-jump', 'Saltos laterales')],
      },
      targetRepsPerSet: [8, 8, 8],
      restSeconds: 120,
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
      restSeconds: 90,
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
      restSeconds: 60,
    },
    {
      slug: 'high-knee-skipping',
      muscleGroup: 'Velocidad / Agilidad',
      slot: {
        primary: ref('high-knee-skipping', 'Skipping'),
        equivalents: [ref('agility-ladder', 'Escalera de agilidad'), ref('burpees', 'Burpees')],
      },
      targetRepsPerSet: [30, 30, 30],
      restSeconds: 90,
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
      restSeconds: 180,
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
      restSeconds: 150,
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
      restSeconds: 180,
    },
    {
      slug: 'barbell-row',
      muscleGroup: 'Espalda',
      slot: {
        primary: ref('barbell-row', 'Remo con barra'),
        equivalents: [ref('dumbbell-row', 'Remo con mancuerna'), ref('machine-row', 'Remo en máquina')],
      },
      targetRepsPerSet: [8, 8, 8],
      restSeconds: 120,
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
      restSeconds: 60,
    },
  ],
};
