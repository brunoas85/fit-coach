/**
 * Fit Coach — guías técnicas paso a paso por slot de ejercicio.
 *
 * Fuente única de verdad del contenido de "cómo hacerlo": se consume tanto
 * desde la pestaña Entrenamiento (panel expandible "Ver demo" en
 * `EntrenamientoScreen`) como desde la Enciclopedia anatómica
 * (`muscleGroups.ts`, campo `techniqueTip`, que usa `summary`).
 *
 * Los slugs cubiertos son exactamente los usados en `GOAL_EXERCISE_PLANS`
 * (ver `mockTrainingData.ts`); si se agrega un slot nuevo ahí, agregar su
 * entrada acá.
 */

export type ExerciseDemo = {
  summary: string;
  steps: string[];
  commonMistakes: string[];
};

export const EXERCISE_DEMO_FALLBACK: ExerciseDemo = {
  summary: 'Ejecutá el movimiento con control, sin comprometer la técnica por más peso o velocidad.',
  steps: [
    'Ubicate en la posición inicial con buena alineación postural.',
    'Ejecutá el movimiento de forma controlada, sin usar impulso.',
    'Recuperá la posición inicial manteniendo la tensión en el músculo trabajado.',
  ],
  commonMistakes: [
    'Sacrificar la técnica para levantar más peso o hacer más repeticiones.',
  ],
};

