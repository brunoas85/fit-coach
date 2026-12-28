/**
 * Sobrecarga progresiva a partir del historial de sets de una sesión pasada.
 *
 * Mismo shape que la tabla `sets` del schema SQL (ver
 * supabase/migrations/20260707000001_init_schema.sql), reducido a los campos
 * relevantes para decidir la carga de la próxima sesión.
 */
export type SetHistoryEntry = {
  reps: number;
  weightKg: number;
  rpe?: number;
};

export type SuggestNextLoadOptions = {
  incrementKg?: number;
  /** Series previstas en el plan: si se hicieron menos, no se sube de peso. */
  plannedSets?: number;
};

export type SuggestNextLoadResult = {
  weightKg: number;
  rationale: string;
};

const DEFAULT_INCREMENT_KG = 2.5;
const RPE_CEILING_FOR_INCREMENT = 8;
/** Umbral para considerar un set "fallado": 2+ reps por debajo del objetivo. */
const FAILED_SET_REPS_GAP = 2;
const DELOAD_RATIO = 0.9;

function roundToNearestHalf(value: number): number {
  return Math.round(value * 2) / 2;
}

function metTarget(set: SetHistoryEntry, targetReps: number): boolean {
  return set.reps >= targetReps && (set.rpe === undefined || set.rpe <= RPE_CEILING_FOR_INCREMENT);
}

function failedTarget(set: SetHistoryEntry, targetReps: number): boolean {
  return set.reps <= targetReps - FAILED_SET_REPS_GAP;
}

export function suggestNextLoad(
  history: SetHistoryEntry[],
  targetReps: number,
  options?: SuggestNextLoadOptions
): SuggestNextLoadResult {
  if (history.length === 0) {
    return { weightKg: 0, rationale: 'Sin historial previo: arrancá con un peso conservador.' };
  }

  const incrementKg = options?.incrementKg ?? DEFAULT_INCREMENT_KG;
  const lastWeightKg = history[history.length - 1].weightKg;

  // Ejercicios sin carga (plancha, burpees): no tiene sentido sumar o bajar kilos.
  if (history.every((set) => set.weightKg === 0)) {
    return { weightKg: 0, rationale: 'Sin peso la última vez: progresá sumando repeticiones.' };
  }

  if (options?.plannedSets !== undefined && history.length < options.plannedSets) {
    return {
      weightKg: roundToNearestHalf(lastWeightKg),
      rationale: 'La última vez no hiciste todas las series: mismo peso.',
    };
  }

  const allMet = history.every((set) => metTarget(set, targetReps));
  if (allMet) {
    return {
      weightKg: roundToNearestHalf(lastWeightKg + incrementKg),
      rationale: 'Completaste todas las series objetivo: subís de peso.',
    };
  }

  const allFailed = history.every((set) => failedTarget(set, targetReps));
  if (allFailed) {
    return {
      weightKg: Math.max(0, roundToNearestHalf(lastWeightKg * DELOAD_RATIO)),
      rationale: 'Fallaste todas las series: bajamos el peso.',
    };
  }

  return {
    weightKg: roundToNearestHalf(lastWeightKg),
    rationale: 'No llegaste al objetivo: mismo peso.',
  };
}
