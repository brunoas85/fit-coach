import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import AnatomiaScreen from '../screens/AnatomiaScreen';
import EntrenamientoScreen from '../screens/EntrenamientoScreen';
import NutricionScreen from '../screens/NutricionScreen';
import ObjetivosScreen from '../screens/ObjetivosScreen';

export type RootTabParamList = {
  Entrenamiento: undefined;
  Objetivos: undefined;
  Anatomia: undefined;
  Nutricion: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function RootTabNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: true }}>
      <Tab.Screen name="Entrenamiento" component={EntrenamientoScreen} />
      <Tab.Screen name="Objetivos" component={ObjetivosScreen} />
      <Tab.Screen name="Anatomia" component={AnatomiaScreen} options={{ title: 'Anatomía' }} />
      <Tab.Screen name="Nutricion" component={NutricionScreen} options={{ title: 'Nutrición' }} />
    </Tab.Navigator>
  );
}
