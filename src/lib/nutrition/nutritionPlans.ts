/**
 * Planes nutricionales por objetivo, mismo criterio de datos estáticos que
 * src/lib/goals/goalProfiles.ts.
 */
import type { GoalType } from '../database.types';

export type NutritionPlan = {
  goal: GoalType;
  carbsPercent: number;
  proteinPercent: number;
  fatPercent: number;
  focus: string;
  exampleFoods: string[];
};

export const NUTRITION_PLANS: Record<GoalType, NutritionPlan> = {
  runner: {
    goal: 'runner',
    carbsPercent: 55,
    proteinPercent: 20,
    fatPercent: 25,
    focus: 'Energía sostenida para el trabajo aeróbico.',
    exampleFoods: ['Avena', 'Banana', 'Batata', 'Pasta integral', 'Pollo', 'Pescado'],
  },
  ciclista: {
    goal: 'ciclista',
    carbsPercent: 55,
    proteinPercent: 20,
    fatPercent: 25,
    focus: 'Energía sostenida para el trabajo aeróbico.',
    exampleFoods: ['Avena', 'Banana', 'Batata', 'Pasta integral', 'Pollo', 'Pescado'],
  },
  hipertrofia: {
    goal: 'hipertrofia',
    carbsPercent: 40,
    proteinPercent: 35,
    fatPercent: 25,
    focus: 'Aporte proteico para reparación y crecimiento muscular.',
    exampleFoods: ['Carnes magras', 'Huevo', 'Legumbres', 'Arroz', 'Avena'],
  },
  futbolista: {
    goal: 'futbolista',
    carbsPercent: 45,
    proteinPercent: 30,
    fatPercent: 25,
    focus: 'Energía explosiva y recuperación entre esfuerzos.',
    exampleFoods: ['Pasta', 'Frutas', 'Pollo', 'Pescado', 'Frutos secos'],
  },
  pruebas_combinadas: {
    goal: 'pruebas_combinadas',
    carbsPercent: 45,
    proteinPercent: 30,
    fatPercent: 25,
    focus: 'Ajustá la proporción según el bloque de entrenamiento (fuerza vs. fondo).',
    exampleFoods: ['Arroz', 'Quinoa', 'Carnes magras', 'Vegetales', 'Frutas'],
  },
};
