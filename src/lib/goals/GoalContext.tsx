import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { useAuth } from '../auth/AuthContext';
import type { GoalType } from '../database.types';
import { supabase } from '../supabase';
import { DEFAULT_GOAL } from './goalProfiles';

export type GoalContextValue = {
  goal: GoalType;
  setGoal: (goal: GoalType) => void;
  isLoading: boolean;
};

const GoalContext = createContext<GoalContextValue | undefined>(undefined);

export function GoalProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  // Supabase entrega un objeto `user` nuevo en cada refresco de token; dependemos
  // solo del id para no recargar el objetivo en medio de un entrenamiento.
  const userId = user?.id;
  const [goal, setGoalState] = useState<GoalType>(DEFAULT_GOAL);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setGoalState(DEFAULT_GOAL);
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    setIsLoading(true);

    (async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('goal')
          .eq('id', userId)
          .single();

        if (isMounted && !error) {
          setGoalState(data.goal ?? DEFAULT_GOAL);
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
  }, [userId]);

  const setGoal = (nextGoal: GoalType) => {
    setGoalState(nextGoal);
    if (!user) {
      return;
    }
    supabase
      .from('profiles')
      .update({ goal: nextGoal })
      .eq('id', user.id)
      .then(({ error }) => {
        if (error) {
          console.warn('No se pudo persistir el objetivo seleccionado.', error);
        }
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
