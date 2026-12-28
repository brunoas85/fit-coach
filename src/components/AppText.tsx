import { Text, type TextProps } from 'react-native';

/**
 * Reemplazo de `Text` de React Native con la tipografía de la app (Familjen
 * Grotesk). Cada grosor es una fuente distinta, así que `font-bold` y demás
 * clases eligen la familia (ver `fontFamily` en tailwind.config.js). Si no se
 * indica ninguno, usa el normal.
 */
export default function AppText({ className = '', ...props }: TextProps) {
  const hasWeight = /(^|\s)font-/.test(className);
  return <Text {...props} className={hasWeight ? className : `font-normal ${className}`} />;
}
