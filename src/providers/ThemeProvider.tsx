
import React, {
  createContext,
  useContext,
  useMemo,
  ReactNode,
} from "react";

import { useColorScheme } from "react-native";

export type Theme = {
  colors: {
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    primary: string;
    secondary: string;
    border: string;
  };
};

export const lightTheme: Theme = {
  colors: {
    background: "#FFFFFF",
    surface: "#F7F7F7",
    text: "#111111",
    textSecondary: "#666666",
    primary: "#FE4D00",
    secondary: "#FF8A50",
    border: "#E4E4E4",
  },
};

export const darkTheme: Theme = {
  colors: {
    background: "#04070F",
    surface: "#0A0D15",
    text: "#FFFFFF",
    textSecondary: "#A0A0A0",
    primary: "#FE4D00",
    secondary: "#FF8A50",
    border: "#272A33",
  },
};

export type ThemeContextType = {
  theme: Theme;
  mode: "light" | "dark";
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const colorScheme = useColorScheme();

  const mode: "light" | "dark" =
    colorScheme === "dark" ? "dark" : "light";

  const theme = useMemo(
    () => (mode === "dark" ? darkTheme : lightTheme),
    [mode]
  );

  const value = useMemo(
    () => ({
      theme,
      mode,
    }),
    [theme, mode]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
};
