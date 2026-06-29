import { Image, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { PrimaryButton } from "../components/PrimaryButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const styles = makeStyles(colors);
  const initial = user?.name?.trim()?.[0]?.toUpperCase() || "?";

  return (
    <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
    <View style={styles.headerBlock}>
      <Text style={styles.header}>Account</Text>
      <Text style={styles.subheader}>Your Wolt profile</Text>
      </View>
      <View style={styles.card}>
        <View style={styles.avatar}>
          {user?.image ? (
            <Image source={{ uri: user.image }} style={styles.avatarImage} />
          ) : (
            <Text style={styles.avatarText}>{initial}</Text>
          )}
        </View>
        <View style={styles.profileText}>
          <Text style={styles.name}>{user?.name || "Unknown User"}</Text>
          <Text style={styles.meta}>{user?.email || "No email"}</Text>
          <View style={styles.rolePill}>
            <Text style={styles.roleText}>
              {user?.role === "owner" ? "Restaurant Manager" : "Customer"}
            </Text>
          </View>
        </View>
      </View>
      <PrimaryButton
        title={isDarkMode ? "Light Mode" : "Dark Mode"}
        onPress={toggleTheme}
      />
      <PrimaryButton title="Log Out" variant="danger" onPress={logout} />
    </View>
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 16,
      gap: 12,
    },
    headerBlock: {
      gap: 2,
    },
    header: {
      fontSize: 26,
      color: colors.textPrimary,
      fontWeight: "800",
    },
    subheader: {
      color: colors.textSecondary,
      fontWeight: "600",
    },
    card: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: "row",
      gap: 14,
      padding: 16,
    },
    avatar: {
      alignItems: "center",
      backgroundColor: colors.background,
      borderRadius: 34,
      height: 68,
      justifyContent: "center",
      overflow: "hidden",
      width: 68,
    },
    avatarImage: {
      height: "100%",
      width: "100%",
    },
    avatarText: {
      color: colors.brandDark,
      fontSize: 28,
      fontWeight: "900",
    },
    profileText: {
      flex: 1,
      gap: 5,
    },
    name: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: "700",
    },
    meta: {
      color: colors.textSecondary,
      fontSize: 14,
    },
    rolePill: {
      alignSelf: "flex-start",
      backgroundColor: colors.background,
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    roleText: {
      color: colors.brandDark,
      fontSize: 12,
      fontWeight: "800",
    },
  });
}
