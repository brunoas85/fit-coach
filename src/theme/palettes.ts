/**
 * Fit Coach — paletas de colores por tema.
 *
 * Fuente única de verdad para los temas visuales de la app ("dark" energético
 * estilo Nike Training / Strava, y "light" derivado de la misma paleta). Se
 * consume desde:
 *  - `src/theme/colorTokens.js` -> `tailwind.config.js` (para las clases
 *    utilitarias, ej. `bg-background`, resueltas en runtime vía CSS vars).
 *  - `src/theme/ThemeContext.tsx`, que expone los valores hex activos para el
 *    código TS/TSX que los necesite directos (ej. screenOptions de React
 *    Navigation o fills de `react-native-svg`, que no aceptan className).
 *
 * Si se ajusta una paleta, tocar solo este archivo (y mantener
 * `colorTokens.js` en sincronía con las claves de `ColorToken`).
 */

export type ColorToken =
  | 'background'
  | 'surface'
  | 'surface-alt'
  | 'border'
  | 'primary'
  | 'primary-dark'
  | 'secondary'
  | 'text-primary'
  | 'text-secondary'
  | 'text-muted'
  | 'success'
  | 'danger'
  | 'on-accent';

export type ThemeName = 'dark' | 'light';

export const PALETTES: Record<ThemeName, Record<ColorToken, string>> = {
  dark: {
    // Fondos
    background: '#0A0B0D', // fondo general de la app, casi negro
    surface: '#16181C', // tarjetas, headers, contenedores
    'surface-alt': '#1F2227', // inputs, steppers, estados secundarios
    border: '#2A2E34', // separadores y bordes sutiles

    // Acento principal (color de acción)
    primary: '#C6FF3D', // verde lima vibrante — CTAs, progreso, foco
    'primary-dark': '#9FE023', // estado pressed / variante oscura del acento

    // Acento secundario (alertas, fin de descanso, énfasis puntual)
    secondary: '#FF6B35', // naranja energético

    // Texto
    'text-primary': '#F5F6F7',
    'text-secondary': '#9BA1A8',
    'text-muted': '#6B7178',

    // Estados
    success: '#2DD4A7',
    danger: '#FF5252',

    // Texto/ícono garantizado legible sobre un fill de acento brillante.
    'on-accent': '#0A0B0D',
  },
  light: {
    // Fondos
    background: '#F5F6F8',
    surface: '#FFFFFF',
    'surface-alt': '#ECEEF1',
    border: '#DBDFE4',

    // Acento principal — verde lima oscurecido para mantener contraste como
    // texto/ícono sobre fondo claro (el `#C6FF3D` vívido falla en contraste).
    primary: '#4F8A00',
    'primary-dark': '#3F6E00',

    // Acento secundario
    secondary: '#E85A2A',

    // Texto
    'text-primary': '#14161A',
    'text-secondary': '#4B5157',
    'text-muted': '#7A828B',

    // Estados
    success: '#128A6B',
    danger: '#D93A3A',

    // Mismo valor que en dark: sigue siendo el extremo oscuro garantizado
    // legible sobre un fill de acento brillante.
    'on-accent': '#0A0B0D',
  },
};

/** Convierte `#RRGGBB` a `"R G B"` (triplete decimal separado por espacios) para custom properties CSS. */
export function toRgbTriplet(hex: string): string {
  const normalized = hex.replace('#', '');
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}
