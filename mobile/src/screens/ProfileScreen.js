import { StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { PrimaryButton } from "../components/PrimaryButton";
import { colors } from "../theme/colors";

export function ProfileScreen() {
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Account</Text>
      <View style={styles.card}>
        <Text style={styles.name}>{user?.name || "Unknown User"}</Text>
        <Text style={styles.meta}>{user?.email || "No email"}</Text>
        <Text style={styles.meta}>Role: {user?.role || "customer"}</Text>
      </View>
      <PrimaryButton title="Log Out" variant="danger" onPress={logout} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
    gap: 12,
  },
  header: {
    fontSize: 26,
    color: colors.textPrimary,
    fontWeight: "800",
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 6,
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
});
