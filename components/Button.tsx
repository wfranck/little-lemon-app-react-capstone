import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";

type Props = {
  onClick: VoidFunction;
  variant: "contained" | "outlined";
  label: string;
  disabled?: boolean;
};

export default function Button({
  variant,
  label,
  onClick,
  disabled = false,
}: Props) {
  return (
    <Pressable
      onPress={onClick}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={[
        styles.button,
        variant === "contained" ? styles.varContained : styles.varOutlined,
        disabled && styles.disabled,
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: variant === "contained" ? "#FFF" : "#495E57",
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    minWidth: 100,
    borderRadius: 8,
  },
  varContained: {
    backgroundColor: "#495E57",
  },
  varOutlined: {
    borderWidth: 1,
    borderColor: "#495E57",
  },
  disabled: {
    opacity: 0.4,
  },
  label: {
    textAlign: "center",
    fontSize: 16,
    fontFamily: "Karla-Bold",
  },
});
