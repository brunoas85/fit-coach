import { ACTIVITIES, type ActivityType } from '../profile/activities';
import type { MealType } from './NutritionDiaryContext';

export type BodyData = {
  sex: 'male' | 'female' | 'other';
  /** `AAAA-MM-DD` */
  birthDate: string;
  heightCm: number;
  weightKg: number;
};

export type Verdict = { tone: 'ok' | 'over' | 'under'; message: string };

/** Vida diaria sin contar el ejercicio. */
const DAILY_LIFE_FACTOR = 1.35;
/** Duración supuesta de la actividad del día. */
const ACTIVITY_HOURS = 1;
/** Las fórmulas de gasto calórico que usamos son para adultos. */
const ADULT_AGE = 18;

/** Qué parte de las calorías del día corresponde a cada comida (suma 1). */
const MEAL_SHARE: Record<MealType, number> = {
  desayuno: 0.2,
  almuerzo: 0.3,
  merienda: 0.12,
  cena: 0.3,
  snack: 0.08,
};

const MEAL_NAME: Record<MealType, string> = {
  desayuno: 'un desayuno',
  almuerzo: 'un almuerzo',
  merienda: 'una merienda',
  cena: 'una cena',
  snack: 'un snack',
};

export function ageOn(birthDate: string, today: Date): number {
  const [year, month, day] = birthDate.split('-').map(Number);
  const hadBirthday =
    today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() >= day);
  return today.getFullYear() - year - (hadBirthday ? 0 : 1);
}

/**
 * Calorías para mantener el peso: Mifflin-St Jeor más la actividad elegida.
 * Devuelve null para menores de 18, a quienes no les corresponde esta fórmula.
 */
export function dailyTarget(body: BodyData, activity: ActivityType | null, today: Date): number | null {
  const age = ageOn(body.birthDate, today);
  if (age < ADULT_AGE) return null;

  const sexOffset = { male: 5, female: -161, other: -78 }[body.sex];
  const resting = 10 * body.weightKg + 6.25 * body.heightCm - 5 * age + sexOffset;
  const exercise = activity ? (ACTIVITIES[activity].met - 1) * body.weightKg * ACTIVITY_HOURS : 0;
  return Math.round((resting * DAILY_LIFE_FACTOR + exercise) / 10) * 10;
}

/** Compara un plato con lo que corresponde a esa comida del día. */
export function judgeMeal(kcal: number, mealType: MealType, target: number): Verdict {
  const expected = target * MEAL_SHARE[mealType];
  const tolerance = Math.max(80, expected * 0.15);
  const difference = Math.round(kcal - expected);
  const meal = MEAL_NAME[mealType];

  if (Math.abs(difference) <= tolerance) {
    return { tone: 'ok', message: `¡Excelente! Es una cantidad justa para ${meal}. ¡Seguí así!` };
  }
  return difference > 0
    ? {
        tone: 'over',
        message: `Tiene ${difference} kcal de más para ${meal}. Podés compensar con algo más liviano en el resto del día.`,
      }
    : {
        tone: 'under',
        message: `Tiene ${-difference} kcal de menos para ${meal}. Sumale algo para llegar con energía.`,
      };
}

/** Compara todo lo comido en el día con la meta. */
export function judgeDay(kcal: number, target: number): Verdict {
  const difference = Math.round(kcal - target);
  if (Math.abs(difference) <= target * 0.05) {
    return { tone: 'ok', message: '¡Meta del día cumplida! Gran trabajo.' };
  }
  return difference > 0
    ? { tone: 'over', message: `Hoy llevás ${difference} kcal de más. Mañana es otro día: seguí con tu plan.` }
    : { tone: 'under', message: `Te faltan ${-difference} kcal para llegar a tu meta de hoy.` };
}

export function mealTypeForHour(hour: number): MealType {
  if (hour >= 5 && hour < 11) return 'desayuno';
  if (hour >= 11 && hour < 16) return 'almuerzo';
  if (hour >= 16 && hour < 20) return 'merienda';
  if (hour >= 20) return 'cena';
  return 'snack';
}
