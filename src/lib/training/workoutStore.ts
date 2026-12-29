import type { GoalType } from '../database.types';
import { supabase } from '../supabase';
import type { SetHistoryEntry } from './progressiveOverload';

/**
 * Lectura y guardado de entrenamientos en Supabase (`workout_sessions` y `sets`).
 *
 * Los ids se generan en el cliente y se guarda con upsert + ignoreDuplicates:
 * así reintentar un guardado cuya respuesta se perdió no duplica la serie.
 */

/** Alcanza para cubrir una sesión completa del mismo ejercicio. */
const HISTORY_ROWS_PER_EXERCISE = 20;

export type SavedSet = {
  exerciseSlug: string;
  setNumber: number;
  reps: number;
  weightKg: number;
};

export type OpenSession = {
  id: string;
  startedAt: string;
  sets: SavedSet[];
};

export type TrainingData = {
  /** slug -> id de la tabla `exercises`. */
  exerciseIds: Map<string, string>;
  /** slug -> series de la última sesión en la que se hizo el ejercicio. */
  historyBySlug: Map<string, SetHistoryEntry[]>;
  /** Sesión de hoy con este objetivo que quedó sin terminar, para retomarla. */
  openSession: OpenSession | null;
};

export type NewSet = {
  id: string;
  exerciseId: string;
  setNumber: number;
  reps: number;
  weightKg: number;
  restSeconds: number;
  completedAt: string;
};

export type SessionRef = {
  id: string;
  userId: string;
  goal: GoalType;
  startedAt: string;
};

/** UUID v4. Hermes no trae crypto.randomUUID; no se usa con fines de seguridad. */
export function createId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    return (char === 'x' ? random : (random & 0x3) | 0x8).toString(16);
  });
}

async function fetchExerciseIds(slugs: string[]): Promise<Map<string, string>> {
  const { data, error } = await supabase.from('exercises').select('id, slug').in('slug', slugs);
  if (error) throw error;

  const ids = new Map(data.map((row) => [row.slug, row.id]));
  if (slugs.some((slug) => !ids.has(slug))) {
    throw new Error(
      'Faltan ejercicios en la base de datos. Ejecutá supabase/migrations/20261228000001_seed_exercises.sql en el SQL Editor de Supabase.'
    );
  }
  return ids;
}

async function fetchOpenSession(
  userId: string,
  goal: GoalType,
  slugById: Map<string, string>
): Promise<OpenSession | null> {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const { data: sessions, error } = await supabase
    .from('workout_sessions')
    .select('id, started_at')
    .eq('user_id', userId)
    .eq('goal', goal)
    .is('ended_at', null)
    .gte('started_at', startOfToday.toISOString())
    .order('started_at', { ascending: false })
    .limit(1);
  if (error) throw error;
  if (sessions.length === 0) return null;

  const { data: sets, error: setsError } = await supabase
    .from('sets')
    .select('exercise_id, set_number, reps, weight_kg')
    .eq('workout_session_id', sessions[0].id)
    .order('completed_at', { ascending: true });
  if (setsError) throw setsError;

  return {
    id: sessions[0].id,
    startedAt: sessions[0].started_at,
    sets: sets.flatMap((set) => {
      const exerciseSlug = slugById.get(set.exercise_id);
      return exerciseSlug
        ? [{ exerciseSlug, setNumber: set.set_number, reps: set.reps, weightKg: set.weight_kg ?? 0 }]
        : [];
    }),
  };
}

async function fetchLastSets(
  userId: string,
  exerciseId: string,
  excludeSessionId: string | null
): Promise<SetHistoryEntry[]> {
  let query = supabase
    .from('sets')
    .select('workout_session_id, reps, weight_kg, rpe')
    .eq('user_id', userId)
    .eq('exercise_id', exerciseId);
  if (excludeSessionId) {
    query = query.neq('workout_session_id', excludeSessionId);
  }
  const { data, error } = await query
    .order('completed_at', { ascending: false })
    .limit(HISTORY_ROWS_PER_EXERCISE);
  if (error) throw error;

  return data
    .filter((row) => row.workout_session_id === data[0].workout_session_id)
    .reverse()
    .map((row) => ({ reps: row.reps, weightKg: row.weight_kg ?? 0, rpe: row.rpe ?? undefined }));
}

export async function loadTrainingData(
  userId: string,
  goal: GoalType,
  slugs: string[]
): Promise<TrainingData> {
  const exerciseIds = await fetchExerciseIds(slugs);
  const slugById = new Map(Array.from(exerciseIds, ([slug, id]) => [id, slug]));
  const openSession = await fetchOpenSession(userId, goal, slugById);
  const histories = await Promise.all(
    slugs.map((slug) => fetchLastSets(userId, exerciseIds.get(slug)!, openSession?.id ?? null))
  );

  return {
    exerciseIds,
    openSession,
    historyBySlug: new Map(slugs.map((slug, index) => [slug, histories[index]])),
  };
}

