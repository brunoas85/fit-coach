import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import type { BodyData } from '../lib/nutrition/calories';
import { ageOn } from '../lib/nutrition/calories';
import type { Profile } from '../lib/profile/ProfileContext';
import { useThemeColors } from '../theme/ThemeContext';
import Text from './AppText';
import PrimaryButton from './PrimaryButton';

const SEX_OPTIONS: { key: BodyData['sex']; label: string }[] = [
  { key: 'female', label: 'Mujer' },
  { key: 'male', label: 'Varón' },
  { key: 'other', label: 'Otro' },
];

type ProfileFormProps = {
  profile: Profile;
  onSave: (name: string, body: BodyData | null) => Promise<void>;
  onCancel?: () => void;
};

/** `dd/mm/aaaa` -> `AAAA-MM-DD`, o null si la fecha no existe. */
function parseDate(text: string): string | null {
  const match = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(text.trim());
  if (!match) return null;
  const [day, month, year] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

const parseNumber = (text: string) => Number(text.trim().replace(',', '.'));

export default function ProfileForm({ profile, onSave, onCancel }: ProfileFormProps) {
  const colors = useThemeColors();
  const { body } = profile;
  const [name, setName] = useState(profile.name ?? '');
  const [sex, setSex] = useState<BodyData['sex'] | null>(body?.sex ?? null);
  const [birth, setBirth] = useState(body ? body.birthDate.split('-').reverse().join('/') : '');
  const [height, setHeight] = useState(body ? String(body.heightCm) : '');
  const [weight, setWeight] = useState(body ? String(body.weightKg) : '');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setError(null);
    if (!name.trim()) return setError('Escribí tu nombre.');

    let nextBody: BodyData | null = null;
    if (body || sex || birth.trim() || height.trim() || weight.trim()) {
      const birthDate = parseDate(birth);
      const age = birthDate ? ageOn(birthDate, new Date()) : -1;
      const heightCm = parseNumber(height);
      const weightKg = parseNumber(weight);
      if (!sex) return setError('Elegí una opción en Sexo, o dejá todos los datos vacíos.');
      if (!birthDate || age < 5 || age > 110) return setError('Revisá la fecha: tiene que ser día/mes/año.');
      if (!(heightCm >= 100 && heightCm <= 250)) return setError('Revisá la altura: va en centímetros, ej. 172.');
      if (!(weightKg >= 25 && weightKg <= 350)) return setError('Revisá el peso: va en kilos, ej. 70,5.');
      nextBody = { sex, birthDate, heightCm, weightKg };
    }

    setIsSaving(true);
    try {
      await onSave(name.trim(), nextBody);
    } catch (cause) {
      console.warn('No se pudo guardar el perfil.', cause);
      setError('No se pudo guardar. Revisá tu conexión y probá de nuevo.');
    } finally {
      setIsSaving(false);
    }
  };

  const renderInput = (
    label: string,
    value: string,
    onChangeText: (text: string) => void,
    placeholder: string,
    keyboardType: 'default' | 'decimal-pad' | 'numbers-and-punctuation' = 'default'
  ) => (
    <View className="mb-3">
      <Text className="mb-1.5 text-xs font-bold text-text-secondary">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors['text-muted']}
        keyboardType={keyboardType}
        accessibilityLabel={label}
        maxLength={40}
        className="rounded-xl border border-border bg-surface-alt px-4 py-3 font-normal text-base text-text-primary"
      />
    </View>
  );

  return (
    <View className="rounded-2xl border border-border bg-surface p-4">
      {renderInput('¿Cómo te llamás?', name, setName, 'Tu nombre')}

      <Text className="mb-3 mt-2 text-sm text-text-secondary">
        Con estos datos calculamos tus calorías del día. Son opcionales y solo los ves vos.
      </Text>
      <Text className="mb-1.5 text-xs font-bold text-text-secondary">Sexo</Text>
      <View className="mb-3 flex-row gap-2">
        {SEX_OPTIONS.map((option) => (
          <Pressable
            key={option.key}
            onPress={() => setSex(option.key)}
            accessibilityRole="radio"
            accessibilityState={{ checked: sex === option.key }}
            className={`flex-1 rounded-xl border bg-surface-alt py-3 active:opacity-80 ${
              sex === option.key ? 'border-primary' : 'border-border'
            }`}
          >
            <Text
              className={`text-center text-sm font-bold ${
                sex === option.key ? 'text-primary' : 'text-text-secondary'
              }`}
            >
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>
      {renderInput('Fecha de nacimiento', birth, setBirth, 'dd/mm/aaaa', 'numbers-and-punctuation')}
      {renderInput('Altura (cm)', height, setHeight, '172', 'decimal-pad')}
      {renderInput('Peso (kg)', weight, setWeight, '70,5', 'decimal-pad')}

      {error && <Text className="mb-3 text-sm text-danger">{error}</Text>}
      <PrimaryButton label={isSaving ? 'Guardando...' : 'Guardar'} onPress={handleSave} disabled={isSaving} />
      {onCancel && (
        <View className="mt-2">
          <PrimaryButton label="Cancelar" onPress={onCancel} variant="outline" disabled={isSaving} />
        </View>
      )}
    </View>
  );
}
