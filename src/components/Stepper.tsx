import { Pressable, Text, View } from 'react-native';

type StepperProps = {
  value: number;
  onChange: (value: number) => void;
  step: number;
  suffix: string;
  disabled?: boolean;
  min?: number;
};

/**
 * Control +/- reusable para valores numéricos (peso, reps, macros). Extraído
 * de src/components/SetRow.tsx para poder reusarlo en el form de comidas de
 * NutricionScreen.tsx.
 */
export default function Stepper({ value, onChange, step, suffix, disabled = false, min = 0 }: StepperProps) {
  return (
    <View className="flex-row items-center rounded-xl bg-surface-alt">
      <Pressable
        disabled={disabled}
        onPress={() => onChange(Math.max(min, value - step))}
        className="h-10 w-10 items-center justify-center active:opacity-60"
      >
        <Text className="text-lg font-bold text-text-primary">-</Text>
      </Pressable>
      <View className="min-w-[56px] items-center">
        <Text className="text-base font-extrabold text-text-primary">
          {value}
          <Text className="text-xs font-semibold text-text-secondary">{suffix}</Text>
        </Text>
      </View>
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
