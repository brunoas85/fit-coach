import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type MealType = 'desayuno' | 'almuerzo' | 'merienda' | 'cena' | 'snack';

export type MealEntry = {
  id: string;
  mealType: MealType;
  photoUri: string | null;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  loggedAt: string;
};

function todayDateKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const NUTRITION_DIARY_STORAGE_KEY = `fit-coach:nutrition-diary:${todayDateKey()}`;

export type NutritionDiaryContextValue = {
  entries: MealEntry[];
  addEntry: (entry: Omit<MealEntry, 'id' | 'loggedAt'>) => void;
  removeEntry: (id: string) => void;
  isLoading: boolean;
};

const NutritionDiaryContext = createContext<NutritionDiaryContextValue | undefined>(undefined);

export function NutritionDiaryProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<MealEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const stored = await AsyncStorage.getItem(NUTRITION_DIARY_STORAGE_KEY);
        if (isMounted && stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setEntries(parsed);
          }
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  const persist = (nextEntries: MealEntry[]) => {
    AsyncStorage.setItem(NUTRITION_DIARY_STORAGE_KEY, JSON.stringify(nextEntries)).catch(
      (error) => {
        console.warn('No se pudo persistir el diario de comidas.', error);
      }
    );
  };

  const addEntry = (entry: Omit<MealEntry, 'id' | 'loggedAt'>) => {
    const newEntry: MealEntry = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      loggedAt: new Date().toISOString(),
    };
    setEntries((current) => {
      const next = [...current, newEntry];
      persist(next);
      return next;
    });
  };

  const removeEntry = (id: string) => {
    setEntries((current) => {
      const next = current.filter((entry) => entry.id !== id);
      persist(next);
      return next;
    });
  };

  const value = useMemo<NutritionDiaryContextValue>(
    () => ({ entries, addEntry, removeEntry, isLoading }),
    [entries, isLoading]
  );

  return (
    <NutritionDiaryContext.Provider value={value}>{children}</NutritionDiaryContext.Provider>
  );
}

export function useNutritionDiary(): NutritionDiaryContextValue {
  const context = useContext(NutritionDiaryContext);
  if (context === undefined) {
    throw new Error('useNutritionDiary debe usarse dentro de un NutritionDiaryProvider.');
  }
  return context;
}
