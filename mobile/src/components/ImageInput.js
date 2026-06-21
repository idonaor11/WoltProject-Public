import { createElement } from "react";
import { Image, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { FormInput } from "./FormInput";
import { useTheme } from "../context/ThemeContext";

export function ImageInput({ label, value, onChangeImage, placeholder }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  function handleWebFile(event) {
    const file = event?.target?.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("The file is too large. Please choose an image smaller than 2MB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => onChangeImage(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label} (Optional)</Text>
      <View style={styles.row}>
        <View style={styles.preview}>
          {value ? (
            <Image source={{ uri: value }} style={styles.image} />
          ) : (
            <Text style={styles.placeholder}>No image</Text>
          )}
        </View>
        <View style={styles.controls}>
          {Platform.OS === "web"
            ? createElement("input", {
                type: "file",
                accept: "image/*",
                onChange: handleWebFile,
                style: {
                  border: `1px solid ${colors.border}`,
                  borderRadius: 10,
                  color: colors.textPrimary,
                  padding: 10,
                  width: "100%",
                },
              })
            : (
              <FormInput
                label="Image URL"
                value={value}
                onChangeText={onChangeImage}
                placeholder={placeholder}
                keyboardType="url"
              />
            )}
          {value ? (
            <Pressable onPress={() => onChangeImage("")}>
              <Text style={styles.removeText}>Remove image</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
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
    row: {
      alignItems: "center",
      flexDirection: "row",
      gap: 12,
    },
    preview: {
      alignItems: "center",
      backgroundColor: colors.background,
      borderColor: colors.border,
      borderRadius: 8,
      borderWidth: 1,
      height: 72,
      justifyContent: "center",
      overflow: "hidden",
      width: 72,
    },
    image: {
      height: "100%",
      width: "100%",
    },
    placeholder: {
      color: colors.textSecondary,
      fontSize: 12,
      textAlign: "center",
    },
    controls: {
      flex: 1,
      gap: 8,
    },
    removeText: {
      color: colors.danger,
      fontWeight: "700",
      textAlign: "center",
    },
  });
}
