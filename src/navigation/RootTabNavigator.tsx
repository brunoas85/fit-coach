import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import ThemeToggleButton from '../components/ThemeToggleButton';
import AnatomiaScreen from '../screens/AnatomiaScreen';
import EntrenamientoScreen from '../screens/EntrenamientoScreen';
import NutricionScreen from '../screens/NutricionScreen';
import ObjetivosScreen from '../screens/ObjetivosScreen';
import { useThemeColors } from '../theme/ThemeContext';

export type RootTabParamList = {
  Entrenamiento: undefined;
  Objetivos: undefined;
  Anatomia: undefined;
  Nutricion: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function RootTabNavigator() {
  const colors = useThemeColors();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors['text-primary'],
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: '700' },
        headerRight: () => <ThemeToggleButton />,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors['text-secondary'],
        tabBarLabelStyle: { fontWeight: '600', fontSize: 12 },
      }}
    >
      <Tab.Screen name="Entrenamiento" component={EntrenamientoScreen} />
      <Tab.Screen name="Objetivos" component={ObjetivosScreen} />
      <Tab.Screen name="Anatomia" component={AnatomiaScreen} options={{ title: 'Anatomía' }} />
      <Tab.Screen name="Nutricion" component={NutricionScreen} options={{ title: 'Nutrición' }} />
    </Tab.Navigator>
  );
}
