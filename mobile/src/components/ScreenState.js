import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/colors";

export function LoadingState({ text = "Loading..." }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.brand} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

export function ErrorState({ text }) {
  return (
    <View style={styles.center}>
      <Text style={[styles.text, { color: colors.danger }]}>{text}</Text>
    </View>
  );
}

export function EmptyState({ text }) {
  return (
    <View style={styles.center}>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    paddingVertical: 20,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  text: {
    color: colors.textSecondary,
    textAlign: "center",
  },
});
