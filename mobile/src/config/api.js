import { Platform } from "react-native";
import Constants from "expo-constants";

const API_PORT = 5000;

// Last-resort fallback if neither the dev server host nor an env override is
// available (e.g. a production build). Update or override via EXPO_PUBLIC_API_URL.
const DEFAULT_NATIVE_API_URL = `http://192.168.1.145:${API_PORT}`;

function getWebApiUrl() {
  if (typeof window !== "undefined" && window.location?.hostname) {
    return `http://${window.location.hostname}:${API_PORT}`;
  }
  return `http://localhost:${API_PORT}`;
}

// In Expo Go / dev builds the JS bundle is served from the dev machine, so
// Metro's host IP is the same machine the backend runs on. Derive it at runtime
// instead of hardcoding a LAN IP, so the app is network-agnostic.
function getDevServerHost() {
  const hostUri =
    Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost;
  if (!hostUri) return null;
  // hostUri looks like "192.168.43.118:8081"; strip any scheme and the port.
  return hostUri.split("://").pop().split(":")[0] || null;
}

function getNativeApiUrl() {
  // Explicit override always wins (point at a remote/staging/prod backend).
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;

  const host = getDevServerHost();
  if (host) return `http://${host}:${API_PORT}`;

  return DEFAULT_NATIVE_API_URL;
}

export const API_BASE_URL =
  Platform.OS === "web" ? getWebApiUrl() : getNativeApiUrl();
