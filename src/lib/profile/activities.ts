export type ActivityType = 'ciclismo' | 'crossfit' | 'gym' | 'natacion' | 'running' | 'trekking';

export type Activity = {
  label: string;
  /** Gasto de la actividad relativo al reposo, para estimar las calorías del día. */
  met: number;
  /** Mensaje al elegirla. */
  cheer: string;
  /** Se puede grabar el recorrido en la pestaña Ruta. */
  usesGps: boolean;
};

export const ACTIVITIES: Record<ActivityType, Activity> = {
  ciclismo: {
    label: 'Ciclismo',
    met: 7.5,
    cheer: '¡A pedalear! Revisá las gomas y llevá agua.',
    usesGps: true,
  },
  crossfit: {
    label: 'CrossFit',
    met: 8,
    cheer: '¡A darlo todo! Entrá en calor antes de cargar peso.',
    usesGps: false,
  },
  gym: {
    label: 'Gym',
    met: 5,
    cheer: '¡Vamos por esas series! La constancia es lo que suma.',
    usesGps: false,
  },
  natacion: {
    label: 'Natación',
    met: 6,
    cheer: '¡Al agua! El GPS solo sirve en aguas abiertas, con el teléfono fuera del agua.',
    usesGps: true,
  },
  running: {
    label: 'Running',
    met: 9,
    cheer: '¡A correr! Arrancá suave los primeros minutos.',
    usesGps: true,
  },
  trekking: {
    label: 'Trekking',
    met: 6,
    cheer: '¡A la montaña! Avisale a alguien por dónde vas a andar.',
    usesGps: true,
  },
};

export const ACTIVITY_ORDER: ActivityType[] = [
  'ciclismo',
  'crossfit',
  'gym',
  'natacion',
  'running',
  'trekking',
];
