import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import type { GoalType } from '../database.types';
import { DEFAULT_GOAL, GOAL_ORDER } from './goalProfiles';

export const SELECTED_GOAL_STORAGE_KEY = 'fit-coach:selected-goal';

export type GoalContextValue = {
  goal: GoalType;
  setGoal: (goal: GoalType) => void;
  isLoading: boolean;
};

const GoalContext = createContext<GoalContextValue | undefined>(undefined);

function isGoalType(value: string): value is GoalType {
  return (GOAL_ORDER as string[]).includes(value);
}

export function GoalProvider({ children }: { children: React.ReactNode }) {
  const [goal, setGoalState] = useState<GoalType>(DEFAULT_GOAL);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const stored = await AsyncStorage.getItem(SELECTED_GOAL_STORAGE_KEY);
        if (isMounted && stored && isGoalType(stored)) {
          setGoalState(stored);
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

  const setGoal = (nextGoal: GoalType) => {
    setGoalState(nextGoal);
    AsyncStorage.setItem(SELECTED_GOAL_STORAGE_KEY, nextGoal).catch((error) => {
      console.warn('No se pudo persistir el objetivo seleccionado.', error);
    });
  };

  const value = useMemo<GoalContextValue>(
    () => ({ goal, setGoal, isLoading }),
    [goal, isLoading]
  );

  return <GoalContext.Provider value={value}>{children}</GoalContext.Provider>;
}

export function useGoal(): GoalContextValue {
  const context = useContext(GoalContext);
  if (context === undefined) {
    throw new Error('useGoal debe usarse dentro de un GoalProvider.');
  }
  return context;
}
