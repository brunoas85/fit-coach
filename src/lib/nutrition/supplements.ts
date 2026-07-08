/**
 * Guía de suplementación, datos estáticos con el mismo criterio que
 * src/lib/goals/goalProfiles.ts.
 */
import type { GoalType } from '../database.types';

export type SupplementInfo = {
  slug: string;
  name: string;
  dosage: string;
  timing: string;
  description: string;
  relevantGoals: GoalType[];
};

export const SUPPLEMENTS: SupplementInfo[] = [
  {
    slug: 'creatine',
    name: 'Creatina monohidratada',
    dosage: '3-5g por día',
    timing: 'En cualquier momento del día, de forma constante (no depende del horario de entreno)',
    description:
      'Mejora la capacidad de esfuerzos cortos e intensos y favorece la recuperación entre series.',
    relevantGoals: ['hipertrofia', 'futbolista', 'pruebas_combinadas'],
  },
  {
    slug: 'whey-protein',
    name: 'Proteína whey',
    dosage: '20-30g',
    timing: 'Post-entreno o para completar el requerimiento proteico diario',
    description:
      'Fuente de proteína de rápida absorción para la reparación y crecimiento muscular.',
    relevantGoals: ['hipertrofia', 'futbolista', 'ciclista', 'runner', 'pruebas_combinadas'],
  },
  {
    slug: 'caffeine',
    name: 'Cafeína',
    dosage: '3-6mg por kg de peso corporal',
    timing: '30-60 minutos antes de entrenar',
    description:
      'Mejora el rendimiento, la percepción de esfuerzo y la concentración durante el entrenamiento.',
    relevantGoals: ['futbolista', 'runner', 'ciclista', 'pruebas_combinadas'],
  },
  {
    slug: 'electrolytes',
    name: 'Electrolitos',
    dosage: 'Según producto, diluido en agua',
    timing: 'Durante o después de sesiones largas de resistencia',
    description:
      'Repone sodio, potasio y magnesio perdidos por sudoración en esfuerzos prolongados.',
    relevantGoals: ['runner', 'ciclista', 'pruebas_combinadas'],
  },
  {
    slug: 'omega-3',
    name: 'Omega-3',
    dosage: '1-2g por día',
    timing: 'Con las comidas principales',
    description: 'Efecto antiinflamatorio que favorece la recuperación general del cuerpo.',
    relevantGoals: ['runner', 'hipertrofia', 'ciclista', 'futbolista', 'pruebas_combinadas'],
  },
];
