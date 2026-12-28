import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useThemeColors } from '../theme/ThemeContext';

type PerfilSesionProps = {
  /** Cantidad de ejercicios de la sesión: cada uno es un cerro. */
  total: number;
  /** Ejercicio actual (desde 0). */
  currentIndex: number;
  /** Avance dentro del ejercicio actual, de 0 a 1 (series completadas / series). */
  progress: number;
};

type Point = { x: number; y: number };

const WIDTH = 350;
const HEIGHT = 110;
/** Evita que el dibujo tape la pantalla en tablets o en la web. */
const MAX_WIDTH = 480;
const START: Point = { x: 0, y: 92 };
const FLAT = 18;
/** Alturas de cada cerro; se repiten si hay más ejercicios que alturas. */
const PEAK_HEIGHTS = [42, 28, 16, 32, 22];
const VALLEY_HEIGHTS = [80, 74, 68, 76, 72];

const toPath = (points: Point[]) =>
  points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x} ${point.y}`).join(' ');

/**
 * Avance de la sesión dibujado como un perfil de cerros: completar series te
 * hace subir, y terminar el ejercicio es llegar a la cima.
 */
export default function PerfilSesion({ total, currentIndex, progress }: PerfilSesionProps) {
  const colors = useThemeColors();
  const step = (WIDTH - FLAT) / total;

  // Orden: inicio, base, y después cima/valle por cada ejercicio.
  const points: Point[] = [START, { x: FLAT, y: START.y }];
  for (let i = 0; i < total; i += 1) {
    points.push({ x: FLAT + step * (i + 0.5), y: PEAK_HEIGHTS[i % PEAK_HEIGHTS.length] });
    points.push({ x: FLAT + step * (i + 1), y: VALLEY_HEIGHTS[i % VALLEY_HEIGHTS.length] });
  }

  const baseIndex = 1 + currentIndex * 2;
  const base = points[baseIndex];
  const peak = points[baseIndex + 1];
  const position: Point = {
    x: base.x + (peak.x - base.x) * progress,
    y: base.y + (peak.y - base.y) * progress,
  };
  const done = [...points.slice(0, baseIndex + 1), position];

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Ejercicio ${currentIndex + 1} de ${total}, ${Math.round(progress * 100)}% completado`}
      style={{ width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', aspectRatio: WIDTH / HEIGHT }}
    >
      <Svg width="100%" height="100%" viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <Path d={`${toPath(points)} V${HEIGHT} H0 Z`} fill={colors.surface} />
        <Path d={`${toPath(done)} V${HEIGHT} H0 Z`} fill={colors['surface-alt']} />
        <Path d={toPath(points)} fill="none" stroke={colors['text-muted']} strokeWidth={3} strokeLinejoin="round" />
        <Path
          d={toPath(done)}
          fill="none"
          stroke={colors.primary}
          strokeWidth={5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <Circle cx={position.x} cy={position.y} r={11} fill={colors['text-primary']} />
        <Circle cx={position.x} cy={position.y} r={6} fill={colors.primary} />
      </Svg>
    </View>
  );
}
