
import { lightColors, darkColors } from './colors';
import { typography } from './typography';
import { spacing, borderRadius } from './spacing';

export const themes = {
  light: {
    mode: 'light',
    colors: lightColors,
    typography,
    spacing,
    borderRadius,
  },
  dark: {
    mode: 'dark',
    colors: darkColors,
    typography,
    spacing,
    borderRadius,
  },
} as const;

export type Theme = typeof themes.light | typeof themes.dark;
