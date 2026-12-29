# Fit Coach — Asistente de Entrenamiento

Quiero una app que sirva para entrenar, asistente de entrenamiento, y afines.

## 🚀 Arquitectura de Funciones Clave

### 1. Motor de Entrenamiento Adaptativo

- **Gestión de Series, Reps y Cargas**: El núcleo de la app. Debe registrar el historial de peso levantado y aplicar sobrecarga progresiva automáticamente.
- **Temporizador Inteligente (Cronómetro)**: Un timer dinámico que se activa automáticamente al terminar una serie. Puede incluir alertas sonoras o vibración para avisar que el tiempo de descanso terminó.
- **Alternancia de Ejercicios**: Para evitar el estancamiento, el sistema debe rotar ejercicios equivalentes (ej. cambiar press de banca por press con mancuernas) según el día de la semana o el bloque de entrenamiento.

### 2. Módulo de Objetivos Específicos

La app no puede entrenar igual a todos. Debe bifurcar sus rutinas según el perfil seleccionado:

| Objetivo | Foco Principal | Integración Clave |
|---|---|---|
| Runner | Resistencia aeróbica, fuerza en el core y tren inferior. | Prevención de lesiones de impacto. |
| Hipertrofia | Volumen de trabajo, tensión mecánica, fallos controlados. | Tiempos de descanso óptimos (1.5 a 3 min). |
| Ciclista | Potencia en cuádriceps/glúteos, resistencia muscular. | Trabajo de cadera y lumbares. |
| Futbolista | Potencia, velocidad, agilidad y cambios de ritmo. | Trabajo pliométrico y fuerza unilateral. |
| Pruebas Combinadas | Periodización compleja (fuerza + fondo). | Gestión estricta de la fatiga. |

### 3. Enciclopedia Anatómica Visual

- **Identificación de Grupos Musculares**: Mapas interactivos (un cuerpo en 3D o vectores) donde el usuario toca un músculo (ej. isquiotibiales) y ve qué ejercicios lo activan.
- **Multimedia de Técnica**: Biblioteca de videos cortos (estilo bucle/GIF) e imágenes de alta calidad que muestren la ejecución correcta para evitar lesiones.

### 4. Nutrición, Suplementación y Visión IA

- **Anexo Alimentario**: Planes basados en el objetivo (más carbohidratos para el ciclista/runner, más proteína para hipertrofia).
- **Guía de Suplementación**: Información clara sobre dosis, momentos ideales para tomarlos (ej. cuándo tomar la creatina para máxima recuperación, proteínas, etc.).
- **Reconocimiento por Foto (Computer Vision)**: Una función donde el usuario saca una foto a su plato y el asistente, mediante IA, estima los macronutrientes o al menos registra visualmente el diario de comidas de manera interactiva.

## 🛠️ Sugerencia de Stack Tecnológico (Ideal para interactividad)

Si tuvieras que construirla hoy de forma ágil y moderna, este combo es de los más eficientes:

- **Frontend**: React Native (para que sea app móvil nativa en iOS/Android compartiendo código) o React.js optimizado para web mobile, usando librerías de componentes estéticos como Tailwind CSS.
- **Backend & Base de Datos**: Supabase o Firebase (manejan excelente el tiempo real para los cronómetros, la autenticación y el almacenamiento de las fotos de las comidas).
- **Procesamiento de Imágenes**: Integración con APIs de visión artificial (como OpenAI o servicios en la nube) para analizar el contenido de las fotos de los platos.

### 💡 Idea Pro

Para el cronómetro de descanso, podrías usar la API de notificaciones locales o mantener la pantalla activa (Keep Awake) para que el usuario no tenga que desbloquear el teléfono entre series.

## Agentes del proyecto

Este proyecto cuenta con dos subagentes dedicados en `.claude/agents/`:

- `frontend`: encargado de la UI/UX, componentes React/React Native, cronómetro, mapas anatómicos interactivos y pantallas de nutrición.
- `backend`: encargado de la base de datos, autenticación, lógica de sobrecarga progresiva, rotación de ejercicios, endpoints y la integración con la API de visión artificial.


## Estado actual y pendientes (29/12/2026)

### Hecho
- Pestañas **Hoy** (datos personales y actividad del día) y **Ruta** (recorridos con GPS y mapa), y meta diaria de calorías en **Nutrición**. Commit `5688334`, subido a la rama `hoy-recorrido-calorias`.
- La migración `20261228000002_checkin_routes_food_ai.sql` ya está aplicada en Supabase (proyecto `xausqnvpghucwbhtiotr`).
- `vercel.json` agregado. `npx expo export --platform web` compila bien y TypeScript pasa sin errores.
- **Análisis de fotos de comida: apagado por decisión del usuario**, porque la API se cobra por uso. La función `analizar-comida` no está publicada. Para activarlo: publicar la función, cargar el secreto `ANTHROPIC_API_KEY` en Supabase y poner `PHOTO_ANALYSIS_ENABLED` en `true` (`src/lib/nutrition/analyzeMeal.ts`). La función usa Opus 5.6; se recomendó pasarla a Haiku 5.5, que cuesta unas 40 veces menos.

### Publicada en Vercel (29/12/2026)
- Dirección: https://mi-fit-coach.vercel.app/ (`fit-coach-nine.vercel.app` redirige ahí). El código está en `main`.
- Revisado con la sesión iniciada: Hoy conserva la actividad elegida, Nutrición muestra la meta y Ruta abre bien.
- `vercel.json` manda todas las direcciones a `index.html`, para que las directas (como `/Nutricion`) no den 404.
- La Site URL de Supabase ya apunta a la dirección nueva (verificado el 29/12/2026).

### Entrenar por actividad y buscador de alimentos (29/12/2026)
- **Entrenar** sigue la actividad elegida en Hoy. Gym usa la rutina de series y pesos del objetivo; las demás usan sesiones por pasos (`src/lib/training/activityWorkouts.ts`), que se guardan en `workout_sessions` con `goal` vacío y el resumen en `notes`. No hizo falta migración.
- **Nutrición** tiene un buscador de alimentos con porciones (`src/lib/nutrition/foods.ts`). Los valores son aproximados, no salen de una tabla oficial.
- Probado con una cuenta simulada.

### Pendiente
- **Entrenar:** terminar una sesión (ej. Running) con la cuenta real y ver que aparezca en Historial.
- **Nutrición:** cargar una comida con el buscador y ver la comparación con la meta.
- **Ruta:** grabar un recorrido caminando con el celular, con la pantalla prendida.

### Otros
- Git no tiene nombre ni email configurados en esta máquina: el commit se hizo con la identidad de los commits anteriores, sin tocar la configuración.
