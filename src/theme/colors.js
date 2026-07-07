/**
 * Fit Coach — paleta de colores base.
 *
 * Fuente única de verdad para el tema visual "dark / energético" de la app
 * (estilo Nike Training / Strava). Se consume desde:
 *  - tailwind.config.js (para las clases utilitarias, ej. `bg-background`)
 *  - código TS/TSX que necesite valores hex directos (ej. screenOptions de
 *    React Navigation, que no aceptan className).
 *
 * Si se ajusta la paleta, tocar solo este archivo.
 */
module.exports = {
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
};
