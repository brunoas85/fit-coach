import type { ActivityType } from '../profile/activities';

/** Gym no está acá: usa la rutina de series y pesos del objetivo elegido. */
export type GuidedActivity = Exclude<ActivityType, 'gym'>;

export type WorkoutStep = {
  label: string;
  /** Sin duración, el paso se termina a mano (ej. metros de nado). */
  seconds?: number;
  detail?: string;
};

export type WorkoutBlock = { title: string; rounds?: number; steps: WorkoutStep[] };

export type ActivityWorkout = {
  id: string;
  title: string;
  summary: string;
  /** Duración total aproximada. */
  minutes: number;
  blocks: WorkoutBlock[];
};

/** Un paso del entrenamiento ya desplegado, con las vueltas repetidas. */
export type WorkoutPhase = WorkoutStep & { block: string };

const min = (minutes: number) => minutes * 60;

export const ACTIVITY_WORKOUTS: Record<GuidedActivity, ActivityWorkout[]> = {
  running: [
    {
      id: 'running-intervalos',
      title: 'Intervalos',
      summary: 'Para ganar velocidad: tramos rápidos con recuperación al trote.',
      minutes: 38,
      blocks: [
        {
          title: 'Entrada en calor',
          steps: [{ label: 'Trote suave', seconds: min(10), detail: 'Tenés que poder hablar sin agitarte.' }],
        },
        {
          title: 'Intervalos',
          rounds: 6,
          steps: [
            { label: 'Rápido', seconds: min(1), detail: 'Fuerte pero parejo, sin ir al máximo.' },
            { label: 'Recuperación', seconds: min(2), detail: 'Trote muy suave o caminata.' },
          ],
        },
        {
          title: 'Vuelta a la calma',
          steps: [{ label: 'Trote suave y caminata', seconds: min(10), detail: 'Bajá el ritmo de a poco.' }],
        },
      ],
    },
    {
      id: 'running-fondo',
      title: 'Fondo suave',
      summary: 'Para ganar resistencia: ritmo cómodo y constante.',
      minutes: 45,
      blocks: [
        { title: 'Entrada en calor', steps: [{ label: 'Caminata rápida', seconds: min(5) }] },
        {
          title: 'Fondo',
          steps: [
            {
              label: 'Trote cómodo',
              seconds: min(35),
              detail: 'Si no podés hablar en frases completas, aflojá. También podés intercalar caminata.',
            },
          ],
        },
        { title: 'Vuelta a la calma', steps: [{ label: 'Caminata', seconds: min(5) }] },
      ],
    },
    {
      id: 'running-ritmo',
      title: 'Ritmo sostenido',
      summary: 'Para aguantar más tiempo a buen ritmo.',
      minutes: 40,
      blocks: [
        { title: 'Entrada en calor', steps: [{ label: 'Trote suave', seconds: min(10) }] },
        {
          title: 'Ritmo',
          rounds: 2,
          steps: [
            { label: 'Ritmo exigente', seconds: min(8), detail: 'Solo te salen frases cortas.' },
            { label: 'Trote muy suave', seconds: min(2) },
          ],
        },
        { title: 'Vuelta a la calma', steps: [{ label: 'Trote suave y caminata', seconds: min(10) }] },
      ],
    },
  ],

  ciclismo: [
    {
      id: 'ciclismo-intervalos',
      title: 'Intervalos',
      summary: 'Para ganar potencia: esfuerzos fuertes con recuperación.',
      minutes: 50,
      blocks: [
        {
          title: 'Entrada en calor',
          steps: [{ label: 'Pedaleo suave', seconds: min(12), detail: 'Cambio liviano y cadencia ágil.' }],
        },
        {
          title: 'Intervalos',
          rounds: 4,
          steps: [
            { label: 'Fuerte', seconds: min(4), detail: 'Parejo y exigente. Hacelo en un tramo seguro.' },
            { label: 'Recuperación', seconds: min(3), detail: 'Pedaleo liviano.' },
          ],
        },
        { title: 'Vuelta a la calma', steps: [{ label: 'Pedaleo suave', seconds: min(10) }] },
      ],
    },
    {
      id: 'ciclismo-fondo',
      title: 'Fondo',
      summary: 'Para ganar resistencia: mucho rato a ritmo cómodo.',
      minutes: 80,
      blocks: [
        { title: 'Entrada en calor', steps: [{ label: 'Pedaleo suave', seconds: min(10) }] },
        {
          title: 'Fondo',
          steps: [
            {
              label: 'Ritmo cómodo',
              seconds: min(60),
              detail: 'Tenés que poder conversar. Tomá agua cada 15 minutos.',
            },
          ],
        },
        { title: 'Vuelta a la calma', steps: [{ label: 'Pedaleo suave', seconds: min(10) }] },
      ],
    },
    {
      id: 'ciclismo-cuestas',
      title: 'Cuestas',
      summary: 'Para ganar fuerza en las piernas, en una subida o con un cambio pesado.',
      minutes: 50,
      blocks: [
        { title: 'Entrada en calor', steps: [{ label: 'Pedaleo suave', seconds: min(15) }] },
        {
          title: 'Subidas',
          rounds: 5,
          steps: [
            { label: 'Subida sentado', seconds: min(2), detail: 'Cadencia lenta y espalda quieta.' },
            { label: 'Bajada suave', seconds: min(3), detail: 'Recuperá y controlá la velocidad.' },
          ],
        },
        { title: 'Vuelta a la calma', steps: [{ label: 'Pedaleo suave', seconds: min(10) }] },
      ],
    },
  ],

  natacion: [
    {
      id: 'natacion-tecnica',
      title: 'Técnica',
      summary: '900 metros para nadar mejor, sin apuro.',
      minutes: 35,
      blocks: [
        { title: 'Entrada en calor', steps: [{ label: '200 m suaves', detail: 'Estilo libre o el que prefieras.' }] },
        {
          title: 'Técnica',
          rounds: 4,
          steps: [
            { label: '50 m de patada', detail: 'Con tabla. Descansá 20 segundos.' },
            { label: '50 m de brazada', detail: 'Brazada larga, un brazo por vez. Descansá 20 segundos.' },
          ],
        },
        { title: 'Nado completo', steps: [{ label: '200 m a ritmo cómodo', detail: 'Aplicá lo que practicaste.' }] },
        { title: 'Vuelta a la calma', steps: [{ label: '100 m muy suaves' }] },
      ],
    },
    {
      id: 'natacion-series',
      title: 'Series cortas',
      summary: '1000 metros para ganar velocidad.',
      minutes: 35,
      blocks: [
        { title: 'Entrada en calor', steps: [{ label: '200 m suaves' }] },
        {
          title: 'Series',
          rounds: 12,
          steps: [{ label: '50 m rápidos', detail: 'Todas al mismo ritmo. Descansá 30 segundos.' }],
        },
        { title: 'Vuelta a la calma', steps: [{ label: '200 m muy suaves' }] },
      ],
    },
    {
      id: 'natacion-resistencia',
      title: 'Resistencia',
      summary: '1200 metros a ritmo parejo.',
      minutes: 40,
      blocks: [
        { title: 'Entrada en calor', steps: [{ label: '200 m suaves' }] },
        {
          title: 'Fondo',
          rounds: 4,
          steps: [{ label: '200 m parejos', detail: 'Ritmo medio. Descansá 40 segundos.' }],
        },
        { title: 'Vuelta a la calma', steps: [{ label: '200 m muy suaves' }] },
      ],
    },
  ],

  trekking: [
    {
      id: 'trekking-ritmo',
      title: 'Caminata a ritmo',
      summary: 'Una hora de sendero a paso constante.',
      minutes: 65,
      blocks: [
        {
          title: 'Entrada en calor',
          steps: [{ label: 'Paso tranquilo', seconds: min(10), detail: 'Ajustá la mochila y los cordones.' }],
        },
        {
          title: 'Sendero',
          rounds: 2,
          steps: [
            { label: 'Paso firme', seconds: min(20), detail: 'Respiración controlada, pasos cortos al subir.' },
            { label: 'Pausa corta', seconds: min(3), detail: 'Agua y algo para comer si hace falta.' },
          ],
        },
        { title: 'Cierre', steps: [{ label: 'Paso tranquilo', seconds: min(9), detail: 'Estirá al terminar.' }] },
      ],
    },
    {
      id: 'trekking-desnivel',
      title: 'Subidas',
      summary: 'Para acostumbrar las piernas al desnivel.',
      minutes: 60,
      blocks: [
        { title: 'Entrada en calor', steps: [{ label: 'Terreno llano', seconds: min(10) }] },
        {
          title: 'Desnivel',
          rounds: 5,
          steps: [
            { label: 'Subida', seconds: min(5), detail: 'Pasos cortos, apoyando todo el pie.' },
            { label: 'Bajada', seconds: min(3), detail: 'Rodillas flojas y sin apuro.' },
          ],
        },
        { title: 'Cierre', steps: [{ label: 'Terreno llano', seconds: min(10) }] },
      ],
    },
    {
      id: 'trekking-larga',
      title: 'Salida larga',
      summary: 'Para una excursión de unas tres horas.',
      minutes: 180,
      blocks: [
        {
          title: 'Antes de salir',
          steps: [
            {
              label: 'Revisá el equipo',
              detail: 'Agua, abrigo, comida, linterna y mapa. Mirá el pronóstico y avisá por dónde vas.',
            },
          ],
        },
        {
          title: 'Marcha',
          rounds: 3,
          steps: [
            { label: 'Caminata', seconds: min(50), detail: 'Un ritmo que puedas sostener todo el día.' },
            { label: 'Descanso', seconds: min(10), detail: 'Tomá agua, comé algo y abrigate.' },
          ],
        },
      ],
    },
  ],

  crossfit: [
    {
      id: 'crossfit-amrap',
      title: 'AMRAP 12',
      summary: 'Todas las vueltas que puedas en 12 minutos.',
      minutes: 25,
      blocks: [
        {
          title: 'Entrada en calor',
          rounds: 2,
          steps: [
            { label: 'Soga o trote en el lugar', seconds: min(2) },
            { label: 'Movilidad', seconds: min(2), detail: 'Círculos de brazos, cadera y tobillos.' },
          ],
        },
        {
          title: 'AMRAP',
          steps: [
            {
              label: '12 minutos sin parar',
              seconds: min(12),
              detail: '5 flexiones, 10 sentadillas y 15 abdominales. Contá tus vueltas.',
            },
          ],
        },
        { title: 'Vuelta a la calma', steps: [{ label: 'Caminata y estiramiento', seconds: min(5) }] },
      ],
    },
    {
      id: 'crossfit-emom',
      title: 'EMOM 15',
      summary: 'Un ejercicio al empezar cada minuto; descansás lo que sobre.',
      minutes: 26,
      blocks: [
        { title: 'Entrada en calor', steps: [{ label: 'Trote y movilidad', seconds: min(6) }] },
        {
          title: 'EMOM',
          rounds: 5,
          steps: [
            { label: '12 kettlebell swings', seconds: 60, detail: 'Sin pesa: 15 puentes de glúteo.' },
            { label: '8 burpees', seconds: 60, detail: 'Más fácil: sin el salto final.' },
            { label: '12 zancadas', seconds: 60, detail: '6 por pierna, rodilla cerca del piso.' },
          ],
        },
        { title: 'Vuelta a la calma', steps: [{ label: 'Caminata y estiramiento', seconds: min(5) }] },
      ],
    },
    {
      id: 'crossfit-por-tiempo',
      title: 'Por tiempo',
      summary: 'Completá las 4 vueltas lo más rápido que puedas con buena técnica.',
      minutes: 30,
      blocks: [
        { title: 'Entrada en calor', steps: [{ label: 'Trote y movilidad', seconds: min(6) }] },
        {
          title: 'Vueltas',
          rounds: 4,
          steps: [
            { label: '400 m de trote', detail: 'O 2 minutos de soga.' },
            { label: '15 sentadillas con salto', detail: 'Más fácil: sin salto.' },
            { label: '10 flexiones', detail: 'Más fácil: con las rodillas apoyadas.' },
          ],
        },
        { title: 'Vuelta a la calma', steps: [{ label: 'Caminata y estiramiento', seconds: min(5) }] },
      ],
    },
  ],
};

