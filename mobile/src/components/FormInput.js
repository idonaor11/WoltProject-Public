import { Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { useTheme } from "../context/ThemeContext";

export function FormInput({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = "default",
  ...inputProps
}) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  function syncValue(value) {
    if (typeof value === "string") {
      onChangeText(value);
    }
  }

  function handleChange(event) {
    syncValue(event?.target?.value ?? event?.nativeEvent?.text);
  }

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={syncValue}
        onChange={handleChange}
        {...(Platform.OS === "web" ? { onInput: handleChange } : {})}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize="none"
        {...inputProps}
      />
    </View>
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    wrapper: {
      gap: 6,
    },
    label: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "600",
    },
    input: {
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      backgroundColor: colors.surface,
      color: colors.textPrimary,
    },
  });
}
