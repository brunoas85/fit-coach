import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { vars } from 'nativewind';

import { PALETTES, toRgbTriplet, type ColorToken, type ThemeName } from './palettes';

export const THEME_STORAGE_KEY = 'fit-coach:theme-preference';

export type ThemeContextValue = {
  theme: ThemeName;
  colors: Record<ColorToken, string>;
  toggleTheme: () => void;
  setTheme: (next: ThemeName) => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function isThemeName(value: unknown): value is ThemeName {
  return value === 'dark' || value === 'light';
}

function buildThemeVars(theme: ThemeName) {
  const palette = PALETTES[theme];
  const entries = Object.entries(palette).map(([token, hex]) => [
    `--color-${token}`,
    toRgbTriplet(hex),
  ]);
  return vars(Object.fromEntries(entries));
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Default 'dark' para que el look no cambie hasta que el usuario elija explícitamente.
  const [theme, setThemeState] = useState<ThemeName>('dark');

  useEffect(() => {
    let isMounted = true;

    (async () => {
      const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (isMounted && isThemeName(stored)) {
        setThemeState(stored);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  const persist = (nextTheme: ThemeName) => {
    AsyncStorage.setItem(THEME_STORAGE_KEY, nextTheme).catch((error) => {
      console.warn('No se pudo persistir la preferencia de tema.', error);
    });
  };

  const setTheme = (next: ThemeName) => {
    setThemeState(next);
    persist(next);
  };

  const toggleTheme = () => {
    setThemeState((prev) => {
      const next: ThemeName = prev === 'dark' ? 'light' : 'dark';
      persist(next);
      return next;
    });
  };

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, colors: PALETTES[theme], toggleTheme, setTheme }),
    [theme],
  );

  return (
    <ThemeContext.Provider value={value}>
      <View className="flex-1" style={buildThemeVars(theme)}>
        {children}
      </View>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme debe usarse dentro de un ThemeProvider.');
  }
  return context;
}

export function useThemeColors(): Record<ColorToken, string> {
  return useTheme().colors;
}