export function expandWorkout(workout: ActivityWorkout): WorkoutPhase[] {
  return workout.blocks.flatMap(({ title, rounds = 1, steps }) =>
    Array.from({ length: rounds }, (_, round) =>
      steps.map((step) => ({ ...step, block: rounds > 1 ? `${title} · ${round + 1} de ${rounds}` : title })),
    ).flat(),
  );
}

/** Va alternando la sesión sugerida día a día. */
export function suggestedWorkoutIndex(count: number, date: Date): number {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  return day % count;
}

export type PlayerState = {
  index: number;
  /** Pasos hechos, sin contar los salteados. */
  done: number;
  /** Lo que falta del paso actual cuando está en pausa. */
  remainingMs: number;
  /** Momento en que termina el paso actual; null si no está corriendo. */
  endsAt: number | null;
};

const durationMs = (phase: WorkoutPhase | undefined) => (phase?.seconds ?? 0) * 1000;

export const startPhase = (phases: WorkoutPhase[], index: number, done: number, now: number): PlayerState => {
  const remainingMs = durationMs(phases[index]);
  return { index, done, remainingMs, endsAt: remainingMs > 0 ? now + remainingMs : null };
};

/**
 * Pasa los pasos ya vencidos. Se calcula con la hora y no contando segundos,
 * porque el navegador frena los timers en segundo plano.
 */
export function advancePlayer(state: PlayerState, phases: WorkoutPhase[], now: number): PlayerState {
  let current = state;
  while (current.endsAt !== null && now >= current.endsAt) {
    current = startPhase(phases, current.index + 1, current.done + 1, current.endsAt);
  }
  return current;
}
