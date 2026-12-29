import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Text from '../components/AppText';
import PrimaryButton from '../components/PrimaryButton';
import ProfileForm from '../components/ProfileForm';
import { ACTIVITIES, ACTIVITY_ORDER, type ActivityType } from '../lib/profile/activities';
import { useProfile } from '../lib/profile/ProfileContext';
import type { RootTabParamList } from '../navigation/RootTabNavigator';
import { useThemeColors } from '../theme/ThemeContext';

function greetingFor(hour: number): string {
  if (hour >= 5 && hour < 12) return '¡Buen día';
  if (hour >= 12 && hour < 20) return '¡Buenas tardes';
  return '¡Buenas noches';
}

export default function HoyScreen({ navigation }: BottomTabScreenProps<RootTabParamList, 'Hoy'>) {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const { profile, activity, hasError, reload, saveProfile, saveActivity } = useProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [savingActivity, setSavingActivity] = useState<ActivityType | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);

  const handleSelect = async (nextActivity: ActivityType) => {
    setSavingActivity(nextActivity);
    setSaveFailed(false);
    try {
      await saveActivity(nextActivity);
    } catch (error) {
      console.warn('No se pudo guardar la actividad del día.', error);
      setSaveFailed(true);
    } finally {
      setSavingActivity(null);
    }
  };

  const greeting = greetingFor(new Date().getHours());
  const showForm = profile !== null && (!profile.name || isEditing);
  const selected = savingActivity ?? activity;

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingTop: 20, paddingBottom: insets.bottom + 32 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {hasError && (
          <View className="mb-4 rounded-2xl border border-border bg-surface p-4">
            <Text className="mb-3 text-sm text-text-primary">
              No se pudieron cargar tus datos. Revisá tu conexión.
            </Text>
            <PrimaryButton label="Reintentar" onPress={reload} variant="outline" />
          </View>
        )}

        {profile === null && !hasError && <ActivityIndicator color={colors.primary} />}

        {profile !== null && (
          <Text className="mb-1 text-4xl font-bold tracking-tight text-text-primary">
            {profile.name ? `${greeting}, ${profile.name}!` : `${greeting}!`}
          </Text>
        )}

        {showForm && (
          <View className="mt-4">
            <ProfileForm
              profile={profile}
              onSave={async (name, body) => {
                await saveProfile(name, body);
                setIsEditing(false);
              }}
              onCancel={profile.name ? () => setIsEditing(false) : undefined}
            />
          </View>
        )}

        {profile !== null && !showForm && (
          <>
            <Text className="mb-5 text-lg text-text-secondary">¿Qué actividad vas a hacer hoy?</Text>

            <View className="flex-row flex-wrap justify-between">
              {ACTIVITY_ORDER.map((key) => {
                const isSelected = key === selected;
                return (
                  <Pressable
                    key={key}
                    onPress={() => handleSelect(key)}
                    disabled={savingActivity !== null}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected }}
                    className={`mb-3 w-[48%] rounded-2xl border px-4 py-5 active:opacity-80 ${
                      isSelected ? 'border-primary bg-primary' : 'border-border bg-surface'
                    }`}
                  >
                    <Text
                      className={`text-center text-lg font-bold ${
                        isSelected ? 'text-on-accent' : 'text-text-primary'
                      }`}
                    >
                      {ACTIVITIES[key].label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {saveFailed && (
              <Text className="mb-3 text-sm text-danger">
                No se pudo guardar la actividad. Revisá tu conexión y elegila de nuevo.
              </Text>
            )}

            {activity && savingActivity === null && !saveFailed && (
              <View className="mt-2 rounded-2xl border border-border bg-surface p-4">
                <Text className="mb-4 text-base text-text-primary">{ACTIVITIES[activity].cheer}</Text>
                <PrimaryButton label="Ver entrenamiento" onPress={() => navigation.navigate('Entrenamiento')} />
                {ACTIVITIES[activity].usesGps && (
                  <View className="mt-2">
                    <PrimaryButton
                      label="Registrar recorrido"
                      onPress={() => navigation.navigate('Recorrido')}
                      variant="outline"
                    />
                  </View>
                )}
              </View>
            )}

            <Pressable onPress={() => setIsEditing(true)} className="mt-6 self-center p-2 active:opacity-70">
              <Text className="text-sm font-semibold text-primary">
                {profile.body ? 'Editar mis datos' : 'Completar mis datos para calcular calorías'}
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
