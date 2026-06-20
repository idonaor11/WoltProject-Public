import { Platform } from "react-native";

const DEFAULT_NATIVE_API_URL = "http://192.168.1.145:5000";

function getWebApiUrl() {
  if (typeof window !== "undefined" && window.location?.hostname) {
    return `http://${window.location.hostname}:5000`;
  }
  return "http://localhost:5000";
}

function getNativeApiUrl() {
  return process.env.EXPO_PUBLIC_API_URL || DEFAULT_NATIVE_API_URL;
}

export const API_BASE_URL =
  Platform.OS === "web" ? getWebApiUrl() : getNativeApiUrl();
