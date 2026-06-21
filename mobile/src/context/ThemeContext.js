import { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { colors, darkColors, lightColors } from "../theme/colors";

const ThemeContext = createContext(null);
const THEME_KEY = "wolt_mobile_theme";

function applyPalette(mode) {
  Object.assign(colors, mode === "dark" ? darkColors : lightColors);
}

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState("light");

  useEffect(() => {
    async function restoreTheme() {
      const savedMode = await AsyncStorage.getItem(THEME_KEY);
      if (savedMode === "dark" || savedMode === "light") {
        applyPalette(savedMode);
        setMode(savedMode);
      }
    }
    restoreTheme();
  }, []);

  const value = useMemo(
    () => ({
      mode,
      isDarkMode: mode === "dark",
      colors: mode === "dark" ? darkColors : lightColors,
      toggleTheme() {
        setMode((current) => {
          const next = current === "dark" ? "light" : "dark";
          applyPalette(next);
          AsyncStorage.setItem(THEME_KEY, next);
          return next;
        });
      },
    }),
    [mode]
  );

  applyPalette(mode);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider.");
  }
  return context;
}
