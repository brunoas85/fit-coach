import './global.css';

import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';

import RootTabNavigator from './src/navigation/RootTabNavigator';
import { GoalProvider } from './src/lib/goals/GoalContext';
import { NutritionDiaryProvider } from './src/lib/nutrition/NutritionDiaryContext';

export default function App() {
  return (
    <GoalProvider>
      <NutritionDiaryProvider>
        <NavigationContainer>
          <RootTabNavigator />
          <StatusBar style="light" />
        </NavigationContainer>
      </NutritionDiaryProvider>
    </GoalProvider>
  );
}
