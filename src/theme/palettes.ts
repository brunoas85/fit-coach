/**
 * Fit Coach — paletas de colores por tema.
 *
 * Fuente única de verdad para los temas visuales de la app: diseño "Sendero"
 * (montaña, celeste y naranja), en versión oscura y clara. Se consume desde:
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
    // Fondos: verde petróleo, la montaña de noche
    background: '#0D2B2E',
    surface: '#143A3E', // tarjetas y tabs
    'surface-alt': '#1D4A4F', // inputs, steppers, estados secundarios
    border: '#2F5D62',

    // Acento principal: el naranja del recorrido (CTAs, progreso, foco)
    primary: '#FF7A33',
    'primary-dark': '#E8621C', // estado pressed

    // Acento secundario: celeste de altura (fin de descanso, avisos)
    secondary: '#9AD5E0',

    // Texto
    'text-primary': '#F4FAFB',
    'text-secondary': '#B4D0D5',
    'text-muted': '#9BBBC0',

    // Estados
    success: '#7BD6A0',
    danger: '#FF9C92',

    // Texto/ícono sobre un fondo de acento.
    'on-accent': '#0D2B2E',
  },
  light: {
    // Fondos: celeste de día
    background: '#DDEEF1',
    surface: '#F7FCFC',
    'surface-alt': '#CFE4E8',
    border: '#A9C6CB',

    // El mismo naranja, oscurecido para que se lea como texto sobre claro.
    primary: '#A83C00',
    'primary-dark': '#8A3100',

    secondary: '#1C6474',

    // Texto
    'text-primary': '#0D2B2E',
    'text-secondary': '#34565B',
    'text-muted': '#46676C',

    // Estados
    success: '#176B43',
    danger: '#B3261E',

    // Acá los acentos son oscuros, así que el texto encima va en blanco.
    'on-accent': '#FFFFFF',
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
