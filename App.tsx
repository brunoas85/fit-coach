import './global.css';

import { SafeAreaProvider } from 'react-native-safe-area-context';

import AppContent from './src/AppContent';
import { AuthProvider } from './src/lib/auth/AuthContext';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
