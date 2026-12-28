import type { ActivityType } from '../profile/activities';

/** [latitud, longitud, momento en ms]. Compacto porque un recorrido tiene miles. */
export type RoutePoint = [number, number, number];

/** Lecturas menos precisas que esto (en metros) ensucian el recorrido. */
const MAX_ACCURACY_M = 35;
/** Por debajo de esto suele ser el GPS oscilando con la persona quieta. */
const MIN_STEP_M = 3;
/** ~108 km/h: más rápido que esto es un salto del GPS. */
const MAX_SPEED_MS = 30;

export function distanceBetween(a: RoutePoint, b: RoutePoint): number {
  const toRad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * toRad;
  const dLng = (b[1] - a[1]) * toRad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a[0] * toRad) * Math.cos(b[0] * toRad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function routeDistance(points: RoutePoint[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i += 1) total += distanceBetween(points[i - 1], points[i]);
  return total;
}

/** Metros que suma el punto nuevo, o null si hay que descartarlo. */
export function acceptPoint(
  last: RoutePoint | undefined,
  next: RoutePoint,
  accuracy: number | null
): number | null {
  if (accuracy !== null && accuracy > MAX_ACCURACY_M) return null;
  if (!last) return 0;
  const step = distanceBetween(last, next);
  const seconds = (next[2] - last[2]) / 1000;
  if (seconds <= 0 || step < MIN_STEP_M || step / seconds > MAX_SPEED_MS) return null;
  return step;
}

/** Reduce puntos solo para dibujar; siempre conserva el primero y el último. */
export function thinPoints(points: RoutePoint[], max: number): RoutePoint[] {
  if (points.length <= max) return points;
  const step = (points.length - 1) / (max - 1);
  return Array.from({ length: max }, (_, index) => points[Math.round(index * step)]);
}

export function formatDistance(meters: number): string {
  return `${(meters / 1000).toFixed(2).replace('.', ',')} km`;
}

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const pad = (value: number) => String(value).padStart(2, '0');
  const hours = Math.floor(total / 3600);
  const rest = `${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
  return hours > 0 ? `${hours}:${rest}` : rest;
}

/** Ritmo en la unidad habitual de cada actividad. */
export function formatPace(activity: ActivityType, meters: number, ms: number): string {
  if (meters < 20 || ms <= 0) return '—';
  if (activity === 'ciclismo') {
    return `${(meters / 1000 / (ms / 3600000)).toFixed(1).replace('.', ',')} km/h`;
  }
  return activity === 'natacion'
    ? `${formatDuration((ms / meters) * 100)} /100 m`
    : `${formatDuration((ms / meters) * 1000)} /km`;
}
