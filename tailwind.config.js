const colorTokens = require('./src/theme/colorTokens');

/**
 * Cada token de color se resuelve en runtime contra una CSS custom property
 * (ej. `--color-primary`), inyectada por `ThemeProvider` vía `vars()` de
 * NativeWind. El patrón `rgb(var(...) / <alpha-value>)` preserva el soporte
 * de modificadores de opacidad de Tailwind (ej. `bg-primary/10`), que
 * requiere que la CSS var contenga un triplete RGB separado por espacios
 * (ver `toRgbTriplet` en `src/theme/palettes.ts`).
 */
const colors = Object.fromEntries(
  colorTokens.map((token) => [token, `rgb(var(--color-${token}) / <alpha-value>)`])
);

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  // Cada grosor de Familjen Grotesk es una fuente aparte: `font-bold` tiene que
  // elegir la familia, no pedirle al sistema que engrose la letra.
  corePlugins: { fontWeight: false },
  theme: {
    fontFamily: {
      normal: ['FamiljenGrotesk_400Regular'],
      medium: ['FamiljenGrotesk_500Medium'],
      semibold: ['FamiljenGrotesk_600SemiBold'],
      bold: ['FamiljenGrotesk_700Bold'],
    },
    extend: {
      colors,
    },
  },
  plugins: [],
};
