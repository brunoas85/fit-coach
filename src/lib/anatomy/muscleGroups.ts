import type { GoalType } from '../database.types';
import { GOAL_EXERCISE_PLANS } from '../training/mockTrainingData';

export type MuscleGroupSlug =
  | 'pectoral'
  | 'dorsal'
  | 'hombro'
  | 'biceps'
  | 'triceps'
  | 'core'
  | 'lumbares'
  | 'cuadriceps'
  | 'isquiotibiales'
  | 'gluteos'
  | 'gemelos';

export type BodyView = 'front' | 'back';

export type MuscleGroupInfo = {
  slug: MuscleGroupSlug;
  name: string;
  region: string;
  view: BodyView;
  hotspot: { cx: number; cy: number; rx: number; ry: number };
};

export const MUSCLE_GROUPS: MuscleGroupInfo[] = [
  {
    slug: 'pectoral',
    name: 'Pectoral',
    region: 'tren_superior',
    view: 'front',
    hotspot: { cx: 100, cy: 95, rx: 28, ry: 20 },
  },
  {
    slug: 'hombro',
    name: 'Hombro',
    region: 'tren_superior',
    view: 'front',
    hotspot: { cx: 62, cy: 78, rx: 16, ry: 14 },
  },
  {
    slug: 'biceps',
    name: 'Bíceps',
    region: 'tren_superior',
    view: 'front',
    hotspot: { cx: 58, cy: 118, rx: 12, ry: 16 },
  },
  {
    slug: 'core',
    name: 'Core / Abdomen',
    region: 'core',
    view: 'front',
    hotspot: { cx: 100, cy: 150, rx: 22, ry: 24 },
  },
  {
    slug: 'cuadriceps',
    name: 'Cuádriceps',
    region: 'tren_inferior',
    view: 'front',
    hotspot: { cx: 90, cy: 235, rx: 18, ry: 35 },
  },
  {
    slug: 'dorsal',
    name: 'Dorsal',
    region: 'tren_superior',
    view: 'back',
    hotspot: { cx: 100, cy: 92, rx: 30, ry: 22 },
  },
  {
    slug: 'triceps',
    name: 'Tríceps',
    region: 'tren_superior',
    view: 'back',
    hotspot: { cx: 60, cy: 118, rx: 12, ry: 16 },
  },
  {
    slug: 'lumbares',
    name: 'Lumbares',
    region: 'core',
    view: 'back',
    hotspot: { cx: 100, cy: 158, rx: 20, ry: 16 },
  },
  {
    slug: 'gluteos',
    name: 'Glúteos',
    region: 'tren_inferior',
    view: 'back',
    hotspot: { cx: 100, cy: 195, rx: 24, ry: 16 },
  },
  {
    slug: 'isquiotibiales',
    name: 'Isquiotibiales',
    region: 'tren_inferior',
    view: 'back',
    hotspot: { cx: 90, cy: 250, rx: 18, ry: 32 },
  },
  {
    slug: 'gemelos',
    name: 'Gemelos',
    region: 'tren_inferior',
    view: 'back',
    hotspot: { cx: 90, cy: 330, rx: 14, ry: 26 },
  },
];

export const MUSCLE_GROUP_SLUGS_BY_LABEL: Record<string, MuscleGroupSlug[]> = {
  'Pecho / Tríceps': ['pectoral', 'triceps'],
  Espalda: ['dorsal'],
  'Cuádriceps / Glúteos': ['cuadriceps', 'gluteos'],
  Hombros: ['hombro'],
  Bíceps: ['biceps'],
  Core: ['core'],
  'Tren inferior': ['cuadriceps', 'gluteos'],
  'Glúteos / Isquiotibiales': ['gluteos', 'isquiotibiales'],
  'Gemelos / Tobillo': ['gemelos'],
  Cuádriceps: ['cuadriceps'],
  'Cadena posterior / Lumbares': ['isquiotibiales', 'lumbares'],
  'Lumbares / Core': ['lumbares', 'core'],
  'Tren inferior / Unilateral': ['cuadriceps', 'gluteos'],
  'Potencia / Pliometría': ['cuadriceps', 'gluteos'],
  'Unilateral / Estabilidad': ['isquiotibiales', 'gluteos'],
  'Core rotacional': ['core'],
  'Velocidad / Agilidad': ['cuadriceps', 'core'],
  'Cadena posterior': ['isquiotibiales', 'gluteos', 'lumbares'],
  'Fondo / Core': ['core', 'cuadriceps'],
};

