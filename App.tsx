import './global.css';

import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';

import RootTabNavigator from './src/navigation/RootTabNavigator';
import { GoalProvider } from './src/lib/goals/GoalContext';

export default function App() {
  return (
    <GoalProvider>
      <NavigationContainer>
        <RootTabNavigator />
        <StatusBar style="light" />
      </NavigationContainer>
    </GoalProvider>
  );
}
