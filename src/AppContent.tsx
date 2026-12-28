import { useFonts } from 'expo-font';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';

import AuthScreen from './screens/AuthScreen';
import RootTabNavigator from './navigation/RootTabNavigator';
import { useAuth } from './lib/auth/AuthContext';
import { GoalProvider } from './lib/goals/GoalContext';
import { ProfileProvider } from './lib/profile/ProfileContext';
import { NutritionDiaryProvider } from './lib/nutrition/NutritionDiaryContext';
import { APP_FONTS } from './theme/fonts';
import { useTheme } from './theme/ThemeContext';

export default function AppContent() {
  const { session, isLoading } = useAuth();
  const { theme, colors } = useTheme();

  // Si la tipografía falla al cargar, la app abre igual con la del sistema.
  const [fontsLoaded, fontError] = useFonts(APP_FONTS);

  if (isLoading || (!fontsLoaded && !fontError)) {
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
      <ProfileProvider>
        <NutritionDiaryProvider>
          <NavigationContainer>
            <RootTabNavigator />
            <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
          </NavigationContainer>
        </NutritionDiaryProvider>
      </ProfileProvider>
    </GoalProvider>
  );
}
