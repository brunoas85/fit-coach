export type ActivityType = 'ciclismo' | 'crossfit' | 'gym' | 'natacion' | 'running' | 'trekking';

export type Activity = {
  label: string;
  /** Gasto de la actividad relativo al reposo, para estimar las calorías del día. */
  met: number;
  /** Mensaje al elegirla. */
  cheer: string;
  /** A qué pestaña lleva: registrar series o grabar el recorrido. */
  destination: 'Entrenamiento' | 'Recorrido';
};

export const ACTIVITIES: Record<ActivityType, Activity> = {
  ciclismo: {
    label: 'Ciclismo',
    met: 7.5,
    cheer: '¡A pedalear! Revisá las gomas y llevá agua.',
    destination: 'Recorrido',
  },
  crossfit: {
    label: 'CrossFit',
    met: 8,
    cheer: '¡A darlo todo! Entrá en calor antes de cargar peso.',
    destination: 'Entrenamiento',
  },
  gym: {
    label: 'Gym',
    met: 5,
    cheer: '¡Vamos por esas series! La constancia es lo que suma.',
    destination: 'Entrenamiento',
  },
  natacion: {
    label: 'Natación',
    met: 6,
    cheer: '¡Al agua! El GPS solo sirve en aguas abiertas, con el teléfono fuera del agua.',
    destination: 'Recorrido',
  },
  running: {
    label: 'Running',
    met: 9,
    cheer: '¡A correr! Arrancá suave los primeros minutos.',
    destination: 'Recorrido',
  },
  trekking: {
    label: 'Trekking',
    met: 6,
    cheer: '¡A la montaña! Avisale a alguien por dónde vas a andar.',
    destination: 'Recorrido',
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
