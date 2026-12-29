import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { useAuth } from '../auth/AuthContext';
import { useDayKey } from '../useDayKey';

export type MealType = 'desayuno' | 'almuerzo' | 'merienda' | 'cena' | 'snack';

export type MealEntry = {
  id: string;
  mealType: MealType;
  photoUri: string | null;
  /** Qué se comió; falta en las comidas cargadas solo con números. */
  description?: string;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  loggedAt: string;
};

const storageKeyFor = (userId: string, dayKey: string) =>
  `fit-coach:nutrition-diary:${userId}:${dayKey}`;

export type NutritionDiaryContextValue = {
  entries: MealEntry[];
  addEntry: (entry: Omit<MealEntry, 'id' | 'loggedAt'>) => void;
  removeEntry: (id: string) => void;
  isLoading: boolean;
};

const NutritionDiaryContext = createContext<NutritionDiaryContextValue | undefined>(undefined);

export function NutritionDiaryProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const storageKey = storageKeyFor(user?.id ?? 'anonimo', useDayKey());
  const [entries, setEntries] = useState<MealEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setEntries([]);
    setIsLoading(true);

    (async () => {
      try {
        const stored = await AsyncStorage.getItem(storageKey);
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
  }, [storageKey]);

  const persist = (nextEntries: MealEntry[]) => {
    AsyncStorage.setItem(storageKey, JSON.stringify(nextEntries)).catch(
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
    [entries, isLoading, storageKey]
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
