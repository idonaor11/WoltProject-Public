import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../context/ThemeContext";

export function LoadingState({ text = "Loading..." }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.brand} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

export function ErrorState({ text }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  return (
    <View style={styles.center}>
      <Text style={[styles.text, { color: colors.danger }]}>{text}</Text>
    </View>
  );
}

export function EmptyState({ text }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  return (
    <View style={styles.center}>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    center: {
      flex: 1,
      backgroundColor: colors.background,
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
}
