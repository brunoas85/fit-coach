import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { itemMacros, searchFoods, type Food, type PlateItem } from '../lib/nutrition/foods';
import { useThemeColors } from '../theme/ThemeContext';
import Text from './AppText';
import Stepper from './Stepper';

type BuscadorAlimentosProps = {
  items: PlateItem[];
  onChange: (items: PlateItem[]) => void;
};

/** Arma el plato eligiendo alimentos y porciones, sin tener que saber sus calorías. */
export default function BuscadorAlimentos({ items, onChange }: BuscadorAlimentosProps) {
  const colors = useThemeColors();
  const [query, setQuery] = useState('');
  const results = searchFoods(query);

  const handleAdd = (food: Food) => {
    onChange([...items, { food, portionIndex: 0, quantity: 1 }]);
    setQuery('');
  };

  const updateItem = (index: number, changes: Partial<PlateItem>) =>
    onChange(items.map((item, i) => (i === index ? { ...item, ...changes } : item)));

  return (
    <View className="mb-3">
      <Text className="mb-1.5 text-xs text-text-muted">¿Qué comiste?</Text>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Buscá un alimento, ej. milanesa"
        placeholderTextColor={colors['text-muted']}
        accessibilityLabel="Buscar alimento"
        autoCorrect={false}
        maxLength={40}
        className="mb-2 rounded-xl border border-border bg-surface-alt px-4 py-3 font-normal text-base text-text-primary"
      />

      {results.map((food) => (
        <Pressable
          key={food.name}
          onPress={() => handleAdd(food)}
          accessibilityRole="button"
          className="mb-1 min-h-[44px] flex-row items-center justify-between rounded-xl border border-border bg-surface px-3 py-2 active:opacity-70"
        >
          <Text className="flex-1 text-sm font-semibold text-text-primary">{food.name}</Text>
          <Text className="ml-2 text-xs text-text-secondary">
            {food.portions[0].label}: {Math.round((food.kcal * food.portions[0].grams) / 100)} kcal
          </Text>
        </Pressable>
      ))}
      {query.trim() !== '' && results.length === 0 && (
        <Text className="mb-2 text-sm text-text-secondary">
          No está en la lista. Probá con otro nombre, con algo parecido o cargá los valores a mano.
        </Text>
      )}

      {items.map((item, index) => (
        <View key={index} className="mt-2 rounded-xl border border-border bg-surface p-3">
          <View className="mb-2 flex-row items-start justify-between">
            <View className="flex-1">
              <Text className="text-sm font-bold text-text-primary">{item.food.name}</Text>
              <Text className="mt-0.5 text-xs text-text-secondary">
                {Math.round(itemMacros(item).kcal)} kcal
              </Text>
            </View>
            <Pressable
              onPress={() => onChange(items.filter((_, i) => i !== index))}
              accessibilityLabel={`Quitar ${item.food.name}`}
              className="ml-2 rounded-full bg-surface-alt px-3 py-1.5 active:opacity-70"
            >
              <Text className="text-xs font-bold text-danger">Quitar</Text>
            </Pressable>
          </View>
          <View className="flex-row flex-wrap items-center gap-2">
            {item.food.portions.map((portion, portionIndex) => {
              const isSelected = portionIndex === item.portionIndex;
              return (
                <Pressable
                  key={portion.label}
                  onPress={() => updateItem(index, { portionIndex })}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  className={`rounded-full border bg-surface-alt px-3 py-1.5 active:opacity-80 ${
                    isSelected ? 'border-primary' : 'border-border'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${isSelected ? 'text-text-primary' : 'text-text-secondary'}`}
                  >
                    {portion.label} ({portion.grams} g)
                  </Text>
                </Pressable>
              );
            })}
            <Stepper
              value={item.quantity}
              onChange={(quantity) => updateItem(index, { quantity })}
              step={0.5}
              min={0.5}
              suffix=" porc."
            />
          </View>
        </View>
      ))}
    </View>
  );
}