function getMuscleGroupSlugsByLabel(label: string): MuscleGroupSlug[] {
  return MUSCLE_GROUP_SLUGS_BY_LABEL[label] ?? [];
}

const TECHNIQUE_TIP_FALLBACK =
  'Ejecutá el movimiento con control, sin comprometer la técnica por más peso o velocidad.';

export const TECHNIQUE_TIP_BY_SLOT_SLUG: Record<string, string> = {
  'bench-press':
    'Bajá la barra con control hasta rozar el pecho y evitá rebotarla para no perder tensión ni lastimar los hombros.',
  'barbell-row': 'Mantené la espalda neutra y tirá la barra hacia el abdomen sin usar impulso de cadera.',
  squat:
    'Bajá manteniendo el pecho erguido y las rodillas alineadas con la punta de los pies, sin que colapsen hacia adentro.',
  'shoulder-press': 'Empujá la carga hacia arriba sin arquear excesivamente la zona lumbar.',
  'bicep-curl': 'Mantené los codos pegados al torso y evitá balancear el cuerpo para levantar más peso.',
  plank: 'Mantené una línea recta entre hombros, cadera y tobillos sin dejar caer la pelvis.',
  'walking-lunge':
    'Dá un paso amplio y bajá hasta que ambas rodillas formen aproximadamente 90 grados, sin que la rodilla delantera se adelante demasiado a la punta del pie.',
  'glute-bridge': 'Apretá los glúteos en la parte alta del movimiento en vez de hiperextender la zona lumbar.',
  'bodyweight-squat': 'Sentá la cadera hacia atrás y abajo manteniendo los talones apoyados en todo momento.',
  'calf-raise': 'Subí hasta la punta de los pies con control y bajá completo para aprovechar el rango de movimiento.',
  'bulgarian-split-squat':
    'Apoyá el pie trasero elevado y bajá verticalmente controlando que la rodilla delantera no colapse hacia adentro.',
  'romanian-deadlift': 'Empujá la cadera hacia atrás manteniendo la espalda recta y la barra cerca de las piernas.',
  'leg-extension': 'Extendé la rodilla de forma controlada sin usar impulso ni bloquear bruscamente al final.',
  'lumbar-plank': 'Sostené la posición activando el core sin dejar que la zona lumbar se hunda.',
  'box-jump': 'Aterrizá con las rodillas ligeramente flexionadas para amortiguar el impacto, sin bloquearlas.',
  'single-leg-deadlift':
    'Mantené la cadera y los hombros cuadrados mientras bajás el torso, usando la pierna de apoyo para el equilibrio.',
  'russian-twist': 'Girá el torso desde el core y no solo desde los brazos para evitar cargar la zona lumbar.',
  'high-knee-skipping': 'Llevá la rodilla activamente hacia arriba manteniendo el torso erguido y el ritmo constante.',
  deadlift:
    'Mantené la barra pegada al cuerpo y la espalda neutra durante todo el levantamiento, empujando el piso con las piernas.',
  burpees: 'Apoyá las manos con firmeza antes de saltar hacia atrás para evitar que la zona lumbar se hunda.',
};

export type MuscleExerciseFamily = {
  slotSlug: string;
  muscleGroup: string;
  primaryName: string;
  equivalentNames: string[];
  techniqueTip: string;
};

export function getMuscleExerciseFamilies(muscleSlug: MuscleGroupSlug): MuscleExerciseFamily[] {
  const families = new Map<string, MuscleExerciseFamily>();

  const goals = Object.keys(GOAL_EXERCISE_PLANS) as GoalType[];
  for (const goal of goals) {
    for (const config of GOAL_EXERCISE_PLANS[goal]) {
      if (families.has(config.slug)) continue;

      const slugs = getMuscleGroupSlugsByLabel(config.muscleGroup);
      if (!slugs.includes(muscleSlug)) continue;

      families.set(config.slug, {
        slotSlug: config.slug,
        muscleGroup: config.muscleGroup,
        primaryName: config.slot.primary.name,
        equivalentNames: config.slot.equivalents.map((equivalent) => equivalent.name),
        techniqueTip: TECHNIQUE_TIP_BY_SLOT_SLUG[config.slug] ?? TECHNIQUE_TIP_FALLBACK,
      });
    }
  }

  return Array.from(families.values());
}
