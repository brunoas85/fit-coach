import { Pressable, Text } from 'react-native';

type PrimaryButtonVariant = 'primary' | 'secondary' | 'outline';

type PrimaryButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: PrimaryButtonVariant;
  disabled?: boolean;
  fullWidth?: boolean;
};

const VARIANT_STYLES: Record<PrimaryButtonVariant, { container: string; pressed: string; text: string }> = {
  primary: {
    container: 'bg-primary',
    pressed: 'bg-primary-dark',
    text: 'text-background',
  },
  secondary: {
    container: 'bg-secondary',
    pressed: 'bg-secondary',
    text: 'text-background',
  },
  outline: {
    container: 'bg-transparent border border-border',
    pressed: 'bg-surface-alt',
    text: 'text-text-primary',
  },
};

/**
 * Botón de acción principal reusable, pensado para ser el único elemento de
 * más jerarquía visual en cada pantalla (CTA). Reusa la paleta de
 * `src/theme/colors.js` para mantener consistencia entre módulos.
 */
export default function PrimaryButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  fullWidth = true,
}: PrimaryButtonProps) {
  const styles = VARIANT_STYLES[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`${fullWidth ? 'w-full' : 'self-start'} items-center justify-center rounded-2xl px-6 py-4 active:opacity-80 ${
        disabled ? 'bg-surface-alt' : styles.container
      }`}
    >
      <Text
        className={`text-base font-bold uppercase tracking-wide ${
          disabled ? 'text-text-muted' : styles.text
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
