import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";

type Props = {
  src: string | null;
  alt: string;
  size?: number;
};

function getInitials(alt: string): string {
  return alt
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase())
    .slice(0, 2)
    .join("");
}

export default function Avatar({ src, alt, size = 42 }: Props) {
  if (!src) {
    return (
      <View
        style={[
          styles.placeholder,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
      >
        {!!alt && (
          <Text style={[styles.text, { fontSize: size / 2.5 }]}>
            {getInitials(alt)}
          </Text>
        )}
      </View>
    );
  }

  return (
    <Image
      source={{ uri: src }}
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  avatar: {
    resizeMode: "cover",
  },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EE9972",
  },
  text: {
    color: "#FFF",
    fontFamily: "Karla-Medium",
  },
});
