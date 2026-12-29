import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Text from '../components/AppText';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../lib/auth/AuthContext';
import { GOAL_PROFILES } from '../lib/goals/goalProfiles';
import type { HistorySession } from '../lib/training/workoutStore';
import { fetchHistory } from '../lib/training/workoutStore';
import { useThemeColors } from '../theme/ThemeContext';

const PAGE_SIZE = 20;
const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

function formatDate(iso: string): string {
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${DAYS[date.getDay()]} ${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

function describeSession(session: HistorySession): string {
  const sets = session.exercises.flatMap((exercise) => exercise.sets);
  const volumeKg = Math.round(sets.reduce((total, set) => total + set.reps * set.weightKg, 0));
  const steps = session.notes?.split('\n')[1];
  const parts = [steps ?? `${sets.length} ${sets.length === 1 ? 'serie' : 'series'}`];
  if (volumeKg > 0) parts.push(`${volumeKg} kg en total`);
  if (session.endedAt) {
    const minutes = Math.round((Date.parse(session.endedAt) - Date.parse(session.startedAt)) / 60000);
    parts.push(`${Math.max(1, minutes)} min`);
  } else {
    parts.push('sin terminar');
  }
  return parts.join(' · ');
}

export default function HistorialScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const { user } = useAuth();
  const userId = user?.id;
  const [sessions, setSessions] = useState<HistorySession[] | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  // Descarta respuestas viejas si se pidió otra carga después.
  const requestId = useRef(0);

  const load = useCallback(
    async (offset: number) => {
      if (!userId) return;
      const currentRequest = ++requestId.current;
      setIsLoading(true);
      setHasError(false);
      try {
        const page = await fetchHistory(userId, offset, PAGE_SIZE);
        if (currentRequest !== requestId.current) return;
        setSessions((prev) => (offset === 0 ? page.sessions : [...(prev ?? []), ...page.sessions]));
        setHasMore(page.hasMore);
      } catch (error) {
        if (currentRequest !== requestId.current) return;
        console.warn('No se pudo cargar el historial.', error);
        setHasError(true);
      } finally {
        if (currentRequest === requestId.current) setIsLoading(false);
      }
    },
    [userId]
  );

  // Se recarga al entrar a la pestaña para incluir lo recién entrenado.
  useFocusEffect(
    useCallback(() => {
      load(0);
      return () => {
        requestId.current++;
      };
    }, [load])
  );

  return (
    <ScrollView
      className="flex-1 bg-background px-5"
      contentContainerStyle={{ paddingTop: 20, paddingBottom: insets.bottom + 32 }}
    >
      {hasError && (
        <View className="mb-4 rounded-2xl border border-border bg-surface p-4">
          <Text className="mb-3 text-sm text-text-primary">
            No se pudo cargar el historial. Revisá tu conexión.
          </Text>
          <PrimaryButton label="Reintentar" onPress={() => load(0)} variant="outline" />
        </View>
      )}

      {sessions === null && isLoading && <ActivityIndicator color={colors.primary} />}

      {sessions?.length === 0 && !hasError && (
        <Text className="text-center text-sm text-text-secondary">
          Todavía no hay entrenamientos. Cuando hagas uno, va a aparecer acá.
        </Text>
      )}

      {sessions?.map((session) => (
        <View key={session.id} className="mb-4 rounded-2xl border border-border bg-surface p-4">
          <Text className="text-lg font-bold text-text-primary">{formatDate(session.startedAt)}</Text>
          {session.goal && (
            <Text className="text-sm font-semibold text-primary">
              {GOAL_PROFILES[session.goal].displayName}
            </Text>
          )}
          {session.notes && (
            <Text className="text-sm font-semibold text-primary">{session.notes.split('\n')[0]}</Text>
          )}
          <Text className="mb-2 mt-1 text-xs text-text-secondary">{describeSession(session)}</Text>

          {session.exercises.map((exercise) => (
            <View key={exercise.exerciseId} className="mt-2">
              <Text className="text-sm font-semibold text-text-primary">{exercise.name}</Text>
              <Text className="text-sm text-text-secondary">
                {exercise.sets
                  .map((set) => (set.weightKg > 0 ? `${set.weightKg} kg × ${set.reps}` : `${set.reps} reps`))
                  .join('  ·  ')}
              </Text>
            </View>
          ))}
        </View>
      ))}

      {hasMore && !hasError && (
        <PrimaryButton
          label={isLoading ? 'Cargando...' : 'Ver más'}
          onPress={() => load(sessions?.length ?? 0)}
          variant="outline"
          disabled={isLoading}
        />
      )}
    </ScrollView>
  );
}
