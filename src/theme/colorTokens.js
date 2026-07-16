/**
 * Lista estática de los nombres de token de color, en el mismo orden que el
 * tipo `ColorToken` de `src/theme/palettes.ts`. Existe como CommonJS separado
 * porque `tailwind.config.js` es plano CommonJS y no puede importar el tipo
 * `.ts` (solo existe en tiempo de compilación) para construir el mapa de
 * `theme.extend.colors` en build time.
 *
 * Si se agrega/quita un token, actualizar `ColorToken` en `palettes.ts` y
 * esta lista juntos.
 */
module.exports = [
  'background',
  'surface',
  'surface-alt',
  'border',
  'primary',
  'primary-dark',
  'secondary',
  'text-primary',
  'text-secondary',
  'text-muted',
  'success',
  'danger',
  'on-accent',
];
