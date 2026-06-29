import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { FormInput } from "../components/FormInput";
import { ImageInput } from "../components/ImageInput";
import { PrimaryButton } from "../components/PrimaryButton";
import { useTheme } from "../context/ThemeContext";
import { validateLogin, validateRegister } from "../utils/validation";
import { API_BASE_URL } from "../config/api";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { login, register } = useAuth();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [image, setImage] = useState("");
  const [latitude, setLatitude] = useState("32.0840");
  const [longitude, setLongitude] = useState("34.8878");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const role = isOwner ? "owner" : "customer";

  async function handleSubmit() {
    setMessage("");
    const normalizedEmail = email.trim().toLowerCase();
    if (isRegisterMode) {
      const validationError = validateRegister({
        name: name.trim(),
        email: normalizedEmail,
        password,
        confirmPassword,
        latitude,
        longitude,
      });
      if (validationError) {
        setMessage(validationError);
        return;
      }
    } else {
      const validationError = validateLogin({
        email: normalizedEmail,
        password,
      });
      if (validationError) {
        setMessage(validationError);
        return;
      }
    }

    setLoading(true);
    try {
      if (isRegisterMode) {
        await register({
          name: name.trim(),
          email: normalizedEmail,
          password,
          role,
          image: image.trim(),
          location: {
            latitude: Number(latitude),
            longitude: Number(longitude),
          },
        });
        setMessage("Registration successful. Please log in.");
        setIsRegisterMode(false);
        setPassword("");
        setConfirmPassword("");
        setImage("");
        return;
      }

      await login({
        email: normalizedEmail,
        password,
        requestedRole: role,
      });
    } catch (error) {
      setMessage(error.message || "Operation failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { paddingTop: insets.top + 10 }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.logo}>wolt</Text>
          <Text style={styles.title}>
            {isRegisterMode ? "Create account" : "Welcome back"}
          </Text>

          <View style={styles.form}>
            {isRegisterMode ? (
              <FormInput
                label="Full Name"
                value={name}
                onChangeText={setName}
                placeholder="Your full name"
              />
            ) : null}

            <FormInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="name@example.com"
              keyboardType="email-address"
            />

            <FormInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="********"
              secureTextEntry
            />

            {isRegisterMode ? (
              <>
                <FormInput
                  label="Confirm Password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="********"
                  secureTextEntry
                />
                <ImageInput
                  label="Profile Picture"
                  value={image}
                  onChangeImage={setImage}
                  placeholder="https://example.com/photo.jpg"
                />
                <View style={styles.row}>
                  <View style={{ flex: 1 }}>
                    <FormInput
                      label="Latitude"
                      value={latitude}
                      onChangeText={setLatitude}
                      placeholder="32.0840"
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <FormInput
                      label="Longitude"
                      value={longitude}
                      onChangeText={setLongitude}
                      placeholder="34.8878"
                      keyboardType="numeric"
                    />
                  </View>
                </View>
              </>
            ) : null}

            <View style={styles.roleRow}>
              <Text style={styles.roleLabel}>
                {isRegisterMode
                  ? "Register as Restaurant Manager"
                  : "Log in as Restaurant Manager"}
              </Text>
              <Switch value={isOwner} onValueChange={setIsOwner} />
            </View>

            {message ? <Text style={styles.message}>{message}</Text> : null}

            <PrimaryButton
              title={isRegisterMode ? "Create Account" : "Log In"}
              onPress={handleSubmit}
              disabled={loading}
            />
          </View>

          <Pressable
            onPress={() => {
              setIsRegisterMode((prev) => !prev);
              setMessage("");
              setPassword("");
              setConfirmPassword("");
              setImage("");
            }}
          >
            <Text style={styles.switchLink}>
              {isRegisterMode
                ? "Already have an account? Log in"
                : "Don't have an account? Sign up"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
    },
    container: {
      flexGrow: 1,
      justifyContent: "center",
      padding: 20,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 14,
    },
    logo: {
      fontSize: 34,
      fontWeight: "900",
      color: colors.brand,
      textAlign: "center",
    },
    title: {
      fontSize: 20,
      fontWeight: "700",
      textAlign: "center",
      color: colors.textPrimary,
    },
    apiHint: {
      fontSize: 12,
      color: colors.textSecondary,
      textAlign: "center",
    },
    form: {
      gap: 14,
    },
    row: {
      flexDirection: "row",
      gap: 10,
    },
    roleRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: colors.background,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 10,
    },
    roleLabel: {
      color: colors.textPrimary,
      fontWeight: "600",
      flex: 1,
      paddingRight: 10,
    },
    message: {
      color: colors.danger,
      textAlign: "center",
    },
    switchLink: {
      color: colors.brandDark,
      textAlign: "center",
      textDecorationLine: "underline",
      fontWeight: "600",
    },
  });
}
