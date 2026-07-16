import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';

import AuthScreen from './screens/AuthScreen';
import RootTabNavigator from './navigation/RootTabNavigator';
import { useAuth } from './lib/auth/AuthContext';
import { GoalProvider } from './lib/goals/GoalContext';
import { NutritionDiaryProvider } from './lib/nutrition/NutritionDiaryContext';
import { useTheme } from './theme/ThemeContext';

export default function AppContent() {
  const { session, isLoading } = useAuth();
  const { theme, colors } = useTheme();

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!session) {
    return <AuthScreen />;
  }

  return (
    <GoalProvider>
      <NutritionDiaryProvider>
        <NavigationContainer>
          <RootTabNavigator />
          <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
        </NavigationContainer>
      </NutritionDiaryProvider>
    </GoalProvider>
  );
}
