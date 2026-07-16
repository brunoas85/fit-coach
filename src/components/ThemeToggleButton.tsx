import { Pressable, Text } from 'react-native';

import { useTheme } from '../theme/ThemeContext';

/**
 * Botón para alternar entre tema oscuro y claro, pensado para vivir en el
 * slot `headerRight` de la navegación (visible en las 4 tabs). Usa estilos
 * RN planos en vez de className: los componentes de header de React
 * Navigation se renderizan fuera del árbol normal de la app y conviene no
 * depender del timing de NativeWind ahí.
 */
export default function ThemeToggleButton() {
  const { theme, colors, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <Pressable
      onPress={toggleTheme}
      hitSlop={8}
      style={{
        marginRight: 16,
        marginLeft: 8,
        height: 32,
        width: 32,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 16,
        backgroundColor: colors['surface-alt'],
      }}
    >
      <Text style={{ fontSize: 15 }}>{isDark ? '☀️' : '🌙'}</Text>
    </Pressable>
  );
}
