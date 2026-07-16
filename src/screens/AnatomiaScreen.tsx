import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import {
  MUSCLE_GROUPS,
  getMuscleExerciseFamilies,
  type BodyView,
  type MuscleGroupSlug,
} from '../lib/anatomy/muscleGroups';
import { useThemeColors } from '../theme/ThemeContext';

const VIEW_OPTIONS: { key: BodyView; label: string }[] = [
  { key: 'front', label: 'Frente' },
  { key: 'back', label: 'Espalda' },
];

export default function AnatomiaScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const [activeView, setActiveView] = useState<BodyView>('front');
  const [selectedSlug, setSelectedSlug] = useState<MuscleGroupSlug | undefined>(undefined);

  const visibleGroups = useMemo(
    () => MUSCLE_GROUPS.filter((group) => group.view === activeView),
    [activeView],
  );

  const selectedGroup = selectedSlug
    ? MUSCLE_GROUPS.find((group) => group.slug === selectedSlug)
    : undefined;

  const exerciseFamilies = selectedSlug ? getMuscleExerciseFamilies(selectedSlug) : [];

  const handleChangeView = (view: BodyView) => {
    setActiveView(view);
    setSelectedSlug((prev) => {
      if (!prev) return prev;
      const stillVisible = MUSCLE_GROUPS.find((group) => group.slug === prev)?.view === view;
      return stillVisible ? prev : undefined;
    });
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingTop: 20, paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-6">
          <Text className="text-xs font-bold uppercase tracking-widest text-primary">
            Enciclopedia anatómica
          </Text>
          <Text className="mt-1 text-3xl font-black text-text-primary">Mapa muscular</Text>
          <Text className="mt-1 text-sm text-text-secondary">
            Tocá un músculo en el cuerpo para ver qué ejercicios lo activan.
          </Text>
        </View>

        <View className="mb-5 flex-row gap-2">
          {VIEW_OPTIONS.map((option) => {
            const isActive = option.key === activeView;

            return (
              <Pressable
                key={option.key}
                onPress={() => handleChangeView(option.key)}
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

        <View className="mb-6 items-center rounded-2xl border border-border bg-surface py-4">
          <Svg width={220} height={440} viewBox="0 0 200 400">
            <Circle cx={100} cy={35} r={22} fill={colors.surface} stroke={colors.border} strokeWidth={2} />
            <Rect
              x={68}
              y={60}
              width={64}
              height={110}
              rx={20}
              fill={colors.surface}
              stroke={colors.border}
              strokeWidth={2}
            />
            <Path
              d="M68 70 L38 75 L34 150 L48 152 L58 90 Z"
              fill={colors.surface}
              stroke={colors.border}
              strokeWidth={2}
            />
            <Path
              d="M132 70 L162 75 L166 150 L152 152 L142 90 Z"
              fill={colors.surface}
              stroke={colors.border}
              strokeWidth={2}
            />
            <Path
              d="M74 168 L70 260 L92 260 L98 170 Z"
              fill={colors.surface}
              stroke={colors.border}
              strokeWidth={2}
            />
            <Path
              d="M126 168 L130 260 L108 260 L102 170 Z"
              fill={colors.surface}
              stroke={colors.border}
              strokeWidth={2}
            />
            <Rect
              x={70}
              y={260}
              width={24}
              height={110}
              rx={10}
              fill={colors.surface}
              stroke={colors.border}
              strokeWidth={2}
            />
            <Rect
              x={106}
              y={260}
              width={24}
              height={110}
              rx={10}
              fill={colors.surface}
              stroke={colors.border}
              strokeWidth={2}
            />

            {visibleGroups.map((group) => {
              const isSelected = group.slug === selectedSlug;

              return (
                <Ellipse
                  key={group.slug}
                  cx={group.hotspot.cx}
                  cy={group.hotspot.cy}
                  rx={group.hotspot.rx}
                  ry={group.hotspot.ry}
                  fill={colors.primary}
                  fillOpacity={isSelected ? 0.65 : 0.35}
                  stroke={isSelected ? colors.primary : 'transparent'}
                  strokeWidth={isSelected ? 2 : 0}
                  // react-native-svg propaga eventos táctiles a nivel de shape,
                  // por lo que no hace falta envolver cada Ellipse en un Pressable.
                  onPress={() => setSelectedSlug(group.slug)}
                />
              );
            })}
          </Svg>
        </View>

        {!selectedGroup && (
          <Text className="text-center text-sm text-text-secondary">
            Tocá un músculo en el cuerpo para ver qué ejercicios lo activan.
          </Text>
        )}

        {selectedGroup && (
          <View>
            <Text className="mb-3 text-xl font-extrabold text-text-primary">{selectedGroup.name}</Text>

            {exerciseFamilies.length === 0 && (
              <Text className="text-sm text-text-secondary">
                Todavía no hay ejercicios cargados para este grupo.
              </Text>
            )}

            {exerciseFamilies.map((family) => (
              <View
                key={family.slotSlug}
                className="mb-3 rounded-2xl border border-border bg-surface px-4 py-3"
              >
                <Text className="text-base font-bold text-text-primary">{family.primaryName}</Text>
                {family.equivalentNames.length > 0 && (
                  <Text className="mt-1 text-xs text-text-muted">
                    También: {family.equivalentNames.join(', ')}
                  </Text>
                )}
                <Text className="mt-2 text-xs text-text-secondary">{family.techniqueTip}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
