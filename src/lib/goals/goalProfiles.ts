/**
 * Perfiles de objetivo, mismo shape que la tabla `goal_profiles` del schema SQL
 * (ver supabase/migrations/20260707000001_init_schema.sql), sembrados en
 * supabase/migrations/20260707000003_seed_reference_data.sql.
 */
import type { GoalType } from '../database.types';

export type GoalProfile = {
  goal: GoalType;
  displayName: string;
  focus: string;
  restSecondsMin: number;
  restSecondsMax: number;
  notes: string;
};

export const GOAL_ORDER: GoalType[] = [
  'runner',
  'hipertrofia',
  'ciclista',
  'futbolista',
  'pruebas_combinadas',
];

export const GOAL_PROFILES: Record<GoalType, GoalProfile> = {
  runner: {
    goal: 'runner',
    displayName: 'Runner',
    focus: 'Resistencia aeróbica, fuerza en el core y tren inferior.',
    restSecondsMin: 45,
    restSecondsMax: 90,
    notes: 'Prevención de lesiones de impacto.',
  },
  hipertrofia: {
    goal: 'hipertrofia',
    displayName: 'Hipertrofia',
    focus: 'Volumen de trabajo, tensión mecánica, fallos controlados.',
    restSecondsMin: 90,
    restSecondsMax: 180,
    notes: 'Tiempos de descanso óptimos (1.5 a 3 min).',
  },
  ciclista: {
    goal: 'ciclista',
    displayName: 'Ciclista',
    focus: 'Potencia en cuádriceps/glúteos, resistencia muscular.',
    restSecondsMin: 60,
    restSecondsMax: 120,
    notes: 'Trabajo de cadera y lumbares.',
  },
  futbolista: {
    goal: 'futbolista',
    displayName: 'Futbolista',
    focus: 'Potencia, velocidad, agilidad y cambios de ritmo.',
    restSecondsMin: 60,
    restSecondsMax: 150,
    notes: 'Trabajo pliométrico y fuerza unilateral.',
  },
  pruebas_combinadas: {
    goal: 'pruebas_combinadas',
    displayName: 'Pruebas Combinadas',
    focus: 'Periodización compleja (fuerza + fondo).',
    restSecondsMin: 60,
    restSecondsMax: 180,
    notes: 'Gestión estricta de la fatiga.',
  },
};

export function clampRestSecondsToGoal(seconds: number, profile: GoalProfile): number {
  return Math.min(Math.max(seconds, profile.restSecondsMin), profile.restSecondsMax);
}

export const DEFAULT_GOAL: GoalType = 'hipertrofia';
