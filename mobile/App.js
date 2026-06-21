import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "./src/context/AuthContext";
import { ThemeProvider, useTheme } from "./src/context/ThemeContext";
import { AppNavigator } from "./src/navigation/AppNavigator";

const NAVIGATION_STATE_KEY = "wolt_mobile_navigation_state";

function ThemedApp() {
  const { colors, isDarkMode } = useTheme();
  const [initialState, setInitialState] = useState();
  const [isReady, setIsReady] = useState(false);
  const navTheme = {
    ...DefaultTheme,
    dark: isDarkMode,
    colors: {
      ...DefaultTheme.colors,
      background: colors.background,
      card: colors.surface,
      text: colors.textPrimary,
      primary: colors.brand,
      border: colors.border,
    },
  };

  useEffect(() => {
    async function restoreNavigation() {
      try {
        const savedState = await AsyncStorage.getItem(NAVIGATION_STATE_KEY);
        if (savedState) {
          setInitialState(JSON.parse(savedState));
        }
      } catch (error) {
        setInitialState(undefined);
      } finally {
        setIsReady(true);
      }
    }
    restoreNavigation();
  }, []);

  if (!isReady) {
    return null;
  }

  return (
    <AuthProvider>
      <NavigationContainer
        initialState={initialState}
        theme={navTheme}
        onStateChange={(state) =>
          AsyncStorage.setItem(NAVIGATION_STATE_KEY, JSON.stringify(state))
        }
      >
        <StatusBar style={isDarkMode ? "light" : "dark"} />
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ThemedApp />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
