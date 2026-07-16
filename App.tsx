import './global.css';

import { SafeAreaProvider } from 'react-native-safe-area-context';

import AppContent from './src/AppContent';
import { AuthProvider } from './src/lib/auth/AuthContext';
import { ThemeProvider } from './src/theme/ThemeContext';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