export const EXERCISE_DEMO_BY_SLOT_SLUG: Record<string, ExerciseDemo> = {
  'bench-press': {
    summary:
      'Bajá la barra con control hasta rozar el pecho y evitá rebotarla para no perder tensión ni lastimar los hombros.',
    steps: [
      'Acostate en el banco con los omóplatos retraídos y los pies firmes en el piso.',
      'Agarrá la barra un poco más ancho que el ancho de hombros.',
      'Desenganchá y bajá la barra con control hasta rozar el pecho, a la altura de la línea del pezón.',
      'Empujá la barra hacia arriba en línea recta hasta extender los codos, sin bloquearlos bruscamente.',
      'Repetí manteniendo los omóplatos retraídos durante todo el recorrido.',
    ],
    commonMistakes: [
      'Rebotar la barra en el pecho para ganar impulso.',
      'Despegar los glúteos del banco o perder la retracción escapular.',
    ],
  },
  'barbell-row': {
    summary: 'Mantené la espalda neutra y tirá la barra hacia el abdomen sin usar impulso de cadera.',
    steps: [
      'Parate con los pies al ancho de cadera y flexioná el torso hacia adelante manteniendo la espalda recta.',
      'Agarrá la barra con las manos un poco más anchas que los hombros.',
      'Tirá la barra hacia el abdomen, llevando los codos hacia atrás y juntando los omóplatos.',
      'Bajá la barra con control hasta extender completamente los brazos.',
      'Repetí sin perder la posición del torso en ningún momento.',
    ],
    commonMistakes: [
      'Usar impulso de cadera ("hip drive") para mover el peso en vez de la espalda.',
      'Redondear la zona lumbar durante el tirón.',
    ],
  },
  squat: {
    summary:
      'Bajá manteniendo el pecho erguido y las rodillas alineadas con la punta de los pies, sin que colapsen hacia adentro.',
    steps: [
      'Parate con los pies al ancho de hombros y la barra apoyada sobre los trapecios.',
      'Iniciá el descenso llevando la cadera hacia atrás y abajo, manteniendo el pecho erguido.',
      'Bajá hasta que los muslos queden paralelos al piso (o el rango que permita tu movilidad), con las rodillas alineadas con los pies.',
      'Empujá el piso con los talones para volver a la posición inicial.',
      'Mantené el core activado durante todo el movimiento.',
    ],
    commonMistakes: [
      'Dejar que las rodillas colapsen hacia adentro al bajar o al subir.',
      'Levantar los talones del piso o perder el pecho erguido.',
    ],
  },
  'shoulder-press': {
    summary: 'Empujá la carga hacia arriba sin arquear excesivamente la zona lumbar.',
    steps: [
      'Parate o sentate con el core activado y la carga a la altura de los hombros.',
      'Empujá hacia arriba en línea recta hasta extender los brazos por encima de la cabeza.',
      'Evitá arquear la zona lumbar en la parte alta del movimiento.',
      'Bajá la carga con control hasta la posición inicial a la altura de los hombros.',
      'Repetí manteniendo el abdomen firme durante todo el recorrido.',
    ],
    commonMistakes: [
      'Arquear excesivamente la espalda baja para ganar rango de empuje.',
      'Usar impulso de piernas cuando el ejercicio es estrictamente de press.',
    ],
  },
  'bicep-curl': {
    summary: 'Mantené los codos pegados al torso y evitá balancear el cuerpo para levantar más peso.',
    steps: [
      'Parate con los codos pegados al torso y el peso con los brazos extendidos.',
      'Flexioná los codos llevando el peso hacia los hombros, sin mover los codos hacia adelante.',
      'Apretá el bíceps en la parte alta del movimiento.',
      'Bajá el peso con control hasta extender completamente los brazos.',
      'Repetí sin usar impulso del torso.',
    ],
    commonMistakes: [
      'Balancear el cuerpo o la cadera para ayudar a levantar el peso.',
      'Adelantar los codos en la parte alta del movimiento.',
    ],
  },
  plank: {
    summary: 'Mantené una línea recta entre hombros, cadera y tobillos sin dejar caer la pelvis.',
    steps: [
      'Apoyá los antebrazos en el piso, alineados debajo de los hombros.',
      'Extendé las piernas hacia atrás apoyando la punta de los pies.',
      'Formá una línea recta entre hombros, cadera y tobillos.',
      'Activá el core y los glúteos para sostener la posición sin dejar caer la pelvis.',
      'Sostené la respiración constante durante todo el tiempo indicado.',
    ],
    commonMistakes: [
      'Dejar caer la cadera hacia el piso perdiendo la línea recta.',
      'Elevar demasiado los glúteos para "hacer trampa" en el tiempo.',
    ],
  },
  'walking-lunge': {
    summary:
      'Dá un paso amplio y bajá hasta que ambas rodillas formen aproximadamente 90 grados, sin que la rodilla delantera se adelante demasiado a la punta del pie.',
    steps: [
      'Parate con el torso erguido y el core activado.',
      'Dá un paso amplio hacia adelante con una pierna.',
      'Bajá el cuerpo hasta que ambas rodillas formen aproximadamente 90 grados.',
      'Empujá con la pierna delantera para llevar el cuerpo hacia adelante y dar el siguiente paso.',
      'Alterná piernas manteniendo el torso erguido en cada paso.',
    ],
    commonMistakes: [
      'Dejar que la rodilla delantera se adelante mucho a la punta del pie.',
      'Inclinar el torso hacia adelante en vez de mantenerlo erguido.',
    ],
  },
  'glute-bridge': {
    summary: 'Apretá los glúteos en la parte alta del movimiento en vez de hiperextender la zona lumbar.',
    steps: [
      'Acostate boca arriba con las rodillas flexionadas y los pies apoyados cerca de los glúteos.',
      'Activá el core y empujá con los talones para elevar la cadera.',
      'Apretá los glúteos con fuerza en la parte alta, formando una línea recta entre hombros, cadera y rodillas.',
      'Bajá la cadera con control sin apoyarla completamente entre repeticiones.',
      'Repetí manteniendo el foco en los glúteos, no en la zona lumbar.',
    ],
    commonMistakes: [
      'Hiperextender la zona lumbar en lugar de apretar los glúteos.',
      'Empujar con la punta de los pies en vez de los talones.',
    ],
  },
  'bodyweight-squat': {
    summary: 'Sentá la cadera hacia atrás y abajo manteniendo los talones apoyados en todo momento.',
    steps: [
      'Parate con los pies al ancho de hombros y los brazos extendidos al frente para el equilibrio.',
      'Sentá la cadera hacia atrás y abajo como si fueras a sentarte en una silla.',
      'Bajá manteniendo los talones apoyados y el pecho erguido.',
      'Empujá el piso con los talones para volver a la posición inicial.',
      'Repetí con un ritmo constante y controlado.',
    ],
    commonMistakes: [
      'Levantar los talones del piso durante el descenso.',
      'Redondear la espalda baja al bajar.',
    ],
  },
  'calf-raise': {
    summary: 'Subí hasta la punta de los pies con control y bajá completo para aprovechar el rango de movimiento.',
    steps: [
      'Parate con los pies al ancho de cadera, apoyado en el piso o en un escalón.',
      'Subí hasta la punta de los pies elevando los talones lo más alto posible.',
      'Sostené un instante en la parte alta apretando las pantorrillas.',
      'Bajá con control hasta estirar completamente el talón por debajo del nivel de apoyo.',
      'Repetí sin rebotar entre repeticiones.',
    ],
    commonMistakes: [
      'Rebotar en la parte baja del movimiento en vez de controlar el descenso.',
      'Recortar el rango de movimiento sin bajar completo.',
    ],
  },
  'bulgarian-split-squat': {
    summary:
      'Apoyá el pie trasero elevado y bajá verticalmente controlando que la rodilla delantera no colapse hacia adentro.',
    steps: [
      'Apoyá el empeine del pie trasero sobre un banco o superficie elevada.',
      'Ubicá el pie delantero a una distancia que permita una bajada vertical.',
      'Bajá el cuerpo en línea recta hacia el piso, flexionando la rodilla delantera.',
      'Controlá que la rodilla delantera no colapse hacia adentro durante el descenso.',
      'Empujá con la pierna delantera para volver a la posición inicial.',
    ],
    commonMistakes: [
      'Dejar que la rodilla delantera colapse hacia adentro.',
      'Apoyar demasiado peso en la pierna trasera en vez de trabajar la delantera.',
    ],
  },
  'romanian-deadlift': {
    summary: 'Empujá la cadera hacia atrás manteniendo la espalda recta y la barra cerca de las piernas.',
    steps: [
      'Parate con la barra apoyada contra los muslos y las rodillas levemente flexionadas.',
      'Empujá la cadera hacia atrás mientras bajás la barra pegada a las piernas.',
      'Mantené la espalda recta y el pecho erguido durante todo el descenso.',
      'Bajá hasta sentir el estiramiento en los isquiotibiales, sin perder la curvatura natural de la espalda.',
      'Empujá la cadera hacia adelante para volver a la posición inicial.',
    ],
    commonMistakes: [
      'Redondear la espalda baja en el descenso.',
      'Alejar la barra del cuerpo en vez de mantenerla pegada a las piernas.',
    ],
  },
  'leg-extension': {
    summary: 'Extendé la rodilla de forma controlada sin usar impulso ni bloquear bruscamente al final.',
    steps: [
      'Sentate en la máquina con la espalda apoyada y el respaldo ajustado.',
      'Ubicá el rodillo de apoyo justo por encima de los tobillos.',
      'Extendé las rodillas de forma controlada hasta casi estirar completamente las piernas.',
      'Sostené un instante apretando el cuádriceps, sin bloquear bruscamente la rodilla.',
      'Bajá con control hasta la posición inicial sin soltar el peso de golpe.',
    ],
    commonMistakes: [
      'Usar impulso para levantar el peso en vez de controlar el movimiento.',
      'Bloquear bruscamente la rodilla al final de la extensión.',
    ],
  },
  'lumbar-plank': {
    summary: 'Sostené la posición activando el core sin dejar que la zona lumbar se hunda.',
    steps: [
      'Apoyá los antebrazos y las puntas de los pies en el piso, en posición de plancha.',
      'Activá el core y los glúteos para mantener la cadera alineada con hombros y tobillos.',
      'Evitá que la zona lumbar se hunda hacia el piso.',
      'Respirá de forma constante mientras sostenés la posición.',
      'Mantené la tensión durante todo el tiempo indicado sin perder la alineación.',
    ],
    commonMistakes: [
      'Dejar que la zona lumbar se hunda por falta de activación del core.',
      'Elevar demasiado la cadera para aliviar el esfuerzo.',
    ],
  },
  'box-jump': {
    summary: 'Aterrizá con las rodillas ligeramente flexionadas para amortiguar el impacto, sin bloquearlas.',
    steps: [
      'Parate frente al cajón con los pies al ancho de hombros.',
      'Flexioná ligeramente las rodillas y balanceá los brazos para tomar impulso.',
      'Saltá con ambos pies hacia el cajón, extendiendo la cadera con potencia.',
      'Aterrizá con ambos pies a la vez y las rodillas ligeramente flexionadas para amortiguar.',
      'Bajá del cajón con control (no saltando hacia abajo) antes de repetir.',
    ],
    commonMistakes: [
      'Aterrizar con las rodillas completamente extendidas y bloqueadas.',
      'Saltar hacia abajo del cajón en vez de bajar caminando.',
    ],
  },
  'single-leg-deadlift': {
    summary:
      'Mantené la cadera y los hombros cuadrados mientras bajás el torso, usando la pierna de apoyo para el equilibrio.',
    steps: [
      'Parate sobre una pierna con una leve flexión de rodilla.',
      'Bajá el torso hacia adelante mientras la pierna libre se extiende hacia atrás en línea con el cuerpo.',
      'Mantené la cadera y los hombros cuadrados (sin rotar) durante todo el descenso.',
      'Bajá hasta que el torso quede casi paralelo al piso, o hasta donde el equilibrio lo permita.',
      'Volvé a la posición inicial controlando el movimiento con la pierna de apoyo.',
    ],
    commonMistakes: [
      'Rotar la cadera o los hombros en vez de mantenerlos cuadrados.',
      'Perder el equilibrio por bajar demasiado rápido.',
    ],
  },
  'russian-twist': {
    summary: 'Girá el torso desde el core y no solo desde los brazos para evitar cargar la zona lumbar.',
    steps: [
      'Sentate en el piso con las rodillas flexionadas y el torso inclinado levemente hacia atrás.',
      'Elevá los pies del piso si el nivel lo permite, o apoyalos para mayor estabilidad.',
      'Girá el torso de lado a lado llevando las manos (o el peso) hacia cada costado de la cadera.',
      'Generá el giro desde el core, no solo moviendo los brazos.',
      'Mantené la espalda recta durante todo el movimiento.',
    ],
    commonMistakes: [
      'Mover solo los brazos en vez de rotar el torso desde el core.',
      'Redondear la espalda baja durante el giro.',
    ],
  },
  'high-knee-skipping': {
    summary: 'Llevá la rodilla activamente hacia arriba manteniendo el torso erguido y el ritmo constante.',
    steps: [
      'Parate con el torso erguido y el core activado.',
      'Llevá una rodilla activamente hacia arriba, a la altura de la cadera.',
      'Alterná rápidamente las piernas manteniendo un ritmo constante.',
      'Usá los brazos en oposición a las piernas para ayudar al ritmo.',
      'Mantené el torso erguido sin inclinarte hacia adelante.',
    ],
    commonMistakes: [
      'Inclinar el torso hacia adelante en vez de mantenerlo erguido.',
      'Perder el ritmo o la altura de la rodilla por ir demasiado rápido.',
    ],
  },
  deadlift: {
    summary:
      'Mantené la barra pegada al cuerpo y la espalda neutra durante todo el levantamiento, empujando el piso con las piernas.',
    steps: [
      'Parate con los pies al ancho de cadera y la barra sobre el medio del pie.',
      'Flexioná cadera y rodillas para agarrar la barra con los brazos extendidos por fuera de las piernas.',
      'Fijá la espalda neutra y el pecho erguido antes de iniciar el levantamiento.',
      'Empujá el piso con las piernas y extendé la cadera manteniendo la barra pegada al cuerpo.',
      'Bajá la barra con control siguiendo el mismo recorrido, sin redondear la espalda.',
    ],
    commonMistakes: [
      'Redondear la espalda baja durante el levantamiento.',
      'Alejar la barra del cuerpo, lo que aumenta la carga sobre la zona lumbar.',
    ],
  },
  burpees: {
    summary: 'Apoyá las manos con firmeza antes de saltar hacia atrás para evitar que la zona lumbar se hunda.',
    steps: [
      'Parate con los pies al ancho de hombros.',
      'Agachate y apoyá las manos con firmeza en el piso, frente a los pies.',
      'Saltá con ambos pies hacia atrás llevando el cuerpo a posición de plancha, sin que la zona lumbar se hunda.',
      'Volvé a llevar los pies hacia las manos con un salto y ponete de pie.',
      'Terminá el movimiento con un salto vertical, extendiendo los brazos por encima de la cabeza.',
    ],
    commonMistakes: [
      'Dejar que la cadera se hunda al saltar hacia la posición de plancha.',
      'Perder la técnica por acelerar demasiado el ritmo.',
    ],
  },
};

export function getExerciseDemo(slotSlug: string): ExerciseDemo {
  return EXERCISE_DEMO_BY_SLOT_SLUG[slotSlug] ?? EXERCISE_DEMO_FALLBACK;
}
