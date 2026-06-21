import { Pressable, StyleSheet, Text } from "react-native";
import { useTheme } from "../context/ThemeContext";

export function PrimaryButton({
  title,
  onPress,
  variant = "primary",
  disabled = false,
}) {
  const { colors } = useTheme();
  const isDanger = variant === "danger";
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        {
          backgroundColor: disabled
            ? colors.border
            : isDanger
            ? colors.danger
            : colors.brand,
        },
      ]}
    >
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 999,
    paddingVertical: 11,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  text: {
    color: "#fff",
    fontWeight: "700",
  },
});
