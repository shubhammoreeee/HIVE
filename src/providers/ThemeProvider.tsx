
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";

// ===============================
// THEME TYPE
// ===============================

export type Theme = {
  colors: {
    primary: string;

    text: {
      primary: string;
      secondary: string;
    };

    background: {
      primary: string;
      secondary: string;
      tertiary: string;
    };

    border: {
      primary: string;
    };

    success: string;
    error: string;
  };
};

type ThemeContextType = {
  theme: Theme;
  mode: "light" | "dark";
};

// ===============================
// LIGHT THEME
// ===============================

const lightTheme: Theme = {
  colors: {
    primary: "#fe4d00",

    text: {
      primary: "#000000",
      secondary: "#969696",
    },

    background: {
      primary: "#f7f7f7",
      secondary: "#ffffff",
      tertiary: "#ebebeb",
    },

    border: {
      primary: "#e4e4e4",
    },

    success: "#34a853",
    error: "#ea4335",
  },
};

// ===============================
// DARK THEME
// ===============================

const darkTheme: Theme = {
  colors: {
    primary: "#fe4d00",

    text: {
      primary: "#ffffff",
      secondary: "#9c9c9c",
    },

    background: {
      primary: "#04070f",
      secondary: "#0a0d15",
      tertiary: "#191b21",
    },

    border: {
      primary: "#272a33",
    },

    success: "#34a853",
    error: "#ea4335",
  },
};

// ===============================
// THEME CONTEXT
// ===============================

const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined
);

type ColorSchemeQuery = {
  matches: boolean;
  addEventListener?: (
    type: "change",
    listener: (event: { matches: boolean }) => void
  ) => void;
  removeEventListener?: (
    type: "change",
    listener: (event: { matches: boolean }) => void
  ) => void;
};

const getColorSchemeQuery = (): ColorSchemeQuery | undefined => {
  const browser = globalThis as typeof globalThis & {
    matchMedia?: (query: string) => ColorSchemeQuery;
  };

  return browser.matchMedia?.("(prefers-color-scheme: dark)");
};

// ===============================
// THEME PROVIDER
// ===============================

export const ThemeProvider = ({
  children,
}: {
  children: ReactNode;
}) => {

  // Detect the system theme when the platform supports matchMedia.
  const [systemTheme, setSystemTheme] = useState<"light" | "dark">(
    () => (getColorSchemeQuery()?.matches ? "dark" : "light")
  );

  useEffect(() => {
    const query = getColorSchemeQuery();
    if (!query) return;

    const updateTheme = (event: { matches: boolean }) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };

    setSystemTheme(query.matches ? "dark" : "light");
    query.addEventListener?.("change", updateTheme);

    return () => query.removeEventListener?.("change", updateTheme);
  }, []);

  const mode: "light" | "dark" =
    systemTheme === "dark" ? "dark" : "light";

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

  return React.createElement(
    ThemeContext.Provider,
    { value },
    children
  );
};

// ===============================
// CUSTOM THEME HOOK
// ===============================

export const useTheme = (): ThemeContextType => {

  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "useTheme must be used inside ThemeProvider"
    );
  }

  return context;
};
