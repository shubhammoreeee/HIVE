
import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import type { ReactNode } from 'react';

import { themes, type Theme } from './theme';

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const colorScheme = useColorScheme();

  const isDark = colorScheme === 'dark';

  const value = useMemo<ThemeContextType>(
    () => ({
      theme: isDark ? themes.dark : themes.light,
      isDark,
    }),
    [isDark]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);

  if (context === null) {
    throw new Error('useTheme must be used within ThemeProvider');
  }

  return context;
}
