import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import TabIcon from '../components/TabIcon';
import ThemeToggleButton from '../components/ThemeToggleButton';
import AnatomiaScreen from '../screens/AnatomiaScreen';
import EntrenamientoScreen from '../screens/EntrenamientoScreen';
import HistorialScreen from '../screens/HistorialScreen';
import HoyScreen from '../screens/HoyScreen';
import NutricionScreen from '../screens/NutricionScreen';
import ObjetivosScreen from '../screens/ObjetivosScreen';
import RecorridoScreen from '../screens/RecorridoScreen';
import { FONT_BOLD, FONT_SEMIBOLD } from '../theme/fonts';
import { useThemeColors } from '../theme/ThemeContext';

export type RootTabParamList = {
  Hoy: undefined;
  Entrenamiento: undefined;
  Recorrido: undefined;
  Historial: undefined;
  Objetivos: undefined;
  Anatomia: undefined;
  Nutricion: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function RootTabNavigator() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors['text-primary'],
        headerShadowVisible: false,
        headerTitleStyle: { fontFamily: FONT_BOLD, fontSize: 18 },
        headerRight: () => <ThemeToggleButton />,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 64 + insets.bottom,
          paddingTop: 6,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors['text-secondary'],
        tabBarLabelStyle: { fontFamily: FONT_SEMIBOLD, fontSize: 10 },
        tabBarItemStyle: { paddingHorizontal: 0 },
      }}
    >
      <Tab.Screen
        name="Hoy"
        component={HoyScreen}
        options={{ tabBarIcon: ({ color }) => <TabIcon name="hoy" color={color} /> }}
      />
      <Tab.Screen
        name="Entrenamiento"
        component={EntrenamientoScreen}
        options={{
          tabBarLabel: 'Entrenar',
          tabBarIcon: ({ color }) => <TabIcon name="entrenamiento" color={color} />,
        }}
      />
      <Tab.Screen
        name="Recorrido"
        component={RecorridoScreen}
        options={{
          tabBarLabel: 'Ruta',
          tabBarIcon: ({ color }) => <TabIcon name="recorrido" color={color} />,
        }}
      />
      <Tab.Screen
        name="Historial"
        component={HistorialScreen}
        options={{ tabBarIcon: ({ color }) => <TabIcon name="historial" color={color} /> }}
      />
      <Tab.Screen
        name="Objetivos"
        component={ObjetivosScreen}
        options={{ tabBarIcon: ({ color }) => <TabIcon name="objetivos" color={color} /> }}
      />
      <Tab.Screen
        name="Anatomia"
        component={AnatomiaScreen}
        options={{
          title: 'Anatomía',
          tabBarLabel: 'Cuerpo',
          tabBarIcon: ({ color }) => <TabIcon name="anatomia" color={color} />,
        }}
      />
      <Tab.Screen
        name="Nutricion"
        component={NutricionScreen}
        options={{
          title: 'Nutrición',
          tabBarIcon: ({ color }) => <TabIcon name="nutricion" color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}