export async function saveSet(session: SessionRef, set: NewSet): Promise<void> {
  // La sesión se crea recién con la primera serie, para no dejar sesiones vacías.
  const { error: sessionError } = await supabase.from('workout_sessions').upsert(
    { id: session.id, user_id: session.userId, goal: session.goal, started_at: session.startedAt },
    { onConflict: 'id', ignoreDuplicates: true }
  );
  if (sessionError) throw sessionError;

  const { error } = await supabase.from('sets').upsert(
    {
      id: set.id,
      workout_session_id: session.id,
      user_id: session.userId,
      exercise_id: set.exerciseId,
      set_number: set.setNumber,
      reps: set.reps,
      weight_kg: set.weightKg,
      rest_seconds: set.restSeconds,
      completed_at: set.completedAt,
    },
    { onConflict: 'id', ignoreDuplicates: true }
  );
  if (error) throw error;
}

export async function finishSession(session: SessionRef): Promise<void> {
  // Si el reloj del dispositivo se atrasó, no puede quedar antes del inicio.
  const endedAt = new Date(Math.max(Date.now(), Date.parse(session.startedAt))).toISOString();
  const { error } = await supabase
    .from('workout_sessions')
    .update({ ended_at: endedAt })
    .eq('id', session.id);
  if (error) throw error;
}

export type ActivitySession = {
  id: string;
  userId: string;
  startedAt: string;
  endedAt: string;
  /** Primera línea: actividad y sesión. Segunda: pasos hechos. */
  notes: string;
};

/** Entrenamientos por pasos (correr, nadar...): no tienen series, se guardan al terminar. */
export async function saveActivitySession(session: ActivitySession): Promise<void> {
  const { error } = await supabase.from('workout_sessions').upsert(
    {
      id: session.id,
      user_id: session.userId,
      started_at: session.startedAt,
      ended_at: session.endedAt,
      notes: session.notes,
    },
    { onConflict: 'id', ignoreDuplicates: true }
  );
  if (error) throw error;
}

export type HistoryExercise = {
  exerciseId: string;
  name: string;
  sets: { reps: number; weightKg: number }[];
};

export type HistorySession = {
  id: string;
  goal: GoalType | null;
  startedAt: string;
  endedAt: string | null;
  /** Solo en los entrenamientos por pasos (ver ActivitySession). */
  notes: string | null;
  exercises: HistoryExercise[];
};

export type HistoryPage = { sessions: HistorySession[]; hasMore: boolean };

export async function fetchHistory(
  userId: string,
  offset: number,
  pageSize: number
): Promise<HistoryPage> {
  const { data: rows, error } = await supabase
    .from('workout_sessions')
    .select('id, goal, started_at, ended_at, notes')
    .eq('user_id', userId)
    .order('started_at', { ascending: false })
    .range(offset, offset + pageSize); // una fila extra para saber si hay más
  if (error) throw error;

  const page = rows.slice(0, pageSize);
  if (page.length === 0) return { sessions: [], hasMore: false };

  const { data: sets, error: setsError } = await supabase
    .from('sets')
    .select('workout_session_id, exercise_id, reps, weight_kg')
    .in('workout_session_id', page.map((row) => row.id))
    .order('completed_at', { ascending: true });
  if (setsError) throw setsError;

  const exerciseIds = Array.from(new Set(sets.map((set) => set.exercise_id)));
  const { data: exercises, error: exercisesError } = await supabase
    .from('exercises')
    .select('id, name')
    .in('id', exerciseIds);
  if (exercisesError) throw exercisesError;
  const nameById = new Map(exercises.map((exercise) => [exercise.id, exercise.name]));

  const sessions = page.map((row): HistorySession => {
    const byExercise = new Map<string, HistoryExercise>();
    for (const set of sets) {
      if (set.workout_session_id !== row.id) continue;
      const entry = byExercise.get(set.exercise_id) ?? {
        exerciseId: set.exercise_id,
        name: nameById.get(set.exercise_id) ?? 'Ejercicio',
        sets: [],
      };
      entry.sets.push({ reps: set.reps, weightKg: set.weight_kg ?? 0 });
      byExercise.set(set.exercise_id, entry);
    }
    return {
      id: row.id,
      goal: row.goal,
      startedAt: row.started_at,
      endedAt: row.ended_at,
      notes: row.notes,
      exercises: Array.from(byExercise.values()),
    };
  });

  return { sessions, hasMore: rows.length > pageSize };
}
