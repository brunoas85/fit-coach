/**
 * Rotación de ejercicios equivalentes, misma relación que `exercise_equivalents`
 * en el schema SQL (ver supabase/migrations/20260707000001_init_schema.sql),
 * tratada como una lista simétrica ya resuelta (primario + equivalentes).
 */
export type ExerciseRef = {
  id: string;
  slug: string;
  name: string;
};

export type ExerciseSlot = {
  primary: ExerciseRef;
  equivalents: ExerciseRef[];
};

export type PickExerciseForSessionResult = {
  exercise: ExerciseRef;
  rotated: boolean;
};

/** ISO 8601: semanas de lunes a domingo, semana 1 es la que contiene el primer jueves del año. */
export function getIsoWeekNumber(date: Date): number {
  const utcDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const isoWeekday = utcDate.getUTCDay() || 7;
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - isoWeekday);

  const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
  const daysSinceYearStart = (utcDate.getTime() - yearStart.getTime()) / 86400000;

  return Math.ceil((daysSinceYearStart + 1) / 7);
}

export function pickExerciseForSession(
  slot: ExerciseSlot,
  weekKey: number
): PickExerciseForSessionResult {
  const optionCount = slot.equivalents.length + 1;
  const index = ((weekKey % optionCount) + optionCount) % optionCount;

  if (index === 0) {
    return { exercise: slot.primary, rotated: false };
  }

  return { exercise: slot.equivalents[index - 1], rotated: true };
}
