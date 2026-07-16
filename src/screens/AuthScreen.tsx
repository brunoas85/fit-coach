import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../lib/auth/AuthContext';
import { useThemeColors } from '../theme/ThemeContext';

type AuthMode = 'sign-in' | 'sign-up';

const MODE_OPTIONS: { key: AuthMode; label: string }[] = [
  { key: 'sign-in', label: 'Iniciar sesión' },
  { key: 'sign-up', label: 'Crear cuenta' },
];

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { signIn, signUp } = useAuth();
  const colors = useThemeColors();

  const [mode, setMode] = useState<AuthMode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false);

  const isFormValid = email.trim().length > 0 && password.length > 0;

  const submitLabel = useMemo(() => {
    if (isSubmitting) {
      return mode === 'sign-in' ? 'Ingresando...' : 'Creando cuenta...';
    }
    return mode === 'sign-in' ? 'Iniciar sesión' : 'Crear cuenta';
  }, [mode, isSubmitting]);

  const handleChangeMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMessage(null);
    setNeedsEmailConfirmation(false);
  };

  const handleSubmit = async () => {
    if (!isFormValid || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    setNeedsEmailConfirmation(false);

    try {
      if (mode === 'sign-in') {
        const { error } = await signIn(email.trim(), password);
        if (error) {
          setErrorMessage(error);
        }
      } else {
        const { error, needsEmailConfirmation: pendingConfirmation } = await signUp(email.trim(), password);
        if (error) {
          setErrorMessage(error);
        } else if (pendingConfirmation) {
          setNeedsEmailConfirmation(true);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingTop: insets.top + 40, paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View className="mb-8">
          <Text className="text-xs font-bold uppercase tracking-widest text-primary">Fit Coach</Text>
          <Text className="mt-1 text-3xl font-black text-text-primary">Tu asistente de entrenamiento</Text>
          <Text className="mt-1 text-sm text-text-secondary">
            Iniciá sesión o creá una cuenta para guardar tu progreso.
          </Text>
        </View>

        <View className="mb-6 flex-row gap-2">
          {MODE_OPTIONS.map((option) => {
            const isActive = option.key === mode;

            return (
              <Pressable
                key={option.key}
                onPress={() => handleChangeMode(option.key)}
                className={`flex-1 rounded-2xl border px-4 py-3 active:opacity-80 ${
                  isActive ? 'border-primary bg-surface' : 'border-border bg-surface'
                }`}
              >
                <Text
                  className={`text-center text-sm font-extrabold uppercase tracking-wide ${
                    isActive ? 'text-primary' : 'text-text-secondary'
                  }`}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View className="mb-4">
          <Text className="mb-1.5 text-xs font-bold uppercase tracking-widest text-text-secondary">
            Email
          </Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            placeholder="tu@email.com"
            placeholderTextColor={colors['text-muted']}
            className="rounded-xl border border-border bg-surface-alt px-4 py-3.5 text-base text-text-primary"
          />
        </View>

        <View className="mb-2">
          <Text className="mb-1.5 text-xs font-bold uppercase tracking-widest text-text-secondary">
            Contraseña
          </Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="••••••••"
            placeholderTextColor={colors['text-muted']}
            className="rounded-xl border border-border bg-surface-alt px-4 py-3.5 text-base text-text-primary"
          />
        </View>

        {errorMessage && <Text className="mb-4 mt-2 text-sm text-danger">{errorMessage}</Text>}

        {needsEmailConfirmation && (
          <Text className="mb-4 mt-2 text-sm text-text-secondary">
            Te enviamos un email para confirmar tu cuenta. Confirmalo y después iniciá sesión.
          </Text>
        )}

        <View className="mt-4">
          <PrimaryButton label={submitLabel} onPress={handleSubmit} disabled={!isFormValid || isSubmitting} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
