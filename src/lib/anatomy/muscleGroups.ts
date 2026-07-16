import type { GoalType } from '../database.types';
import { getExerciseDemo } from '../training/exerciseDemos';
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
        techniqueTip: getExerciseDemo(config.slug).summary,
      });
    }
  }

  return Array.from(families.values());
}
