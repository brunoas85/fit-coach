import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../lib/auth/AuthContext';
import { GOAL_ORDER, GOAL_PROFILES } from '../lib/goals/goalProfiles';
import { useGoal } from '../lib/goals/GoalContext';

export default function ObjetivosScreen() {
  const insets = useSafeAreaInsets();
  const { goal, setGoal } = useGoal();
  const { signOut } = useAuth();

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingTop: 20, paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-6">
          <Text className="text-xs font-bold uppercase tracking-widest text-primary">
            Módulo de objetivos
          </Text>
          <Text className="mt-1 text-3xl font-black text-text-primary">Elegí tu objetivo</Text>
          <Text className="mt-1 text-sm text-text-secondary">
            Tu objetivo define el foco de las rutinas y los tiempos de descanso sugeridos.
          </Text>
        </View>

        {GOAL_ORDER.map((goalType) => {
          const profile = GOAL_PROFILES[goalType];
          const isSelected = goalType === goal;

          return (
            <Pressable
              key={goalType}
              onPress={() => setGoal(goalType)}
              className={`mb-3 rounded-2xl border px-4 py-4 active:opacity-80 ${
                isSelected ? 'border-primary bg-surface' : 'border-border bg-surface'
              }`}
            >
              <View className="mb-2 flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <View
                    className={`mr-3 h-7 w-7 items-center justify-center rounded-full ${
                      isSelected ? 'bg-primary' : 'bg-surface-alt'
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        isSelected ? 'text-background' : 'text-text-secondary'
                      }`}
                    >
                      {isSelected ? '✓' : ''}
                    </Text>
                  </View>
                  <Text
                    className={`text-lg font-extrabold ${
                      isSelected ? 'text-primary' : 'text-text-primary'
                    }`}
                  >
                    {profile.displayName}
                  </Text>
                </View>

                {isSelected && (
                  <View className="rounded-full bg-primary/10 px-2 py-0.5">
                    <Text className="text-[10px] font-bold uppercase tracking-wide text-primary">
                      Seleccionado
                    </Text>
                  </View>
                )}
              </View>

              <Text className="mb-2 text-sm font-medium text-text-secondary">{profile.focus}</Text>
              <Text className="mb-3 text-xs text-text-muted">{profile.notes}</Text>

              <View className="flex-row items-center">
                <Text className="text-[11px] uppercase tracking-wide text-text-muted">
                  Descanso: {profile.restSecondsMin}-{profile.restSecondsMax}s
                </Text>
              </View>
            </Pressable>
          );
        })}

        <View className="mt-4">
          <PrimaryButton label="Cerrar sesión" onPress={signOut} variant="outline" />
        </View>
      </ScrollView>
    </View>
  );
}
