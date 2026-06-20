import { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { jwtDecode } from "jwt-decode";
import { loginUser, registerUser } from "../services/api/auth";

const AuthContext = createContext(null);
const TOKEN_KEY = "wolt_mobile_token";

function parseJwt(token) {
  try {
    return jwtDecode(token);
  } catch (error) {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function bootstrap() {
      const storedToken = await AsyncStorage.getItem(TOKEN_KEY);
      if (storedToken) {
        const payload = parseJwt(storedToken);
        if (payload?.userId) {
          setToken(storedToken);
          setUser({
            id: payload.userId,
            name: payload.name,
            email: payload.email,
            role: payload.role,
            image: payload.image,
            location: payload.location,
          });
        } else {
          await AsyncStorage.removeItem(TOKEN_KEY);
        }
      }
      setLoading(false);
    }
    bootstrap();
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      async login({ email, password, requestedRole }) {
        const response = await loginUser({
          username: email,
          password,
          requestedRole,
        });
        await AsyncStorage.setItem(TOKEN_KEY, response.token);
        const payload = parseJwt(response.token);
        setToken(response.token);
        setUser({
          id: payload.userId,
          name: payload.name,
          email: payload.email,
          role: payload.role,
          image: payload.image,
          location: payload.location,
        });
      },
      async register(input) {
        await registerUser(input);
      },
      async logout() {
        await AsyncStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
      },
    }),
    [loading, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
}
