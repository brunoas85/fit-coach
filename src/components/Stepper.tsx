import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import Text from './AppText';

type StepperProps = {
  value: number;
  onChange: (value: number) => void;
  step: number;
  suffix: string;
  disabled?: boolean;
  min?: number;
  /** Permite además escribir el valor (útil para pesos altos). */
  editable?: boolean;
  accessibilityLabel?: string;
};

/**
 * Control +/- reusable para valores numéricos (peso, reps, macros). Extraído
 * de src/components/SetRow.tsx para poder reusarlo en el form de comidas de
 * NutricionScreen.tsx.
 */
export default function Stepper({
  value,
  onChange,
  step,
  suffix,
  disabled = false,
  min = 0,
  editable = false,
  accessibilityLabel,
}: StepperProps) {
  // Texto en edición (ej. "62," a medio escribir); null cuando no se está editando.
  const [draft, setDraft] = useState<string | null>(null);

  const handleChangeText = (text: string) => {
    if (!/^\d{0,3}([.,]\d{0,2})?$/.test(text)) return;
    setDraft(text);
    const parsed = Number(text.replace(',', '.'));
    if (text !== '' && Number.isFinite(parsed)) {
      onChange(Math.max(min, parsed));
    }
  };

  return (
    <View className="flex-row items-center rounded-xl bg-surface-alt">
      <Pressable
        disabled={disabled}
        onPress={() => onChange(Math.max(min, value - step))}
        className="h-10 w-10 items-center justify-center active:opacity-60"
      >
        <Text className="text-lg font-bold text-text-primary">-</Text>
      </Pressable>
      {editable && !disabled ? (
        <View className="flex-row items-center">
          <TextInput
            value={draft ?? String(value)}
            onChangeText={handleChangeText}
            onFocus={() => setDraft(String(value))}
            onBlur={() => setDraft(null)}
            keyboardType="decimal-pad"
            selectTextOnFocus
            accessibilityLabel={accessibilityLabel}
            className="h-10 w-[52px] p-0 text-center text-base font-bold text-text-primary"
          />
          <Text className="text-xs font-semibold text-text-secondary">{suffix}</Text>
        </View>
      ) : (
        <View className="min-w-[56px] items-center">
          <Text className="text-base font-bold text-text-primary">
            {value}
            <Text className="text-xs font-semibold text-text-secondary">{suffix}</Text>
          </Text>
        </View>
      )}
      <Pressable
        disabled={disabled}
        onPress={() => onChange(value + step)}
        className="h-10 w-10 items-center justify-center active:opacity-60"
      >
        <Text className="text-lg font-bold text-text-primary">+</Text>
      </Pressable>
    </View>
  );
}
